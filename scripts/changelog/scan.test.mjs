import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanNotes } from './scan.mjs';

test('a clean note has no findings', () => {
  const notes = [
    'Your coding agent can now open the page it is building on your laptop.',
    '',
    '### New',
    '',
    '- Claude Code, Codex and Cursor can add a project with `/nearhost add`.',
    '- A Vite dev server on another machine opens at a trusted https address.',
    '',
    '### Improved',
    '',
    '- `nearhost update` tells you when a new release is out.',
  ].join('\n');
  assert.deepEqual(scanNotes(notes), []);
});

test('each rule flags its own line', () => {
  const lines = [
    'Fixed in #448.',
    'See a15bdea.',
    'Faster — and smaller.',
    'Finishes Track B.',
    'Uses AI to pick a port.',
    'Built on GitHub Actions.',
    'Adds <script> support.',
  ];
  assert.deepEqual(
    scanNotes(lines.join('\n')).map(({ line, rule }) => [line, rule]),
    [
      [1, 'pr-number'],
      [2, 'hash'],
      [3, 'dash'],
      [4, 'plan-label'],
      [5, 'ai'],
      [6, 'vendor'],
      [7, 'html'],
    ],
  );
  assert.equal(scanNotes('Fixed in #448.')[0]?.match, '#448');
});

test('Nearhost plan wording is flagged', () => {
  const flagged = {
    'Lands stage 3 of the core.': ['plan-label', 'stage 3'],
    'Stage 5 is done.': ['plan-label', 'Stage 5'],
    'From plan 5 of the web app.': ['plan-label', 'plan 5'],
    'Task 4 adds a flag.': ['plan-label', 'Task 4'],
    'Closes #688.': ['pr-number', '#688'],
    'Part of Track B.': ['plan-label', 'Track B'],
    'An AI helper.': ['ai', 'AI'],
    'Tested on GitHub Actions.': ['vendor', 'GitHub Actions'],
    'Served through Cloudflare.': ['vendor', 'Cloudflare'],
    'Quicker — much quicker.': ['dash', '—'],
    'Quicker – much quicker.': ['dash', '–'],
    'See https://nearhost.dev.': ['link', 'https://'],
  };
  for (const [line, [rule, match]] of Object.entries(flagged)) {
    assert.deepEqual(
      scanNotes(line).map((finding) => [finding.rule, finding.match]),
      [[rule, match]],
      line,
    );
  }
});

test('raw HTML at the end of a line is flagged', () => {
  assert.deepEqual(
    scanNotes('Adds a <script').map(({ rule }) => rule),
    ['html'],
  );
});

test('links and bare URLs are flagged', () => {
  assert.deepEqual(
    scanNotes('See [the docs](/docs/).').map(({ rule }) => rule),
    ['link'],
  );
  assert.deepEqual(
    scanNotes('See https://nearhost.dev.').map(({ rule }) => rule),
    ['link'],
  );
});

test('other CI and hosting vendors are flagged', () => {
  for (const vendor of ['GitHub Pages', 'cubic', 'Snyk', 'Azure', 'goreleaser']) {
    assert.deepEqual(
      scanNotes(`Uses ${vendor}.`).map(({ rule }) => rule),
      ['vendor'],
      vendor,
    );
  }
});

test('HTML inside code formatting is not flagged', () => {
  assert.deepEqual(scanNotes('Pages show a `<title>` and `<meta name="x">`.'), []);
  assert.deepEqual(
    scanNotes('Replaces a native <select> here.').map(({ rule }) => rule),
    ['html'],
  );
});
