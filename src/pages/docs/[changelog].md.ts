// The changelog as Markdown, at /docs/changelog.md and /docs/changelog/index.md, for agents.
// Like the page, it exists only once the changelog has notes.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { changelogMarkdown } from '../../lib/changelog-markdown.mjs';
import { agentNote, siteUrl } from '../../lib/markdown-twin.mjs';

export async function getStaticPaths() {
  const entries = await getCollection('changelog');
  return entries.length === 0 ? [] : [{ params: { changelog: 'changelog' } }];
}

export const GET: APIRoute = async () => {
  const entries = await getCollection('changelog');
  const markdown = changelogMarkdown(entries, agentNote(siteUrl(import.meta.env.BASE_URL)));
  return new Response(markdown, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};

export const prerender = true;
