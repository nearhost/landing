import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checkVersionIds,
  compareVersions,
  hasChangelog,
  newestFirst,
  releaseAnchor,
  releaseUrl,
} from './changelog.mjs';

// Scratch directories go in the repo's git-ignored .tmp/, not the system temp directory.
const scratchRoot = fileURLToPath(new URL('../../.tmp/', import.meta.url));
const scratch = () => {
  mkdirSync(scratchRoot, { recursive: true });
  return mkdtempSync(join(scratchRoot, 'changelog-'));
};

test('compareVersions orders by number, not by text', () => {
  assert.ok(compareVersions('0.9.0', '0.10.0') < 0);
  assert.ok(compareVersions('1.0.0', '0.17.0') > 0);
  assert.equal(compareVersions('0.3.1', '0.3.1'), 0);
});

test('releaseAnchor and releaseUrl name a release', () => {
  assert.equal(releaseAnchor('0.17.0'), 'v0-17-0');
  assert.equal(releaseUrl('0.17.0'), 'https://github.com/nearhost/nearhost/releases/tag/v0.17.0');
});

test('newestFirst sorts a copy, newest release first', () => {
  const entries = ['0.9.0', '0.17.0', '0.10.0'].map((version) => ({ data: { version } }));
  const sorted = newestFirst(entries);
  assert.deepEqual(
    sorted.map(({ data }) => data.version),
    ['0.17.0', '0.10.0', '0.9.0'],
  );
  assert.deepEqual(
    entries.map(({ data }) => data.version),
    ['0.9.0', '0.17.0', '0.10.0'],
  );
});

test('checkVersionIds rejects a file whose version does not match its name', () => {
  assert.doesNotThrow(() => checkVersionIds([{ id: '0.17.0', data: { version: '0.17.0' } }]));
  assert.throws(
    () => checkVersionIds([{ id: '0.17.0', data: { version: '0.16.0' } }]),
    /0\.17\.0\.md says version 0\.16\.0/,
  );
});

test('hasChangelog is true only once the directory holds a Markdown file', () => {
  const dir = scratch();
  try {
    assert.equal(hasChangelog(dir), false);
    writeFileSync(join(dir, '.gitkeep'), '');
    assert.equal(hasChangelog(dir), false);
    writeFileSync(join(dir, '0.1.0.md'), '---\nversion: 0.1.0\ndate: 2026-10-01\n---\n');
    assert.equal(hasChangelog(dir), true);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('hasChangelog is false for a directory that does not exist', () => {
  assert.equal(hasChangelog(join(scratchRoot, 'no-such-changelog-dir')), false);
});
