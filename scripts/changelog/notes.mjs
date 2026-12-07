// Drafts one release's notes with Claude and writes them as a changelog file.
import { LAUNCH_PROMPT, SYSTEM_PROMPT, userMessage } from './prompt.mjs';

/**
 * @typedef {{
 *   model: 'claude-opus-5-5',
 *   max_tokens: number,
 *   system: string,
 *   messages: { role: 'user', content: string }[],
 *   output_config: { effort: 'low' },
 *   betas: ['server-side-fallback-2026-07-01'],
 *   fallbacks: 'default',
 * }} NotesRequest
 */
/** @typedef {{ stop_reason: string | null, content: { type: string, text?: string }[] }} NotesReply */
/**
 * The part of the Anthropic client drafting uses, so tests can stand in for it.
 * @typedef {{ beta: { messages: { create(request: NotesRequest): Promise<NotesReply> } } }} NotesClient
 */

export const NOTHING_TO_SAY = 'Small fixes and improvements.';

/**
 * Removes one fence wrapped round the whole reply, and rejects a reply that opens with a title.
 * @param {string} text
 * @returns {string}
 */
export function cleanReply(text) {
  let notes = text.trim();
  const fenced = /^```[\w-]*\n([\s\S]*?)\n```$/.exec(notes);
  if (fenced) notes = (fenced[1] ?? '').trim();
  if (/^#{1,2}\s/.test(notes)) throw new Error('The notes start with a title');
  return notes;
}

/**
 * @param {NotesClient} client
 * @param {string} version
 * @param {import('./github.mjs').Change[]} changes
 * @param {boolean} launch the first release, drafted with the launch prompt
 * @returns {Promise<string>}
 */
export async function draftNotes(client, version, changes, launch) {
  if (changes.length === 0) return NOTHING_TO_SAY;
  const reply = await client.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    system: launch ? LAUNCH_PROMPT : SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userMessage(version, changes) }],
    output_config: { effort: 'low' },
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
  });
  if (reply.stop_reason === 'refusal') throw new Error(`Claude refused to draft ${version}`);
  // Anything else, such as max_tokens, means the notes were cut off.
  if (reply.stop_reason !== 'end_turn') {
    throw new Error(`Claude stopped early (${reply.stop_reason}) drafting ${version}`);
  }
  const text = reply.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text ?? '')
    .join('');
  if (!text.trim()) throw new Error(`Claude returned empty notes for ${version}`);
  return cleanReply(text);
}

/**
 * The changelog file for a release: its frontmatter, then the notes.
 * @param {string} version
 * @param {string} date YYYY-MM-DD
 * @param {string} notes
 * @returns {string}
 */
export function notesFile(version, date, notes) {
  return `---\nversion: ${version}\ndate: ${date}\n---\n\n${notes.trim()}\n`;
}
