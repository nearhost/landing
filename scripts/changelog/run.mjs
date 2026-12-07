// Drafts a set of releases. Every GitHub read happens before the first Claude call, so the
// Claude calls run back to back while the run's short-lived credentials are fresh.
import { collectChanges } from './github.mjs';
import { draftNotes } from './notes.mjs';
import { previousVersion } from './versions.mjs';

/** @typedef {{ version: string, date: string, notes: string }} Draft */

/**
 * @param {import('./github.mjs').GitHubGet} get
 * @param {import('./notes.mjs').NotesClient} client
 * @param {string[]} versions
 * @param {import('./versions.mjs').Release[]} releases
 * @returns {Promise<Draft[]>}
 */
export async function draftReleases(get, client, versions, releases) {
  /** @type {{ version: string, date: string, base: string | null, changes: import('./github.mjs').Change[] }[]} */
  const inputs = [];
  for (const version of versions) {
    const release = releases.find((candidate) => candidate.version === version);
    if (!release) throw new Error(`${version} is not a published release`);
    if (!release.publishedAt) throw new Error(`${version} has no publish date`);
    const base = previousVersion(version, releases);
    inputs.push({
      version,
      date: release.publishedAt.slice(0, 10),
      base,
      changes: await collectChanges(get, base, version),
    });
  }
  /** @type {Draft[]} */
  const drafts = [];
  for (const { version, date, base, changes } of inputs) {
    drafts.push({
      version,
      date,
      notes: await draftNotes(client, version, changes, base === null),
    });
    console.error(`Drafted ${version} from ${changes.length} commits`);
  }
  return drafts;
}
