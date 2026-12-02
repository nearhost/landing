import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseBranch } from './branch.mjs';

const open = new Map([
  ['0.1.0', 'notes/0.1.0-0.16.0'],
  ['0.3.0', 'notes/0.1.0-0.16.0'],
  ['0.18.0', 'notes/0.18.0'],
]);

test('a new release gets a branch of its own', () => {
  assert.deepEqual(chooseBranch(['0.19.0'], open), {
    branch: 'notes/0.19.0',
    existing: false,
  });
});

test('several new releases get a branch named by their range', () => {
  assert.deepEqual(chooseBranch(['0.19.0', '0.20.0', '0.21.0'], new Map()), {
    branch: 'notes/0.19.0-0.21.0',
    existing: false,
  });
});

test('new releases never take the branch of an open backfill pull request', () => {
  const { branch, existing } = chooseBranch(['0.17.0', '0.18.1'], open);
  assert.equal(existing, false);
  assert.equal(branch, 'notes/0.17.0-0.18.1');
  assert.ok(![...open.values()].includes(branch));
});

test('redrafting releases in an open pull request commits to its branch', () => {
  assert.deepEqual(chooseBranch(['0.3.0'], open), {
    branch: 'notes/0.1.0-0.16.0',
    existing: true,
  });
  assert.deepEqual(chooseBranch(['0.1.0', '0.3.0'], open), {
    branch: 'notes/0.1.0-0.16.0',
    existing: true,
  });
  assert.deepEqual(chooseBranch(['0.18.0'], open), {
    branch: 'notes/0.18.0',
    existing: true,
  });
});

test('releases from two open pull requests fail the run', () => {
  assert.throws(() => chooseBranch(['0.3.0', '0.18.0'], open), /two open pull requests/);
});
