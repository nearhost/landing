// Flags wording in drafted notes that shouldn't reach the changelog page. A match is for Ed to
// check in the pull request; it doesn't fail the run.

/** @typedef {{ line: number, rule: string, match: string }} Finding */

/** @type {[rule: string, pattern: RegExp][]} */
const rules = [
  ['pr-number', /#\d+/],
  // Seven or more hex characters with at least one digit, so words like "defaced" pass.
  ['hash', /\b(?=[0-9a-f]*\d)[0-9a-f]{7,40}\b/],
  ['dash', /[—–]/],
  ['plan-label', /\b(stage \d+|plan \d+|task \d+|Track [AB]|sub-project|milestone)\b/i],
  ['ai', /\bAI\b/],
  ['vendor', /\b(Cloudflare|GitHub Actions|GitHub Pages|cubic|Snyk|Azure|goreleaser)\b/i],
  ['html', /<[a-z][\w-]*(?=[\s>/]|$)/i],
  // The page adds the one link a release needs; Astro would turn a bare URL into another.
  ['link', /\]\(|https?:\/\//],
];

/**
 * @param {string} notes
 * @returns {Finding[]}
 */
export function scanNotes(notes) {
  /** @type {Finding[]} */
  const findings = [];
  notes.split('\n').forEach((text, index) => {
    // Code formatting shows a tag as text, so the html rule reads the line without code spans.
    const prose = text.replace(/(`+)[\s\S]*?\1/g, '');
    for (const [rule, pattern] of rules) {
      const match = pattern.exec(rule === 'html' ? prose : text)?.[0];
      if (match) findings.push({ line: index + 1, rule, match });
    }
  });
  return findings;
}
