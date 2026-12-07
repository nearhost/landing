import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normaliseVersion, previousVersion, resolveVersions } from './versions.mjs';

/** @type {import('./versions.mjs').Release[]} */
const releases = [
  { version: '0.1.0', publishedAt: '2026-10-15T10:00:00Z', prerelease: false },
  { version: '0.1.1', publishedAt: '2026-10-15T10:40:00Z', prerelease: false },
  { version: '0.2.0-beta.1', publishedAt: '2026-10-16T10:00:00Z', prerelease: true },
  { version: '0.2.0', publishedAt: '2026-10-17T10:00:00Z', prerelease: false },
];

test('normaliseVersion trims and drops a leading v', () => {
  assert.equal(normaliseVersion(' v0.18.0 '), '0.18.0');
  assert.equal(normaliseVersion('0.18.0'), '0.18.0');
});

test('previousVersion skips prereleases and has none for the first release', () => {
  assert.equal(previousVersion('0.2.0', releases), '0.1.1');
  assert.equal(previousVersion('0.1.0', releases), null);
});

test('previousVersion picks by version, not by date, past release candidates', () => {
  // The 0.13.0 release candidates were published before 0.12.0 was.
  const withCandidates = [
    { version: '0.1.0', publishedAt: '2026-10-15T10:00:00Z', prerelease: false },
    ...[1, 2, 3, 4].map((n) => ({
      version: `0.13.0-rc.${n}`,
      publishedAt: `2026-11-0${n}T10:00:00Z`,
      prerelease: true,
    })),
    { version: '0.12.0', publishedAt: '2026-11-10T10:00:00Z', prerelease: false },
    { version: '0.13.0', publishedAt: '2026-11-17T10:00:00Z', prerelease: false },
  ];
  assert.equal(previousVersion('0.13.0', withCandidates), '0.12.0');
  assert.equal(previousVersion('0.1.0', withCandidates), null);
});

test('previousVersion ignores a tag marked stable that is not x.y.z', () => {
  const mislabelled = [
    { version: '0.1.0', publishedAt: '2026-10-15T10:00:00Z', prerelease: false },
    { version: '0.2.0-rc.1', publishedAt: '2026-10-16T10:00:00Z', prerelease: false },
    { version: '0.2.0', publishedAt: '2026-10-17T10:00:00Z', prerelease: false },
  ];
  assert.equal(previousVersion('0.2.0', mislabelled), '0.1.0');
});

test('missing drafts stable releases with no file and no open pull request', () => {
  assert.deepEqual(
    resolveVersions(
      { versions: 'missing', trigger: 'manual' },
      releases,
      new Set(['0.1.0']),
      new Set(['0.1.1']),
    ),
    [{ version: '0.2.0', overwrite: false }],
  );
});

test('missing returns every untouched stable release, oldest first', () => {
  const unordered = [releases[3], releases[2], releases[1], releases[0]];
  assert.deepEqual(
    resolveVersions({ versions: 'missing', trigger: 'manual' }, unordered, new Set(), new Set()),
    [
      { version: '0.1.0', overwrite: false },
      { version: '0.1.1', overwrite: false },
      { version: '0.2.0', overwrite: false },
    ],
  );
});

test('a dispatch never overwrites notes on main or in an open pull request', () => {
  /** @type {{ versions: string, trigger: 'dispatch' }} */
  const request = { versions: '0.2.0', trigger: 'dispatch' };
  assert.deepEqual(resolveVersions(request, releases, new Set(['0.2.0']), new Set()), []);
  assert.deepEqual(resolveVersions(request, releases, new Set(), new Set(['0.2.0'])), []);
  assert.deepEqual(resolveVersions(request, releases, new Set(), new Set()), [
    { version: '0.2.0', overwrite: false },
  ]);
});

test('naming versions by hand redrafts them', () => {
  assert.deepEqual(
    resolveVersions(
      { versions: 'v0.1.0, 0.2.0', trigger: 'manual' },
      releases,
      new Set(['0.1.0', '0.2.0']),
      new Set(),
    ),
    [
      { version: '0.1.0', overwrite: true },
      { version: '0.2.0', overwrite: true },
    ],
  );
});

test('an unknown version fails, naming it', () => {
  assert.throws(
    () => resolveVersions({ versions: '0.9.9', trigger: 'manual' }, releases, new Set(), new Set()),
    /0\.9\.9 is not a published release/,
  );
});

test('a prerelease cannot be named', () => {
  assert.throws(
    () =>
      resolveVersions(
        { versions: '0.2.0-beta.1', trigger: 'manual' },
        releases,
        new Set(),
        new Set(),
      ),
    /0\.2\.0-beta\.1 is not a published release/,
  );
});

test('missing and versions are matched without regard to case', () => {
  assert.equal(normaliseVersion('V0.18.0'), '0.18.0');
  assert.deepEqual(
    resolveVersions(
      { versions: ' Missing ', trigger: 'manual' },
      releases,
      new Set(),
      new Set(),
    ).map(({ version }) => version),
    ['0.1.0', '0.1.1', '0.2.0'],
  );
});
