// Dates each sitemap entry by the last commit to the files that make the page.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// The landing page is drawn from these, so a change to any of them changes the page.
const landingSources = [
  'src/pages/index.astro',
  'src/layouts/Landing.astro',
  'src/components/landing',
];

/**
 * The source files behind a page, from its path below the site base: its Markdown file, or
 * the index file of its folder, or the release notes for the changelog, or none for a page
 * that does not come from a file of its own.
 * @param {string} path such as "" or "docs/guides/workos-sign-in/"
 * @param {string} [changelogDir] where the release notes are
 * @returns {string[]}
 */
export function sourcesFor(path, changelogDir = 'src/content/changelog') {
  if (path === '') return landingSources;
  const slug = path.replace(/\/$/, '');
  if (slug === 'docs/changelog') {
    if (!existsSync(changelogDir)) return [];
    return readdirSync(changelogDir)
      .filter((name) => name.endsWith('.md'))
      .map((name) => join(changelogDir, name));
  }
  if (!slug.startsWith('docs/')) return [];
  return ['.md', '.mdx', '/index.md', '/index.mdx']
    .map((ext) => `src/content/docs/${slug}${ext}`)
    .filter((file) => existsSync(file));
}

/**
 * When these files last changed: the date of the newest commit to them, or, for files not
 * committed yet, their newest modification time. Undefined for no files. A shallow clone
 * dates every committed file by its one commit.
 * @param {string[]} files
 * @returns {string | undefined}
 */
export function lastModified(files) {
  if (files.length === 0) return undefined;
  try {
    const date = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...files], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (date) return date;
  } catch {
    // Not a git checkout; fall back to the files themselves.
  }
  const times = files.flatMap(filesIn).map((file) => statSync(file).mtimeMs);
  return times.length ? new Date(Math.max(...times)).toISOString() : undefined;
}

/**
 * The files at a path: the path itself for a file, every file below it for a directory.
 * @param {string} path
 * @returns {string[]}
 */
function filesIn(path) {
  if (!existsSync(path)) return [];
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path).flatMap((name) => filesIn(join(path, name)));
}
