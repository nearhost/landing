// The changelog as one Markdown document, served at /docs/changelog.md for agents.
import { newestFirst, releaseUrl } from './changelog.mjs';

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

/**
 * Every release, newest first, after a title and the note pointing agents at llms.txt.
 * @param {{ data: { version: string, date: Date }, body?: string }[]} entries
 * @param {string} note
 * @returns {string}
 */
export function changelogMarkdown(entries, note) {
  const releases = newestFirst(entries).map(({ data, body }) =>
    [
      `## ${data.version} (${dateFormat.format(data.date)})`,
      (body ?? '').trim(),
      `[Full changelog on GitHub](${releaseUrl(data.version)})`,
    ].join('\n\n'),
  );
  return ['# Nearhost changelog', `> ${note}`, ...releases].join('\n\n') + '\n';
}
