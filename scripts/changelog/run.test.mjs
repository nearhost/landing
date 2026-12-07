import { test } from 'node:test';
import assert from 'node:assert/strict';
import { draftReleases } from './run.mjs';

test('every GitHub read finishes before the first Claude call', async () => {
  /** @type {string[]} */
  const events = [];
  /** @type {import('./github.mjs').GitHubGet} */
  const get = (path) => {
    events.push(`github ${path}`);
    return Promise.resolve({ commits: [{ commit: { message: 'feat: x' }, parents: [{}] }] });
  };
  /** @type {import('./notes.mjs').NotesClient} */
  const client = {
    beta: {
      messages: {
        create: () => {
          events.push('claude');
          return Promise.resolve({
            stop_reason: 'end_turn',
            content: [{ type: 'text', text: '- X.' }],
          });
        },
      },
    },
  };
  const releases = [
    { version: '0.1.0', publishedAt: '2026-10-15T10:00:00Z', prerelease: false },
    { version: '0.2.0', publishedAt: '2026-10-16T10:00:00Z', prerelease: false },
    { version: '0.3.0-beta.1', publishedAt: '2026-10-16T12:00:00Z', prerelease: true },
    { version: '0.3.0', publishedAt: '2026-10-17T10:00:00Z', prerelease: false },
  ];
  const drafts = await draftReleases(get, client, ['0.2.0', '0.3.0'], releases);
  assert.deepEqual(events, [
    'github /repos/nearhost/nearhost/compare/v0.1.0...v0.2.0',
    'github /repos/nearhost/nearhost/compare/v0.2.0...v0.3.0',
    'claude',
    'claude',
  ]);
  assert.deepEqual(drafts, [
    { version: '0.2.0', date: '2026-10-16', notes: '- X.' },
    { version: '0.3.0', date: '2026-10-17', notes: '- X.' },
  ]);
});

test('a release with no publish date fails rather than writing an empty date', async () => {
  /** @type {import('./github.mjs').GitHubGet} */
  const get = () => Promise.resolve({ total_commits: 0, commits: [] });
  const client = /** @type {import('./notes.mjs').NotesClient} */ ({});
  await assert.rejects(
    draftReleases(
      get,
      client,
      ['0.2.0'],
      [
        { version: '0.1.0', publishedAt: '2026-10-15T10:00:00Z', prerelease: false },
        { version: '0.2.0', publishedAt: '', prerelease: false },
      ],
    ),
    /0\.2\.0 has no publish date/,
  );
});
