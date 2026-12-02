import { test } from 'node:test';
import assert from 'node:assert/strict';
import { changelogMarkdown } from './changelog-markdown.mjs';

test('changelogMarkdown lists releases newest first, each with its GitHub link', () => {
  const markdown = changelogMarkdown(
    [
      { data: { version: '0.16.0', date: new Date('2026-11-18') }, body: 'Small fixes.' },
      {
        data: { version: '0.17.0', date: new Date('2026-11-19') },
        body: 'Open dev servers.\n\n### New\n\n- A thing.',
      },
    ],
    'Note for agents.',
  );
  assert.equal(
    markdown,
    [
      '# Nearhost changelog',
      '> Note for agents.',
      '## 0.17.0 (19 November 2026)',
      'Open dev servers.',
      '### New',
      '- A thing.',
      '[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.17.0)',
      '## 0.16.0 (18 November 2026)',
      'Small fixes.',
      '[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.16.0)\n',
    ].join('\n\n'),
  );
});
