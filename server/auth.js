import crypto from 'node:crypto';
import express from 'express';
import { seedStarterDataForUser } from './db.js';
import { refreshUserFeeds } from './feedService.js';

const SESSION_COOKIE = 'rissly_session';
const IDLE_SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours of inactivity
const REMEMBER_SESSION_TTL_DAYS = 7; // 7 days when "Remember me" is checked

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, keyHex] = stored.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

export function parseCookies(cookieHeader = '') {
  const cookies = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    if (key) cookies[key] = val;
  }
  return cookies;
}

export function sanitizeUser(row) {
  if (!row) return null;
  const {
    password_hash: _ignored,
    api_password_hash: apiHash,
    expires_at: _exp,
    remember_me: _rem,
    ...safe
  } = row;
  return {
    ...safe,
    hasApiPassword: Boolean(apiHash),
  };
}

export function createSession(db, userId, { rememberMe = false } = {}) {
  const token = crypto.randomBytes(32).toString('hex');
  const ttlMs = rememberMe
    ? REMEMBER_SESSION_TTL_DAYS * 24 * 60 * 60 * 1000
    : IDLE_SESSION_TTL_MS;
  const expiresAt = new Date(Date.now() + ttlMs).toISOString();
  db.prepare(
    'INSERT INTO sessions (token, user_id, expires_at, remember_me) VALUES (?, ?, ?, ?)'
  ).run(token, userId, expiresAt, rememberMe ? 1 : 0);
  return { token, expiresAt, rememberMe: Boolean(rememberMe) };
}

function setSessionCookie(res, token, rememberMe = false) {
  const maxAge = rememberMe
    ? REMEMBER_SESSION_TTL_DAYS * 24 * 60 * 60
    : Math.floor(IDLE_SESSION_TTL_MS / 1000);
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}`
  );
}

function clearSessionCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`
  );
}

export function getUserFromRequest(db, req, res = null) {
  const cookies = parseCookies(req.headers.cookie || '');
  const token = cookies[SESSION_COOKIE];
  if (!token) return null;

  const row = db
    .prepare(
      `SELECT u.*, s.expires_at, s.remember_me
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
  if (row.status && row.status !== 'active') return null;

  // Slide 2-hour idle timeout on activity for non-remembered sessions
  if (!row.remember_me) {
    const nextExpires = new Date(Date.now() + IDLE_SESSION_TTL_MS).toISOString();
    db.prepare('UPDATE sessions SET expires_at = ? WHERE token = ?').run(
      nextExpires,
      token
    );
    if (res && !res.headersSent) {
      setSessionCookie(res, token, false);
    }
  }

  return sanitizeUser(row);
}

export function requireAuth(db) {
  return (req, res, next) => {
    const user = getUserFromRequest(db, req, res);
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    req.user = user;
    next();
  };
}

function isGoogleConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );
}

function getRegistrationMode(db) {
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM users').get();
  if ((countRow?.cnt || 0) === 0) return 'open';
  const modeRow = db
    .prepare("SELECT value FROM settings WHERE key = 'registration_mode'")
    .get();
  if (
    modeRow?.value === 'open' ||
    modeRow?.value === 'approval' ||
    modeRow?.value === 'closed'
  ) {
    return modeRow.value;
  }
  const legacyRow = db
    .prepare("SELECT value FROM settings WHERE key = 'allow_public_registration'")
    .get();
  return legacyRow?.value === 'false' ? 'approval' : 'open';
}

function isPublicRegistrationOpen(db) {
  return getRegistrationMode(db) === 'open';
}

const REGISTER_WINDOW_MS = 60 * 60 * 1000;
const REGISTER_MAX_PER_IP = 5;
const MAX_PENDING_USERS = 20;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkRegisterRateLimit(attemptsByIp, ip) {
  const now = Date.now();
  const recent = (attemptsByIp.get(ip) || []).filter(
    (ts) => now - ts < REGISTER_WINDOW_MS
  );
  if (recent.length >= REGISTER_MAX_PER_IP) {
    attemptsByIp.set(ip, recent);
    return false;
  }
  recent.push(now);
  attemptsByIp.set(ip, recent);
  return true;
}

export function createAuthRouter(db) {
  const router = express.Router();
  const registerAttemptsByIp = new Map();

  router.get('/me', (req, res) => {
    const user = getUserFromRequest(db, req, res);
    const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM users').get();
    const registrationMode = getRegistrationMode(db);
    res.json({
      user,
      hasUsers: (countRow?.cnt || 0) > 0,
      googleEnabled: isGoogleConfigured(),
      registrationOpen: registrationMode === 'open',
      registrationMode,
    });
  });

  router.post('/register', (req, res) => {
    const clientIp =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.ip ||
      req.socket?.remoteAddress ||
      'unknown';

    const userCount = db.prepare('SELECT COUNT(*) AS cnt FROM users').get()?.cnt || 0;
    const registrationMode = getRegistrationMode(db);
    if (userCount > 0 && registrationMode === 'closed') {
      return res.status(403).json({
        error: 'Public registration and access requests are disabled',
      });
    }
    if (userCount > 0 && !checkRegisterRateLimit(registerAttemptsByIp, clientIp)) {
      return res.status(429).json({
        error: 'Too many registration attempts from this IP. Please try again later.',
      });
    }

    const username = (req.body?.username || '').trim();
    const email = (req.body?.email || '').trim();
    const password = String(req.body?.password || '');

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
    if (email && !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    const existing = db
      .prepare('SELECT id FROM users WHERE username = ? COLLATE NOCASE')
      .get(username);
    if (existing) {
      return res.status(409).json({ error: 'Username already taken' });
    }
    if (email) {
      const existingEmail = db
        .prepare("SELECT id FROM users WHERE email != '' AND email = ? COLLATE NOCASE")
        .get(email);
      if (existingEmail) {
        return res.status(409).json({ error: 'Email already in use' });
      }
    }

    const role = userCount === 0 ? 'admin' : 'user';
    const status =
      userCount === 0 || registrationMode === 'open' ? 'active' : 'pending';
    if (status === 'pending') {
      const pendingCount =
        db
          .prepare("SELECT COUNT(*) AS cnt FROM users WHERE status = 'pending'")
          .get()?.cnt || 0;
      if (pendingCount >= MAX_PENDING_USERS) {
        return res.status(429).json({
          error: 'Too many pending registration requests. Please try again later.',
        });
      }
    }
    const passwordHash = hashPassword(password);

    const result = db
      .prepare(
        `INSERT INTO users (username, email, password_hash, role, status, provider)
         VALUES (?, ?, ?, ?, ?, 'local')`
      )
      .run(username, email, passwordHash, role, status);

    const user = sanitizeUser(
      db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid)
    );
    if (status === 'pending') {
      return res.status(202).json({
        pending: true,
        user,
        message: 'Registration request submitted and pending administrator approval',
      });
    }
    seedStarterDataForUser(db, user.id);
    const { token } = createSession(db, user.id);
    setSessionCookie(res, token);
    res.status(201).json({ user });
  });

  router.post('/login', (req, res) => {
    const identifier = (req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    if (!identifier || !password) {
      return res
        .status(400)
        .json({ error: 'Username and password are required' });
    }

    const row = db
      .prepare(
        `SELECT * FROM users
         WHERE (username = ? COLLATE NOCASE OR (email != '' AND email = ? COLLATE NOCASE))
         AND provider = 'local'`
      )
      .get(identifier, identifier);

    if (!row || !verifyPassword(password, row.password_hash)) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    if (row.status && row.status !== 'active') {
      return res
        .status(403)
        .json({ error: 'Your account is pending administrator approval' });
    }

    seedStarterDataForUser(db, row.id);
    const rememberMe = Boolean(req.body?.rememberMe);
    const { token } = createSession(db, row.id, { rememberMe });
    setSessionCookie(res, token, rememberMe);
    if (process.env.RISSLY_SKIP_LOGIN_REFRESH !== '1') {
      refreshUserFeeds(db, row.id).catch(() => {});
    }
    res.json({ user: sanitizeUser(row) });
  });

  router.post('/logout', (req, res) => {
    const cookies = parseCookies(req.headers.cookie || '');
    const token = cookies[SESSION_COOKIE];
    if (token) {
      db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  router.patch('/profile', requireAuth(db), (req, res) => {
    const row = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(req.user.id);
    if (!row) return res.status(404).json({ error: 'User not found' });

    const nextEmail =
      req.body?.email !== undefined ? String(req.body.email).trim() : row.email;
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');
    const apiPassword = String(req.body?.apiPassword || '');

    let nextPasswordHash = row.password_hash;
    let nextApiPasswordHash = row.api_password_hash || '';

    if (newPassword) {
      if (row.provider !== 'local') {
        return res.status(400).json({
          error: 'Password cannot be changed for Google accounts',
        });
      }
      if (newPassword.length < 6) {
        return res
          .status(400)
          .json({ error: 'New password must be at least 6 characters' });
      }
      if (!verifyPassword(currentPassword, row.password_hash)) {
        return res
          .status(401)
          .json({ error: 'Current password is incorrect' });
      }
      nextPasswordHash = hashPassword(newPassword);
    }

    if (apiPassword) {
      if (apiPassword.length < 6) {
        return res
          .status(400)
          .json({ error: 'Mobile sync password must be at least 6 characters' });
      }
      nextApiPasswordHash = hashPassword(apiPassword);
    }

    db.prepare(
      'UPDATE users SET email = ?, password_hash = ?, api_password_hash = ? WHERE id = ?'
    ).run(nextEmail, nextPasswordHash, nextApiPasswordHash, row.id);

    const updated = sanitizeUser(
      db.prepare('SELECT * FROM users WHERE id = ?').get(row.id)
    );
    res.json({ user: updated });
  });

  // Google OAuth 2.0
  router.get('/google', (req, res) => {
    if (!isGoogleConfigured()) {
      return res.status(501).json({
        error:
          'Google OAuth is not configured on this server (set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET).',
      });
    }
    const redirectUri =
      process.env.GOOGLE_REDIRECT_URI ||
      `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
    const remember = req.query?.remember === '1' || req.query?.remember === 'true';
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'online',
      prompt: 'select_account',
      ...(remember ? { state: 'remember' } : {}),
    });
    res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
  });

  router.get('/google/callback', async (req, res) => {
    if (!isGoogleConfigured()) {
      return res.redirect('/?auth_error=google_not_configured');
    }
    const code = req.query?.code;
    if (!code) {
      return res.redirect('/?auth_error=google_cancelled');
    }

    try {
      const redirectUri =
        process.env.GOOGLE_REDIRECT_URI ||
        `${req.protocol}://${req.get('host')}/api/auth/google/callback`;

      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code: String(code),
          client_id: process.env.GOOGLE_CLIENT_ID,
          client_secret: process.env.GOOGLE_CLIENT_SECRET,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
      });
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok || !tokenData.access_token) {
        return res.redirect('/?auth_error=google_token_failed');
      }

      const profileRes = await fetch(
        'https://www.googleapis.com/oauth2/v2/userinfo',
        {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        }
      );
      const profile = await profileRes.json();
      if (!profile?.email) {
        return res.redirect('/?auth_error=google_profile_failed');
      }

      let user = db
        .prepare("SELECT * FROM users WHERE google_id = ? OR (email = ? AND provider = 'google')")
        .get(String(profile.id || ''), profile.email);

      if (!user) {
        const userCount =
          db.prepare('SELECT COUNT(*) AS cnt FROM users').get()?.cnt || 0;
        const registrationMode = getRegistrationMode(db);
        if (userCount > 0 && registrationMode === 'closed') {
          return res.redirect('/?auth_closed=1');
        }
        const role = userCount === 0 ? 'admin' : 'user';
        const status =
          userCount === 0 || registrationMode === 'open' ? 'active' : 'pending';
        let baseName = (profile.name || profile.email.split('@')[0] || 'user')
          .replace(/\s+/g, '_')
          .slice(0, 24);
        let candidate = baseName;
        let suffix = 1;
        while (
          db
            .prepare('SELECT id FROM users WHERE username = ? COLLATE NOCASE')
            .get(candidate)
        ) {
          candidate = `${baseName}_${suffix++}`;
        }

        const result = db
          .prepare(
            `INSERT INTO users (username, email, role, status, provider, google_id, avatar_url)
             VALUES (?, ?, ?, ?, 'google', ?, ?)`
          )
          .run(
            candidate,
            profile.email,
            role,
            status,
            String(profile.id || ''),
            profile.picture || ''
          );
        user = db
          .prepare('SELECT * FROM users WHERE id = ?')
          .get(result.lastInsertRowid);
      }

      if (user.status && user.status !== 'active') {
        return res.redirect('/?auth_pending=1');
      }

      seedStarterDataForUser(db, user.id);
      const rememberMe = req.query?.state === 'remember';
      const { token } = createSession(db, user.id, { rememberMe });
      setSessionCookie(res, token, rememberMe);
      if (process.env.RISSLY_SKIP_LOGIN_REFRESH !== '1') {
        refreshUserFeeds(db, user.id).catch(() => {});
      }
      res.redirect('/');
    } catch {
      res.redirect('/?auth_error=google_failed');
    }
  });

  return router;
}
