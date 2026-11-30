/*
 * Use
 * {% index_latest_post %}            the newest post, featured
 * {% index_recent_posts 3 %}         the 3 posts after the newest, as a grid of cards
 * {% index_post_titles 6 4 %}        6 posts as a list of titles, skipping the newest 4
 * {% index_topics %}                 every tag, linked to its page, in the order of blog_topics
 *
 * Each takes tag:<slug>[,<slug>...] to draw only the posts with one of those tags, or for
 * index_topics only those tags, as a page on one subject does:
 * {% index_latest_post tag:deterministic-simulation %}
 */

'use strict';

var frontMatter = require('hexo-front-matter');
var pathModule = require('path');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * The post's excerpt. On a cold build (no db.json cache) pages render before posts do,
 * so `post.excerpt` is still empty; fall back to rendering the text before <!-- more -->.
 */
function excerptOf(post) {
  if (post.excerpt) {
    return post.excerpt;
  }
  var raw = String(post._content || post.raw || '');
  var cut = raw.indexOf('<!-- more -->');
  if (cut < 0) {
    return '';
  }
  try {
    return hexo.render.renderSync({ text: raw.slice(0, cut), engine: 'markdown' });
  } catch (e) {
    return '';
  }
}

function dateOf(post) {
  var when = post.date ? new Date(post.date) : null;
  return {
    label: when
      ? when.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
      : '',
    xml: when ? when.toISOString() : ''
  };
}

function pathOf(item, root) {
  return root + String(item.path || '').replace(/^\//, '');
}

/* The tag names in the order the front matter lists them; Hexo's post.tags does not keep it */
function tagNamesOf(post) {
  try {
    var tags = frontMatter.parse(String(post.raw || '')).tags;
    return Array.isArray(tags) ? tags.map(String) : tags ? [String(tags)] : [];
  } catch (e) {
    return [];
  }
}

/* A post's first tag is its topic: the one a row of titles names */
function topicOf(post) {
  return tagNamesOf(post)[0] || '';
}

/* The topic line above a post's title, on every card */
function eyebrowOf(post) {
  var topic = topicOf(post);
  return topic ? '<p class="post-eyebrow">' + escapeHtml(topic) + '</p>' : '';
}

hexo.extend.helper.register('post_eyebrow', eyebrowOf);

/* A post's card, the 1.91:1 image tools/blog_cards.py renders from its card_art; '' for a post with
   none. One picture everywhere. The site's pages show the 1200px copy, <post>-card-1200.jpg;
   link previews the 2400px one, <post>-card.jpg. */
function cardOf(post) {
  return post.card_art ? 'images/' + pathModule.basename(post.source, '.md') + '-card-1200.jpg' : '';
}

function shareCardOf(post) {
  return post.card_art ? 'images/' + pathModule.basename(post.source, '.md') + '-card.jpg' : '';
}

hexo.extend.helper.register('post_card', cardOf);
hexo.extend.helper.register('post_share_card', shareCardOf);

/* Minutes to read a post: the words of its Markdown prose at READ_WORDS_PER_MINUTE, at least 1.
   It counts the source, not the rendered page: highlighted code and KaTeX math render into
   markup a count takes for words, and posts of listings and formulas read as 117 and 49 minutes.
   Code fences, tag plugins, HTML tags and link targets are left out. */
var READ_WORDS_PER_MINUTE = 230;

hexo.extend.helper.register('post_read_minutes', function (post) {
  var text = String(post._content || '')
    .replace(/^(```|~~~)[\s\S]*?^\1/gm, ' ')
    .replace(/\{%[\s\S]*?%\}/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\]\([^)]*\)/g, ']');
  var words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / READ_WORDS_PER_MINUTE));
});

/* For templates: a post's topic, its first tag; '' for a post with none */
hexo.extend.helper.register('post_topic', topicOf);

/* For templates: a post's tags, each {name, path}, in the order its front matter lists them */
hexo.extend.helper.register('post_tags_in_order', function (post) {
  var byName = {};
  post.tags.forEach(function (tag) { byName[tag.name] = tag; });
  return tagNamesOf(post)
    .filter(function (name) { return byName[name]; })
    .map(function (name) { return { name: name, path: byName[name].path }; });
});

/* The tag's arguments: its numbers in order, and the slugs of tag:<slug>[,<slug>...] */
function argsOf(args) {
  var parsed = { numbers: [], tags: [] };
  args.forEach(function (arg) {
    if (arg.indexOf('tag:') === 0) {
      parsed.tags = arg.slice('tag:'.length).split(',').filter(Boolean);
    } else {
      parsed.numbers.push(parseInt(arg, 10));
    }
  });
  return parsed;
}

/* The posts newest first; with slugs, only those carrying one of those tags */
function postsByDate(tagSlugs) {
  var posts = hexo.locals.get('posts');
  if (!posts || !posts.length) {
    return [];
  }
  var sorted = posts.sort('date', -1).data;
  if (!tagSlugs.length) {
    return sorted;
  }
  return sorted.filter(function (post) {
    return post.tags.data.some(function (tag) { return tagSlugs.indexOf(tag.slug) >= 0; });
  });
}

function recentCard(post, root) {
  var path = pathOf(post, root);
  var title = escapeHtml(post.title || '');
  var when = dateOf(post);
  var html = '<article class="index-recent-card"><a class="index-recent-link" href="' + path + '">';
  var picture = cardOf(post);
  if (picture) {
    // The title is under the cover, so the cover is decoration and is not read out again.
    html +=
      '<div class="index-recent-media"><img src="' + root + picture + '" alt="" loading="lazy"></div>';
  }
  html += '<div class="index-recent-body">' + eyebrowOf(post) + '<h3>' + title + '</h3>';
  if (when.label) {
    html += '<time datetime="' + when.xml + '">' + when.label + '</time>';
  }
  html += '</div></a></article>';
  return html;
}

function titleItem(post, root) {
  var when = dateOf(post);
  var topic = topicOf(post);
  var line = when.label ? '<time datetime="' + when.xml + '">' + when.label + '</time>' : '';
  if (topic) {
    line += (line ? ' · ' : '') + escapeHtml(topic);
  }
  return '<li><a href="' + pathOf(post, root) + '"><span class="index-post-titles-text">' +
    escapeHtml(post.title || '') +
    (line ? '<span class="index-post-titles-meta">' + line + '</span>' : '') +
    '</span></a></li>';
}

function featuredPost(post, root) {
  var path = pathOf(post, root);
  var title = escapeHtml(post.title || '');
  var when = dateOf(post);
  // The picture comes first and floats right, so the topic, title and excerpt wrap around it.
  var html = '<div class="index-journal-feature-card"><article class="index-journal-copy">';

  var picture = cardOf(post);
  if (picture) {
    html +=
      '<a class="index-journal-media" href="' + path + '"><img src="' + root + picture +
      '" alt="' + title + '"></a>';
  }

  html += eyebrowOf(post) + '<h3><a href="' + path + '">' + title + '</a></h3>';

  var excerpt = excerptOf(post);
  if (excerpt) {
    // The ellipsis ends the last paragraph, not a line of its own below it.
    var more = ' <i class="post-summary-more">...</i>';
    var trimmed = excerpt.replace(/\s+$/, '');
    excerpt = /<\/p>$/.test(trimmed)
      ? trimmed.replace(/<\/p>$/, more + '</p>')
      : trimmed + more;
    html += '<div class="index-journal-excerpt">' + excerpt + '</div>';
  }

  html += '<div class="index-journal-meta">';
  if (post.author) {
    html += '<span class="index-journal-author">' + escapeHtml(post.author) + '</span>';
  }
  if (when.label) {
    html += '<time datetime="' + when.xml + '">' + when.label + '</time>';
  }
  html += '</div></article></div>';
  return html;
}

/* The tags in the order of blog_topics in _config.yml, then any tag it does not list, by count */
function tagsInTopicOrder() {
  var tags = hexo.locals.get('tags');
  if (!tags || !tags.length) {
    return [];
  }
  var order = hexo.config.blog_topics || [];
  var rank = function (tag) {
    var i = order.indexOf(tag.name);
    return i < 0 ? order.length : i;
  };
  return tags.sort('length', -1).toArray().sort(function (a, b) { return rank(a) - rank(b); });
}

hexo.extend.helper.register('tags_in_topic_order', tagsInTopicOrder);

var sections = {
  topics: function (args) {
    var only = argsOf(args).tags;
    var tags = tagsInTopicOrder().filter(function (tag) {
      return !only.length || only.indexOf(tag.slug) >= 0;
    });
    if (!tags.length) {
      return '';
    }
    var root = hexo.config.root || '/';
    return '<ul class="index-topics">' +
      tags.map(function (tag) {
        return '<li><a href="' + pathOf(tag, root) + '">' +
          escapeHtml(tag.name) + ' <span>' + tag.length + '</span></a></li>';
      }).join('') +
      '</ul>';
  },

  post_titles: function (args) {
    var parsed = argsOf(args);
    var count = parsed.numbers[0] || 6;
    var skip = parsed.numbers[1] || 0;
    var posts = postsByDate(parsed.tags).slice(skip, skip + count);
    if (!posts.length) {
      return '';
    }
    var root = hexo.config.root || '/';
    return '<ol class="index-post-titles">' +
      posts.map(function (post) { return titleItem(post, root); }).join('') +
      '</ol>';
  },

  recent_posts: function (args) {
    var parsed = argsOf(args);
    var count = parsed.numbers[0] || 6;
    var recent = postsByDate(parsed.tags).slice(1, 1 + count);
    if (!recent.length) {
      return '';
    }
    var root = hexo.config.root || '/';
    return '<div class="index-recent-grid">' +
      recent.map(function (post) { return recentCard(post, root); }).join('') +
      '</div>';
  },

  latest_post: function (args) {
    var latest = postsByDate(argsOf(args).tags)[0];
    return latest ? featuredPost(latest, hexo.config.root || '/') : '';
  }
};

/*
 * A tag leaves a placeholder, and the layout fills it in (blog_sections in layout.ejs).
 * A page's Markdown renders while the posts are still loading on a cold build, and is cached
 * on a warm one, so a list drawn there misses posts or keeps old ones. The layout renders
 * on every build, with every post loaded.
 */
var PLACEHOLDER = /<!--blog-section (\w+)((?: [^ >]+)*) -->/g;

Object.keys(sections).forEach(function (name) {
  hexo.extend.tag.register('index_' + name, function (args) {
    return '<!--blog-section ' + name + args.map(function (arg) { return ' ' + arg; }).join('') + ' -->';
  });
});

hexo.extend.helper.register('blog_sections', function (html) {
  return String(html).replace(PLACEHOLDER, function (match, name, args) {
    return sections[name](args.split(' ').filter(Boolean));
  });
});
