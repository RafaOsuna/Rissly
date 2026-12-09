import express from 'express';
import { verifyPassword, createSession, sanitizeUser } from './auth.js';
import { discoverAndParseFeed, refreshFeed } from './feedService.js';

function toHexItemId(id) {
  return `tag:google.com,2005:reader/item/${Number(id).toString(16).padStart(16, '0')}`;
}

function parseItemId(raw) {
  if (raw === undefined || raw === null) return null;
  const str = String(raw).trim();
  if (str.startsWith('tag:google.com,2005:reader/item/')) {
    const hex = str.slice('tag:google.com,2005:reader/item/'.length);
    const num = parseInt(hex, 16);
    return Number.isNaN(num) ? null : num;
  }
  const num = Number(str);
  return Number.isNaN(num) ? null : num;
}

function toArray(val) {
  if (val === undefined || val === null) return [];
  return Array.isArray(val) ? val : [val];
}

function getGreaderUser(db, req) {
  const auth = req.headers.authorization || '';
  let token = '';
  if (auth.startsWith('GoogleLogin auth=')) {
    token = auth.slice('GoogleLogin auth='.length).trim();
  } else if (auth.startsWith('Bearer ')) {
    token = auth.slice('Bearer '.length).trim();
  } else if (req.query?.T) {
    token = String(req.query.T).trim();
  }
  if (!token) return null;

  const row = db
    .prepare(
      `SELECT u.*, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token);

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  return sanitizeUser(row);
}

function formatArticleAsGreaderItem(row, folderName) {
  const pubMs = new Date(row.published_at).getTime() || Date.now();
  const pubSec = Math.floor(pubMs / 1000);
  const categories = ['user/-/state/com.google/reading-list'];
  if (row.is_read) categories.push('user/-/state/com.google/read');
  if (row.is_starred) categories.push('user/-/state/com.google/starred');
  if (folderName) categories.push(`user/-/label/${folderName}`);

  const item = {
    id: toHexItemId(row.id),
    crawlTimeMsec: String(pubMs),
    timestampUsec: String(pubMs * 1000),
    published: pubSec,
    updated: pubSec,
    title: row.title,
    canonical: row.url ? [{ href: row.url }] : [],
    alternate: row.url ? [{ href: row.url, type: 'text/html' }] : [],
    summary: {
      direction: 'ltr',
      content: row.full_content || row.content || row.summary || '',
    },
    content: {
      direction: 'ltr',
      content: row.full_content || row.content || row.summary || '',
    },
    author: row.author || '',
    categories,
    origin: {
      streamId: `feed/${row.feed_id}`,
      title: row.feed_title || '',
      htmlUrl: row.feed_site_url || '',
    },
  };
  if (row.enclosure_url) {
    item.enclosure = [
      {
        href: row.enclosure_url,
        type: row.enclosure_type || 'audio/mpeg',
        length: row.enclosure_length || 0,
      },
    ];
  }
  return item;
}

function buildStreamQuery(db, queryParams, userId) {
  const { s, xt, ot, nt, r, n = '50', c = '0' } = queryParams;
  const conditions = [];
  const params = [];

  if (s) {
    const stream = String(s);
    if (stream.startsWith('feed/')) {
      const feedKey = stream.slice(5);
      if (/^\d+$/.test(feedKey)) {
        conditions.push('a.feed_id = ?');
        params.push(Number(feedKey));
      } else {
        conditions.push('f.url = ?');
        params.push(feedKey);
      }
    } else if (stream.endsWith('/state/com.google/starred')) {
      conditions.push('COALESCE(uas.is_starred, 0) = 1');
    } else if (stream.endsWith('/state/com.google/read')) {
      conditions.push('COALESCE(uas.is_read, 0) = 1');
    } else if (stream.includes('/label/')) {
      const label = stream.split('/label/')[1];
      conditions.push(
        `(fol.name = ? OR EXISTS (SELECT 1 FROM article_tags at JOIN tags tg ON tg.id = at.tag_id WHERE at.article_id = a.id AND tg.name = ? AND tg.user_id = ?))`
      );
      params.push(label, label, userId);
    }
  }

  if (xt && String(xt).endsWith('/state/com.google/read')) {
    conditions.push('COALESCE(uas.is_read, 0) = 0');
  }

  if (ot) {
    const iso = new Date(Number(ot) * 1000).toISOString();
    conditions.push('a.published_at >= ?');
    params.push(iso);
  }
  if (nt) {
    const iso = new Date(Number(nt) * 1000).toISOString();
    conditions.push('a.published_at <= ?');
    params.push(iso);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderDir = r === 'o' ? 'ASC' : 'DESC';
  const limit = Math.min(1000, Math.max(1, Number(n) || 50));
  const offset = Math.max(0, Number(c) || 0);

  const rows = db
    .prepare(
      `SELECT a.*,
        COALESCE(uas.is_read, 0) AS is_read,
        uas.read_at AS read_at,
        COALESCE(uas.is_starred, 0) AS is_starred,
        COALESCE(uas.is_read_later, 0) AS is_read_later,
        us.title AS feed_title, f.site_url AS feed_site_url, fol.name AS folder_name
       FROM articles a
       JOIN user_subscriptions us ON us.feed_id = a.feed_id AND us.user_id = ?
       JOIN feeds f ON f.id = a.feed_id
       LEFT JOIN folders fol ON fol.id = us.folder_id
       LEFT JOIN user_article_states uas ON uas.article_id = a.id AND uas.user_id = ?
       ${whereClause}
       ORDER BY a.published_at ${orderDir}, a.id ${orderDir}
       LIMIT ? OFFSET ?`
    )
    .all(userId, userId, ...params, limit, offset);

  return { rows, nextContinuation: rows.length === limit ? String(offset + limit) : undefined };
}

/**
 * Create Express router implementing FreshRSS / Google Reader sync API.
 */
export function createGreaderRouter(db) {
  const router = express.Router();

  // ClientLogin (accepts both GET and POST with form-urlencoded or JSON)
  const handleClientLogin = (req, res) => {
    const identifier = String(
      req.body?.Email || req.query?.Email || req.body?.username || ''
    ).trim();
    const passwd = String(
      req.body?.Passwd || req.query?.Passwd || req.body?.password || ''
    );

    if (!identifier || !passwd) {
      return res.status(403).type('text/plain').send('Error=BadAuthentication');
    }

    const user = db
      .prepare(
        `SELECT * FROM users
         WHERE username = ? COLLATE NOCASE
            OR (email != '' AND email = ? COLLATE NOCASE)`
      )
      .get(identifier, identifier);

    const validLocal =
      user && user.password_hash && verifyPassword(passwd, user.password_hash);
    const validApi =
      user && user.api_password_hash && verifyPassword(passwd, user.api_password_hash);

    if (!user || (!validLocal && !validApi) || (user.status && user.status !== 'active')) {
      return res.status(403).type('text/plain').send('Error=BadAuthentication');
    }

    const { token } = createSession(db, user.id);
    res
      .status(200)
      .type('text/plain')
      .send(`SID=${token}\nLSID=${token}\nAuth=${token}\n`);
  };

  router.post('/accounts/ClientLogin', handleClientLogin);
  router.get('/accounts/ClientLogin', handleClientLogin);

  // Auth middleware for /reader/api/0/*
  router.use('/reader/api/0', (req, res, next) => {
    const user = getGreaderUser(db, req);
    if (!user) {
      return res.status(401).type('text/plain').send('Unauthorized');
    }
    req.user = user;
    next();
  });

  router.get('/reader/api/0/user-info', (req, res) => {
    res.json({
      userId: String(req.user.id),
      userName: req.user.username,
      userProfileId: String(req.user.id),
      userEmail: req.user.email || `${req.user.username}@rissly.local`,
    });
  });

  router.get('/reader/api/0/token', (_req, res) => {
    res.type('text/plain').send(`rissly-${Date.now()}`);
  });

  router.get('/reader/api/0/subscription/list', (req, res) => {
    const feeds = db
      .prepare(
        `SELECT f.*, us.title AS title, fol.name AS folder_name
         FROM user_subscriptions us
         JOIN feeds f ON f.id = us.feed_id
         LEFT JOIN folders fol ON fol.id = us.folder_id
         WHERE us.user_id = ?
         ORDER BY us.title COLLATE NOCASE`
      )
      .all(req.user.id);

    const subscriptions = feeds.map((f) => ({
      id: `feed/${f.id}`,
      title: f.title,
      categories: f.folder_name
        ? [
            {
              id: `user/-/label/${f.folder_name}`,
              label: f.folder_name,
            },
          ]
        : [],
      url: f.url,
      htmlUrl: f.site_url || f.url,
      iconUrl: f.favicon_url || '',
    }));

    res.json({ subscriptions });
  });

  router.post('/reader/api/0/subscription/edit', async (req, res) => {
    const ac = String(req.body?.ac || '');
    const s = String(req.body?.s || '');
    const t = req.body?.t ? String(req.body.t).trim() : undefined;
    const a = req.body?.a ? String(req.body.a) : undefined;
    const userId = req.user.id;

    if (ac === 'subscribe' && s.startsWith('feed/')) {
      const feedUrl = s.slice(5);
      try {
        const { feedUrl: resolvedUrl, parsed } = await discoverAndParseFeed(feedUrl);
        let folderId = null;
        if (a && a.includes('/label/')) {
          const folderName = a.split('/label/')[1];
          db.prepare('INSERT OR IGNORE INTO folders (user_id, name) VALUES (?, ?)').run(
            userId,
            folderName
          );
          folderId =
            db
              .prepare('SELECT id FROM folders WHERE user_id = ? AND name = ?')
              .get(userId, folderName)?.id ?? null;
        }
        const feedTitle = t || parsed.title || resolvedUrl;
        db.prepare(
          `INSERT OR IGNORE INTO feeds (title, url, site_url)
           VALUES (?, ?, ?)`
        ).run(feedTitle, resolvedUrl, parsed.link || '');
        const feed = db.prepare('SELECT * FROM feeds WHERE url = ?').get(resolvedUrl);
        if (feed) {
          db.prepare(
            `INSERT OR IGNORE INTO user_subscriptions (user_id, feed_id, title, folder_id)
             VALUES (?, ?, ?, ?)`
          ).run(userId, feed.id, feedTitle, folderId);
          await refreshFeed(db, feed);
        }
        return res.type('text/plain').send('OK');
      } catch (err) {
        return res.status(400).type('text/plain').send(err.message);
      }
    }

    if (s.startsWith('feed/')) {
      const feedKey = s.slice(5);
      const feed = /^\d+$/.test(feedKey)
        ? db.prepare('SELECT * FROM feeds WHERE id = ?').get(Number(feedKey))
        : db.prepare('SELECT * FROM feeds WHERE url = ?').get(feedKey);

      if (feed) {
        if (ac === 'unsubscribe') {
          db.prepare(
            'DELETE FROM user_subscriptions WHERE user_id = ? AND feed_id = ?'
          ).run(userId, feed.id);
          db.prepare(
            'DELETE FROM feeds WHERE id = ? AND NOT EXISTS (SELECT 1 FROM user_subscriptions WHERE feed_id = ?)'
          ).run(feed.id, feed.id);
        } else if (ac === 'edit') {
          if (t) {
            db.prepare(
              'UPDATE user_subscriptions SET title = ? WHERE user_id = ? AND feed_id = ?'
            ).run(t, userId, feed.id);
          }
          if (a && a.includes('/label/')) {
            const folderName = a.split('/label/')[1];
            db.prepare('INSERT OR IGNORE INTO folders (user_id, name) VALUES (?, ?)').run(
              userId,
              folderName
            );
            const folderId =
              db
                .prepare('SELECT id FROM folders WHERE user_id = ? AND name = ?')
                .get(userId, folderName)?.id ?? null;
            db.prepare(
              'UPDATE user_subscriptions SET folder_id = ? WHERE user_id = ? AND feed_id = ?'
            ).run(folderId, userId, feed.id);
          }
        }
      }
    }

    res.type('text/plain').send('OK');
  });

  router.get('/reader/api/0/tag/list', (req, res) => {
    const folders = db
      .prepare('SELECT name FROM folders WHERE user_id = ? ORDER BY name')
      .all(req.user.id);
    const tags = db
      .prepare('SELECT name FROM tags WHERE user_id = ? ORDER BY name')
      .all(req.user.id);

    const list = [
      { id: 'user/-/state/com.google/starred' },
      ...folders.map((f) => ({
        id: `user/-/label/${f.name}`,
        type: 'folder',
      })),
      ...tags.map((tg) => ({
        id: `user/-/label/${tg.name}`,
        type: 'tag',
      })),
    ];

    res.json({ tags: list });
  });

  router.get('/reader/api/0/unread-count', (req, res) => {
    const rows = db
      .prepare(
        `SELECT f.id,
          COUNT(a.id) AS unread_count,
          MAX(a.published_at) AS newest_at
         FROM user_subscriptions us
         JOIN feeds f ON f.id = us.feed_id
         LEFT JOIN articles a ON a.feed_id = f.id
         LEFT JOIN user_article_states uas ON uas.article_id = a.id AND uas.user_id = ?
         WHERE us.user_id = ? AND (a.id IS NULL OR COALESCE(uas.is_read, 0) = 0)
         GROUP BY f.id`
      )
      .all(req.user.id, req.user.id);

    const unreadcounts = rows
      .filter((r) => r.unread_count > 0)
      .map((r) => ({
        id: `feed/${r.id}`,
        count: r.unread_count,
        newestItemTimestampUsec: String(
          (new Date(r.newest_at || Date.now()).getTime() || Date.now()) * 1000
        ),
      }));

    res.json({ max: 1000, unreadcounts });
  });

  router.get('/reader/api/0/stream/items/ids', (req, res) => {
    const { rows, nextContinuation } = buildStreamQuery(db, req.query, req.user.id);
    const itemRefs = rows.map((r) => {
      const pubMs = new Date(r.published_at).getTime() || Date.now();
      return {
        id: String(r.id),
        directStreamIds: [`feed/${r.feed_id}`],
        timestampUsec: String(pubMs * 1000),
      };
    });

    const payload = { itemRefs };
    if (nextContinuation) payload.continuation = nextContinuation;
    res.json(payload);
  });

  const handleStreamContents = (req, res) => {
    const streamParam =
      req.params[0] || req.params.splat || req.query.s || 'user/-/state/com.google/reading-list';
    const { rows, nextContinuation } = buildStreamQuery(
      db,
      {
        ...req.query,
        s: streamParam,
      },
      req.user.id
    );

    const payload = {
      direction: 'ltr',
      id: streamParam,
      title: 'Rissly',
      updated: Math.floor(Date.now() / 1000),
      items: rows.map((r) => formatArticleAsGreaderItem(r, r.folder_name)),
    };
    if (nextContinuation) payload.continuation = nextContinuation;
    res.json(payload);
  };

  router.get('/reader/api/0/stream/contents', handleStreamContents);
  router.get('/reader/api/0/stream/contents/{*splat}', handleStreamContents);

  router.post('/reader/api/0/stream/items/contents', (req, res) => {
    const ids = toArray(req.body?.i || req.query?.i)
      .map(parseItemId)
      .filter((id) => id !== null);

    if (ids.length === 0) {
      return res.json({ id: 'user/-/state/com.google/reading-list', items: [] });
    }

    const placeholders = ids.map(() => '?').join(',');
    const rows = db
      .prepare(
        `SELECT a.*,
          COALESCE(uas.is_read, 0) AS is_read,
          uas.read_at AS read_at,
          COALESCE(uas.is_starred, 0) AS is_starred,
          COALESCE(uas.is_read_later, 0) AS is_read_later,
          us.title AS feed_title, f.site_url AS feed_site_url, fol.name AS folder_name
         FROM articles a
         JOIN user_subscriptions us ON us.feed_id = a.feed_id AND us.user_id = ?
         JOIN feeds f ON f.id = a.feed_id
         LEFT JOIN folders fol ON fol.id = us.folder_id
         LEFT JOIN user_article_states uas ON uas.article_id = a.id AND uas.user_id = ?
         WHERE a.id IN (${placeholders})`
      )
      .all(req.user.id, req.user.id, ...ids);

    res.json({
      id: 'user/-/state/com.google/reading-list',
      items: rows.map((r) => formatArticleAsGreaderItem(r, r.folder_name)),
    });
  });

  router.post('/reader/api/0/edit-tag', (req, res) => {
    const ids = toArray(req.body?.i)
      .map(parseItemId)
      .filter((id) => id !== null);
    const addTags = toArray(req.body?.a).map(String);
    const removeTags = toArray(req.body?.r).map(String);

    if (ids.length > 0) {
      const now = new Date().toISOString();
      const userId = req.user.id;
      const upsertRead = db.prepare(
        `INSERT INTO user_article_states (user_id, article_id, is_read, read_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(user_id, article_id) DO UPDATE SET
           is_read = excluded.is_read,
           read_at = excluded.read_at`
      );
      const upsertStar = db.prepare(
        `INSERT INTO user_article_states (user_id, article_id, is_starred)
         VALUES (?, ?, ?)
         ON CONFLICT(user_id, article_id) DO UPDATE SET
           is_starred = excluded.is_starred`
      );

      for (const tag of addTags) {
        if (tag.endsWith('/state/com.google/read')) {
          for (const id of ids) upsertRead.run(userId, id, 1, now);
        } else if (tag.endsWith('/state/com.google/starred')) {
          for (const id of ids) upsertStar.run(userId, id, 1);
        }
      }

      for (const tag of removeTags) {
        if (tag.endsWith('/state/com.google/read')) {
          for (const id of ids) upsertRead.run(userId, id, 0, null);
        } else if (tag.endsWith('/state/com.google/starred')) {
          for (const id of ids) upsertStar.run(userId, id, 0);
        }
      }
    }

    res.type('text/plain').send('OK');
  });

  router.post('/reader/api/0/mark-all-as-read', (req, res) => {
    const s = String(req.body?.s || '');
    const now = new Date().toISOString();
    const userId = req.user.id;

    if (s.startsWith('feed/')) {
      const feedKey = s.slice(5);
      if (/^\d+$/.test(feedKey)) {
        db.prepare(
          `INSERT INTO user_article_states (user_id, article_id, is_read, read_at)
           SELECT ?, a.id, 1, ?
           FROM articles a
           JOIN user_subscriptions us ON us.feed_id = a.feed_id AND us.user_id = ?
           WHERE a.feed_id = ?
           ON CONFLICT(user_id, article_id) DO UPDATE SET
             is_read = 1,
             read_at = COALESCE(user_article_states.read_at, excluded.read_at)`
        ).run(userId, now, userId, Number(feedKey));
      }
    } else if (s.includes('/label/')) {
      const label = s.split('/label/')[1];
      db.prepare(
        `INSERT INTO user_article_states (user_id, article_id, is_read, read_at)
         SELECT ?, a.id, 1, ?
         FROM articles a
         JOIN user_subscriptions us ON us.feed_id = a.feed_id AND us.user_id = ?
         JOIN folders fol ON fol.id = us.folder_id
         WHERE fol.name = ? AND fol.user_id = ?
         ON CONFLICT(user_id, article_id) DO UPDATE SET
           is_read = 1,
           read_at = COALESCE(user_article_states.read_at, excluded.read_at)`
      ).run(userId, now, userId, label, userId);
    } else {
      db.prepare(
        `INSERT INTO user_article_states (user_id, article_id, is_read, read_at)
         SELECT ?, a.id, 1, ?
         FROM articles a
         JOIN user_subscriptions us ON us.feed_id = a.feed_id AND us.user_id = ?
         ON CONFLICT(user_id, article_id) DO UPDATE SET
           is_read = 1,
           read_at = COALESCE(user_article_states.read_at, excluded.read_at)`
      ).run(userId, now, userId);
    }

    res.type('text/plain').send('OK');
  });

  return router;
}
