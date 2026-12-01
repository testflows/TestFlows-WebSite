/*
 * Smart quotes and ellipses, but never dashes from hyphens.
 *
 * `marked.smartypants` in _config.yml also turns `--` into an en dash and `---` into an em
 * dash. On this site `--` is a command-line flag: in the docs `--only` became `–only`, in
 * headings, link text and their anchors, and a flag copied from the page was refused. Prose
 * writes its dashes as the characters themselves. So the text tokenizer here applies the
 * quotes and ellipses alone and leaves hyphens as they are written.
 */
// marked's escape, as the renderer's own hexo-util has it: an entity written in the text, such
// as &#8678;, is kept, where the site's older hexo-util would escape its & again.
const ESCAPE_TEST = /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/;
const ESCAPE_ALL = new RegExp(ESCAPE_TEST.source, 'g');
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escape(str) {
  return ESCAPE_TEST.test(str) ? str.replace(ESCAPE_ALL, (ch) => ESCAPES[ch]) : str;
}

const DEFAULT_QUOTES = ['“', '”', '‘', '’'];

// hexo-renderer-marked's smartypants, without its two dash rules.
function quotesAndEllipses(str, quotes) {
  const [openDbl, closeDbl, openSgl, closeSgl] =
    typeof quotes === 'string' && quotes.length === 4 ? quotes : DEFAULT_QUOTES;
  return str
    .replace(/(^|[-—/([{"\s])'/g, '$1' + openSgl)
    .replace(/'/g, closeSgl)
    .replace(/(^|[-—/([{‘\s])"/g, '$1' + openDbl)
    .replace(/"/g, closeDbl)
    .replace(/\.{3}/g, '…');
}

hexo.extend.filter.register('marked:tokenizer', function (tokenizer) {
  tokenizer.inlineText = function (src) {
    const { options, rules } = this;
    const cap = rules.inline.text.exec(src);
    if (!cap) return undefined;
    let text = cap[0];
    if (!this.lexer.state.inRawBlock && !rules.inline.url.exec(src)) {
      text = escape(options.smartypants ? quotesAndEllipses(text, options.quotes) : text);
    }
    return { type: 'text', raw: cap[0], text };
  };
});

// A heading's id stays what it was when `--` became an en dash, `#–only` for `--only`, so
// links to the docs' sections keep working and two headings such as `--name` and `name` keep
// ids of their own. Only the id is made from the dashed text; the heading shows `--`.
hexo.extend.filter.register('marked:renderer', function (renderer) {
  const heading = renderer.heading;
  renderer.heading = function (text, level) {
    if (!text.includes('--')) return heading.call(this, text, level);
    const dashed = heading.call(this, text.replace(/--/g, '–'), level);
    const id = dashed.match(/ id="([^"]*)"/)[1];
    const title = text.replace(/<[^>]+>/g, '');
    return `<h${level} id="${id}"><a href="#${id}" class="headerlink" title="${title}"></a>${text}</h${level}>`;
  };
});
