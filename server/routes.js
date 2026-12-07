import express from 'express';
import { createAuthRouter, requireAuth, hashPassword } from './auth.js';
import {
  discoverAndParseFeed,
  refreshFeed,
  refreshAllFeeds,
  fetchFullArticleContent,
  parseOpml,
  generateOpml,
  applyRulesToArticle,
} from './feedService.js';

export function createApiRouter(db) {
  const router = express.Router();

  router.get('/health', (_req, res) => {
    res.json({ status: 'ok', app: 'Rissly' });
  });

  router.use('/auth', createAuthRouter(db));

  // All routes below require authentication
  router.use(requireAuth(db));

  // Admin: list all registered users (non-admins get 403)
  router.get('/users', (req, res) => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const users = db
      .prepare(
        `SELECT id, username, email, role, status, provider, avatar_url, created_at
         FROM users
         ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END, id ASC`
      )
      .all();
    res.json({ users });
  });

  // Admin: create a new active user directly
  router.post('/users', (req, res) => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const username = (req.body?.username || '').trim();
    const email = (req.body?.email || '').trim();
    const password = String(req.body?.password || '');
    const role = req.body?.role === 'admin' ? 'admin' : 'user';

    if (username.length < 3) {
      return res
        .status(400)
        .json({ error: 'Username must be at least 3 characters' });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: 'Password must be at least 6 characters' });
    }

    const existing = db
      .prepare('SELECT id FROM users WHERE username = ? COLLATE NOCASE')
      .get(username);
    if (existing) {
      return res.status(409).json({ error: 'Username already taken' });
    }
    if (email) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'Invalid email address' });
      }
      const existingEmail = db
        .prepare("SELECT id FROM users WHERE email != '' AND email = ? COLLATE NOCASE")
        .get(email);
      if (existingEmail) {
        return res.status(409).json({ error: 'Email already in use' });
      }
    }

    const passwordHash = hashPassword(password);
    const result = db
      .prepare(
        `INSERT INTO users (username, email, password_hash, role, status, provider)
         VALUES (?, ?, ?, ?, 'active', 'local')`
      )
      .run(username, email, passwordHash, role);

    const created = db
      .prepare(
        'SELECT id, username, email, role, status, provider, avatar_url, created_at FROM users WHERE id = ?'
      )
      .get(result.lastInsertRowid);
    res.status(201).json({ user: created });
  });

  // Admin: update a user's role, status, or email
  router.patch('/users/:id', (req, res) => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const targetId = Number(req.params.id);
    const target = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
    if (!target) return res.status(404).json({ error: 'User not found' });

    const nextRole =
      req.body?.role === 'admin' || req.body?.role === 'user'
        ? req.body.role
        : target.role;
    const nextStatus =
      req.body?.status === 'active' || req.body?.status === 'pending'
        ? req.body.status
        : target.status || 'active';

    if (targetId === req.user.id && nextRole !== 'admin') {
      return res
        .status(400)
        .json({ error: 'You cannot remove your own admin privileges' });
    }
    if (targetId === req.user.id && nextStatus !== 'active') {
      return res
        .status(400)
        .json({ error: 'You cannot deactivate your own account' });
    }

    const nextEmail =
      req.body?.email !== undefined
        ? String(req.body.email).trim()
        : target.email;

    db.prepare('UPDATE users SET role = ?, status = ?, email = ? WHERE id = ?').run(
      nextRole,
      nextStatus,
      nextEmail,
      targetId
    );

    const updated = db
      .prepare(
        'SELECT id, username, email, role, status, provider, avatar_url, created_at FROM users WHERE id = ?'
      )
      .get(targetId);
    res.json({ user: updated });
  });

  // Admin: delete a user
  router.delete('/users/:id', (req, res) => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const targetId = Number(req.params.id);
    if (targetId === req.user.id) {
      return res
        .status(400)
        .json({ error: 'You cannot delete your own account while signed in' });
    }
    db.prepare('DELETE FROM users WHERE id = ?').run(targetId);
    res.json({ deleted: true });
  });

  // Overview: folders, feeds with unread counts, tags, smart counts, settings
  router.get('/overview', (req, res) => {
    const userId = req.user.id;
    const folders = db
      .prepare('SELECT * FROM folders ORDER BY position, name')
      .all();

    const feeds = db
      .prepare(
        `SELECT f.*,
          (SELECT COUNT(*)
           FROM articles a
           LEFT JOIN user_article_states uas ON uas.article_id = a.id AND uas.user_id = ?
           WHERE a.feed_id = f.id AND COALESCE(uas.is_read, 0) = 0) AS unread_count
         FROM feeds f
         ORDER BY f.title COLLATE NOCASE`
      )
      .all(userId);

    const tags = db
      .prepare(
        `SELECT t.*,
          (SELECT COUNT(*) FROM article_tags at WHERE at.tag_id = t.id) AS article_count
         FROM tags t
         ORDER BY t.name COLLATE NOCASE`
      )
      .all();

    const counts = db
      .prepare(
        `SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN COALESCE(uas.is_read, 0) = 0 THEN 1 ELSE 0 END) AS unread,
          SUM(CASE WHEN COALESCE(uas.is_starred, 0) = 1 THEN 1 ELSE 0 END) AS starred,
          SUM(CASE WHEN COALESCE(uas.is_read_later, 0) = 1 THEN 1 ELSE 0 END) AS read_later,
          SUM(CASE WHEN COALESCE(uas.is_read, 0) = 1 THEN 1 ELSE 0 END) AS recent
         FROM articles a
         LEFT JOIN user_article_states uas ON uas.article_id = a.id AND uas.user_id = ?`
      )
      .get(userId);

    const settingsRows = db.prepare('SELECT key, value FROM settings').all();
    const settings = {};
    for (const row of settingsRows) {
      settings[row.key] = row.value;
    }

    let adminStats = null;
    if (req.user?.role === 'admin') {
      const userStats = db
        .prepare(
          `SELECT
            COUNT(*) AS total,
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending
           FROM users`
        )
        .get();
      adminStats = {
        totalUsers: userStats?.total || 0,
        pendingUsers: userStats?.pending || 0,
      };
    }

    res.json({
      folders,
      feeds,
      tags,
      counts: {
        all: counts?.total || 0,
        unread: counts?.unread || 0,
        starred: counts?.starred || 0,
        read_later: counts?.read_later || 0,
        recent: counts?.recent || 0,
      },
      settings,
      adminStats,
    });
  });

  // Folders
  router.post('/folders', (req, res) => {
    const name = (req.body?.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Folder name is required' });
    try {
      const result = db
        .prepare('INSERT INTO folders (name) VALUES (?)')
        .run(name);
      const folder = db
        .prepare('SELECT * FROM folders WHERE id = ?')
        .get(result.lastInsertRowid);
      res.status(201).json(folder);
    } catch {
      res.status(409).json({ error: 'Folder already exists' });
    }
  });

  router.patch('/folders/:id', (req, res) => {
    const name = (req.body?.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Folder name is required' });
    try {
      db.prepare('UPDATE folders SET name = ? WHERE id = ?').run(
        name,
        Number(req.params.id)
      );
      const folder = db
        .prepare('SELECT * FROM folders WHERE id = ?')
        .get(Number(req.params.id));
      res.json(folder);
    } catch {
      res.status(409).json({ error: 'Folder name already exists' });
    }
  });

  router.delete('/folders/:id', (req, res) => {
    db.prepare('DELETE FROM folders WHERE id = ?').run(Number(req.params.id));
    res.json({ deleted: true });
  });

  // Feeds
  router.post('/feeds', async (req, res) => {
    const { url, folderId, title } = req.body || {};
    if (!url || !url.trim()) {
      return res.status(400).json({ error: 'Feed URL is required' });
    }

    try {
      const { feedUrl, parsed } = await discoverAndParseFeed(url);
      const existing = db
        .prepare('SELECT * FROM feeds WHERE url = ?')
        .get(feedUrl);
      if (existing) {
        return res.status(409).json({ error: 'Feed already subscribed', feed: existing });
      }

      const feedTitle = (title || parsed.title || feedUrl).trim();
      let faviconUrl = '';
      try {
        const u = new URL(parsed.link || feedUrl);
        faviconUrl = `${u.origin}/favicon.ico`;
      } catch {
        // ignore
      }

      const result = db
        .prepare(
          `INSERT INTO feeds (title, url, site_url, description, favicon_url, folder_id)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .run(
          feedTitle,
          feedUrl,
          parsed.link || '',
          parsed.description || '',
          faviconUrl,
          folderId ? Number(folderId) : null
        );

      const newFeed = db
        .prepare('SELECT * FROM feeds WHERE id = ?')
        .get(result.lastInsertRowid);

      const refreshResult = await refreshFeed(db, newFeed);
      const updatedFeed = db
        .prepare(
          `SELECT f.*,
            (SELECT COUNT(*)
             FROM articles a
             LEFT JOIN user_article_states uas ON uas.article_id = a.id AND uas.user_id = ?
             WHERE a.feed_id = f.id AND COALESCE(uas.is_read, 0) = 0) AS unread_count
           FROM feeds f WHERE f.id = ?`
        )
        .get(req.user.id, newFeed.id);

      res.status(201).json({ feed: updatedFeed, addedArticles: refreshResult.added });
    } catch (err) {
      res.status(400).json({ error: err.message || 'Could not subscribe to feed' });
    }
  });

  router.patch('/feeds/:id', (req, res) => {
    const id = Number(req.params.id);
    const feed = db.prepare('SELECT * FROM feeds WHERE id = ?').get(id);
    if (!feed) return res.status(404).json({ error: 'Feed not found' });

    const nextTitle =
      req.body?.title !== undefined ? String(req.body.title).trim() : feed.title;
    const nextFolderId =
      req.body?.folder_id !== undefined
        ? req.body.folder_id
          ? Number(req.body.folder_id)
          : null
        : feed.folder_id;

    db.prepare('UPDATE feeds SET title = ?, folder_id = ? WHERE id = ?').run(
      nextTitle || feed.title,
      nextFolderId,
      id
    );
    const updated = db.prepare('SELECT * FROM feeds WHERE id = ?').get(id);
    res.json(updated);
  });

  router.delete('/feeds/:id', (req, res) => {
    db.prepare('DELETE FROM feeds WHERE id = ?').run(Number(req.params.id));
    res.json({ deleted: true });
  });

  router.post('/feeds/refresh-all', async (_req, res) => {
    const results = await refreshAllFeeds(db);
    const totalAdded = results.reduce((sum, r) => sum + r.added, 0);
    res.json({ results, totalAdded });
  });

  router.post('/feeds/:id/refresh', async (req, res) => {
    const feed = db
      .prepare('SELECT * FROM feeds WHERE id = ?')
      .get(Number(req.params.id));
    if (!feed) return res.status(404).json({ error: 'Feed not found' });
    const result = await refreshFeed(db, feed);
    res.json(result);
  });

  // Articles
  router.get('/articles', (req, res) => {
    const {
      view = 'all',
      feedId,
      folderId,
      tagId,
      unreadOnly,
      sort = 'newest',
      q,
      limit = '60',
      offset = '0',
    } = req.query;

    const userId = req.user.id;
    const conditions = [];
    const params = [];

    if (view === 'unread') {
      conditions.push('COALESCE(uas.is_read, 0) = 0');
    } else if (view === 'starred') {
      conditions.push('COALESCE(uas.is_starred, 0) = 1');
    } else if (view === 'read_later') {
      conditions.push('COALESCE(uas.is_read_later, 0) = 1');
    } else if (view === 'recent') {
      conditions.push('COALESCE(uas.is_read, 0) = 1');
    }

    if (feedId) {
      conditions.push('a.feed_id = ?');
      params.push(Number(feedId));
    }

    if (folderId) {
      conditions.push('f.folder_id = ?');
      params.push(Number(folderId));
    }

    if (tagId) {
      conditions.push(
        'EXISTS (SELECT 1 FROM article_tags at WHERE at.article_id = a.id AND at.tag_id = ?)'
      );
      params.push(Number(tagId));
    }

    if (unreadOnly === 'true' && view !== 'unread' && view !== 'recent') {
      conditions.push('COALESCE(uas.is_read, 0) = 0');
    }

    if (q && String(q).trim()) {
      const term = `%${String(q).trim()}%`;
      conditions.push(
        '(a.title LIKE ? OR a.summary LIKE ? OR a.content LIKE ? OR a.author LIKE ? OR f.title LIKE ?)'
      );
      params.push(term, term, term, term, term);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderBy =
      view === 'recent'
        ? 'uas.read_at DESC, a.published_at DESC'
        : sort === 'oldest'
          ? 'a.published_at ASC'
          : 'a.published_at DESC';

    const lim = Math.min(200, Math.max(1, Number(limit) || 60));
    const off = Math.max(0, Number(offset) || 0);

    const rows = db
      .prepare(
        `SELECT a.*,
          COALESCE(uas.is_read, 0) AS is_read,
          uas.read_at AS read_at,
          COALESCE(uas.is_starred, 0) AS is_starred,
          COALESCE(uas.is_read_later, 0) AS is_read_later,
          f.title AS feed_title, f.favicon_url AS feed_favicon, f.site_url AS feed_site_url
         FROM articles a
         JOIN feeds f ON f.id = a.feed_id
         LEFT JOIN user_article_states uas ON uas.article_id = a.id AND uas.user_id = ?
         ${whereClause}
         ORDER BY ${orderBy}
         LIMIT ? OFFSET ?`
      )
      .all(userId, ...params, lim, off);

    // Attach tags for returned articles
    const articleIds = rows.map((r) => r.id);
    const tagsByArticle = new Map();
    if (articleIds.length > 0) {
      const placeholders = articleIds.map(() => '?').join(',');
      const tagRows = db
        .prepare(
          `SELECT at.article_id, t.id, t.name, t.color
           FROM article_tags at
           JOIN tags t ON t.id = at.tag_id
           WHERE at.article_id IN (${placeholders})`
        )
        .all(...articleIds);
      for (const tr of tagRows) {
        if (!tagsByArticle.has(tr.article_id)) {
          tagsByArticle.set(tr.article_id, []);
        }
        tagsByArticle.get(tr.article_id).push({
          id: tr.id,
          name: tr.name,
          color: tr.color,
        });
      }
    }

    const articles = rows.map((r) => ({
      ...r,
      is_read: Boolean(r.is_read),
      is_starred: Boolean(r.is_starred),
      is_read_later: Boolean(r.is_read_later),
      tags: tagsByArticle.get(r.id) || [],
    }));

    res.json({ articles });
  });

  router.patch('/articles/:id', (req, res) => {
    const id = Number(req.params.id);
    const userId = req.user.id;
    const article = db.prepare('SELECT * FROM articles WHERE id = ?').get(id);
    if (!article) return res.status(404).json({ error: 'Article not found' });

    const cur = db
      .prepare(
        'SELECT is_read, read_at, is_starred, is_read_later FROM user_article_states WHERE user_id = ? AND article_id = ?'
      )
      .get(userId, id) || {
      is_read: 0,
      read_at: null,
      is_starred: 0,
      is_read_later: 0,
    };

    const nextRead =
      req.body?.is_read !== undefined ? (req.body.is_read ? 1 : 0) : cur.is_read;
    const nextReadAt =
      req.body?.is_read !== undefined
        ? nextRead
          ? new Date().toISOString()
          : null
        : cur.read_at;
    const nextStarred =
      req.body?.is_starred !== undefined
        ? req.body.is_starred
          ? 1
          : 0
        : cur.is_starred;
    const nextReadLater =
      req.body?.is_read_later !== undefined
        ? req.body.is_read_later
          ? 1
          : 0
        : cur.is_read_later;

    db.prepare(
      `INSERT INTO user_article_states (user_id, article_id, is_read, read_at, is_starred, is_read_later)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, article_id) DO UPDATE SET
         is_read = excluded.is_read,
         read_at = excluded.read_at,
         is_starred = excluded.is_starred,
         is_read_later = excluded.is_read_later`
    ).run(userId, id, nextRead, nextReadAt, nextStarred, nextReadLater);

    const updated = db
      .prepare(
        `SELECT a.*,
          COALESCE(uas.is_read, 0) AS is_read,
          uas.read_at AS read_at,
          COALESCE(uas.is_starred, 0) AS is_starred,
          COALESCE(uas.is_read_later, 0) AS is_read_later
         FROM articles a
         LEFT JOIN user_article_states uas ON uas.article_id = a.id AND uas.user_id = ?
         WHERE a.id = ?`
      )
      .get(userId, id);
    res.json({
      ...updated,
      is_read: Boolean(updated.is_read),
      is_starred: Boolean(updated.is_starred),
      is_read_later: Boolean(updated.is_read_later),
    });
  });

  router.post('/articles/:id/fetch-full', async (req, res) => {
    const id = Number(req.params.id);
    const article = db.prepare('SELECT * FROM articles WHERE id = ?').get(id);
    if (!article) return res.status(404).json({ error: 'Article not found' });

    if (article.full_content) {
      return res.json({
        full_content: article.full_content,
        reading_time: article.reading_time,
      });
    }

    try {
      const { content, readingTime } = await fetchFullArticleContent(article.url);
      db.prepare(
        'UPDATE articles SET full_content = ?, reading_time = ? WHERE id = ?'
      ).run(content, readingTime, id);
      res.json({ full_content: content, reading_time: readingTime });
    } catch (err) {
      res.status(400).json({ error: err.message || 'Failed to fetch full article' });
    }
  });

  router.post('/articles/mark-all-read', (req, res) => {
    const { feedId, folderId, tagId } = req.body || {};
    const userId = req.user.id;
    const now = new Date().toISOString();

    if (feedId) {
      db.prepare(
        `INSERT INTO user_article_states (user_id, article_id, is_read, read_at)
         SELECT ?, id, 1, ? FROM articles WHERE feed_id = ?
         ON CONFLICT(user_id, article_id) DO UPDATE SET
           is_read = 1,
           read_at = COALESCE(user_article_states.read_at, excluded.read_at)`
      ).run(userId, now, Number(feedId));
    } else if (folderId) {
      db.prepare(
        `INSERT INTO user_article_states (user_id, article_id, is_read, read_at)
         SELECT ?, id, 1, ? FROM articles
         WHERE feed_id IN (SELECT id FROM feeds WHERE folder_id = ?)
         ON CONFLICT(user_id, article_id) DO UPDATE SET
           is_read = 1,
           read_at = COALESCE(user_article_states.read_at, excluded.read_at)`
      ).run(userId, now, Number(folderId));
    } else if (tagId) {
      db.prepare(
        `INSERT INTO user_article_states (user_id, article_id, is_read, read_at)
         SELECT ?, id, 1, ? FROM articles
         WHERE id IN (SELECT article_id FROM article_tags WHERE tag_id = ?)
         ON CONFLICT(user_id, article_id) DO UPDATE SET
           is_read = 1,
           read_at = COALESCE(user_article_states.read_at, excluded.read_at)`
      ).run(userId, now, Number(tagId));
    } else {
      db.prepare(
        `INSERT INTO user_article_states (user_id, article_id, is_read, read_at)
         SELECT ?, id, 1, ? FROM articles
         WHERE 1=1
         ON CONFLICT(user_id, article_id) DO UPDATE SET
           is_read = 1,
           read_at = COALESCE(user_article_states.read_at, excluded.read_at)`
      ).run(userId, now);
    }

    res.json({ ok: true });
  });

  // Article Tags
  router.post('/articles/:id/tags', (req, res) => {
    const articleId = Number(req.params.id);
    let tagId = req.body?.tagId ? Number(req.body.tagId) : null;

    if (!tagId && req.body?.name) {
      const name = String(req.body.name).trim();
      if (!name) return res.status(400).json({ error: 'Tag name required' });
      const existing = db
        .prepare('SELECT id FROM tags WHERE name = ? COLLATE NOCASE')
        .get(name);
      if (existing) {
        tagId = existing.id;
      } else {
        const result = db
          .prepare('INSERT INTO tags (name, color) VALUES (?, ?)')
          .run(name, req.body?.color || '#f97316');
        tagId = Number(result.lastInsertRowid);
      }
    }

    if (!tagId) return res.status(400).json({ error: 'tagId or name required' });

    db.prepare(
      'INSERT OR IGNORE INTO article_tags (article_id, tag_id) VALUES (?, ?)'
    ).run(articleId, tagId);

    const tags = db
      .prepare(
        `SELECT t.id, t.name, t.color
         FROM article_tags at JOIN tags t ON t.id = at.tag_id
         WHERE at.article_id = ?`
      )
      .all(articleId);

    res.json({ tags });
  });

  router.delete('/articles/:id/tags/:tagId', (req, res) => {
    db.prepare(
      'DELETE FROM article_tags WHERE article_id = ? AND tag_id = ?'
    ).run(Number(req.params.id), Number(req.params.tagId));
    res.json({ ok: true });
  });

  // Tags
  router.get('/tags', (_req, res) => {
    const tags = db.prepare('SELECT * FROM tags ORDER BY name COLLATE NOCASE').all();
    res.json({ tags });
  });

  router.post('/tags', (req, res) => {
    const name = (req.body?.name || '').trim();
    const color = req.body?.color || '#f97316';
    if (!name) return res.status(400).json({ error: 'Tag name required' });
    try {
      const result = db
        .prepare('INSERT INTO tags (name, color) VALUES (?, ?)')
        .run(name, color);
      const tag = db
        .prepare('SELECT * FROM tags WHERE id = ?')
        .get(result.lastInsertRowid);
      res.status(201).json(tag);
    } catch {
      res.status(409).json({ error: 'Tag already exists' });
    }
  });

  router.delete('/tags/:id', (req, res) => {
    db.prepare('DELETE FROM tags WHERE id = ?').run(Number(req.params.id));
    res.json({ deleted: true });
  });

  // Automation Rules
  router.get('/rules', (_req, res) => {
    const rules = db
      .prepare(
        `SELECT r.*, f.title AS feed_title, t.name AS tag_name
         FROM rules r
         LEFT JOIN feeds f ON f.id = r.feed_id
         LEFT JOIN tags t ON t.id = r.action_tag_id
         ORDER BY r.id DESC`
      )
      .all()
      .map((r) => ({ ...r, enabled: Boolean(r.enabled) }));
    res.json({ rules });
  });

  router.post('/rules', (req, res) => {
    const {
      name,
      feed_id,
      match_field = 'any',
      match_operator = 'contains',
      match_value,
      action_type = 'star',
      action_tag_id,
    } = req.body || {};

    if (!name || !match_value) {
      return res.status(400).json({ error: 'Rule name and match value are required' });
    }

    const result = db
      .prepare(
        `INSERT INTO rules (name, feed_id, match_field, match_operator, match_value, action_type, action_tag_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        name.trim(),
        feed_id ? Number(feed_id) : null,
        match_field,
        match_operator,
        match_value.trim(),
        action_type,
        action_tag_id ? Number(action_tag_id) : null
      );

    const rule = db
      .prepare('SELECT * FROM rules WHERE id = ?')
      .get(result.lastInsertRowid);
    res.status(201).json({ ...rule, enabled: Boolean(rule.enabled) });
  });

  router.patch('/rules/:id', (req, res) => {
    const id = Number(req.params.id);
    const rule = db.prepare('SELECT * FROM rules WHERE id = ?').get(id);
    if (!rule) return res.status(404).json({ error: 'Rule not found' });

    const enabled =
      req.body?.enabled !== undefined ? (req.body.enabled ? 1 : 0) : rule.enabled;
    db.prepare('UPDATE rules SET enabled = ? WHERE id = ?').run(enabled, id);
    res.json({ ...rule, enabled: Boolean(enabled) });
  });

  router.delete('/rules/:id', (req, res) => {
    db.prepare('DELETE FROM rules WHERE id = ?').run(Number(req.params.id));
    res.json({ deleted: true });
  });

  router.post('/rules/run', (_req, res) => {
    const articles = db
      .prepare('SELECT id, feed_id, title, summary, content, author FROM articles WHERE is_read = 0')
      .all();
    for (const article of articles) {
      applyRulesToArticle(db, article);
    }
    res.json({ processed: articles.length });
  });

  // OPML Import / Export
  router.post('/opml/import', async (req, res) => {
    const { xml } = req.body || {};
    if (!xml || typeof xml !== 'string') {
      return res.status(400).json({ error: 'OPML XML content is required' });
    }

    try {
      const entries = parseOpml(xml);
      let imported = 0;

      const insertFolder = db.prepare(
        'INSERT OR IGNORE INTO folders (name) VALUES (?)'
      );
      const getFolder = db.prepare('SELECT id FROM folders WHERE name = ?');
      const insertFeed = db.prepare(
        `INSERT OR IGNORE INTO feeds (title, url, site_url, folder_id)
         VALUES (?, ?, ?, ?)`
      );

      for (const entry of entries) {
        let folderId = null;
        if (entry.folderName) {
          insertFolder.run(entry.folderName);
          const f = getFolder.get(entry.folderName);
          folderId = f?.id ?? null;
        }
        const r = insertFeed.run(
          entry.title,
          entry.url,
          entry.siteUrl || '',
          folderId
        );
        if (r.changes > 0) imported++;
      }

      // Trigger background refresh without blocking response too long
      refreshAllFeeds(db).catch(() => {});

      res.json({ imported, totalInFile: entries.length });
    } catch (err) {
      res.status(400).json({ error: err.message || 'Invalid OPML file' });
    }
  });

  router.get('/opml/export', (_req, res) => {
    const xml = generateOpml(db);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="rissly-subscriptions.opml"'
    );
    res.send(xml);
  });

  // Settings
  router.get('/settings', (_req, res) => {
    const rows = db.prepare('SELECT key, value FROM settings').all();
    const settings = {};
    for (const r of rows) settings[r.key] = r.value;
    res.json({ settings });
  });

  router.patch('/settings', (req, res) => {
    const updates = req.body || {};
    if (
      (Object.prototype.hasOwnProperty.call(updates, 'allow_public_registration') ||
        Object.prototype.hasOwnProperty.call(updates, 'registration_mode')) &&
      req.user?.role !== 'admin'
    ) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const upsert = db.prepare(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
    );
    for (const [k, v] of Object.entries(updates)) {
      if (k === 'initial_seeded') continue;
      if (k === 'registration_mode') {
        const mode = v === 'approval' || v === 'closed' ? v : 'open';
        upsert.run('registration_mode', mode);
        upsert.run('allow_public_registration', mode === 'open' ? 'true' : 'false');
        continue;
      }
      if (k === 'allow_public_registration' && !Object.prototype.hasOwnProperty.call(updates, 'registration_mode')) {
        const isOpen = String(v) !== 'false';
        upsert.run('allow_public_registration', isOpen ? 'true' : 'false');
        upsert.run('registration_mode', isOpen ? 'open' : 'approval');
        continue;
      }
      upsert.run(String(k), String(v));
    }
    const rows = db.prepare('SELECT key, value FROM settings').all();
    const settings = {};
    for (const r of rows) settings[r.key] = r.value;
    res.json({ settings });
  });

  return router;
}
