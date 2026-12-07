// Helpers for the changelog: one Markdown file per Nearhost release in src/content/changelog,
// named by its version. Plain JavaScript with only node:fs, so scripts can run it under Node as
// well as the site build.
import { existsSync, readdirSync } from 'node:fs';

/**
 * Compares two "x.y.z" versions: negative when a is older, positive when newer.
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
export function compareVersions(a, b) {
  const left = a.split('.').map(Number);
  const right = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const difference = (left[i] ?? 0) - (right[i] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}

/**
 * The id of a release's section on the page: "0.17.0" becomes "v0-17-0".
 * @param {string} version
 * @returns {string}
 */
export function releaseAnchor(version) {
  return `v${version.replaceAll('.', '-')}`;
}

/**
 * The release on GitHub, with its full list of changes.
 * @param {string} version
 * @returns {string}
 */
export function releaseUrl(version) {
  return `https://github.com/nearhost/nearhost/releases/tag/v${version}`;
}

/**
 * A copy of the entries, newest release first.
 * @template {{ data: { version: string } }} T
 * @param {T[]} entries
 * @returns {T[]}
 */
export function newestFirst(entries) {
  return [...entries].sort((a, b) => compareVersions(b.data.version, a.data.version));
}

/**
 * Fails the build when a file's version doesn't match its name.
 * @param {{ id: string, data: { version: string } }[]} entries
 */
export function checkVersionIds(entries) {
  for (const { id, data } of entries) {
    if (id !== data.version) {
      throw new Error(`src/content/changelog/${id}.md says version ${data.version}`);
    }
  }
}

/**
 * Whether the changelog has any notes yet. The page, its twin, its sidebar link, its card and
 * its llms.txt line all wait for the first one.
 * @param {string} dir the changelog content directory
 * @returns {boolean}
 */
export function hasChangelog(dir) {
  return existsSync(dir) && readdirSync(dir).some((name) => name.endsWith('.md'));
}

/** The changelog page's description, for its meta tags and its social card. */
export const changelogDescription =
  'What changed in each Nearhost release, from new features to fixes, in plain words. Newest release first.';
