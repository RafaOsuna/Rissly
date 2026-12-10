import Parser from 'rss-parser';
import sanitizeHtml from 'sanitize-html';
import { parseHTML } from 'linkedom';
import { Readability } from '@mozilla/readability';
import { XMLParser, XMLBuilder } from 'fast-xml-parser';

const USER_AGENT = 'Rissly/1.0 (+https://github.com/rissly-reader)';

const parser = new Parser({
  timeout: 15000,
  headers: {
    'User-Agent': USER_AGENT,
    Accept:
      'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
  },
  customFields: {
    item: [
      ['media:content', 'mediaContent', { keepArray: true }],
      ['media:thumbnail', 'mediaThumbnail'],
      ['content:encoded', 'contentEncoded'],
      ['dc:creator', 'dcCreator'],
    ],
  },
});

const SANITIZE_OPTIONS = {
  allowedTags: [
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'p',
    'br',
    'hr',
    'ul',
    'ol',
    'li',
    'blockquote',
    'pre',
    'code',
    'em',
    'i',
    'strong',
    'b',
    'u',
    's',
    'del',
    'a',
    'img',
    'figure',
    'figcaption',
    'table',
    'thead',
    'tbody',
    'tr',
    'th',
    'td',
    'div',
    'span',
    'sup',
    'sub',
  ],
  allowedAttributes: {
    a: ['href', 'title', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height'],
    code: ['class'],
    pre: ['class'],
    th: ['colspan', 'rowspan'],
    td: ['colspan', 'rowspan'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', {
      target: '_blank',
      rel: 'noopener noreferrer',
    }),
  },
};

export function cleanHtml(dirty) {
  if (!dirty) return '';
  return sanitizeHtml(dirty, SANITIZE_OPTIONS);
}

export function stripHtml(html) {
  if (!html) return '';
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, ' ')
    .trim();
}

export function estimateReadingTime(text) {
  const plain = stripHtml(text);
  if (!plain) return 1;
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

function extractImage(item, htmlContent) {
  if (item.itunes?.image) {
    return item.itunes.image;
  }
  if (item.enclosure?.url && /\.(jpg|jpeg|png|webp|gif|avif)/i.test(item.enclosure.url)) {
    return item.enclosure.url;
  }
  if (item.enclosure?.type?.startsWith('image/') && item.enclosure?.url) {
    return item.enclosure.url;
  }
  if (item.mediaThumbnail?.$?.url) {
    return item.mediaThumbnail.$.url;
  }
  if (Array.isArray(item.mediaContent)) {
    for (const mc of item.mediaContent) {
      if (mc?.$?.url && (!mc.$.medium || mc.$.medium === 'image')) {
        return mc.$.url;
      }
    }
  }
  if (htmlContent) {
    const match = htmlContent.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (match && match[1] && !match[1].startsWith('data:')) {
      return match[1];
    }
  }
  return '';
}

const AUDIO_EXT_RE = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac)(?:$|[?#])/i;
const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogv)(?:$|[?#])/i;

function inferMediaType(url, declaredType = '') {
  const t = String(declaredType || '').toLowerCase().trim();
  if (t.startsWith('audio/') || t.startsWith('video/')) return t;
  if (AUDIO_EXT_RE.test(url)) return 'audio/mpeg';
  if (VIDEO_EXT_RE.test(url)) return 'video/mp4';
  return '';
}

export function extractEnclosure(item) {
  if (item?.enclosure?.url) {
    const url = String(item.enclosure.url).trim();
    const type = inferMediaType(url, item.enclosure.type);
    if (type) {
      const len = Number(item.enclosure.length) || 0;
      return { url, type, length: len > 0 ? len : 0 };
    }
  }
  if (Array.isArray(item?.mediaContent)) {
    for (const mc of item.mediaContent) {
      const url = String(mc?.$?.url || '').trim();
      if (!url) continue;
      const declared = mc?.$?.type || (mc?.$?.medium === 'audio' ? 'audio/mpeg' : mc?.$?.medium === 'video' ? 'video/mp4' : '');
      const type = inferMediaType(url, declared);
      if (type) {
        const len = Number(mc?.$?.fileSize) || 0;
        return { url, type, length: len > 0 ? len : 0 };
      }
    }
  }
  return { url: '', type: '', length: 0 };
}

function getFaviconUrl(siteUrl, feedUrl) {
  try {
    const target = siteUrl || feedUrl;
    const u = new URL(target);
    return `${u.origin}/favicon.ico`;
  } catch {
    return '';
  }
}

/**
 * Discover RSS/Atom feed URLs from a webpage or verify if URL is already a feed.
 */
export async function discoverAndParseFeed(inputUrl) {
  let normalizedUrl = inputUrl.trim();
  if (!/^https?:\/\//i.test(normalizedUrl)) {
    normalizedUrl = 'https://' + normalizedUrl;
  }

  // First try parsing directly as RSS/Atom
  try {
    const parsed = await parser.parseURL(normalizedUrl);
    return { feedUrl: normalizedUrl, parsed };
  } catch {
    // Not a direct feed, try HTML auto-discovery
  }

  const res = await fetch(normalizedUrl, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch URL (${res.status})`);
  }
  const html = await res.text();
  const { document } = parseHTML(html);
  const links = Array.from(
    document.querySelectorAll(
      'link[rel="alternate"][type*="rss"], link[rel="alternate"][type*="atom"], link[rel="alternate"][type*="xml"]'
    )
  );

  for (const link of links) {
    const href = link.getAttribute('href');
    if (!href) continue;
    try {
      const candidateUrl = new URL(href, normalizedUrl).toString();
      const parsed = await parser.parseURL(candidateUrl);
      return { feedUrl: candidateUrl, parsed };
    } catch {
      // Try next candidate
    }
  }

  throw new Error('No RSS or Atom feed found at this URL');
}

/**
 * Apply enabled automation rules to a newly inserted article.
 */
export function applyRulesToArticle(db, article, onlyUserId = null) {
  const rules = onlyUserId
    ? db
        .prepare('SELECT * FROM rules WHERE enabled = 1 AND user_id = ?')
        .all(onlyUserId)
    : db.prepare('SELECT * FROM rules WHERE enabled = 1').all();

  const checkSub = db.prepare(
    'SELECT 1 FROM user_subscriptions WHERE user_id = ? AND feed_id = ?'
  );

  for (const rule of rules) {
    if (rule.feed_id && rule.feed_id !== article.feed_id) {
      continue;
    }
    if (!rule.user_id || !checkSub.get(rule.user_id, article.feed_id)) {
      continue;
    }

    const needle = (rule.match_value || '').toLowerCase();
    if (!needle) continue;

    let haystack = '';
    if (rule.match_field === 'title') {
      haystack = (article.title || '').toLowerCase();
    } else if (rule.match_field === 'content') {
      haystack = stripHtml(article.content || article.summary || '').toLowerCase();
    } else if (rule.match_field === 'author') {
      haystack = (article.author || '').toLowerCase();
    } else {
      haystack = [
        article.title || '',
        stripHtml(article.content || article.summary || ''),
        article.author || '',
      ]
        .join(' ')
        .toLowerCase();
    }

    let matched = false;
    if (rule.match_operator === 'contains') {
      matched = haystack.includes(needle);
    } else if (rule.match_operator === 'not_contains') {
      matched = !haystack.includes(needle);
    } else if (rule.match_operator === 'equals') {
      matched = haystack.trim() === needle;
    }

    if (!matched) continue;

    if (rule.action_type === 'star') {
      db.prepare(
        `INSERT INTO user_article_states (user_id, article_id, is_starred)
         VALUES (?, ?, 1)
         ON CONFLICT(user_id, article_id) DO UPDATE SET is_starred = 1`
      ).run(rule.user_id, article.id);
    } else if (rule.action_type === 'mark_read') {
      db.prepare(
        `INSERT INTO user_article_states (user_id, article_id, is_read, read_at)
         VALUES (?, ?, 1, datetime('now'))
         ON CONFLICT(user_id, article_id) DO UPDATE SET is_read = 1, read_at = COALESCE(user_article_states.read_at, excluded.read_at)`
      ).run(rule.user_id, article.id);
    } else if (rule.action_type === 'read_later') {
      db.prepare(
        `INSERT INTO user_article_states (user_id, article_id, is_read_later)
         VALUES (?, ?, 1)
         ON CONFLICT(user_id, article_id) DO UPDATE SET is_read_later = 1`
      ).run(rule.user_id, article.id);
    } else if (rule.action_type === 'tag' && rule.action_tag_id) {
      const tagOwned = db
        .prepare('SELECT 1 FROM tags WHERE id = ? AND user_id = ?')
        .get(rule.action_tag_id, rule.user_id);
      if (tagOwned) {
        db.prepare(
          'INSERT OR IGNORE INTO article_tags (article_id, tag_id) VALUES (?, ?)'
        ).run(article.id, rule.action_tag_id);
      }
    }
  }
}

const STALE_THRESHOLD_MS = 90 * 24 * 60 * 60 * 1000;

/**
 * Compute feed health status: 'error' | 'warning' | 'stale' | 'healthy'.
 */
export function computeFeedHealth(feed) {
  if (feed.fetch_error) {
    return (feed.consecutive_errors || 1) >= 3 ? 'error' : 'warning';
  }
  const lastArticle = feed.last_article_at;
  if (lastArticle) {
    const ts = new Date(lastArticle).getTime();
    if (!Number.isNaN(ts) && Date.now() - ts > STALE_THRESHOLD_MS) {
      return 'stale';
    }
  }
  return 'healthy';
}

/**
 * Fetch and store articles for a single feed.
 */
export async function refreshFeed(db, feed) {
  try {
    const parsed = await parser.parseURL(feed.url);
    const now = new Date().toISOString();

    db.prepare(
      `UPDATE feeds SET
        title = COALESCE(NULLIF(?, ''), title),
        site_url = COALESCE(NULLIF(?, ''), site_url),
        description = COALESCE(NULLIF(?, ''), description),
        favicon_url = COALESCE(NULLIF(favicon_url, ''), ?),
        last_fetched_at = ?,
        last_success_at = ?,
        fetch_error = '',
        consecutive_errors = 0
      WHERE id = ?`
    ).run(
      feed.title || parsed.title || '',
      parsed.link || '',
      parsed.description || '',
      getFaviconUrl(parsed.link, feed.url),
      now,
      now,
      feed.id
    );

    const insertArticle = db.prepare(`
      INSERT OR IGNORE INTO articles
        (feed_id, guid, title, url, author, summary, content, image_url, enclosure_url, enclosure_type, enclosure_length, published_at, reading_time)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let addedCount = 0;
    const items = parsed.items || [];

    for (const item of items) {
      const guid =
        item.guid || item.id || item.link || item.title || JSON.stringify(item);
      const rawContent =
        item.contentEncoded || item['content:encoded'] || item.content || item.summary || '';
      const cleanedContent = cleanHtml(rawContent);
      const plainSummary = stripHtml(item.contentSnippet || item.summary || rawContent).slice(
        0,
        320
      );
      const imageUrl = extractImage(item, rawContent);
      const enclosure = extractEnclosure(item);
      const publishedDate = item.isoDate || item.pubDate;
      let publishedAt = now;
      if (publishedDate) {
        const d = new Date(publishedDate);
        if (!Number.isNaN(d.getTime())) {
          publishedAt = d.toISOString();
        }
      }
      const author = item.creator || item.dcCreator || item.author || '';
      const title = (item.title || 'Untitled').trim();
      const readingTime = estimateReadingTime(cleanedContent || plainSummary);

      const result = insertArticle.run(
        feed.id,
        String(guid),
        title,
        item.link || '',
        typeof author === 'string' ? author : '',
        plainSummary,
        cleanedContent,
        imageUrl,
        enclosure.url,
        enclosure.type,
        enclosure.length,
        publishedAt,
        readingTime
      );

      if (result.changes > 0) {
        addedCount++;
        applyRulesToArticle(db, {
          id: Number(result.lastInsertRowid),
          feed_id: feed.id,
          title,
          summary: plainSummary,
          content: cleanedContent,
          author: typeof author === 'string' ? author : '',
        });
      }
    }

    const newestRow = db
      .prepare('SELECT MAX(published_at) AS newest_at FROM articles WHERE feed_id = ?')
      .get(feed.id);
    if (newestRow?.newest_at) {
      db.prepare('UPDATE feeds SET last_article_at = ? WHERE id = ?').run(
        newestRow.newest_at,
        feed.id
      );
    }

    return { feedId: feed.id, added: addedCount, error: null };
  } catch (err) {
    const message = err?.message || 'Failed to fetch feed';
    db.prepare(
      `UPDATE feeds SET
        fetch_error = ?,
        last_fetched_at = ?,
        consecutive_errors = COALESCE(consecutive_errors, 0) + 1
       WHERE id = ?`
    ).run(message, new Date().toISOString(), feed.id);
    return { feedId: feed.id, added: 0, error: message };
  }
}

/**
 * Refresh all feeds in parallel (with concurrency limit).
 */
export async function refreshAllFeeds(db) {
  const feeds = db.prepare('SELECT * FROM feeds').all();
  const results = [];
  const batchSize = 5;
  for (let i = 0; i < feeds.length; i += batchSize) {
    const batch = feeds.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map((f) => refreshFeed(db, f)));
    results.push(...batchResults);
  }
  return results;
}

/**
 * Refresh all feeds subscribed by a specific user.
 */
export async function refreshUserFeeds(db, userId) {
  const feeds = db
    .prepare(
      `SELECT f.*
       FROM feeds f
       JOIN user_subscriptions us ON us.feed_id = f.id
       WHERE us.user_id = ?`
    )
    .all(userId);
  const results = [];
  const batchSize = 5;
  for (let i = 0; i < feeds.length; i += batchSize) {
    const batch = feeds.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map((f) => refreshFeed(db, f)));
    results.push(...batchResults);
  }
  return results;
}

/**
 * Fetch full webpage and extract clean readable article HTML using @mozilla/readability.
 */
export async function fetchFullArticleContent(articleUrl) {
  if (!articleUrl) {
    throw new Error('Article has no URL');
  }
  const res = await fetch(articleUrl, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'text/html,application/xhtml+xml',
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const html = await res.text();
  const { document } = parseHTML(html);
  // Set documentURI for Readability relative link resolution
  Object.defineProperty(document, 'documentURI', {
    value: articleUrl,
    configurable: true,
  });

  const reader = new Readability(document);
  const parsed = reader.parse();
  if (!parsed || !parsed.content) {
    throw new Error('Could not extract article content');
  }
  return {
    content: cleanHtml(parsed.content),
    readingTime: estimateReadingTime(parsed.content),
  };
}

/**
 * Parse an OPML XML string into a list of { folderName, title, url, siteUrl }.
 */
export function parseOpml(xmlString) {
  const xmlParser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
  });
  const doc = xmlParser.parse(xmlString);
  const body = doc?.opml?.body;
  if (!body || !body.outline) {
    return [];
  }

  const entries = [];
  const walk = (nodes, currentFolder = null) => {
    const list = Array.isArray(nodes) ? nodes : [nodes];
    for (const node of list) {
      if (!node || typeof node !== 'object') continue;
      const xmlUrl = node['@_xmlUrl'];
      const title = node['@_title'] || node['@_text'] || '';
      const siteUrl = node['@_htmlUrl'] || '';

      if (xmlUrl) {
        entries.push({
          folderName: currentFolder,
          title: title || xmlUrl,
          url: xmlUrl,
          siteUrl,
        });
      } else if (node.outline) {
        walk(node.outline, title || currentFolder);
      }
    }
  };

  walk(body.outline);
  return entries;
}

/**
 * Generate an OPML 2.0 XML string from the database for a given user (or all feeds if omitted).
 */
export function generateOpml(db, userId = null) {
  const folders = userId
    ? db
        .prepare('SELECT * FROM folders WHERE user_id = ? ORDER BY position, name')
        .all(userId)
    : db.prepare('SELECT * FROM folders ORDER BY position, name').all();
  const feeds = userId
    ? db
        .prepare(
          `SELECT f.id, f.url, f.site_url, us.title, us.folder_id
           FROM user_subscriptions us
           JOIN feeds f ON f.id = us.feed_id
           WHERE us.user_id = ?
           ORDER BY us.title COLLATE NOCASE`
        )
        .all(userId)
    : db.prepare('SELECT * FROM feeds ORDER BY title').all();

  const outlines = [];
  const folderMap = new Map();

  for (const folder of folders) {
    const folderFeeds = feeds.filter((f) => f.folder_id === folder.id);
    if (folderFeeds.length === 0) continue;
    const node = {
      '@_text': folder.name,
      '@_title': folder.name,
      outline: folderFeeds.map((f) => ({
        '@_type': 'rss',
        '@_text': f.title,
        '@_title': f.title,
        '@_xmlUrl': f.url,
        '@_htmlUrl': f.site_url || '',
      })),
    };
    outlines.push(node);
    folderMap.set(folder.id, true);
  }

  const uncategorized = feeds.filter((f) => !f.folder_id);
  for (const f of uncategorized) {
    outlines.push({
      '@_type': 'rss',
      '@_text': f.title,
      '@_title': f.title,
      '@_xmlUrl': f.url,
      '@_htmlUrl': f.site_url || '',
    });
  }

  const builder = new XMLBuilder({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    format: true,
    suppressEmptyNode: true,
  });

  const opmlObj = {
    '?xml': { '@_version': '1.0', '@_encoding': 'UTF-8' },
    opml: {
      '@_version': '2.0',
      head: {
        title: 'Rissly Subscriptions',
        dateCreated: new Date().toUTCString(),
      },
      body: {
        outline: outlines,
      },
    },
  };

  return builder.build(opmlObj);
}
