import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  collectChanges,
  GitHubError,
  listReleases,
  openPrBranches,
  withoutCubicSummary,
} from './github.mjs';

/**
 * @param {Record<string, unknown>} responses
 * @returns {import('./github.mjs').GitHubGet & { calls: string[] }}
 */
function fakeGet(responses) {
  /** @type {string[]} */
  const calls = [];
  /** @param {string} path */
  const get = (path) => {
    calls.push(path);
    if (!(path in responses)) return Promise.reject(new Error(`unexpected request ${path}`));
    return Promise.resolve(responses[path]);
  };
  return Object.assign(get, { calls });
}

/**
 * @param {string} message
 * @param {number} [parents]
 */
const commit = (message, parents = 1) => ({
  commit: { message },
  parents: Array.from({ length: parents }, () => ({ sha: 'x' })),
});

test('listReleases reads versions from the release tags', async () => {
  const get = fakeGet({
    '/repos/nearhost/nearhost/releases?per_page=100': [
      { tag_name: 'v0.2.0', published_at: '2026-10-17T10:00:00Z', prerelease: false },
      { tag_name: 'v0.2.0-beta.1', published_at: '2026-10-16T10:00:00Z', prerelease: true },
    ],
  });
  assert.deepEqual(await listReleases(get), [
    { version: '0.2.0', publishedAt: '2026-10-17T10:00:00Z', prerelease: false },
    { version: '0.2.0-beta.1', publishedAt: '2026-10-16T10:00:00Z', prerelease: true },
  ]);
});

test('collectChanges drops release chores and merges and reads each pull request once', async () => {
  const get = fakeGet({
    '/repos/nearhost/nearhost/compare/v0.1.1...v0.2.0': {
      commits: [
        commit('feat: add x (#12)\n\nWhy x.'),
        commit('fix: tidy x (#12)'),
        commit('Merge branch main', 2),
        commit('chore: release 0.2.0 (#13)'),
        commit('chore(main): release 0.2.0 (#14)'),
      ],
    },
    '/repos/nearhost/nearhost/pulls/12': { title: 'feat: add x', body: 'Adds x.' },
  });
  const changes = await collectChanges(get, '0.1.1', '0.2.0');
  assert.deepEqual(changes, [
    {
      subject: 'feat: add x (#12)',
      body: 'Why x.',
      pr: { title: 'feat: add x', body: 'Adds x.' },
    },
    {
      subject: 'fix: tidy x (#12)',
      body: '',
      pr: { title: 'feat: add x', body: 'Adds x.' },
    },
  ]);
  assert.equal(get.calls.filter((path) => path.endsWith('/pulls/12')).length, 1);
});

test('collectChanges reads every commit up to the first release, oldest first', async () => {
  const get = fakeGet({
    '/repos/nearhost/nearhost/commits?sha=v0.1.0&per_page=100': [
      commit('feat: second'),
      commit('feat: first'),
    ],
  });
  const changes = await collectChanges(get, null, '0.1.0');
  assert.deepEqual(
    changes.map(({ subject }) => subject),
    ['feat: first', 'feat: second'],
  );
});

const ours = { full_name: 'nearhost/landing' };

test('openPrBranches maps each version in an open notes pull request to its branch', async () => {
  const get = fakeGet({
    '/repos/nearhost/landing/pulls?state=open&per_page=100': [
      { number: 70, head: { ref: 'notes/0.1.0-0.1.1', repo: ours } },
      { number: 71, head: { ref: 'seo-page-titles', repo: ours } },
      { number: 72, head: { ref: 'changelog/2-draft', repo: ours } },
    ],
    '/repos/nearhost/landing/pulls/70/files?per_page=100': [
      { filename: 'src/content/changelog/0.1.0.md' },
      { filename: 'src/content/changelog/0.1.1.md' },
      { filename: 'README.md' },
    ],
  });
  assert.deepEqual(
    await openPrBranches(get),
    new Map([
      ['0.1.0', 'notes/0.1.0-0.1.1'],
      ['0.1.1', 'notes/0.1.0-0.1.1'],
    ]),
  );
  assert.ok(!get.calls.some((path) => path.includes('/pulls/72/')));
});

test('a compare cut short fails instead of drafting from part of a release', async () => {
  const get = fakeGet({
    '/repos/nearhost/nearhost/compare/v0.1.0...v0.2.0': {
      total_commits: 300,
      commits: [commit('feat: x')],
    },
  });
  await assert.rejects(collectChanges(get, '0.1.0', '0.2.0'), /300 commits/);
});

test('a number that is not a pull request leaves the commit without one', async () => {
  /** @type {Record<string, unknown>} */
  const responses = {
    '/repos/nearhost/nearhost/compare/v0.1.0...v0.2.0': {
      total_commits: 1,
      commits: [commit('fix: issue (#99)')],
    },
  };
  /** @type {import('./github.mjs').GitHubGet} */
  const get = (path) =>
    path in responses
      ? Promise.resolve(responses[path])
      : Promise.reject(new GitHubError(404, path));
  assert.deepEqual(await collectChanges(get, '0.1.0', '0.2.0'), [
    { subject: 'fix: issue (#99)', body: '' },
  ]);
});

test('a revert reads the pull request that made the revert', async () => {
  const get = fakeGet({
    '/repos/nearhost/nearhost/compare/v0.1.0...v0.2.0': {
      total_commits: 1,
      commits: [commit('Revert "feat: x (#12)" (#15)')],
    },
    '/repos/nearhost/nearhost/pulls/15': { title: 'Revert x', body: '' },
  });
  const [change] = await collectChanges(get, '0.1.0', '0.2.0');
  assert.equal(change?.pr?.title, 'Revert x');
});

test('listReleases leaves out draft releases', async () => {
  const get = fakeGet({
    '/repos/nearhost/nearhost/releases?per_page=100': [
      { tag_name: 'v0.3.0', published_at: null, prerelease: false, draft: true },
      {
        tag_name: 'v0.2.0',
        published_at: '2026-10-17T10:00:00Z',
        prerelease: false,
        draft: false,
      },
    ],
  });
  assert.deepEqual(
    (await listReleases(get)).map(({ version }) => version),
    ['0.2.0'],
  );
});

test('openPrBranches ignores notes branches on forks', async () => {
  const get = fakeGet({
    '/repos/nearhost/landing/pulls?state=open&per_page=100': [
      { number: 80, head: { ref: 'notes/0.2.0', repo: { full_name: 'someone/landing' } } },
      { number: 81, head: { ref: 'notes/0.1.0-0.1.1', repo: null } },
      { number: 82, head: { ref: 'notes/0.3.0', repo: ours } },
    ],
    '/repos/nearhost/landing/pulls/82/files?per_page=100': [
      { filename: 'src/content/changelog/0.3.0.md' },
    ],
  });
  assert.deepEqual(await openPrBranches(get), new Map([['0.3.0', 'notes/0.3.0']]));
  assert.ok(!get.calls.some((path) => /\/pulls\/8[01]\//.test(path)));
});

const cubicStart = '<!-- This is an auto-generated description by cubic. -->';
const cubicEnd = '<!-- End of auto-generated description by cubic. -->';

test('withoutCubicSummary removes the summary cubic adds and keeps the rest', () => {
  const body = [
    'Adds x.',
    '',
    cubicStart,
    '---',
    '## Summary by cubic',
    'Adds x, reviewed at https://cubic.dev.',
    cubicEnd,
    '',
    'Tests: go test.',
  ].join('\n');
  assert.equal(withoutCubicSummary(body), 'Adds x.\n\nTests: go test.');
  assert.equal(withoutCubicSummary('Adds x.\n\n---\n\nMore.'), 'Adds x.\n\n---\n\nMore.');
  assert.equal(
    withoutCubicSummary(`Adds x.\n\n${cubicStart}\n## Summary by cubic\nCut.`),
    'Adds x.',
  );
});

test('collectChanges drafts from pull request bodies without the cubic summary', async () => {
  const get = fakeGet({
    '/repos/nearhost/nearhost/compare/v0.1.0...v0.2.0': {
      total_commits: 1,
      commits: [commit('feat: x (#12)')],
    },
    '/repos/nearhost/nearhost/pulls/12': {
      title: 'feat: x',
      body: `Adds x.\n\n${cubicStart}\n## Summary by cubic\n${cubicEnd}`,
    },
  });
  const [change] = await collectChanges(get, '0.1.0', '0.2.0');
  assert.equal(change?.pr?.body, 'Adds x.');
});

test('collectChanges reads pull requests a few at a time, once each, in commit order', async () => {
  const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const subjects = [...numbers.map((n) => `feat: change ${n} (#${n})`), 'fix: again (#3)'];
  let running = 0;
  let most = 0;
  /** @type {string[]} */
  const calls = [];
  /** @type {import('./github.mjs').GitHubGet} */
  const get = async (path) => {
    if (path === '/repos/nearhost/nearhost/compare/v0.1.0...v0.2.0') {
      return { total_commits: subjects.length, commits: subjects.map((s) => commit(s)) };
    }
    calls.push(path);
    running += 1;
    most = Math.max(most, running);
    const number = Number(path.split('/').at(-1));
    // Later pull requests answer first, so order can't come from arrival.
    await new Promise((resolve) => setTimeout(resolve, (11 - number) * 2));
    running -= 1;
    return { title: `PR ${number}`, body: '' };
  };
  const changes = await collectChanges(get, '0.1.0', '0.2.0');
  assert.deepEqual(
    changes.map(({ subject, pr }) => [subject, pr?.title]),
    subjects.map((subject) => [subject, `PR ${/#(\d+)/.exec(subject)?.[1]}`]),
  );
  assert.equal(calls.length, numbers.length);
  assert.equal(most, 4);
});

test('collectChanges fails when a pull request read fails other than with a 404', async () => {
  /** @type {import('./github.mjs').GitHubGet} */
  const get = async (path) => {
    if (path === '/repos/nearhost/nearhost/compare/v0.1.0...v0.2.0') {
      return {
        total_commits: 3,
        commits: [commit('feat: a (#1)'), commit('feat: b (#2)'), commit('feat: c (#3)')],
      };
    }
    if (path.endsWith('/pulls/2')) throw new GitHubError(502, path);
    return { title: 'x', body: '' };
  };
  await assert.rejects(collectChanges(get, '0.1.0', '0.2.0'), /502/);
});
