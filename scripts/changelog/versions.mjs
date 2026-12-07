// Which releases a run drafts, and which release each one follows.
import { compareVersions } from '../../src/lib/changelog.mjs';

/** @typedef {{ version: string, publishedAt: string, prerelease: boolean }} Release */

const stableVersion = /^\d+\.\d+\.\d+$/;

/**
 * " v0.18.0 " → "0.18.0", so a version typed in the Actions tab still matches.
 * @param {string} input
 * @returns {string}
 */
export function normaliseVersion(input) {
  return input.trim().replace(/^v/i, '');
}

/**
 * Stable releases only, oldest first by version. Betas and release candidates are never
 * drafted, and their commits fall in the next stable release's range.
 * @param {Release[]} releases
 * @returns {Release[]}
 */
function stable(releases) {
  return releases
    .filter(({ version, prerelease }) => !prerelease && stableVersion.test(version))
    .sort((a, b) => compareVersions(a.version, b.version));
}

/**
 * The newest stable release before this one by version, not by date, or null for the first.
 * @param {string} version
 * @param {Release[]} releases
 * @returns {string | null}
 */
export function previousVersion(version, releases) {
  const older = stable(releases).filter((release) => compareVersions(release.version, version) < 0);
  return older.at(-1)?.version ?? null;
}

/**
 * The releases to draft, oldest first. `missing` and a dispatch skip any release that already
 * has notes on main or in an open pull request; naming releases by hand redrafts them.
 * @param {{ versions: string, trigger: 'dispatch' | 'manual' }} request
 * @param {Release[]} releases
 * @param {Set<string>} onMain
 * @param {Set<string>} inOpenPrs
 * @returns {{ version: string, overwrite: boolean }[]}
 */
export function resolveVersions(request, releases, onMain, inOpenPrs) {
  const published = stable(releases).map(({ version }) => version);
  /** @param {string} version */
  const untouched = (version) => !onMain.has(version) && !inOpenPrs.has(version);
  if (request.versions.trim().toLowerCase() === 'missing') {
    return published.filter(untouched).map((version) => ({ version, overwrite: false }));
  }
  const named = request.versions.split(',').map(normaliseVersion).filter(Boolean);
  for (const version of named) {
    if (!published.includes(version)) throw new Error(`${version} is not a published release`);
  }
  const ordered = [...new Set(named)].sort(compareVersions);
  if (request.trigger === 'dispatch') {
    return ordered.filter(untouched).map((version) => ({ version, overwrite: false }));
  }
  return ordered.map((version) => ({ version, overwrite: true }));
}
