import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { markdownToHtml } from 'satteri';
import releaseHeadingIds from './release-heading-ids.mjs';

const compile = (file) =>
  markdownToHtml('### New\n\n- A thing.\n\n### Fixed *now*\n', {
    fileURL: pathToFileURL(file),
    hastPlugins: [releaseHeadingIds],
  }).html;

test('prefixes heading ids in release notes with the release anchor', () => {
  const html = compile('/site/src/content/changelog/0.17.0.md');
  assert.match(html, /<h3 id="v0-17-0-new">New<\/h3>/);
  assert.match(html, /<h3 id="v0-17-0-fixed-now">/);
});

test('leaves other Markdown alone', () => {
  const html = compile('/site/src/content/docs/docs/guides/a.md');
  assert.doesNotMatch(html, /id="v0-/);
});
