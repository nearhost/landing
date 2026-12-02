// Reads releases, commits and pull requests from GitHub's REST API.

/** @typedef {import('./versions.mjs').Release} Release */
/**
 * Fetches one API path, such as "/repos/nearhost/nearhost/releases?per_page=100".
 * @typedef {(path: string) => Promise<unknown>} GitHubGet
 */
/** @typedef {{ subject: string, body: string, pr?: { title: string, body: string } }} Change */
/** @typedef {{ commit: { message: string }, parents: unknown[] }} ApiCommit */

const source = '/repos/nearhost/nearhost';
const landing = '/repos/nearhost/landing';

/** A response GitHub answered with an error status. */
export class GitHubError extends Error {
  /**
   * @param {number} status
   * @param {string} path
   */
  constructor(status, path) {
    super(`GitHub answered ${status} for ${path}`);
    this.status = status;
  }
}

/**
 * A GitHubGet that follows `Link: rel="next"` pages and joins list responses.
 * @param {string} token
 * @returns {GitHubGet}
 */
export function githubGet(token) {
  return async (path) => {
    /** @type {string | null} */
    let url = `https://api.github.com${path}`;
    /** @type {unknown[] | null} */
    let joined = null;
    while (url) {
      /** @type {Response} */
      const response = await fetch(url, {
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${token}`,
          'X-GitHub-Api-Version': '2022-11-28',
        },
      });
      if (!response.ok) throw new GitHubError(response.status, path);
      const data = await response.json();
      if (!Array.isArray(data)) return data;
      joined = [...(joined ?? []), ...data];
      url = /<([^>]+)>;\s*rel="next"/.exec(response.headers.get('link') ?? '')?.[1] ?? null;
    }
    return joined;
  };
}

/**
 * Every published release of nearhost/nearhost, betas and release candidates included.
 * @param {GitHubGet} get
 * @returns {Promise<Release[]>}
 */
export async function listReleases(get) {
  const releases =
    /** @type {{ tag_name: string, published_at: string, prerelease: boolean, draft?: boolean }[]} */ (
      await get(`${source}/releases?per_page=100`)
    );
  return releases
    .filter(({ draft }) => !draft)
    .map((release) => ({
      version: release.tag_name.replace(/^v/, ''),
      publishedAt: release.published_at,
      prerelease: release.prerelease,
    }));
}

const releaseChore = /^chore(\(.+\))?: release /;
const prNumber = /\(#(\d+)\)/g;

/**
 * The commits after `base` up to `version`, oldest first, without merges or release-please's
 * own commits, each with its pull request's title and body. With no base, every commit up to
 * the first release. The compare API returns up to 250 commits; a larger release fails.
 * @param {GitHubGet} get
 * @param {string | null} base
 * @param {string} version
 * @returns {Promise<Change[]>}
 */
export async function collectChanges(get, base, version) {
  const commits =
    base === null ? await firstReleaseCommits(get, version) : await compare(get, base, version);
  /** @type {{ change: Change, number: string | undefined }[]} */
  const found = [];
  for (const { commit, parents } of commits) {
    if (parents.length > 1) continue;
    const [subject = '', ...rest] = commit.message.split('\n');
    if (releaseChore.test(subject)) continue;
    // The last number is the pull request that made the commit; a revert quotes the one it undoes.
    const number = [...subject.matchAll(prNumber)].at(-1)?.[1];
    found.push({ change: { subject, body: rest.join('\n').trim() }, number });
  }
  // Each pull request is read once, a few at a time: one by one, a long backfill spends minutes
  // on requests before drafting starts.
  const numbers = [...new Set(found.flatMap(({ number }) => number ?? []))];
  const read = await mapLimit(numbers, prReads, (number) => readPr(get, number));
  const prs = new Map(numbers.map((number, i) => [number, read[i]]));
  return found.map(({ change, number }) => {
    const pr = number ? prs.get(number) : undefined;
    return pr ? { ...change, pr } : change;
  });
}

/** How many pull requests collectChanges reads at once. */
const prReads = 4;

/**
 * Maps each item through `fn` with at most `limit` calls running at once, keeping the items'
 * order. Rejects with the first error.
 * @template T, R
 * @param {T[]} items
 * @param {number} limit
 * @param {(item: T) => Promise<R>} fn
 * @returns {Promise<R[]>}
 */
async function mapLimit(items, limit, fn) {
  /** @type {R[]} */
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(/** @type {T} */ (items[i]));
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

/**
 * @param {GitHubGet} get
 * @param {string} version
 * @returns {Promise<ApiCommit[]>}
 */
async function firstReleaseCommits(get, version) {
  const commits = /** @type {ApiCommit[]} */ (
    await get(`${source}/commits?sha=v${version}&per_page=100`)
  );
  return commits.slice().reverse();
}

/**
 * @param {GitHubGet} get
 * @param {string} base
 * @param {string} version
 * @returns {Promise<ApiCommit[]>}
 */
async function compare(get, base, version) {
  const { commits, total_commits } =
    /** @type {{ commits: ApiCommit[], total_commits?: number }} */ (
      await get(`${source}/compare/v${base}...v${version}`)
    );
  if (total_commits !== undefined && total_commits > commits.length) {
    throw new Error(
      `${version} has ${total_commits} commits, but GitHub's compare returned ${commits.length}`,
    );
  }
  return commits;
}

const cubicStart = '<!-- This is an auto-generated description by cubic. -->';
const cubicEnd = '<!-- End of auto-generated description by cubic. -->';

/**
 * A pull request body without the summary the cubic reviewer adds to it, which repeats the
 * description and brings links and vendor names Claude would only have to leave out. A summary
 * with no end marker is cut to the end of the body.
 * @param {string} body
 * @returns {string}
 */
export function withoutCubicSummary(body) {
  const start = body.indexOf(cubicStart);
  if (start === -1) return body;
  const end = body.indexOf(cubicEnd, start);
  const after = end === -1 ? '' : body.slice(end + cubicEnd.length);
  return `${body.slice(0, start).trimEnd()}\n\n${after.trimStart()}`.trim();
}

/**
 * A pull request's title and body, or undefined when the number isn't a pull request.
 * @param {GitHubGet} get
 * @param {string} number
 * @returns {Promise<Change['pr']>}
 */
async function readPr(get, number) {
  try {
    const { title, body } = /** @type {{ title: string, body: string | null }} */ (
      await get(`${source}/pulls/${number}`)
    );
    return { title, body: withoutCubicSummary(body ?? '') };
  } catch (error) {
    if (error instanceof GitHubError && error.status === 404) return undefined;
    throw error;
  }
}

/**
 * Each release whose notes sit in an open notes pull request on nearhost/landing, and its
 * branch. Only `notes/` branches on the repo count: `changelog/` is for hand-made work on the
 * page itself.
 * @param {GitHubGet} get
 * @returns {Promise<Map<string, string>>}
 */
export async function openPrBranches(get) {
  const pulls =
    /** @type {{ number: number, head: { ref: string, repo: { full_name: string } | null } }[]} */ (
      await get(`${landing}/pulls?state=open&per_page=100`)
    );
  /** @type {Map<string, string>} */
  const branches = new Map();
  // A fork's branch can share a name, so only branches on nearhost/landing itself count.
  const ours = pulls.filter(
    ({ head }) => head.repo?.full_name === 'nearhost/landing' && head.ref.startsWith('notes/'),
  );
  for (const pull of ours) {
    const files = /** @type {{ filename: string }[]} */ (
      await get(`${landing}/pulls/${pull.number}/files?per_page=100`)
    );
    for (const { filename } of files) {
      const version = /^src\/content\/changelog\/(.+)\.md$/.exec(filename)?.[1];
      if (version) branches.set(version, pull.head.ref);
    }
  }
  return branches;
}
