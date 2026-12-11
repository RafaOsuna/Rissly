import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { resetDbForTests } from '../server/db.js';
import { createApp } from '../server/index.js';
import { parseOpml, generateOpml, applyRulesToArticle, computeFeedHealth, extractEnclosure } from '../server/feedService.js';

describe('Rissly Backend & API', () => {
  let db;
  let server;
  let baseUrl;
  let adminCookie = '';
  let userCookie = '';

  before(async () => {
    process.env.RISSLY_SKIP_LOGIN_REFRESH = '1';
    db = resetDbForTests(':memory:');
    const { app } = createApp(db);
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/health returns ok without auth', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.app, 'Rissly');
  });

  it('Protected routes reject unauthenticated requests with 401', async () => {
    const res = await fetch(`${baseUrl}/api/overview`);
    assert.equal(res.status, 401);
  });

  it('First registered user becomes admin, second becomes user', async () => {
    const res1 = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'adminuser',
        email: 'admin@example.com',
        password: 'password123',
      }),
    });
    assert.equal(res1.status, 201);
    adminCookie = res1.headers.get('set-cookie').split(';')[0];
    const body1 = await res1.json();
    assert.equal(body1.user.role, 'admin');

    const res2 = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'regularuser',
        email: 'user@example.com',
        password: 'password123',
      }),
    });
    assert.equal(res2.status, 201);
    userCookie = res2.headers.get('set-cookie').split(';')[0];
    const body2 = await res2.json();
    assert.equal(body2.user.role, 'user');

    // Non-admin cannot list all users
    const forbiddenRes = await fetch(`${baseUrl}/api/users`, {
      headers: { Cookie: userCookie },
    });
    assert.equal(forbiddenRes.status, 403);

    // Admin can list all users
    const usersRes = await fetch(`${baseUrl}/api/users`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(usersRes.status, 200);
    const usersBody = await usersRes.json();
    assert.equal(usersBody.users.length, 2);

    // User can update email and password
    const profileRes = await fetch(`${baseUrl}/api/auth/profile`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: userCookie },
      body: JSON.stringify({
        email: 'newemail@example.com',
        currentPassword: 'password123',
        newPassword: 'newpassword456',
      }),
    });
    assert.equal(profileRes.status, 200);
    const profileBody = await profileRes.json();
    assert.equal(profileBody.user.email, 'newemail@example.com');

    // Login with new password succeeds
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'regularuser',
        password: 'newpassword456',
      }),
    });
    assert.equal(loginRes.status, 200);

    // Admin can promote regularuser to admin and delete them (but not self)
    const regularId = usersBody.users.find((u) => u.username === 'regularuser').id;
    const promoteRes = await fetch(`${baseUrl}/api/users/${regularId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ role: 'admin' }),
    });
    assert.equal(promoteRes.status, 200);
    assert.equal((await promoteRes.json()).user.role, 'admin');

    const delUserRes = await fetch(`${baseUrl}/api/users/${regularId}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });
    assert.equal(delUserRes.status, 200);
  });

  it('GET /api/overview returns seeded folders, feeds, tags, and settings', async () => {
    const res = await fetch(`${baseUrl}/api/overview`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(Array.isArray(body.folders));
    assert.ok(body.folders.length >= 2);
    assert.ok(Array.isArray(body.feeds));
    assert.ok(body.feeds.length >= 5);
    assert.ok(body.settings.language);
  });

  it('POST /api/folders creates and DELETE removes a folder', async () => {
    const createRes = await fetch(`${baseUrl}/api/folders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: 'Design' }),
    });
    assert.equal(createRes.status, 201);
    const folder = await createRes.json();
    assert.equal(folder.name, 'Design');

    const delRes = await fetch(`${baseUrl}/api/folders/${folder.id}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });
    assert.equal(delRes.status, 200);
  });

  it('Automation rules engine stars matching articles', async () => {
    const feed = db.prepare('SELECT id FROM feeds LIMIT 1').get();
    const ruleRes = await fetch(`${baseUrl}/api/rules`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        name: 'Star Rust articles',
        match_field: 'title',
        match_operator: 'contains',
        match_value: 'Rust',
        action_type: 'star',
      }),
    });
    assert.equal(ruleRes.status, 201);

    const insertArt = db
      .prepare(
        `INSERT INTO articles (feed_id, guid, title, url, summary, content)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        feed.id,
        'test-guid-1',
        'Why Rust is awesome',
        'https://example.com/rust',
        'Summary',
        '<p>Content</p>'
      );
    const articleId = Number(insertArt.lastInsertRowid);

    applyRulesToArticle(db, {
      id: articleId,
      feed_id: feed.id,
      title: 'Why Rust is awesome',
      summary: 'Summary',
      content: '<p>Content</p>',
      author: '',
    });

    const updated = db
      .prepare('SELECT is_starred FROM user_article_states WHERE article_id = ? LIMIT 1')
      .get(articleId);
    assert.equal(updated.is_starred, 1);
  });

  it('OPML parse and generate round-trip works', () => {
    const sampleOpml = `<?xml version="1.0" encoding="UTF-8"?>
      <opml version="2.0">
        <head><title>Test</title></head>
        <body>
          <outline text="News" title="News">
            <outline type="rss" text="Example Feed" xmlUrl="https://example.com/feed.xml" htmlUrl="https://example.com" />
          </outline>
        </body>
      </opml>`;
    const parsed = parseOpml(sampleOpml);
    assert.equal(parsed.length, 1);
    assert.equal(parsed[0].folderName, 'News');
    assert.equal(parsed[0].url, 'https://example.com/feed.xml');

    const exported = generateOpml(db);
    assert.ok(exported.includes('Rissly Subscriptions'));
    assert.ok(exported.includes('xmlUrl='));
  });

  it('PATCH /api/settings updates language and theme', async () => {
    const res = await fetch(`${baseUrl}/api/settings`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ language: 'es', theme: 'dark' }),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.settings.language, 'es');
    assert.equal(body.settings.theme, 'dark');
  });

  it('FreshRSS / Google Reader API ClientLogin, subscriptions, stream, and edit-tag work', async () => {
    const loginRes = await fetch(`${baseUrl}/api/greader.php/accounts/ClientLogin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        Email: 'adminuser',
        Passwd: 'password123',
      }),
    });
    assert.equal(loginRes.status, 200);
    const loginText = await loginRes.text();
    const authMatch = loginText.match(/Auth=(.+)/);
    assert.ok(authMatch);
    const authToken = authMatch[1].trim();

    const subRes = await fetch(
      `${baseUrl}/api/greader.php/reader/api/0/subscription/list`,
      { headers: { Authorization: `GoogleLogin auth=${authToken}` } }
    );
    assert.equal(subRes.status, 200);
    const subBody = await subRes.json();
    assert.ok(Array.isArray(subBody.subscriptions));
    assert.ok(subBody.subscriptions.length >= 5);

    const idsRes = await fetch(
      `${baseUrl}/api/greader.php/reader/api/0/stream/items/ids?s=user/-/state/com.google/reading-list`,
      { headers: { Authorization: `GoogleLogin auth=${authToken}` } }
    );
    assert.equal(idsRes.status, 200);
    const idsBody = await idsRes.json();
    assert.ok(idsBody.itemRefs.length >= 1);

    const editRes = await fetch(
      `${baseUrl}/api/greader.php/reader/api/0/edit-tag`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `GoogleLogin auth=${authToken}`,
        },
        body: new URLSearchParams({
          i: idsBody.itemRefs[0].id,
          a: 'user/-/state/com.google/read',
        }),
      }
    );
    assert.equal(editRes.status, 200);
    assert.equal(await editRes.text(), 'OK');
  });

  it('Closed registration creates pending requests, admin can approve or create users directly', async () => {
    // Admin disables public registration
    const closeRes = await fetch(`${baseUrl}/api/settings`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ allow_public_registration: 'false' }),
    });
    assert.equal(closeRes.status, 200);

    const meRes = await fetch(`${baseUrl}/api/auth/me`);
    const meBody = await meRes.json();
    assert.equal(meBody.registrationOpen, false);

    // Public registration creates a pending request (202)
    const reqRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'pendinguser',
        email: 'pending@example.com',
        password: 'password123',
      }),
    });
    assert.equal(reqRes.status, 202);
    const reqBody = await reqRes.json();
    assert.equal(reqBody.pending, true);
    assert.equal(reqBody.user.status, 'pending');

    // Pending user cannot log in yet
    const blockedLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'pendinguser',
        password: 'password123',
      }),
    });
    assert.equal(blockedLogin.status, 403);

    // Admin approves the pending user
    const approveRes = await fetch(`${baseUrl}/api/users/${reqBody.user.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ status: 'active' }),
    });
    assert.equal(approveRes.status, 200);
    const approveBody = await approveRes.json();
    assert.equal(approveBody.user.status, 'active');

    // Approved user can now log in
    const okLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'pendinguser',
        password: 'password123',
      }),
    });
    assert.equal(okLogin.status, 200);

    // Admin creates a user directly
    const createRes = await fetch(`${baseUrl}/api/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        username: 'createdbyadmin',
        email: 'created@example.com',
        password: 'password123',
        role: 'user',
      }),
    });
    assert.equal(createRes.status, 201);
    const createBody = await createRes.json();
    assert.equal(createBody.user.status, 'active');

    // Re-enable public registration
    await fetch(`${baseUrl}/api/settings`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ allow_public_registration: 'true' }),
    });
  });

  it('Overview exposes adminStats only to admin and registration enforces email & IP rate limits', async () => {
    // Admin sees adminStats
    const adminOv = await fetch(`${baseUrl}/api/overview`, {
      headers: { Cookie: adminCookie },
    });
    const adminOvBody = await adminOv.json();
    assert.ok(adminOvBody.adminStats);
    assert.ok(adminOvBody.adminStats.totalUsers >= 3);
    assert.equal(typeof adminOvBody.adminStats.pendingUsers, 'number');

    // Non-admin does not see adminStats
    const loginUser = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'pendinguser',
        password: 'password123',
      }),
    });
    const normalCookie = loginUser.headers.get('set-cookie').split(';')[0];
    const userOv = await fetch(`${baseUrl}/api/overview`, {
      headers: { Cookie: normalCookie },
    });
    assert.equal(userOv.status, 200);
    const userOvBody = await userOv.json();
    assert.equal(userOvBody.adminStats, null);

    // Duplicate email rejected
    const dupEmailRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.0.0.55' },
      body: JSON.stringify({
        username: 'dupemailuser',
        email: 'pending@example.com',
        password: 'password123',
      }),
    });
    assert.equal(dupEmailRes.status, 409);

    // Rate limit triggers 429 after 5 attempts from same IP
    for (let i = 0; i < 5; i += 1) {
      await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.0.0.99' },
        body: JSON.stringify({
          username: `ratelimit_${i}`,
          password: 'password123',
        }),
      });
    }
    const blockedRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.0.0.99' },
      body: JSON.stringify({
        username: 'ratelimit_blocked',
        password: 'password123',
      }),
    });
    assert.equal(blockedRes.status, 429);

    // Closed registration mode blocks both signups and pending requests (403)
    const setClosed = await fetch(`${baseUrl}/api/settings`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ registration_mode: 'closed' }),
    });
    assert.equal(setClosed.status, 200);
    const meClosed = await (await fetch(`${baseUrl}/api/auth/me`)).json();
    assert.equal(meClosed.registrationMode, 'closed');
    const regClosed = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.0.0.77' },
      body: JSON.stringify({
        username: 'closed_attempt',
        password: 'password123',
      }),
    });
    assert.equal(regClosed.status, 403);
    await fetch(`${baseUrl}/api/settings`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ registration_mode: 'open' }),
    });
  });

  it('Read/unread article states are isolated per user', async () => {
    // Seed an article directly so both users can test independent read states
    const feedRow = db.prepare('SELECT id FROM feeds LIMIT 1').get();
    assert.ok(feedRow);
    const ins = db
      .prepare(
        `INSERT INTO articles (feed_id, guid, title, url, summary)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(
        feedRow.id,
        'per-user-isolation-guid',
        'Per-User Isolation Article',
        'https://example.com/isolation',
        'Test summary'
      );
    const articleId = Number(ins.lastInsertRowid);

    // Log in as pendinguser (normal user)
    const loginUser = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'pendinguser',
        password: 'password123',
      }),
    });
    const normalCookie = loginUser.headers.get('set-cookie').split(';')[0];

    const adminBefore = await (
      await fetch(`${baseUrl}/api/overview`, { headers: { Cookie: adminCookie } })
    ).json();
    const userBefore = await (
      await fetch(`${baseUrl}/api/overview`, { headers: { Cookie: normalCookie } })
    ).json();
    assert.ok(adminBefore.counts.unread >= 1);
    assert.ok(userBefore.counts.unread >= 1);

    // Admin marks the article as read
    const patchRes = await fetch(`${baseUrl}/api/articles/${articleId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ is_read: true }),
    });
    assert.equal(patchRes.status, 200);
    const patchBody = await patchRes.json();
    assert.equal(patchBody.is_read, true);

    // Admin unread count decreases by 1; normal user unread count stays unchanged
    const adminAfter = await (
      await fetch(`${baseUrl}/api/overview`, { headers: { Cookie: adminCookie } })
    ).json();
    const userAfter = await (
      await fetch(`${baseUrl}/api/overview`, { headers: { Cookie: normalCookie } })
    ).json();
    assert.equal(adminAfter.counts.unread, adminBefore.counts.unread - 1);
    assert.equal(userAfter.counts.unread, userBefore.counts.unread);

    // Normal user still sees the article as unread in GET /api/articles?unreadOnly=true
    const userArticles = await (
      await fetch(`${baseUrl}/api/articles?unreadOnly=true`, {
        headers: { Cookie: normalCookie },
      })
    ).json();
    assert.ok(userArticles.articles.some((a) => a.id === articleId && !a.is_read));

    // Normal user marks all as read; admin unread count stays unaffected
    const markAllRes = await fetch(`${baseUrl}/api/articles/mark-all-read`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: normalCookie },
      body: JSON.stringify({}),
    });
    assert.equal(markAllRes.status, 200);
    const userAfterMarkAll = await (
      await fetch(`${baseUrl}/api/overview`, { headers: { Cookie: normalCookie } })
    ).json();
    assert.equal(userAfterMarkAll.counts.unread, 0);
  });

  it('Multitenancy isolates folders, subscriptions, tags, rules, and settings per user', async () => {
    const loginUser = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'pendinguser',
        password: 'password123',
      }),
    });
    const normalCookie = loginUser.headers.get('set-cookie').split(';')[0];

    // 1. Folders are isolated and two users can have folders with the same name
    const fAdminRes = await fetch(`${baseUrl}/api/folders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: 'SharedNameFolder' }),
    });
    assert.equal(fAdminRes.status, 201);

    const fUserRes = await fetch(`${baseUrl}/api/folders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: normalCookie },
      body: JSON.stringify({ name: 'SharedNameFolder' }),
    });
    assert.equal(fUserRes.status, 201);
    const fUser = await fUserRes.json();

    const adminOv = await (
      await fetch(`${baseUrl}/api/overview`, { headers: { Cookie: adminCookie } })
    ).json();
    assert.ok(!adminOv.folders.some((f) => f.id === fUser.id));

    // 2. Subscriptions: renaming or unsubscribing for normal user does not affect admin
    const userOvBefore = await (
      await fetch(`${baseUrl}/api/overview`, { headers: { Cookie: normalCookie } })
    ).json();
    const targetFeed = userOvBefore.feeds[0];
    assert.ok(targetFeed);

    const renameRes = await fetch(`${baseUrl}/api/feeds/${targetFeed.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: normalCookie },
      body: JSON.stringify({ title: 'User Custom Title' }),
    });
    assert.equal(renameRes.status, 200);
    assert.equal((await renameRes.json()).title, 'User Custom Title');

    const adminOvAfterRename = await (
      await fetch(`${baseUrl}/api/overview`, { headers: { Cookie: adminCookie } })
    ).json();
    const adminSameFeed = adminOvAfterRename.feeds.find((f) => f.id === targetFeed.id);
    assert.ok(adminSameFeed);
    assert.notEqual(adminSameFeed.title, 'User Custom Title');

    const unsubRes = await fetch(`${baseUrl}/api/feeds/${targetFeed.id}`, {
      method: 'DELETE',
      headers: { Cookie: normalCookie },
    });
    assert.equal(unsubRes.status, 200);

    const userOvAfterUnsub = await (
      await fetch(`${baseUrl}/api/overview`, { headers: { Cookie: normalCookie } })
    ).json();
    assert.ok(!userOvAfterUnsub.feeds.some((f) => f.id === targetFeed.id));

    const adminOvAfterUnsub = await (
      await fetch(`${baseUrl}/api/overview`, { headers: { Cookie: adminCookie } })
    ).json();
    assert.ok(adminOvAfterUnsub.feeds.some((f) => f.id === targetFeed.id));

    // 3. Tags & Rules are isolated per user
    const tagRes = await fetch(`${baseUrl}/api/tags`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: 'AdminOnlyTag', color: '#10b981' }),
    });
    assert.equal(tagRes.status, 201);

    const userTags = await (
      await fetch(`${baseUrl}/api/tags`, { headers: { Cookie: normalCookie } })
    ).json();
    assert.ok(!userTags.tags.some((t) => t.name === 'AdminOnlyTag'));

    const userRules = await (
      await fetch(`${baseUrl}/api/rules`, { headers: { Cookie: normalCookie } })
    ).json();
    assert.equal(userRules.rules.length, 0);

    // 4. Settings are isolated per user (admin set language:'es', theme:'dark' earlier)
    const userSettingsRes = await (
      await fetch(`${baseUrl}/api/settings`, { headers: { Cookie: normalCookie } })
    ).json();
    assert.equal(userSettingsRes.settings.language, 'en');
    assert.equal(userSettingsRes.settings.theme, 'light');

    await fetch(`${baseUrl}/api/settings`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: normalCookie },
      body: JSON.stringify({ language: 'de', theme: 'light' }),
    });
    const adminSettingsAfter = await (
      await fetch(`${baseUrl}/api/settings`, { headers: { Cookie: adminCookie } })
    ).json();
    assert.equal(adminSettingsAfter.settings.language, 'es');
    assert.equal(adminSettingsAfter.settings.theme, 'dark');
  });

  it('Feed health computes healthy, warning, error, and stale states and exposes them in /api/overview', async () => {
    assert.equal(computeFeedHealth({ fetch_error: '', consecutive_errors: 0 }), 'healthy');
    assert.equal(computeFeedHealth({ fetch_error: 'Timeout', consecutive_errors: 1 }), 'warning');
    assert.equal(computeFeedHealth({ fetch_error: 'Timeout', consecutive_errors: 2 }), 'warning');
    assert.equal(computeFeedHealth({ fetch_error: '404 Not Found', consecutive_errors: 3 }), 'error');

    const oldDate = new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString();
    assert.equal(
      computeFeedHealth({ fetch_error: '', consecutive_errors: 0, last_article_at: oldDate }),
      'stale'
    );

    const ov = await (
      await fetch(`${baseUrl}/api/overview`, { headers: { Cookie: adminCookie } })
    ).json();
    assert.ok(ov.feeds.length > 0);
    const firstFeed = ov.feeds[0];
    assert.ok(['healthy', 'warning', 'error', 'stale'].includes(firstFeed.health_status));
    assert.equal(typeof firstFeed.consecutive_errors, 'number');
    assert.equal(typeof firstFeed.article_count, 'number');
  });

  it('Podcast & media enclosures are extracted, returned in /api/articles, and exposed in greader API', async () => {
    const audioEnc = extractEnclosure({
      enclosure: { url: 'https://cdn.example.com/ep1.mp3', type: 'audio/mpeg', length: '1234567' },
    });
    assert.equal(audioEnc.url, 'https://cdn.example.com/ep1.mp3');
    assert.equal(audioEnc.type, 'audio/mpeg');
    assert.equal(audioEnc.length, 1234567);

    const inferredVideo = extractEnclosure({
      mediaContent: [{ $: { url: 'https://cdn.example.com/video.mp4', medium: 'video' } }],
    });
    assert.equal(inferredVideo.url, 'https://cdn.example.com/video.mp4');
    assert.equal(inferredVideo.type, 'video/mp4');

    const ignoredImage = extractEnclosure({
      enclosure: { url: 'https://cdn.example.com/cover.jpg', type: 'image/jpeg' },
    });
    assert.equal(ignoredImage.url, '');

    const feedRow = db.prepare('SELECT id FROM feeds LIMIT 1').get();
    const ins = db
      .prepare(
        `INSERT INTO articles (feed_id, guid, title, url, enclosure_url, enclosure_type, enclosure_length)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        feedRow.id,
        'podcast-ep-guid-1',
        'Podcast Episode 42',
        'https://example.com/ep42',
        'https://cdn.example.com/ep42.mp3',
        'audio/mpeg',
        5242880
      );
    const articleId = Number(ins.lastInsertRowid);

    const artRes = await (
      await fetch(`${baseUrl}/api/articles?q=Podcast+Episode+42`, {
        headers: { Cookie: adminCookie },
      })
    ).json();
    const ep = artRes.articles.find((a) => a.id === articleId);
    assert.ok(ep);
    assert.equal(ep.enclosure_url, 'https://cdn.example.com/ep42.mp3');
    assert.equal(ep.enclosure_type, 'audio/mpeg');
    assert.equal(ep.enclosure_length, 5242880);

    const loginRes = await fetch(`${baseUrl}/api/greader.php/accounts/ClientLogin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ Email: 'adminuser', Passwd: 'password123' }),
    });
    const authToken = (await loginRes.text()).match(/Auth=(.+)/)[1].trim();
    const streamRes = await (
      await fetch(`${baseUrl}/api/greader.php/reader/api/0/stream/contents?n=50`, {
        headers: { Authorization: `GoogleLogin auth=${authToken}` },
      })
    ).json();
    const grItem = streamRes.items.find((i) => i.title === 'Podcast Episode 42');
    assert.ok(grItem);
    assert.equal(grItem.enclosure[0].href, 'https://cdn.example.com/ep42.mp3');
    assert.equal(grItem.enclosure[0].type, 'audio/mpeg');
  });

  it('Session expires after 2h of inactivity, slides on activity, and supports 7-day rememberMe', async () => {
    const loginIdle = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'adminuser', password: 'password123' }),
    });
    assert.equal(loginIdle.status, 200);
    const idleSetCookie = loginIdle.headers.get('set-cookie');
    assert.ok(idleSetCookie.includes('Max-Age=7200'));
    const idleCookie = idleSetCookie.split(';')[0];
    const idleToken = decodeURIComponent(idleCookie.split('=')[1]);

    const rowBefore = db
      .prepare('SELECT expires_at, remember_me FROM sessions WHERE token = ?')
      .get(idleToken);
    assert.equal(rowBefore.remember_me, 0);

    // Simulate 1h59m elapsed -> activity slides expires_at forward by 2h
    const almostExpired = new Date(Date.now() + 60 * 1000).toISOString();
    db.prepare('UPDATE sessions SET expires_at = ? WHERE token = ?').run(
      almostExpired,
      idleToken
    );

    const activeRes = await fetch(`${baseUrl}/api/overview`, {
      headers: { Cookie: idleCookie },
    });
    assert.equal(activeRes.status, 200);
    const rowSlid = db
      .prepare('SELECT expires_at FROM sessions WHERE token = ?')
      .get(idleToken);
    assert.ok(
      new Date(rowSlid.expires_at).getTime() - Date.now() > 110 * 60 * 1000
    );

    // Simulate >2h inactivity -> request returns 401 and deletes session
    const expiredTs = new Date(Date.now() - 1000).toISOString();
    db.prepare('UPDATE sessions SET expires_at = ? WHERE token = ?').run(
      expiredTs,
      idleToken
    );
    const expiredRes = await fetch(`${baseUrl}/api/overview`, {
      headers: { Cookie: idleCookie },
    });
    assert.equal(expiredRes.status, 401);
    assert.equal(
      db.prepare('SELECT 1 FROM sessions WHERE token = ?').get(idleToken),
      undefined
    );

    // Login with rememberMe: true -> 7-day session (Max-Age=604800)
    const loginRemember = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'adminuser',
        password: 'password123',
        rememberMe: true,
      }),
    });
    assert.equal(loginRemember.status, 200);
    const remSetCookie = loginRemember.headers.get('set-cookie');
    assert.ok(remSetCookie.includes('Max-Age=604800'));
    const remToken = decodeURIComponent(remSetCookie.split(';')[0].split('=')[1]);
    const remRow = db
      .prepare('SELECT expires_at, remember_me FROM sessions WHERE token = ?')
      .get(remToken);
    assert.equal(remRow.remember_me, 1);
    assert.ok(
      new Date(remRow.expires_at).getTime() - Date.now() > 6 * 24 * 60 * 60 * 1000
    );
  });

  it('GET /api/discover filters topics, language, search query, and marks subscribed feeds', async () => {
    const res = await fetch(`${baseUrl}/api/discover?topic=technology&lang=es`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(Array.isArray(body.topics) && body.topics.length >= 10);
    assert.ok(Array.isArray(body.results) && body.results.length >= 1);
    assert.ok(body.results.every((r) => r.topic === 'technology' && r.language === 'es'));
    const techTopic = body.topics.find((t) => t.id === 'technology');
    assert.equal(techTopic.exact, true);
    assert.equal(techTopic.count, body.results.length);

    // Search by query
    const qRes = await fetch(`${baseUrl}/api/discover?q=hacker`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(qRes.status, 200);
    const qBody = await qRes.json();
    assert.ok(qBody.results.some((r) => r.id === 'hackernews'));
    const hn = qBody.results.find((r) => r.id === 'hackernews');
    // Starter data seeds Hacker News for new users
    assert.equal(typeof hn.subscribed, 'boolean');
  });

  it('GET /api/discover/preview returns latest articles for a feed without subscribing', async () => {
    const badRes = await fetch(`${baseUrl}/api/discover/preview`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(badRes.status, 400);

    const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0">
        <channel>
          <title>Preview Blog</title>
          <link>http://127.0.0.1</link>
          <description>A test blog</description>
          <item>
            <title>First Preview Post</title>
            <link>http://127.0.0.1/post-1</link>
            <description><![CDATA[<p>Hello <b>world</b></p>]]></description>
          </item>
        </channel>
      </rss>`;
    const http = await import('node:http');
    const rssServer = http.createServer((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'application/rss+xml' });
      res.end(rssXml);
    });
    await new Promise((resolve) => rssServer.listen(0, '127.0.0.1', resolve));
    const rssPort = rssServer.address().port;

    try {
      const prevRes = await fetch(
        `${baseUrl}/api/discover/preview?url=${encodeURIComponent(`http://127.0.0.1:${rssPort}/feed.xml`)}`,
        { headers: { Cookie: adminCookie } }
      );
      assert.equal(prevRes.status, 200);
      const prevBody = await prevRes.json();
      assert.equal(prevBody.title, 'Preview Blog');
      assert.equal(prevBody.items.length, 1);
      assert.equal(prevBody.items[0].title, 'First Preview Post');
      assert.equal(prevBody.items[0].summary, 'Hello world');
    } finally {
      rssServer.close();
    }
  });
});
