// Checks the built site for things a green build can still get wrong.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { agentNote } from '../src/lib/markdown-twin.mjs';
import { moves } from '../src/lib/coding-agents-redirect.mjs';
import { compareVersions, hasChangelog, releaseUrl } from '../src/lib/changelog.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const failures = [];
// SITE_BASE is the PR-preview prefix; src/lib/base-links.mjs puts it on links.
const base = (process.env.SITE_BASE || '/').replace(/\/?$/, '/');

function check(condition, message) {
  if (!condition) failures.push(message);
}

/** Text escaped for use inside a RegExp. */
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

function filesMatching(dir, extensions) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return filesMatching(path, extensions);
    return extensions.some((ext) => name.endsWith(ext)) ? [path] : [];
  });
}

function htmlFiles(dir) {
  return filesMatching(dir, ['.html']);
}

function textFiles(dir) {
  return filesMatching(dir, ['.html', '.css', '.js', '.mjs', '.json', '.txt', '.xml', '.svg']);
}

/** The nodes of a JSON-LD @graph, or none when it does not parse. */
function graphNodes(json) {
  try {
    const graph = JSON.parse(json)['@graph'];
    return Array.isArray(graph) ? graph : [];
  } catch {
    return [];
  }
}

check(existsSync(dist), 'verify-dist: dist/ does not exist; run the build first');
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}

// 1. Domain and installer ship with the site.
check(existsSync(join(dist, 'CNAME')), 'dist/CNAME is missing');
if (existsSync(join(dist, 'CNAME'))) {
  check(
    readFileSync(join(dist, 'CNAME'), 'utf8').trim() === 'nearhost.dev',
    'dist/CNAME must contain nearhost.dev',
  );
}
check(existsSync(join(dist, 'install.sh')), 'dist/install.sh is missing');
if (existsSync(join(dist, 'install.sh'))) {
  check(
    readFileSync(join(dist, 'install.sh'), 'utf8').startsWith('#!/bin/sh'),
    'install.sh must start with #!/bin/sh',
  );
}
check(existsSync(join(dist, 'install.ps1')), 'dist/install.ps1 is missing');
if (existsSync(join(dist, 'install.ps1'))) {
  const ps1 = readFileSync(join(dist, 'install.ps1'), 'utf8');
  check(ps1.startsWith('# Nearhost installer for Windows.'), 'install.ps1 lost its header');
  // Windows PowerShell 5.1 reads a script without a BOM as ANSI, so it has to stay ASCII.
  check(!/[^\t\n\r -~]/.test(ps1), 'install.ps1 must be plain ASCII');
}

// 2. Every page has its own social card, present and the right size.
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
for (const file of htmlFiles(dist)) {
  const html = readFileSync(file, 'utf8');
  // Redirect pages and the 404 page carry no card.
  if (/http-equiv="refresh"/.test(html) || file.endsWith('404.html')) continue;
  const image = html.match(/<meta property="og:image" content="([^"]*)"/)?.[1];
  if (!image) {
    failures.push(`${file} has no og:image`);
    continue;
  }
  const path = join(dist, new URL(image).pathname.slice(base.length));
  if (!existsSync(path)) {
    failures.push(`${file} points og:image at ${image}, which is not in dist/`);
    continue;
  }
  const png = readFileSync(path);
  if (png.length < 24 || !png.subarray(0, 8).equals(pngSignature)) {
    failures.push(`${image} is not a PNG`);
    continue;
  }
  const size = `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
  check(size === '1200x630', `${image} is ${size}, expected 1200x630`);
}

// 3. No third-party font requests anywhere in dist/.
const pages = htmlFiles(dist);
check(pages.length > 0, 'no HTML files in dist/');
for (const file of textFiles(dist)) {
  const text = readFileSync(file, 'utf8');
  check(!/fonts\.(googleapis|gstatic)\.com/.test(text), `${file} references Google Fonts`);
}

// 4. Landing page essentials.
const index = join(dist, 'index.html');
check(existsSync(index), 'dist/index.html is missing');
if (existsSync(index)) {
  const html = readFileSync(index, 'utf8');
  check(
    /Run it anywhere\.\s*<br[^>]*>\s*Open it\s*<span[^>]*>here<\/span>\./.test(html),
    'landing headline is missing or changed',
  );
  check(
    /data-version[^>]*>(v\d+\.\d+\.\d+[^<]*|latest)</.test(html),
    'footer version is neither a tag nor "latest"',
  );
  // The prompt mark: a chevron and a dot, never the old arch.
  const chevron = 'M13 17l15 15-15 15';
  const favicon = join(dist, 'favicon.svg');
  const faviconSvg = existsSync(favicon) ? readFileSync(favicon, 'utf8') : '';
  check(faviconSvg.includes(chevron), 'dist/favicon.svg must draw the prompt chevron');
  check(
    !faviconSvg.includes('a18 18') && !faviconSvg.includes('a14 14'),
    'dist/favicon.svg still draws the arch',
  );
  check(html.includes(chevron), 'the landing page mark must draw the prompt chevron');
  check(!html.includes('a18 18'), 'the landing page still draws the arch mark');
  check(existsSync(join(dist, 'logo.png')), 'dist/logo.png is missing');
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  const nodes = graphNodes(ld);
  const types = nodes.map((node) => node['@type']);
  check(
    ['SoftwareApplication', 'SoftwareSourceCode', 'Organization', 'Person', 'WebSite'].every(
      (type) => types.includes(type),
    ),
    `landing page JSON-LD must describe the app, its source, maker and site; found ${types}`,
  );
  check(
    nodes.find((node) => node['@type'] === 'SoftwareApplication')?.name === 'Nearhost',
    'landing page SoftwareApplication must be named Nearhost',
  );
  const faq = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((m) => {
      try {
        return JSON.parse(m[1]);
      } catch {
        return undefined;
      }
    })
    .find((data) => data?.['@type'] === 'FAQPage');
  check(faq?.mainEntity?.length > 0, 'landing page must carry FAQPage JSON-LD with questions');
  // Compare text, not markup, so entities such as &#39; in a heading still match.
  const decode = (text) =>
    text
      .replace(/<[^>]*>/g, '')
      .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
      .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&');
  const headings = [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((m) => decode(m[1]).trim());
  for (const question of faq?.mainEntity ?? []) {
    check(headings.includes(question.name), `FAQ "${question.name}" is not on the page`);
  }
  check(
    headings.includes('Can I use Nearhost from a tablet or phone?'),
    'the FAQ must answer whether Nearhost works from a tablet or phone',
  );
  check(
    /<meta name="description" content="[^"]*tablet or phone/.test(html),
    'the home page description must mention a tablet or phone',
  );
  // Both demos hold sample data that must not be quoted as real.
  check(
    /<div class="(?:[^"]*\s)?frame(?:\s[^"]*)?"[^>]*\sdata-nosnippet[\s=>]/.test(html) &&
      /<div class="(?:[^"]*\s)?stage(?:\s[^"]*)?"[^>]*\sdata-nosnippet[\s=>]/.test(html),
    'the interface demo and the agent demo must carry data-nosnippet',
  );
  // The nav menu, the copy button and the interface demo.
  const components = new Set([...html.matchAll(/component-url="([^"]*)"/g)].map((m) => m[1]));
  check(
    components.size === 3,
    `landing page must hydrate exactly three island components, found ${components.size}`,
  );
  const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
  check(
    !/[A-Za-z.]<(code|span)[^>]*>\w/.test(main) && !/<\/(code|span)>[A-Za-z]/.test(main),
    'landing copy has words glued to an inline element',
  );
  const at = (re) => html.search(re);
  // Each anchor must be found, so a missing one fails rather than passing as -1.
  // Problem, then how to set it up, the demo to try it, what agents add and the tools it works with.
  const order = [
    /Your browser is on this one\./,
    /id="how"/,
    /id="demo"/,
    /id="agents"/,
    /id="tools"/,
  ].map(at);
  check(
    order.every((pos, i) => pos >= 0 && (i === 0 || order[i - 1] < pos)),
    'sections must run problem, steps, demo, agents, works with',
  );
  check(
    /id="demo"[\s\S]*?<h2[^>]*>Try the terminal app\.<\/h2>/.test(html),
    'the demo needs its heading',
  );
  check(/<nav[\s\S]*?href="#agents"[\s\S]*?<\/nav>/.test(html), 'the nav must link to #agents');
  // The hero shows the terminal app and the web app on three devices; the mock text is not
  // quotable.
  const devices = [...html.matchAll(/<[^>]+data-device="(laptop|tablet|phone)"[^>]*>/g)];
  check(
    devices.length >= 3 &&
      ['laptop', 'tablet', 'phone'].every((d) => devices.some((m) => m[1] === d)),
    'hero must show the laptop, tablet and phone',
  );
  check(
    devices.every((m) => /role="img"/.test(m[0]) && /aria-label="[^"]{20,}"/.test(m[0])),
    'each hero device needs role="img" and an aria-label',
  );
  // The caption stays quotable, so data-nosnippet sits on the two device groups, not the figure.
  check(
    /<figure[^>]*\sdata-hero-devices[\s=>]/.test(html) &&
      !/<figure[^>]*data-hero-devices[^>]*data-nosnippet/.test(html) &&
      /<div class="(?:[^"]*\s)?desk(?:\s[^"]*)?"[^>]*\sdata-nosnippet[\s=>]/.test(html) &&
      /<div class="(?:[^"]*\s)?desk-small(?:\s[^"]*)?"[^>]*\sdata-nosnippet[\s=>]/.test(html),
    'both hero device groups must be data-nosnippet, with the caption left quotable',
  );
  check(
    /from the web app on your tablet and phone/.test(html),
    'hero paragraph must name the web app',
  );
  const agents = html.match(/<section id="agents"[\s\S]*?<\/section>/)?.[0] ?? '';
  const tabs = [...agents.matchAll(/role="tab"[^>]*aria-controls="agents-(\w+)"/g)].map(
    (m) => m[1],
  );
  const panels = [...agents.matchAll(/role="tabpanel"[^>]*id="agents-(\w+)"/g)].map((m) => m[1]);
  check(
    tabs.length >= 1 && tabs.join() === panels.join(),
    `agent tabs ${tabs} must match panels ${panels}`,
  );
  check(
    !/Claude|Codex|Qwen|Cursor|Gemini|Copilot/.test(
      agents.match(/role="tablist"[\s\S]*?<\/div>/)?.[0] ?? '',
    ),
    'scene selectors must not name an agent',
  );
  check(
    decode(agents).includes('Nothing is added, forwarded or opened until you say yes in Nearhost.'),
    'agents facts copy changed',
  );
  check(
    agents.includes('npx skills add nearhost/nearhost -g'),
    'the skill install command is missing',
  );
  check(tabs.includes('codex'), 'the Codex scene is missing');
  check(tabs.includes('qwen'), 'the Qwen Code scene is missing');
  // 0.17 adds a fourth scene: an agent on one server opens an app running on another.
  const tabCount = [...agents.matchAll(/role="tab"/g)].length;
  check(tabCount === 4, `the agent gallery must have exactly 4 scene tabs, found ${tabCount}`);
  check(
    ['Preview another machine', 'New in 0.16', '--on apollo'].every((text) =>
      decode(agents).includes(text),
    ),
    'the previews-from-another-machine scene is missing',
  );
  check(
    decode(agents.match(/<div class="intro[\s"][\s\S]*?<\/div>/)?.[0] ?? '')
      .replace(/\s+/g, ' ')
      .includes('on your laptop or tablet'),
    'the gallery intro must say "on your laptop or tablet"',
  );
  check(
    decode(agents).includes(
      'An agent on mini wants to show docs/plans/2026-10-28-checkout.md (plan)',
    ) &&
      decode(agents).includes(
        'Nearhost will serve files in /home/ecs/code/myapp, except dotfiles.',
      ),
    'the documents prompt text changed',
  );
  // The Codex and Qwen prompts offer y and n only, as the real ones do.
  const keyLines = [...agents.matchAll(/<span class="key[^>]*>y<\/span>[^\n]*?<\/div>/g)].map(
    (m) => m[0],
  );
  check(
    keyLines.length >= 2 && keyLines.every((line) => !line.includes('esc')),
    'a Codex or Qwen prompt shows an esc key',
  );
  // Every scene's caption link reaches a page, and the heading it names, as section 9 resolves
  // links.
  const tourJson = agents.match(/data-tour="([^"]*)"/)?.[1];
  let tour = [];
  try {
    tour = JSON.parse(decode(tourJson ?? ''));
  } catch {
    failures.push('the agent gallery has no parseable data-tour scene list');
  }
  check(
    tour.length === tabs.length,
    `data-tour lists ${tour.length} scenes for ${tabs.length} tabs`,
  );
  for (const scene of tour) {
    const href = scene.link?.href ?? '';
    const url = new URL(href, new URL(base + 'index.html', 'https://nearhost.dev'));
    const path = decodeURIComponent(url.pathname.slice(base.length));
    const target = join(dist, path, path === '' || path.endsWith('/') ? 'index.html' : '');
    if (
      url.origin !== 'https://nearhost.dev' ||
      !url.pathname.startsWith(base) ||
      !target.startsWith(dist) ||
      !existsSync(target) ||
      statSync(target).isDirectory()
    ) {
      failures.push(`the ${scene.id} scene links to ${href}, which is not in dist/`);
      continue;
    }
    const fragment = decodeURIComponent(url.hash.slice(1));
    check(
      !fragment || readFileSync(target, 'utf8').includes(`id="${fragment}"`),
      `the ${scene.id} scene links to ${href}, but ${relative(dist, target)} has no id="${fragment}"`,
    );
  }
  check(
    decode(agents).includes(
      'An agent on mini wants to open port 5173 on this laptop (browser preview).',
    ),
    'the passthrough prompt text changed',
  );
  // 0.17 names real tools: a section after the gallery, before the interface demo, linking the
  // four new guides. Its two tool pictures are decoration and must not be quoted.
  const tools = html.match(/<section[^>]*id="tools"[\s\S]*?<\/section>/)?.[0] ?? '';
  check(tools !== '', 'the works-with section (id="tools") is missing');
  check(
    decode(tools).includes('Works with the tools you already run.'),
    'the works-with heading is missing or changed',
  );
  for (const slug of [
    'ios-simulator-from-another-mac',
    'esp32-boards-in-the-browser',
    'review-claude-code-plans',
    'agent-browser-previews',
  ]) {
    check(
      tools.includes(`href="${base}docs/guides/${slug}/"`),
      `the works-with section must link the ${slug} guide`,
    );
  }
  const shots = [...tools.matchAll(/<[^>]+data-tool-shot[^>]*>/g)].map((m) => m[0]);
  check(
    shots.length === 2 && shots.every((tag) => /data-nosnippet/.test(tag)),
    `the two tool illustrations must be data-nosnippet, found ${shots.length} marked`,
  );
}

// 5. The docs entry point exists, and every docs page is a dated technical article.
check(
  existsSync(join(dist, 'docs', 'getting-started', 'install', 'index.html')),
  'docs install page is missing',
);
for (const file of htmlFiles(join(dist, 'docs'))) {
  const html = readFileSync(file, 'utf8');
  if (/http-equiv="refresh"/.test(html)) continue;
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  const article = graphNodes(ld).find((node) => node['@type'] === 'TechArticle');
  check(article, `${file} must carry TechArticle JSON-LD`);
  check(
    /^\d{4}-\d{2}-\d{2}T/.test(article?.dateModified ?? ''),
    `${file} TechArticle must have a dateModified`,
  );
}

// 6. Every provider guide says which Nearhost it needs and when it was checked.
const guidesDir = join(dist, 'docs', 'guides');
const guides = existsSync(guidesDir)
  ? readdirSync(guidesDir)
      .filter((name) => name.endsWith('-sign-in'))
      .map((name) => join(guidesDir, name, 'index.html'))
      .filter((file) => existsSync(file))
  : [];
check(guides.length > 0, 'no sign-in guides in dist/docs/guides/');
for (const file of guides) {
  const html = readFileSync(file, 'utf8');
  const note = html.match(/<aside aria-label="Checked against"[\s\S]*?<\/aside>/)?.[0] ?? '';
  check(
    /\d{4}-\d{2}-\d{2}/.test(note),
    `${file} must have a "Checked against" note with a YYYY-MM-DD date`,
  );
  check(
    /Needs Nearhost \d+\.\d+\.\d+ or later/.test(html.replace(/<[^>]*>/g, '')),
    `${file} must say "Needs Nearhost X.Y.Z or later"`,
  );
}

// The sitemap's docs pages, which sections 7 and 11 check against.
const sitemapFile = join(dist, 'sitemap-0.xml');
const siteRoot = `https://nearhost.dev${base}`;
const docsPaths = existsSync(sitemapFile)
  ? [...readFileSync(sitemapFile, 'utf8').matchAll(/<loc>([^<]*)<\/loc>/g)]
      .map((m) => new URL(m[1]).pathname.slice(base.length))
      .filter((path) => path.startsWith('docs/') && path !== 'docs/')
      .map((path) => path.replace(/\/$/, ''))
  : [];

// 7. The llms.txt files for AI assistants exist and carry no page chrome.
for (const name of ['llms.txt', 'llms-full.txt', 'llms-small.txt']) {
  const file = join(dist, name);
  check(existsSync(file), `dist/${name} is missing`);
  if (!existsSync(file)) continue;
  const text = readFileSync(file, 'utf8');
  check(/^(<SYSTEM>.*<\/SYSTEM>\s*)?# /.test(text), `dist/${name} must start with a heading`);
  check(!text.includes('Section titled'), `dist/${name} contains heading anchor text`);
  check(
    !text.includes('use-a-coding-agent'),
    `dist/${name} mentions the old coding agent page, which only redirects`,
  );
  if (name !== 'llms.txt') continue;
  // Agents read llms.txt whole, so it has to stay small, list every page and link the Markdown.
  check(text.length < 50_000, `dist/llms.txt is ${text.length} characters; keep it under 50,000`);
  for (const path of docsPaths) {
    check(text.includes(`](${siteRoot}${path}.md)`), `dist/llms.txt does not link ${path}.md`);
  }
  // Any link to a docs page on this site, other than its .md twin, is an HTML link.
  const htmlDocsLink = [...text.matchAll(/\]\(([^)\s]*)/g)].some(([, href]) => {
    const url = new URL(href, siteRoot);
    return url.href.startsWith(`${siteRoot}docs/`) && !url.pathname.endsWith('.md');
  });
  check(!htmlDocsLink, 'dist/llms.txt links a docs HTML page');
  // The index has to follow the sidebar, so an agent reads the pages in the order a person would.
  const sidebarHtml = readFileSync(
    join(dist, 'docs', 'getting-started', 'install', 'index.html'),
    'utf8',
  );
  const nav = sidebarHtml.match(/<nav[^>]*aria-label="Main"[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? '';
  const sidebarOrder = [...nav.matchAll(/href="([^"]*\/docs\/[^"]*)"/g)].map((m) =>
    m[1].slice(base.length).replace(/\/$/, ''),
  );
  const docsSection = text.slice(text.indexOf('\n## '));
  const twinOrder = [...docsSection.matchAll(/\]\(([^)]*?)\.md\)/g)]
    .map((m) => m[1].slice(siteRoot.length))
    .filter((path) => path.startsWith('docs/'));
  check(sidebarOrder.length > 0, 'the built sidebar has no docs links to compare with llms.txt');
  check(
    twinOrder.join('\n') === sidebarOrder.join('\n'),
    `dist/llms.txt lists pages in a different order from the sidebar:\n  llms.txt: ${twinOrder.join(', ')}\n  sidebar:  ${sidebarOrder.join(', ')}`,
  );
}

// 8. Every sitemap entry carries the date its page last changed.
check(existsSync(sitemapFile), 'dist/sitemap-0.xml is missing');
if (existsSync(sitemapFile)) {
  const xml = readFileSync(sitemapFile, 'utf8');
  const entries = xml.match(/<url>/g)?.length ?? 0;
  const dated = xml.match(/<lastmod>\d{4}-\d{2}-\d{2}T[^<]*<\/lastmod>/g)?.length ?? 0;
  check(entries > 0, 'dist/sitemap-0.xml has no entries');
  check(dated === entries, `dist/sitemap-0.xml dates ${dated} of ${entries} entries`);
}

// 9. Every internal link in every page resolves to a file in dist/.
// Links are resolved the way a browser would, against the page's own URL on the site's origin.
// Absolute links to the site point at production, which has no base, unless they carry this
// build's base, as the links to a page's own Markdown twin do on a PR preview.
const origin = 'https://nearhost.dev';
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const page = new URL(base + relative(dist, file).split(sep).join('/'), origin);
  const hrefs = new Set(
    [...html.matchAll(/<a\s[^>]*?href=(?:"([^"]*)"|'([^']*)')/gi)].map((m) => m[1] ?? m[2]),
  );
  for (const href of hrefs) {
    if (href.startsWith('#')) {
      // A link within the page: its anchor must be on the page.
      let fragment;
      try {
        fragment = decodeURIComponent(href.slice(1));
      } catch {
        failures.push(`${file} links to ${href}, which is not a valid URL fragment`);
        continue;
      }
      if (fragment && !html.includes(`id="${fragment}"`)) {
        failures.push(`${file} links to ${href}, but the page has no #${fragment}`);
      }
      continue;
    }
    const absolute = /^[a-z][a-z\d+.-]*:/i.test(href) || href.startsWith('//');
    if (!absolute && base !== '/' && href.startsWith('/') && !href.startsWith(base)) {
      failures.push(`${file} links to ${href}, which skips the site base ${base}`);
      continue;
    }
    let path;
    let fragment;
    try {
      const url = new URL(href, page);
      // Other schemes and other hosts.
      if (url.origin !== origin) continue;
      const prefix = absolute && !url.pathname.startsWith(base) ? '/' : base;
      if (!url.pathname.startsWith(prefix)) {
        failures.push(`${file} links to ${href}, which is outside the site base ${base}`);
        continue;
      }
      path = decodeURIComponent(url.pathname.slice(prefix.length));
      fragment = decodeURIComponent(url.hash.slice(1));
    } catch {
      failures.push(`${file} links to ${href}, which is not a valid URL path`);
      continue;
    }
    const target =
      path === '' || path.endsWith('/') ? join(dist, path, 'index.html') : join(dist, path);
    if (!target.startsWith(dist)) {
      failures.push(`${file} links to ${href}, which is outside dist/`);
    } else if (!existsSync(target)) {
      failures.push(`${file} links to ${href}, which is not in dist/`);
    } else if (statSync(target).isDirectory()) {
      failures.push(`${file} links to ${href}, a directory; end the link with a slash`);
    } else if (
      fragment &&
      target.endsWith('.html') &&
      !readFileSync(target, 'utf8').includes(`id="${fragment}"`)
    ) {
      failures.push(`${file} links to ${href}, but the page has no #${fragment}`);
    }
  }
}

// 10. The old coding agent page still sends readers to the right place.
// Every target in the anchor map exists in the build, with its anchor.
const oldPage = join(dist, 'docs/getting-started/use-a-coding-agent/index.html');
for (const [anchor, target] of Object.entries(moves)) {
  const [targetPath, fragment] = target.split('#');
  const label = anchor ? `#${anchor}` : 'no anchor';
  const file = join(dist, targetPath, 'index.html');
  if (!existsSync(file)) {
    failures.push(`old coding agent page: ${label} points at ${target}, which is not in dist/`);
  } else if (fragment && !readFileSync(file, 'utf8').includes(`id="${fragment}"`)) {
    failures.push(
      `old coding agent page: ${label} points at ${target}, but the page has no #${fragment}`,
    );
  }
}
if (!existsSync(oldPage)) {
  failures.push('the old coding agent page is not in dist/');
} else {
  const html = readFileSync(oldPage, 'utf8');
  check(html.includes('noindex'), 'the old coding agent page is missing noindex');
  check(
    html.includes('http-equiv="refresh"'),
    'the old coding agent page is missing its meta refresh',
  );
  check(
    html.includes(`href="${base}docs/coding-agents/"`),
    'the old coding agent page does not link to the overview',
  );
  // The redirect script, inline or bundled, carries the base as a string.
  const scripts = [...html.matchAll(/<script\b([^>]*)>([^<]*)<\/script>/gi)]
    .map(([, attrs, body]) => {
      const src = attrs.match(/\ssrc="([^"]+)"/)?.[1];
      const file = src && join(dist, src.slice(base.length));
      return src ? (file && existsSync(file) ? readFileSync(file, 'utf8') : '') : body;
    })
    .filter((script) => script.includes('location.replace'));
  check(
    scripts.some((script) => new RegExp(`[\`'"]${escapeRegExp(base)}[\`'"]`).test(script)),
    'the old coding agent page does not redirect through the site base',
  );
}
// Section 8 fails when the sitemap is missing.
const sitemap = join(dist, 'sitemap-0.xml');
if (existsSync(sitemap)) {
  check(
    !readFileSync(sitemap, 'utf8').includes('use-a-coding-agent'),
    'sitemap-0.xml lists the old coding agent page',
  );
}
// Nothing else links to the old URL.
for (const file of pages) {
  if (file === oldPage) continue;
  const html = readFileSync(file, 'utf8');
  if (/<a\s[^>]*?href=["'][^"']*use-a-coding-agent/i.test(html)) {
    failures.push(`${file} links to the old coding agent page`);
  }
}

// 11. Every docs page has a Markdown twin, at both paths, with the agent note and no Starlight syntax.
check(docsPaths.length > 0, 'the sitemap lists no docs pages to check for twins');
for (const path of docsPaths) {
  const flat = join(dist, `${path}.md`);
  const nested = join(dist, path, 'index.md');
  if (!existsSync(flat) || !existsSync(nested)) {
    failures.push(`missing twin for ${path}: needs ${path}.md and ${path}/index.md`);
    continue;
  }
  const twin = readFileSync(flat, 'utf8');
  check(twin === readFileSync(nested, 'utf8'), `${path}: the twin differs between its two paths`);
  check(twin.startsWith('# '), `${path}.md must start with a heading`);
  check(
    twin.split('\n').includes(`> ${agentNote(siteRoot)}`),
    `${path}.md lacks the exact agent note line`,
  );
  check(!/^:::/m.test(twin), `${path}.md contains a Starlight directive`);
  check(!twin.includes('](/'), `${path}.md contains a root-relative link`);
  check(
    !twin.includes('<nav') && !twin.includes('Skip to content'),
    `${path}.md contains page chrome`,
  );
  const htmlFile = join(dist, path, 'index.html');
  const html = existsSync(htmlFile) ? readFileSync(htmlFile, 'utf8') : '';
  check(
    new RegExp(
      `<link\\b(?=[^>]*rel="alternate")(?=[^>]*type="text/markdown")[^>]*href="${escapeRegExp(`${siteRoot}${path}.md`)}"`,
    ).test(html),
    `${path}/index.html lacks the alternate link to ${siteRoot}${path}.md`,
  );
}

// 12. Every docs page and the home page tell agents where the index is, without showing it to people.
const decodeEntities = (text) =>
  text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
const noteElements = (html) => [
  ...html.matchAll(/<p\b[^>]*\bdata-agent-note\b[^>]*>([\s\S]*?)<\/p>/g),
];
// The index of the note in the page, or -1 after recording why it is missing or wrong.
const checkNote = (name, html) => {
  const notes = noteElements(html);
  if (notes.length !== 1) {
    failures.push(`${name} needs exactly one data-agent-note paragraph, has ${notes.length}`);
    return -1;
  }
  const [{ 0: element, 1: inner, index }] = notes;
  const tag = element.slice(0, element.indexOf('>') + 1);
  check(/class="[^"]*\bsr-only\b/.test(tag), `${name}: the agent note is not hidden with sr-only`);
  check(
    !/(?<![-\w])hidden(?![-\w])|display:\s*none|visibility:\s*hidden/i.test(tag),
    `${name}: the agent note must not use hidden, display:none or visibility:hidden`,
  );
  check(
    decodeEntities(inner).trim() === agentNote(siteRoot),
    `${name}: the agent note text differs from agentNote(${siteRoot})`,
  );
  return index;
};
for (const path of docsPaths) {
  const htmlFile = join(dist, path, 'index.html');
  const html = existsSync(htmlFile) ? readFileSync(htmlFile, 'utf8') : '';
  const index = checkNote(`${path}/index.html`, html);
  if (index === -1) continue;
  const content = html.indexOf('<div class="sl-markdown-content');
  check(content !== -1, `${path}/index.html has no sl-markdown-content to place the note against`);
  check(content === -1 || index < content, `${path}: the agent note comes after the page content`);
  // The Copy as Markdown menu server-renders a plain link to the twin, for readers without JS.
  const twin = escapeRegExp(`${siteRoot}${path}.md`);
  check(
    new RegExp(
      `<[a-z]+\\b[^>]*\\bdata-markdown-menu\\b[^>]*>(?:\\s|<!--[^>]*-->)*<a\\b[^>]*\\bhref="${twin}"[^>]*>(?:\\s|<!--[^>]*-->)*View Markdown(?:\\s|<!--[^>]*-->)*</a>`,
    ).test(html),
    `${path}/index.html lacks the data-markdown-menu fallback link to ${siteRoot}${path}.md`,
  );
}
// The home page carries the note too, ahead of the hero, but has no twin and so no menu.
const homeFile = join(dist, 'index.html');
const home = existsSync(homeFile) ? readFileSync(homeFile, 'utf8') : '';
const homeNote = checkNote('index.html', home);
const hero = home.indexOf('<h1');
check(hero !== -1, 'index.html has no <h1> to place the note against');
check(
  homeNote === -1 || hero === -1 || homeNote < hero,
  'index.html: the agent note comes after the hero',
);
check(!home.includes('data-markdown-menu'), 'index.html must not carry the Markdown menu');
const notFound = join(dist, '404.html');
if (existsSync(notFound)) {
  const html = readFileSync(notFound, 'utf8');
  check(!html.includes('data-agent-note'), '404.html must not carry the agent note');
  check(!html.includes('data-markdown-menu'), '404.html must not carry the Markdown menu');
}

// The old lime-on-green palette is gone from everything the site ships.
const oldPalette =
  '#d6f26b #0f1210 #161a17 #1d221e #2a312b #ecefe8 #c5ccc6 #a4ada5 #818a82 #f4f5f1 #e6e9e0 #dde0d9 #1b1f1c #3e463f #5c645d #626b63 #4a6200'.split(
    ' ',
  );
for (const file of filesMatching(dist, ['.html', '.css', '.js', '.svg'])) {
  const text = readFileSync(file, 'utf8').toLowerCase();
  for (const hex of oldPalette) {
    check(!text.includes(hex), `${relative(dist, file)} still uses the old palette colour ${hex}`);
  }
}

// 13. The changelog exists exactly when there are release notes, newest release first.
const changelogPage = join(dist, 'docs', 'changelog', 'index.html');
const hasNotes = hasChangelog(fileURLToPath(new URL('../src/content/changelog/', import.meta.url)));
check(
  existsSync(changelogPage) === hasNotes,
  hasNotes
    ? 'src/content/changelog has notes, but dist/docs/changelog/index.html is missing'
    : 'src/content/changelog has no notes, but dist/docs/changelog/index.html exists',
);
for (const file of ['docs/changelog.md', 'og/docs/changelog.png']) {
  check(
    existsSync(join(dist, file)) === hasNotes,
    `dist/${file} ${hasNotes ? 'is missing' : 'exists without release notes'}`,
  );
}
if (existsSync(changelogPage)) {
  const html = readFileSync(changelogPage, 'utf8');
  check(
    (html.match(/<h1[\s>]/g) ?? []).length === 1,
    'the changelog page must have exactly one h1',
  );
  const titles = [...html.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => decodeEntities(m[1]));
  check(
    titles.length === 1 && titles[0] === "Changelog: what's new in each Nearhost release",
    `the changelog page needs one <title>, "Changelog: what's new in each Nearhost release"; found ${JSON.stringify(titles)}`,
  );
  const description = decodeEntities(
    html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '',
  );
  check(
    description.length > 0 && description.length <= 160,
    `the changelog description must be 1 to 160 characters, is ${description.length}`,
  );
  const sections = [...html.matchAll(/<section\b[^>]*\bid="([^"]*)"[^>]*>([\s\S]*?)<\/section>/g)];
  check(sections.length > 0, 'the changelog page has no release sections');
  const versions = [];
  for (const [, id, inner] of sections) {
    const match = id.match(/^v(\d+)-(\d+)-(\d+)$/);
    if (!match) {
      failures.push(`the changelog section id "${id}" is not v<major>-<minor>-<patch>`);
      continue;
    }
    const version = match.slice(1).join('.');
    versions.push(version);
    const links = inner.match(
      /href="https:\/\/github\.com\/nearhost\/nearhost\/releases\/tag\/v[^"]*"/g,
    );
    check(
      links?.length === 1 && links[0] === `href="${releaseUrl(version)}"`,
      `the changelog section ${id} needs one link to ${releaseUrl(version)}`,
    );
  }
  check(
    versions.every((version, i) => i === 0 || compareVersions(versions[i - 1], version) > 0),
    `the changelog sections are not newest first: ${versions.join(', ')}`,
  );
}

// The title glyph is the prompt mark, not the old arch.
if (existsSync(index)) {
  check(
    !readFileSync(index, 'utf8').includes('∩'),
    'dist/index.html still has the old arch glyph ∩',
  );
}

// 13. Each new guide exists, says which Nearhost it needs, and is listed in llms.txt.
const newGuides = [
  'ios-simulator-from-another-mac',
  'esp32-boards-in-the-browser',
  'review-claude-code-plans',
  'agent-browser-previews',
  'claude-code-localhost-url',
];
const llmsFile = join(dist, 'llms.txt');
const llmsText = existsSync(llmsFile) ? readFileSync(llmsFile, 'utf8') : '';
for (const slug of newGuides) {
  const file = join(dist, 'docs', 'guides', slug, 'index.html');
  check(existsSync(file), `docs/guides/${slug}/index.html is missing`);
  if (existsSync(file)) {
    const text = readFileSync(file, 'utf8').replace(/<[^>]*>/g, '');
    check(text.includes('Needs Nearhost'), `docs/guides/${slug} must say "Needs Nearhost"`);
  }
  check(llmsText.includes(`docs/guides/${slug}`), `llms.txt must link docs/guides/${slug}`);
}

if (failures.length) {
  console.error(
    `verify-dist: ${failures.length} failure(s)\n` + failures.map((f) => `  - ${f}`).join('\n'),
  );
  process.exit(1);
}
console.log(`verify-dist: ${pages.length} pages checked, all good`);
