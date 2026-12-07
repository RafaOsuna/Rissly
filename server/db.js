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

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS folders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      position INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS feeds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      url TEXT NOT NULL UNIQUE,
      site_url TEXT DEFAULT '',
      description TEXT DEFAULT '',
      favicon_url TEXT DEFAULT '',
      folder_id INTEGER REFERENCES folders(id) ON DELETE SET NULL,
      last_fetched_at TEXT,
      fetch_error TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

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
      name TEXT NOT NULL UNIQUE,
      color TEXT NOT NULL DEFAULT '#f97316',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS article_tags (
      article_id INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
      tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
      PRIMARY KEY (article_id, tag_id)
    );

    CREATE TABLE IF NOT EXISTS rules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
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
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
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

  // One-time migration: copy legacy global article states to first user if user_article_states is empty
  const uasCount =
    db.prepare('SELECT COUNT(*) AS cnt FROM user_article_states').get()?.cnt || 0;
  if (uasCount === 0) {
    const firstUser = db
      .prepare('SELECT id FROM users ORDER BY id ASC LIMIT 1')
      .get();
    if (firstUser) {
      db.prepare(
        `INSERT OR IGNORE INTO user_article_states (user_id, article_id, is_read, read_at, is_starred, is_read_later)
         SELECT ?, id, is_read, read_at, is_starred, is_read_later
         FROM articles
         WHERE is_read = 1 OR is_starred = 1 OR is_read_later = 1`
      ).run(firstUser.id);
    }
  }
}

function seedDefaults(db) {
  const defaultSettings = {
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
    allow_public_registration: 'true',
    registration_mode: 'open',
  };

  const insertSetting = db.prepare(
    'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)'
  );
  for (const [k, v] of Object.entries(defaultSettings)) {
    insertSetting.run(k, v);
  }

  const seededRow = db
    .prepare("SELECT value FROM settings WHERE key = 'initial_seeded'")
    .get();
  if (seededRow) return;

  // Seed starter folders & reputable RSS/Atom feeds
  const insertFolder = db.prepare(
    'INSERT OR IGNORE INTO folders (name, position) VALUES (?, ?)'
  );
  insertFolder.run('Tech & Dev', 1);
  insertFolder.run('World & Science', 2);

  const techFolder = db
    .prepare("SELECT id FROM folders WHERE name = 'Tech & Dev'")
    .get();
  const worldFolder = db
    .prepare("SELECT id FROM folders WHERE name = 'World & Science'")
    .get();

  const insertFeed = db.prepare(`
    INSERT OR IGNORE INTO feeds (title, url, site_url, description, favicon_url, folder_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const starterFeeds = [
    [
      'Hacker News (Front Page)',
      'https://hnrss.org/frontpage',
      'https://news.ycombinator.com',
      'Links for the intellectually curious, ranked by readers.',
      'https://news.ycombinator.com/favicon.ico',
      techFolder?.id ?? null,
    ],
    [
      'The Verge',
      'https://www.theverge.com/rss/index.xml',
      'https://www.theverge.com',
      'Technology, science, art, and culture.',
      'https://www.theverge.com/favicon.ico',
      techFolder?.id ?? null,
    ],
    [
      'CSS-Tricks',
      'https://css-tricks.com/feed/',
      'https://css-tricks.com',
      'Tips, tricks, and techniques on using Cascading Style Sheets and web dev.',
      'https://css-tricks.com/favicon.ico',
      techFolder?.id ?? null,
    ],
    [
      'BBC News - World',
      'https://feeds.bbci.co.uk/news/world/rss.xml',
      'https://www.bbc.com/news/world',
      'BBC News World RSS feed.',
      'https://www.bbc.com/favicon.ico',
      worldFolder?.id ?? null,
    ],
    [
      'NASA Breaking News',
      'https://www.nasa.gov/rss/dyn/breaking_news.rss',
      'https://www.nasa.gov',
      'Latest NASA news releases and space exploration updates.',
      'https://www.nasa.gov/favicon.ico',
      worldFolder?.id ?? null,
    ],
  ];

  for (const feed of starterFeeds) {
    insertFeed.run(...feed);
  }

  // Seed default tags
  const insertTag = db.prepare(
    'INSERT OR IGNORE INTO tags (name, color) VALUES (?, ?)'
  );
  insertTag.run('Favorites', '#f59e0b');
  insertTag.run('Deep Dive', '#6366f1');
  insertTag.run('AI & ML', '#10b981');

  insertSetting.run('initial_seeded', 'true');
}
