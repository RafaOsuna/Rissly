import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb } from './db.js';
import { createApiRouter } from './routes.js';
import { createGreaderRouter } from './greader.js';
import { refreshAllFeeds } from './feedService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

export function createApp(dbInstance) {
  const db = dbInstance || getDb();
  const app = express();

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));

  // FreshRSS / Google Reader compatible API (must be mounted before /api auth middleware)
  const greaderRouter = createGreaderRouter(db);
  app.use('/api/greader.php', greaderRouter);
  app.use(greaderRouter);

  app.use('/api', createApiRouter(db));

  const distDir = path.join(ROOT_DIR, 'dist');
  if (fs.existsSync(path.join(distDir, 'index.html'))) {
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return { app, db };
}

function startScheduler(db) {
  const articleCount = db.prepare('SELECT COUNT(*) AS cnt FROM articles').get()?.cnt || 0;
  if (articleCount === 0) {
    // Initial fetch for starter feeds on first launch
    refreshAllFeeds(db).catch((err) => {
      console.error('Initial feed refresh error:', err.message);
    });
  }

  // Check every minute if refresh interval has elapsed
  let lastRun = Date.now();
  const timer = setInterval(() => {
    const row = db
      .prepare("SELECT value FROM settings WHERE key = 'refresh_interval'")
      .get();
    const minutes = Number(row?.value || 15);
    if (minutes <= 0) return;

    if (Date.now() - lastRun >= minutes * 60 * 1000) {
      lastRun = Date.now();
      refreshAllFeeds(db).catch((err) => {
        console.error('Scheduled feed refresh error:', err.message);
      });
    }
  }, 60 * 1000);

  timer.unref();
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const PORT = Number(process.env.PORT || 3000);
  const HOST = process.env.HOST || '0.0.0.0';
  const { app, db } = createApp();

  app.listen(PORT, HOST, () => {
    console.log(`Rissly server running at http://localhost:${PORT}`);
    startScheduler(db);
  });
}
