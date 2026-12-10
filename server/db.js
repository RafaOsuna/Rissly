import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

let dbInstance = null;

/**
 * Initialize or return the singleton SQLite database connection.
 * @param {string} [customPath] Optional custom path (e.g., ':memory:' for tests).
 * @returns {DatabaseSync}
 */
export function getDb(customPath) {
  if (dbInstance && !customPath) {
    return dbInstance;
  }

  const dbPath =
    customPath ||
    process.env.RISSLY_DB_PATH ||
    path.join(process.cwd(), 'data', 'rissly.db');

  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  initSchema(db);
  seedDefaults(db);

  if (!customPath) {
    dbInstance = db;
  }
  return db;
}

export function resetDbForTests(customPath = ':memory:') {
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // ignore
    }
  }
  dbInstance = getDb(customPath);
  return dbInstance;
}

export const DEFAULT_USER_SETTINGS = {
  language: 'en',
  theme: 'light',
  accent_color: 'orange',
  view_mode: 'magazine',
  refresh_interval: '15',
  reader_font: 'sans',
  reader_font_size: '17',
  reader_sepia: 'false',
  hide_empty: 'false',
  show_reading_pane: 'true',
  mark_read_on_open: 'true',
};

const GLOBAL_ONLY_SETTINGS = new Set([
  'allow_public_registration',
  'registration_mode',
  'initial_seeded',
]);

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT DEFAULT '',
      password_hash TEXT DEFAULT '',
      role TEXT NOT NULL DEFAULT 'user',
      provider TEXT NOT NULL DEFAULT 'local',
      google_id TEXT DEFAULT '',
      avatar_url TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active',
      api_password_hash TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      remember_me INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS folders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, name)
    );

    CREATE TABLE IF NOT EXISTS feeds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      url TEXT NOT NULL UNIQUE,
      site_url TEXT DEFAULT '',
      description TEXT DEFAULT '',
      favicon_url TEXT DEFAULT '',
      folder_id INTEGER,
      last_fetched_at TEXT,
      last_success_at TEXT,
      last_article_at TEXT,
      fetch_error TEXT DEFAULT '',
      consecutive_errors INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_subscriptions (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      feed_id INTEGER NOT NULL REFERENCES feeds(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      folder_id INTEGER REFERENCES folders(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, feed_id)
    );

    CREATE INDEX IF NOT EXISTS idx_usub_user ON user_subscriptions(user_id);
    CREATE INDEX IF NOT EXISTS idx_usub_feed ON user_subscriptions(feed_id);

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      feed_id INTEGER NOT NULL REFERENCES feeds(id) ON DELETE CASCADE,
      guid TEXT NOT NULL,
      title TEXT NOT NULL,
      url TEXT DEFAULT '',
      author TEXT DEFAULT '',
      summary TEXT DEFAULT '',
      content TEXT DEFAULT '',
      full_content TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      enclosure_url TEXT DEFAULT '',
      enclosure_type TEXT DEFAULT '',
      enclosure_length INTEGER NOT NULL DEFAULT 0,
      published_at TEXT NOT NULL DEFAULT (datetime('now')),
      is_read INTEGER NOT NULL DEFAULT 0,
      read_at TEXT,
      is_starred INTEGER NOT NULL DEFAULT 0,
      is_read_later INTEGER NOT NULL DEFAULT 0,
      reading_time INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(feed_id, guid)
    );

    CREATE INDEX IF NOT EXISTS idx_articles_feed_id ON articles(feed_id);
    CREATE INDEX IF NOT EXISTS idx_articles_published_at ON articles(published_at DESC);
    CREATE INDEX IF NOT EXISTS idx_articles_is_read ON articles(is_read);
    CREATE INDEX IF NOT EXISTS idx_articles_is_starred ON articles(is_starred);
    CREATE INDEX IF NOT EXISTS idx_articles_is_read_later ON articles(is_read_later);

    CREATE TABLE IF NOT EXISTS tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#f97316',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, name)
    );

    CREATE TABLE IF NOT EXISTS article_tags (
      article_id INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
      tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
      PRIMARY KEY (article_id, tag_id)
    );

    CREATE TABLE IF NOT EXISTS rules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      feed_id INTEGER REFERENCES feeds(id) ON DELETE CASCADE,
      match_field TEXT NOT NULL DEFAULT 'any',
      match_operator TEXT NOT NULL DEFAULT 'contains',
      match_value TEXT NOT NULL,
      action_type TEXT NOT NULL DEFAULT 'star',
      action_tag_id INTEGER REFERENCES tags(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      key TEXT NOT NULL,
      value TEXT NOT NULL,
      PRIMARY KEY (user_id, key)
    );

    CREATE TABLE IF NOT EXISTS user_article_states (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      article_id INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
      is_read INTEGER NOT NULL DEFAULT 0,
      read_at TEXT,
      is_starred INTEGER NOT NULL DEFAULT 0,
      is_read_later INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, article_id)
    );

    CREATE INDEX IF NOT EXISTS idx_uas_user_read ON user_article_states(user_id, is_read);
    CREATE INDEX IF NOT EXISTS idx_uas_user_starred ON user_article_states(user_id, is_starred);
    CREATE INDEX IF NOT EXISTS idx_uas_user_read_later ON user_article_states(user_id, is_read_later);
  `);

  // Safe migration for api_password_hash and status on existing databases
  const userCols = db.prepare('PRAGMA table_info(users)').all();
  if (!userCols.some((c) => c.name === 'api_password_hash')) {
    db.exec("ALTER TABLE users ADD COLUMN api_password_hash TEXT DEFAULT ''");
  }
  if (!userCols.some((c) => c.name === 'status')) {
    db.exec("ALTER TABLE users ADD COLUMN status TEXT NOT NULL DEFAULT 'active'");
  }

  // Safe migration for remember_me on sessions table
  const sessionCols = db.prepare('PRAGMA table_info(sessions)').all();
  if (!sessionCols.some((c) => c.name === 'remember_me')) {
    db.exec('ALTER TABLE sessions ADD COLUMN remember_me INTEGER NOT NULL DEFAULT 0');
  }

  // Safe migration for feed health columns on existing databases
  const feedCols = db.prepare('PRAGMA table_info(feeds)').all();
  if (!feedCols.some((c) => c.name === 'consecutive_errors')) {
    db.exec('ALTER TABLE feeds ADD COLUMN consecutive_errors INTEGER NOT NULL DEFAULT 0');
  }
  if (!feedCols.some((c) => c.name === 'last_success_at')) {
    db.exec('ALTER TABLE feeds ADD COLUMN last_success_at TEXT');
  }
  if (!feedCols.some((c) => c.name === 'last_article_at')) {
    db.exec('ALTER TABLE feeds ADD COLUMN last_article_at TEXT');
  }

  // Safe migration for podcast/enclosure columns on existing databases
  const articleCols = db.prepare('PRAGMA table_info(articles)').all();
  if (!articleCols.some((c) => c.name === 'enclosure_url')) {
    db.exec("ALTER TABLE articles ADD COLUMN enclosure_url TEXT DEFAULT ''");
  }
  if (!articleCols.some((c) => c.name === 'enclosure_type')) {
    db.exec("ALTER TABLE articles ADD COLUMN enclosure_type TEXT DEFAULT ''");
  }
  if (!articleCols.some((c) => c.name === 'enclosure_length')) {
    db.exec('ALTER TABLE articles ADD COLUMN enclosure_length INTEGER NOT NULL DEFAULT 0');
  }

  // Safe migration from single-tenant schema (v0.20.0) to multi-tenant schema
  const firstUser = db
    .prepare('SELECT id FROM users ORDER BY id ASC LIMIT 1')
    .get();

  const folderCols = db.prepare('PRAGMA table_info(folders)').all();
  if (!folderCols.some((c) => c.name === 'user_id')) {
    db.exec('PRAGMA foreign_keys = OFF;');
    try {
      db.exec(`
        CREATE TABLE folders_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          name TEXT NOT NULL,
          position INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          UNIQUE(user_id, name)
        );
      `);
      if (firstUser) {
        db.prepare(
          `INSERT INTO folders_new (id, user_id, name, position, created_at)
           SELECT id, ?, name, position, created_at FROM folders`
        ).run(firstUser.id);
      }
      db.exec('DROP TABLE folders; ALTER TABLE folders_new RENAME TO folders;');
    } finally {
      db.exec('PRAGMA foreign_keys = ON;');
    }
  }

  const tagCols = db.prepare('PRAGMA table_info(tags)').all();
  if (!tagCols.some((c) => c.name === 'user_id')) {
    db.exec('PRAGMA foreign_keys = OFF;');
    try {
      db.exec(`
        CREATE TABLE tags_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          name TEXT NOT NULL,
          color TEXT NOT NULL DEFAULT '#f97316',
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          UNIQUE(user_id, name)
        );
      `);
      if (firstUser) {
        db.prepare(
          `INSERT INTO tags_new (id, user_id, name, color, created_at)
           SELECT id, ?, name, color, created_at FROM tags`
        ).run(firstUser.id);
      }
      db.exec('DROP TABLE tags; ALTER TABLE tags_new RENAME TO tags;');
    } finally {
      db.exec('PRAGMA foreign_keys = ON;');
    }
  }

  const ruleCols = db.prepare('PRAGMA table_info(rules)').all();
  if (!ruleCols.some((c) => c.name === 'user_id')) {
    db.exec('PRAGMA foreign_keys = OFF;');
    try {
      db.exec(`
        CREATE TABLE rules_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          name TEXT NOT NULL,
          enabled INTEGER NOT NULL DEFAULT 1,
          feed_id INTEGER REFERENCES feeds(id) ON DELETE CASCADE,
          match_field TEXT NOT NULL DEFAULT 'any',
          match_operator TEXT NOT NULL DEFAULT 'contains',
          match_value TEXT NOT NULL,
          action_type TEXT NOT NULL DEFAULT 'star',
          action_tag_id INTEGER REFERENCES tags(id) ON DELETE SET NULL,
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
      `);
      if (firstUser) {
        db.prepare(
          `INSERT INTO rules_new (id, user_id, name, enabled, feed_id, match_field, match_operator, match_value, action_type, action_tag_id, created_at)
           SELECT id, ?, name, enabled, feed_id, match_field, match_operator, match_value, action_type, action_tag_id, created_at FROM rules`
        ).run(firstUser.id);
      }
      db.exec('DROP TABLE rules; ALTER TABLE rules_new RENAME TO rules;');
    } finally {
      db.exec('PRAGMA foreign_keys = ON;');
    }
  }

  // Migrate legacy global feeds into user_subscriptions for the first user
  const usubCount =
    db.prepare('SELECT COUNT(*) AS cnt FROM user_subscriptions').get()?.cnt || 0;
  if (usubCount === 0 && firstUser) {
    const legacyFeeds = db.prepare('SELECT id, title, folder_id FROM feeds').all();
    const insSub = db.prepare(
      `INSERT OR IGNORE INTO user_subscriptions (user_id, feed_id, title, folder_id)
       VALUES (?, ?, ?, ?)`
    );
    for (const f of legacyFeeds) {
      const folderExists = f.folder_id
        ? db
            .prepare('SELECT id FROM folders WHERE id = ? AND user_id = ?')
            .get(f.folder_id, firstUser.id)
        : null;
      insSub.run(firstUser.id, f.id, f.title, folderExists ? f.folder_id : null);
    }
  }

  // Migrate legacy global settings into user_settings for existing users
  const userSettingsCount =
    db.prepare('SELECT COUNT(*) AS cnt FROM user_settings').get()?.cnt || 0;
  if (userSettingsCount === 0 && firstUser) {
    const allUsers = db.prepare('SELECT id FROM users').all();
    const legacySettings = db.prepare('SELECT key, value FROM settings').all();
    const insUserSetting = db.prepare(
      'INSERT OR IGNORE INTO user_settings (user_id, key, value) VALUES (?, ?, ?)'
    );
    for (const u of allUsers) {
      for (const s of legacySettings) {
        if (!GLOBAL_ONLY_SETTINGS.has(s.key)) {
          insUserSetting.run(u.id, s.key, s.value);
        }
      }
      insUserSetting.run(u.id, 'starter_seeded', 'true');
    }
  }

  // One-time migration: copy legacy global article states to first user if user_article_states is empty
  const uasCount =
    db.prepare('SELECT COUNT(*) AS cnt FROM user_article_states').get()?.cnt || 0;
  if (uasCount === 0 && firstUser) {
    db.prepare(
      `INSERT OR IGNORE INTO user_article_states (user_id, article_id, is_read, read_at, is_starred, is_read_later)
       SELECT ?, id, is_read, read_at, is_starred, is_read_later
       FROM articles
       WHERE is_read = 1 OR is_starred = 1 OR is_read_later = 1`
    ).run(firstUser.id);
  }
}

const STARTER_FEEDS = [
  {
    title: 'Hacker News (Front Page)',
    url: 'https://hnrss.org/frontpage',
    site_url: 'https://news.ycombinator.com',
    description: 'Links for the intellectually curious, ranked by readers.',
    favicon_url: 'https://news.ycombinator.com/favicon.ico',
    folder: 'Tech & Dev',
  },
  {
    title: 'The Verge',
    url: 'https://www.theverge.com/rss/index.xml',
    site_url: 'https://www.theverge.com',
    description: 'Technology, science, art, and culture.',
    favicon_url: 'https://www.theverge.com/favicon.ico',
    folder: 'Tech & Dev',
  },
  {
    title: 'CSS-Tricks',
    url: 'https://css-tricks.com/feed/',
    site_url: 'https://css-tricks.com',
    description: 'Tips, tricks, and techniques on using Cascading Style Sheets and web dev.',
    favicon_url: 'https://css-tricks.com/favicon.ico',
    folder: 'Tech & Dev',
  },
  {
    title: 'BBC News - World',
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
    site_url: 'https://www.bbc.com/news/world',
    description: 'BBC News World RSS feed.',
    favicon_url: 'https://www.bbc.com/favicon.ico',
    folder: 'World & Science',
  },
  {
    title: 'NASA Breaking News',
    url: 'https://www.nasa.gov/rss/dyn/breaking_news.rss',
    site_url: 'https://www.nasa.gov',
    description: 'Latest NASA news releases and space exploration updates.',
    favicon_url: 'https://www.nasa.gov/favicon.ico',
    folder: 'World & Science',
  },
];

function seedDefaults(db) {
  const defaultGlobalSettings = {
    ...DEFAULT_USER_SETTINGS,
    allow_public_registration: 'true',
    registration_mode: 'open',
  };

  const insertSetting = db.prepare(
    'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)'
  );
  for (const [k, v] of Object.entries(defaultGlobalSettings)) {
    insertSetting.run(k, v);
  }

  const seededRow = db
    .prepare("SELECT value FROM settings WHERE key = 'initial_seeded'")
    .get();
  if (seededRow) return;

  const insertFeed = db.prepare(`
    INSERT OR IGNORE INTO feeds (title, url, site_url, description, favicon_url)
    VALUES (?, ?, ?, ?, ?)
  `);
  for (const feed of STARTER_FEEDS) {
    insertFeed.run(
      feed.title,
      feed.url,
      feed.site_url,
      feed.description,
      feed.favicon_url
    );
  }

  insertSetting.run('initial_seeded', 'true');
}

/**
 * Seed starter folders, subscriptions, tags, and default settings for a user (idempotent).
 */
export function seedStarterDataForUser(db, userId) {
  if (!userId) return;
  const already = db
    .prepare("SELECT value FROM user_settings WHERE user_id = ? AND key = 'starter_seeded'")
    .get(userId);
  if (already) return;

  const insertFolder = db.prepare(
    'INSERT OR IGNORE INTO folders (user_id, name, position) VALUES (?, ?, ?)'
  );
  insertFolder.run(userId, 'Tech & Dev', 1);
  insertFolder.run(userId, 'World & Science', 2);

  const techFolder = db
    .prepare("SELECT id FROM folders WHERE user_id = ? AND name = 'Tech & Dev'")
    .get(userId);
  const worldFolder = db
    .prepare("SELECT id FROM folders WHERE user_id = ? AND name = 'World & Science'")
    .get(userId);

  const insertFeed = db.prepare(`
    INSERT OR IGNORE INTO feeds (title, url, site_url, description, favicon_url)
    VALUES (?, ?, ?, ?, ?)
  `);
  const getFeedByUrl = db.prepare('SELECT id FROM feeds WHERE url = ?');
  const insertSub = db.prepare(`
    INSERT OR IGNORE INTO user_subscriptions (user_id, feed_id, title, folder_id)
    VALUES (?, ?, ?, ?)
  `);

  for (const feed of STARTER_FEEDS) {
    insertFeed.run(
      feed.title,
      feed.url,
      feed.site_url,
      feed.description,
      feed.favicon_url
    );
    const feedRow = getFeedByUrl.get(feed.url);
    if (feedRow) {
      const folderId =
        feed.folder === 'Tech & Dev'
          ? (techFolder?.id ?? null)
          : (worldFolder?.id ?? null);
      insertSub.run(userId, feedRow.id, feed.title, folderId);
    }
  }

  const insertTag = db.prepare(
    'INSERT OR IGNORE INTO tags (user_id, name, color) VALUES (?, ?, ?)'
  );
  insertTag.run(userId, 'Favorites', '#f59e0b');
  insertTag.run(userId, 'Deep Dive', '#6366f1');
  insertTag.run(userId, 'AI & ML', '#10b981');

  db.prepare(
    "INSERT OR IGNORE INTO user_settings (user_id, key, value) VALUES (?, 'starter_seeded', 'true')"
  ).run(userId);
}

/**
 * Return merged settings for a specific user (defaults + user_settings + global admin settings).
 */
export function getUserSettings(db, userId) {
  const settings = { ...DEFAULT_USER_SETTINGS };

  const globalRows = db.prepare('SELECT key, value FROM settings').all();
  for (const r of globalRows) {
    if (GLOBAL_ONLY_SETTINGS.has(r.key) && r.key !== 'initial_seeded') {
      settings[r.key] = r.value;
    }
  }

  if (userId) {
    const userRows = db
      .prepare('SELECT key, value FROM user_settings WHERE user_id = ?')
      .all(userId);
    for (const r of userRows) {
      if (r.key !== 'starter_seeded' && !GLOBAL_ONLY_SETTINGS.has(r.key)) {
        settings[r.key] = r.value;
      }
    }
  }

  return settings;
}
