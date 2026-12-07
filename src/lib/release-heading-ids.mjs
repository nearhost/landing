// A Sätteri hast plugin for the release notes in src/content/changelog. The changelog page
// shows every release at once, and most have a "New" heading, so each heading's id starts with
// its release's anchor, such as "v0-17-0-new", to keep the ids on the page unique.
import { releaseAnchor } from './changelog.mjs';

/** @param {{ type: string, value?: string, children?: unknown[] }} node */
const textOf = (node) =>
  node.type === 'text' ? (node.value ?? '') : (node.children ?? []).map(textOf).join('');

/** @param {{ fileURL: URL | undefined }} ctx */
export default function releaseHeadingIds({ fileURL }) {
  const version = fileURL?.pathname.match(/\/src\/content\/changelog\/(\d+\.\d+\.\d+)\.md$/)?.[1];
  if (!version) return null;
  const anchor = releaseAnchor(version);
  return {
    name: 'release-heading-ids',
    element: {
      filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
      visit(node, ctx) {
        const slug = textOf(node)
          .toLowerCase()
          .replace(/[^\p{L}\p{N}]+/gu, '-')
          .replace(/^-|-$/g, '');
        ctx.setProperty(node, 'id', `${anchor}-${slug}`);
      },
    },
  };
}
