/*
 * The docs, one page per chapter. Each product's manual is written as Markdown parts that
 * source/docs/<product>/index.md includes in order (scripts/include-markdown.js), and the parts
 * stay the one copy of the text. From the rendered manual this script makes:
 *
 *   /docs/<product>/                the landing page: what the docs are, the chapters, other formats
 *   /docs/<product>/<part>/         a page for each part, with the part's Markdown at <part>.md
 *   /docs/<product>/manual/         the whole manual on one page, for reading through and for the PDF
 *   /docs/<product>/manual.md       the whole manual in one Markdown file
 *   /docs/<product>/search.json     the search index: every chapter, section and passage
 *
 * A page of its own is a search result of its own: each chapter has its own title and description,
 * from the list of parts agents read, source/_md/docs/<product>.md. A link to a heading in another
 * chapter goes to that chapter's page, and so does a link anywhere on the site to /docs/<product>/#id.
 *
 * A chapter page has one h1, its title, and its sections are h2: a part that starts one level down
 * is moved up, and a part with several top-level headings is moved down under one with its name.
 * Heading ids do not change, so every link to a heading keeps working.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PRODUCTS = { machine: 'Machine', framework: 'Framework' };
const SOURCE = /^docs\/(machine|framework)\/index\.md$/;
const CHAPTER = /<!-- docs-chapter: ([\w-]+) -->([\s\S]*?)<!-- docs-chapter-end -->/g;
const INCLUDE = /^<!--\s*include:\s*([\w./-]+\.md)\s*-->[ \t]*$/gm;
// Search results cut a description after about 160 characters.
const DESCRIPTION_MAX = 160;
// The passages search finds, the outermost of them: a paragraph in a list item is the item's.
const PASSAGES = new Set(['p', 'li', 'tr', 'blockquote', 'pre', 'dt', 'dd']);
// Tags whose text runs into the next cell's or line's without one.
const SPACED = new Set(['td', 'th', 'li', 'p', 'br', 'dt', 'dd']);
// A group on the landing page, by its name in the list of parts; a group named null is left off.
const GROUP_NAMES = { 'The rest of the docs, in page order': 'Guides', Optional: null };
// The PDF manuals are files of a GitHub release, replaced when they are printed again
// (tools/docs_pdf.py --publish), so the site's repository does not keep each one.
const PDF_URL = 'https://github.com/testflows/TestFlows-WebSite/releases/download/docs/';

const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const decodeEntities = (text) => text.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (match, code) => {
  if (code[0] === '#') return String.fromCodePoint(code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10));
  return ENTITIES[code] !== undefined ? ENTITIES[code] : match;
});
const clean = (text) => text.replace(/\s+/g, ' ').trim();
const textOf = (html) => clean(decodeEntities(html.replace(/<[^>]*>/g, '')));

// --- The list of parts agents read: each chapter's title, description and group ---------------

function readParts(product) {
  const file = path.join(hexo.source_dir, '_md', 'docs', `${product}.md`);
  const parts = new Map();
  if (!fs.existsSync(file)) return parts;
  let group = null;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const heading = line.match(/^##\s+(.+?)\s*$/);
    if (heading) { group = heading[1]; continue; }
    const item = line.match(/^- \[([^\]]+)\]\(https:\/\/testflows\.com\/docs\/[\w-]+\/([\w-]+)\.md\):\s*(.+?)\s*$/);
    if (item) parts.set(item[2], { group, title: item[1], description: item[3] });
  }
  return parts;
}

// A description that fits in a search result: whole as written when it fits, else cut at a word.
function shortDescription(text) {
  const plain = clean(text.replace(/`([^`]*)`/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'));
  if (plain.length <= DESCRIPTION_MAX) return plain;
  const cut = plain.slice(0, DESCRIPTION_MAX - 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.]+$/, '') + '…';
}

// --- A chapter's headings ---------------------------------------------------------------------

function headingsOf(html) {
  return [...html.matchAll(/<h([1-6])\b[^>]*?\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)]
    .map((m) => ({ level: Number(m[1]), id: m[2], text: textOf(m[3]) }));
}

function shiftHeadings(html, by) {
  return html.replace(/<(\/?)h([1-6])(?=[\s>])/g, (match, slash, level) =>
    `<${slash}h${Math.min(6, Math.max(1, Number(level) + by))}`);
}

// One h1, the chapter's title, with the sections under it.
function oneTitle(html, name, title) {
  const levels = headingsOf(html).map((h) => h.level);
  if (!levels.length) return html;
  const top = Math.min(...levels);
  if (top > 1) html = shiftHeadings(html, 1 - top);
  if (headingsOf(html).filter((h) => h.level === 1).length === 1) return html;
  const ids = new Set(headingsOf(html).map((h) => h.id));
  const id = ids.has(name) ? `${name}-chapter` : name;
  return `<h1 id="${id}"><a href="#${id}" class="headerlink" title="${escapeHtml(title)}"></a>${escapeHtml(title)}</h1>\n`
    + shiftHeadings(html, 1);
}

// --- Links between chapters ----------------------------------------------------------------------

const decodeFragment = (fragment) => { try { return decodeURIComponent(fragment); } catch (err) { return fragment; } };

// Every id on the chapter pages, and the chapter it is on.
function anchorsOf(chapters) {
  const anchors = new Map();
  for (const chapter of chapters) {
    for (const m of chapter.html.matchAll(/\sid="([^"]+)"/g)) {
      if (!anchors.has(m[1])) anchors.set(m[1], chapter.name);
    }
  }
  return anchors;
}

// A link to a heading in another chapter goes to that chapter's page.
function linkChapters(chapter, anchors, base) {
  const own = new Set([...chapter.html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  return chapter.html.replace(/href="#([^"]+)"/g, (match, fragment) => {
    const id = decodeFragment(fragment);
    if (own.has(id) || own.has(fragment)) return match;
    const at = anchors.get(id) || anchors.get(fragment);
    return at ? `href="${base}${at}/#${fragment}"` : match;
  });
}

// --- The pages' parts ---------------------------------------------------------------------------

const chapterUrl = (product, name) => `/docs/${product}/${name}/`;

// The Contents: every chapter, and the sections of the one being read under it. The chapter being
// read links to its title, so the Contents can mark it as the reader scrolls (js/docs-onpage.js).
function contents(docs, current) {
  const items = docs.chapters.map((chapter, index) => {
    const here = index === current;
    const href = here ? `#${chapter.titleId}` : chapterUrl(docs.product, chapter.name);
    const sections = here && chapter.sections.length
      ? `<ol class="toc-child">${chapter.sections.map((s) =>
        `<li class="toc-item toc-level-2"><a class="toc-link" href="#${encodeURI(s.id)}"><span class="toc-text">${escapeHtml(s.text)}</span></a></li>`).join('')}</ol>`
      : '';
    return `<li class="toc-item toc-level-1${here ? ' is-chapter' : ''}"><a class="toc-link" href="${href}"${here ? ' aria-current="page"' : ''}>`
      + `<span class="toc-text">${escapeHtml(chapter.title)}</span></a>${sections}</li>`;
  });
  return `<ol class="toc">${items.join('')}</ol>`;
}

function chapterNav(docs, index) {
  const link = (chapter, label, side) => chapter
    ? `<a class="docs-chapter-link docs-chapter-${side}" href="${chapterUrl(docs.product, chapter.name)}">`
      + `<span class="docs-chapter-label">${label}</span><span class="docs-chapter-title">${escapeHtml(chapter.title)}</span></a>`
    : '';
  const links = link(docs.chapters[index - 1], 'Previous', 'prev') + link(docs.chapters[index + 1], 'Next', 'next');
  return links ? `\n<nav class="docs-chapter-nav" aria-label="Chapters">${links}</nav>` : '';
}

// The notes after the last part, such as a trademark's, go on each chapter that names the mark.
function notesFor(docs, html) {
  return docs.notes.filter((note) => note.marks.some((mark) => textOf(html).includes(mark)))
    .map((note) => note.html).join('\n');
}

// The other formats, under the buttons at the top of the landing page.
function formats(docs) {
  const base = `/docs/${docs.product}/`;
  return `<p class="docs-formats"><span class="docs-formats-label">Other formats</span>`
    + `<a href="${PDF_URL}${docs.pdf}">PDF</a> for offline reading and print, `
    + `<a href="${base}manual/">one page</a> to read it all in the browser, and `
    + `<a href="${base}manual.md">Markdown</a> for agents: the whole manual in one file, `
    + `or <a href="/docs/${docs.product}.md">a file for each chapter</a>.</p>`;
}

function landing(docs, page) {
  const groups = [];
  for (const chapter of docs.chapters) {
    const name = chapter.group in GROUP_NAMES ? GROUP_NAMES[chapter.group] : chapter.group;
    if (name === null) continue;
    let group = groups[groups.length - 1];
    if (!group || group.name !== name) groups.push(group = { name, chapters: [] });
    group.chapters.push(chapter);
  }
  const slug = (text) => text.toLowerCase().replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');
  const start = docs.chapters.slice(0, 2).map((chapter, i) =>
    `<a class="docs-landing-btn${i === 0 ? ' is-primary' : ''}" href="${chapterUrl(docs.product, chapter.name)}">${escapeHtml(chapter.title)}</a>`).join('');
  const lists = groups.map((group) => `<h2 id="${slug(group.name || 'chapters')}">${escapeHtml(group.name || 'Chapters')}</h2>\n`
    + `<ol class="docs-landing-list">${group.chapters.map((chapter) =>
      `<li><a href="${chapterUrl(docs.product, chapter.name)}">${escapeHtml(chapter.title)}</a>`
      + `<p>${escapeHtml(chapter.summary)}</p></li>`).join('')}</ol>`).join('\n');
  return `<div class="docs-landing">\n<h1 id="${slug(docs.name)}-documentation">${escapeHtml(docs.name)} documentation</h1>\n`
    + `<p class="docs-landing-version">Version ${docs.version.id} <span>${docs.version.text}</span></p>\n`
    + (page.lead ? `<p class="docs-landing-lead">${escapeHtml(page.lead)}</p>\n` : '')
    + `<div class="docs-landing-start">${start}</div>\n${formats(docs)}\n${lists}\n`
    + docs.notes.map((note) => note.html).join('\n') + '\n</div>';
}

// --- The one-page manual, and the PDF printed from it ----------------------------------------------

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// The docs' version, as the Machine client's: YYYYMMDD-HHMM in UTC, the author time of the newest
// commit that changed the product's docs, its parts, index.md and its list of parts. The author time,
// so that amending a commit with its rebuilt pages keeps the version they show. It changes only when
// the docs do, so a build does not give every page a new one. Read as "November 28, 2026 - 0143".
function docsVersion(product) {
  const sources = [`source/docs/${product}`, `source/_md/docs/${product}.md`];
  let when;
  try {
    const seconds = execFileSync('git', ['log', '-1', '--format=%at', '--', ...sources], { cwd: hexo.base_dir, encoding: 'utf8' }).trim();
    when = seconds ? new Date(Number(seconds) * 1000) : new Date();
  } catch (err) {
    hexo.log.warn(`docs-chapters: git could not date the ${product} docs, so they take the time of this build: ${err.message}`);
    when = new Date();
  }
  const two = (n) => String(n).padStart(2, '0');
  const hhmm = two(when.getUTCHours()) + two(when.getUTCMinutes());
  return {
    id: `${when.getUTCFullYear()}${two(when.getUTCMonth() + 1)}${two(when.getUTCDate())}-${hhmm}`,
    text: `${MONTHS[when.getUTCMonth()]} ${when.getUTCDate()}, ${when.getUTCFullYear()} - ${hhmm}`,
  };
}
const cssString = (text) => '"' + String(text).replace(/["\\]/g, '\\$&').replace(/\n/g, ' ') + '"';

// A link to a chapter page, or to a heading on one, is a link within the one page. Any other link
// to the site is its full address: the PDF is printed from a local copy of the site, and a path
// such as /machine/download/ became a link to that copy.
function inManual(html, docs) {
  const titles = new Map(docs.chapters.map((chapter) => [chapter.name, chapter.titleId]));
  const site = hexo.config.url.replace(/\/$/, '');
  return html
    .replace(new RegExp(`href="/docs/${docs.product}/([\\w-]+)/(#[^"]*)?"`, 'g'), (match, name, fragment) => {
      if (fragment) return `href="${fragment}"`;
      return titles.has(name) ? `href="#${titles.get(name)}"` : match;
    })
    .replace(/href="\/(?!\/)/g, `href="${site}/`);
}

// A cover's painting, where a product has one, down the left edge of the page:
// Machine's is the painting of the post that introduced it, source/_card_art, published as a copy.
const COVER_IMAGES = { machine: '/images/docs-cover-machine.jpg' };

// Else the cover's picture, a line drawing of what the product does, in the site's diagram style:
// one weight of line, the ink of the text, and the green of the site for the one thing found.
const INK = '#1d2125', MUTED = '#9aa0a6', GREEN = '#1e8f67';
const COVER_ART = {
  // A run's history: a line of entries with checkpoints on it, branches forked from them, and the
  // one branch that reached the bug.
  machine: `<svg class="docs-print-art" viewBox="0 0 480 270" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <g stroke="${INK}" stroke-width="2.2">
    <path d="M30 220 H450"/>
    <path d="M150 220 C 210 220, 210 150, 270 150 H450"/>
    <path d="M270 220 C 320 220, 320 185, 370 185 H450"/>
    <path d="M300 150 C 340 150, 340 80, 390 80 H418" stroke="${GREEN}"/>
  </g>
  <g stroke="${MUTED}" stroke-width="2.2" stroke-dasharray="1 7">
    <path d="M210 220 C 250 220, 250 110, 300 110 H360"/>
  </g>
  <g stroke="${INK}" stroke-width="2.2" fill="#fff">
    <circle cx="70" cy="220" r="7"/><circle cx="150" cy="220" r="7"/><circle cx="270" cy="220" r="7"/>
    <circle cx="300" cy="150" r="7"/><circle cx="450" cy="220" r="4" fill="${INK}"/>
    <circle cx="450" cy="150" r="4" fill="${INK}"/><circle cx="450" cy="185" r="4" fill="${INK}"/>
    <circle cx="360" cy="110" r="4" fill="${MUTED}" stroke="${MUTED}"/>
  </g>
  <circle cx="432" cy="80" r="14" stroke="${GREEN}" stroke-width="2.2" fill="#fff"/>
  <path d="M425 80 l5 5 l10 -11" stroke="${GREEN}" stroke-width="2.6"/>
  <g font-family="DM Mono, monospace" font-size="13" fill="${MUTED}" stroke="none">
    <text x="58" y="250">^booted</text><text x="138" y="250">#300</text><text x="258" y="250">#912</text>
  </g>
</svg>`,
  // A test program: the program, its suites and their tests, and the results they gave.
  framework: `<svg class="docs-print-art" viewBox="0 0 480 270" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <g stroke="${INK}" stroke-width="2.2">
    <path d="M60 135 C 110 135, 110 60, 160 60"/><path d="M60 135 H160"/><path d="M60 135 C 110 135, 110 210, 160 210"/>
    <path d="M190 60 C 230 60, 230 35, 270 35"/><path d="M190 60 C 230 60, 230 85, 270 85"/>
    <path d="M190 135 C 230 135, 230 115, 270 115"/><path d="M190 135 C 230 135, 230 155, 270 155"/>
    <path d="M190 210 C 230 210, 230 190, 270 190"/><path d="M190 210 C 230 210, 230 235, 270 235"/>
  </g>
  <g stroke="${INK}" stroke-width="2.2" fill="#fff">
    <rect x="30" y="120" width="30" height="30" rx="4"/>
    <rect x="160" y="47" width="30" height="26" rx="4"/><rect x="160" y="122" width="30" height="26" rx="4"/><rect x="160" y="197" width="30" height="26" rx="4"/>
  </g>
  <g font-family="DM Mono, monospace" font-size="15" stroke="none">
    <text x="284" y="40" fill="${INK}">OK</text><text x="284" y="90" fill="${INK}">OK</text>
    <text x="284" y="120" fill="${GREEN}">Fail</text><text x="284" y="160" fill="${INK}">OK</text>
    <text x="284" y="195" fill="${MUTED}">XFail</text><text x="284" y="240" fill="${INK}">OK</text>
  </g>
  <g stroke="${MUTED}" stroke-width="2.2" stroke-dasharray="1 7">
    <path d="M330 35 H440"/><path d="M330 85 H440"/><path d="M340 115 H440"/><path d="M330 155 H440"/><path d="M350 190 H440"/><path d="M330 235 H440"/>
  </g>
</svg>`,
};

// The printed Contents: each chapter and its sections, with dotted leaders to page numbers.
// tools/docs_pdf.py prints the manual once to learn the pages, then again with them (pages.js).
function printContents(docs) {
  const row = (cls, id, text) => `<li class="${cls}"><a href="#${encodeURI(id)}"><span class="docs-toc-text">${escapeHtml(text)}</span>`
    + `<span class="docs-toc-dots"></span><span class="docs-toc-page" data-for="${escapeHtml(id)}"></span></a>`;
  return '<nav class="docs-print-toc" aria-hidden="true"><p class="docs-print-toc-title">Contents</p><ol>'
    + docs.chapters.map((chapter) => row('docs-toc-chapter', chapter.titleId, chapter.title)
      + (chapter.sections.length ? `<ol>${chapter.sections.map((s) => row('docs-toc-section', s.id, s.text) + '</li>').join('')}</ol>` : '')
      + '</li>').join('')
    + '</ol></nav>';
}

// The running header: the manual's name on every page, and each chapter's title over its pages.
function printStyle(docs) {
  const manual = `The ${docs.name} Manual`;
  return '<style>@media print {'
    + `@page { @top-left { content: ${cssString(manual)}; } }`
    // The cover has no header and no number. Here, after the header's text: in docs.css the
    // rule came first and the header still showed.
    // The cover, printed alone (css/tf/docs.css), to the paper's edges
    + '@page cover { margin: 0; @top-left { content: none; border: 0; } @top-center { content: none; border: 0; }'
    + ' @top-right { content: none; border: 0; } @bottom-center { content: none; } }'
    + '@page contents { @top-right { content: "Contents"; } }'
    + docs.chapters.map((chapter, i) => `@page chapter-${i} { @top-right { content: ${cssString(chapter.title)}; } }`).join('')
    + '}</style>';
}

// Where the Contents' page numbers come from: pages.js beside the manual, written by
// tools/docs_pdf.py for its second print, which sets DOCS_PRINT_PAGES. It loads as a blocking
// script, so the numbers are in before the page finishes loading and Chromium prints it: a fetch
// raced the print and lost. Without it, each heading carries a marker that pdftotext reads, so
// the first print says on which page each heading fell.
const PRINT_PAGES_SCRIPT = `<script>if (/[?&]cover\\b/.test(location.search)) document.documentElement.classList.add('docs-print-cover-mode');</script>
<script>if (/[?&]print\\b/.test(location.search)) document.write('<script src="pages.js" onerror="document.documentElement.classList.add(\\'docs-print-marks\\')"><\\/script>');</script>
<script>(function () {
  var pages = window.DOCS_PRINT_PAGES;
  if (!pages) return;
  document.querySelectorAll(".docs-print-toc [data-for]").forEach(function (el) {
    el.textContent = pages[el.getAttribute("data-for")] || "";
  });
})();</script>`;

// The one-page manual: the chapters in order, one h1 each as on their pages. On screen a note says
// where the chapters are; in print it has a cover, the Contents and a running header.
function manualPage(docs, page) {
  const base = `/docs/${docs.product}/`;
  const chapters = docs.chapters.map((chapter, i) =>
    `<div class="docs-print-chapter" style="page: chapter-${i}">\n${inManual(chapter.html, docs)}\n</div>`).join('\n');
  return `<p class="docs-manual-note">The whole ${escapeHtml(docs.name)} manual on one page. `
    + `<a href="${base}">Read it by chapter</a>, or get the <a href="${PDF_URL}${docs.pdf}">PDF</a>.</p>\n`
    + (COVER_IMAGES[docs.product]
      ? `<div class="docs-print-cover has-image" aria-hidden="true"><img class="docs-print-cover-image" src="${COVER_IMAGES[docs.product]}" alt="">`
      : `<div class="docs-print-cover" aria-hidden="true">${COVER_ART[docs.product] || ''}`)
    + `<p class="docs-print-title">The ${escapeHtml(docs.name)} Manual</p><p class="docs-print-by">by TestFlows</p>`
    + `<p class="docs-print-meta" data-version="${docs.version.id}">Version ${docs.version.id}</p>`
    + `<p class="docs-print-date">${docs.version.text}</p>`
    + `<p class="docs-print-url"><a href="${hexo.config.url.replace(/\/$/, '')}${base}">${hexo.config.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}${base}</a></p></div>\n`
    + printContents(docs) + '\n' + chapters + '\n'
    + docs.notes.map((note) => note.html).join('\n') + '\n'
    + printStyle(docs) + PRINT_PAGES_SCRIPT;
}

// --- The search index ----------------------------------------------------------------------------

// The sections and passages of a chapter: [{id, text}] headings and [{text}] passages, in order.
function searchItems(html) {
  const items = [];
  const stack = [];
  let skip = -1, heading = null, passage = null;
  for (const token of html.split(/(<[^>]*>)/)) {
    if (!token) continue;
    if (token[0] !== '<') {
      if (skip >= 0) continue;
      if (heading) heading.text += token;
      else if (passage) passage.text += token;
      continue;
    }
    const tag = token.match(/^<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>$/);
    if (!tag) continue;
    const [, closing, rawName, attrs, selfClosing] = tag;
    const name = rawName.toLowerCase();
    const isVoid = selfClosing || /^(br|img|hr|input|meta|link|wbr|source|col)$/.test(name);
    if (!closing) {
      if ((heading || passage) && SPACED.has(name)) (heading || passage).text += ' ';
      if (isVoid) continue;
      stack.push(name);
      if (skip >= 0) continue;
      if ((name === 'td' && /class="[^"]*\bgutter\b/.test(attrs)) || name === 'script' || name === 'style') { skip = stack.length; continue; }
      const id = attrs.match(/\sid="([^"]+)"/);
      if (/^h[1-6]$/.test(name) && id) heading = { id: id[1], text: '', depth: stack.length };
      else if (!heading && !passage && PASSAGES.has(name)) passage = { text: '', depth: stack.length };
      continue;
    }
    const depth = stack.lastIndexOf(name) + 1;
    if (!depth) continue;
    if (skip >= depth) skip = -1;
    if (heading && heading.depth >= depth) { items.push({ id: heading.id, text: clean(decodeEntities(heading.text)) }); heading = null; }
    if (passage && passage.depth >= depth) {
      const text = clean(decodeEntities(passage.text));
      if (text) items.push({ text });
      passage = null;
    }
    stack.length = depth - 1;
  }
  return items;
}

// { chapters: [[name, title]], sections: [[chapter, id, title]], passages: [[section, text]] }
function searchIndex(docs) {
  const index = { chapters: [], sections: [], passages: [] };
  docs.chapters.forEach((chapter, c) => {
    index.chapters.push([chapter.name, chapter.title]);
    for (const item of searchItems(chapter.html)) {
      if (item.id) index.sections.push([c, item.id, item.text]);
      else if (index.sections.length) index.passages.push([index.sections.length - 1, item.text]);
    }
  });
  return JSON.stringify(index);
}

// --- The whole manual in one Markdown file ----------------------------------------------------------

function manualMarkdown(docs) {
  const dir = path.join(hexo.source_dir, 'docs', docs.product);
  const index = fs.readFileSync(path.join(dir, 'index.md'), 'utf8');
  const parts = [...index.matchAll(INCLUDE)].map((m) =>
    fs.readFileSync(path.join(dir, m[1]), 'utf8').replace(/^<!--\s*agents:.*?-->[ \t]*\n+/, '').replace(/\n+$/, ''));
  return `<!-- agents: TestFlows ${docs.name} docs, the whole manual in one file. A file for each chapter: ${hexo.config.url}/docs/${docs.product}.md -->\n\n`
    + parts.join('\n\n') + '\n';
}

// --- Build ----------------------------------------------------------------------------------------

// After Hexo renders a docs index.md: its chapters, kept on the page, and the landing page as its text.
hexo.extend.filter.register('after_post_render', function (data) {
  const source = data.source && data.source.match(SOURCE);
  if (!source) return data;
  const product = source[1];
  const parts = readParts(product);
  const chapters = [];
  for (const m of data.content.matchAll(CHAPTER)) {
    const name = m[1];
    if (!textOf(m[2])) continue;  // A part that renders nothing, such as the link definitions
    const part = parts.get(name);
    if (!part) hexo.log.warn(`docs-chapters: ${name}.md is not listed in source/_md/docs/${product}.md`);
    const first = headingsOf(m[2])[0];
    const title = part ? part.title : (first ? first.text : name);
    const html = oneTitle(m[2].trim(), name, title);
    const headings = headingsOf(html);
    chapters.push({
      name,
      title,
      group: part ? part.group : null,
      summary: part ? clean(part.description.replace(/`([^`]*)`/g, '$1')) : '',
      description: part ? shortDescription(part.description) : '',
      titleId: headings[0] ? headings[0].id : '',
      sections: headings.filter((h) => h.level === 2).map(({ id, text }) => ({ id, text })),
      html,
    });
  }
  if (!chapters.length) return data;
  const anchors = anchorsOf(chapters);
  const base = `/docs/${product}/`;
  for (const chapter of chapters) chapter.html = linkChapters(chapter, anchors, base);
  const outside = data.content.replace(CHAPTER, '').trim();
  const notes = outside ? [{ html: outside, marks: [...textOf(outside).matchAll(/(\S+) is a registered trademark/g)].map((m) => m[1]) }] : [];
  const docs = { product, name: PRODUCTS[product], chapters, notes, pdf: `testflows-${product}-manual.pdf`, version: docsVersion(product) };
  data.docs = docs;
  data.content = landing(docs, data);
  return data;
}, 100);  // after the other filters, on the page's final text

// Where each heading of each product's docs is, for links from other pages.
let anchorsByProduct = {};

hexo.extend.generator.register('docs_chapters', function (locals) {
  const routes = [];
  anchorsByProduct = {};
  locals.pages.forEach((page) => {
    const docs = page.docs;
    if (!docs || !docs.chapters) return;
    const { product } = docs;
    anchorsByProduct[product] = anchorsOf(docs.chapters);
    const shared = { layout: 'handbook', keywords: page.keywords, date: page.date, updated: page.updated, comments: false };
    docs.chapters.forEach((chapter, index) => {
      const at = `docs/${product}/${chapter.name}/index.html`;
      routes.push({
        path: at,
        layout: ['handbook'],
        data: Object.assign({}, shared, {
          path: at,
          title: chapter.title,
          seo_title: `${chapter.title} · ${docs.name} Docs`,
          description: chapter.description,
          content: chapter.html + chapterNav(docs, index) + notesFor(docs, chapter.html),
          docs_toc: contents(docs, index),
        }),
      });
    });
    const manual = `docs/${product}/manual/index.html`;
    routes.push({
      path: manual,
      layout: ['handbook'],
      data: Object.assign({}, shared, {
        path: manual,
        title: `${docs.name} manual`,
        seo_title: `${docs.name} Docs on One Page`,
        description: page.description,
        content: manualPage(docs, page),
        noindex: true,
        sitemap: false,
      }),
    });
    routes.push({ path: `docs/${product}/manual.md`, data: manualMarkdown(docs) });
    routes.push({ path: `docs/${product}/search.json`, data: searchIndex(docs) });
  });
  return routes;
});

// The Contents of a docs page: a chapter's, made with it, or the landing page's, every chapter.
hexo.extend.helper.register('docs_contents', function (page) {
  if (page.docs_toc) return page.docs_toc;
  return page.docs && page.docs.chapters ? contents(page.docs, -1) : '';
});

// A link anywhere on the site to /docs/<product>/#id goes to the chapter that has the heading.
hexo.extend.filter.register('after_render:html', function (html) {
  return html.replace(/href="((?:https:\/\/testflows\.com)?\/docs\/(machine|framework)\/)#([^"]+)"/g, (match, base, product, fragment) => {
    const anchors = anchorsByProduct[product];
    const at = anchors && (anchors.get(decodeFragment(fragment)) || anchors.get(fragment));
    return at ? `href="${base}${at}/#${fragment}"` : match;
  });
});

// The chapter pages in the sitemaps, after their landing page. Runs before
// scripts/sitemap-markdown-twins.js, which lists each page's Markdown beside it.
function readRoute(route) {
  return new Promise((resolve, reject) => {
    const stream = hexo.route.get(route);
    if (!stream) return resolve(null);
    let text = '';
    stream.on('data', (chunk) => { text += chunk; });
    stream.on('end', () => resolve(text));
    stream.on('error', reject);
  });
}

hexo.extend.filter.register('after_generate', async function () {
  const root = this.config.url.replace(/\/$/, '');
  const urls = [];
  this.locals.get('pages').forEach((page) => {
    const docs = page.docs;
    if (!docs || !docs.chapters) return;
    for (const chapter of docs.chapters) {
      const file = path.join(this.source_dir, 'docs', docs.product, `${chapter.name}.md`);
      const lastmod = fs.existsSync(file) ? fs.statSync(file).mtime.toISOString().slice(0, 10) : '';
      urls.push({ url: root + chapterUrl(docs.product, chapter.name), lastmod });
    }
  });
  if (!urls.length) return;
  const xml = await readRoute('sitemap.xml');
  if (xml) {
    const blocks = urls.map(({ url, lastmod }) => `  <url>\n    <loc>${url}</loc>\n`
      + (lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : '') + '    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>\n').join('');
    this.route.set('sitemap.xml', xml.replace('</urlset>', blocks + '</urlset>'));
  }
  const txt = await readRoute('sitemap.txt');
  if (txt) this.route.set('sitemap.txt', txt.replace(/\n*$/, '\n') + urls.map((u) => u.url + '\n').join(''));
}, 5);
