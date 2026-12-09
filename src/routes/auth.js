const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwtSecret, isProduction } = require('../config');
const { requireAuth } = require('../middleware/requireAuth');

const SESSION_COOKIE = {
  httpOnly: false, // the frontend reads the session to show the user's name
  secure: isProduction, // HTTPS only in production
  sameSite: 'strict', // not sent on cross-site requests (CSRF defense)
  maxAge: 60 * 60 * 1000,
};

// Compared against when the email is unknown, so failed logins take the same time either way.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

function validCredentials(body) {
  const { email, password } = body || {};
  return (
    typeof email === 'string' &&
    /^[^\s@]+@[^\s@]+$/.test(email) &&
    email.length <= 254 &&
    typeof password === 'string' &&
    password.length >= 8 &&
    password.length <= 128
  );
}

function authRoutes(db) {
  const router = express.Router();

  // nosemgrep: express-missing-authorization -- public by design: anyone can create an account
  router.post('/register', async (req, res) => {
    if (!validCredentials(req.body)) {
      return res.status(400).json({ error: 'A valid email and a password of 8-128 characters are required' });
    }
    const hash = await bcrypt.hash(req.body.password, 12);
    try {
      const result = db
        .prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)')
        .run(req.body.email.toLowerCase(), hash);
      return res.status(201).json({ id: result.lastInsertRowid });
    } catch (err) {
      if (/UNIQUE constraint failed/.test(err.message)) {
        return res.status(409).json({ error: 'Account already exists' });
      }
      throw err;
    }
  });

  // nosemgrep: express-missing-authorization -- public by design: this is how users sign in
  router.post('/login', async (req, res) => {
    if (!validCredentials(req.body)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const user = db
      .prepare('SELECT id, password_hash FROM users WHERE email = ?')
      .get(req.body.email.toLowerCase());
    const ok = await bcrypt.compare(req.body.password, user ? user.password_hash : DUMMY_HASH);
    if (!user || !ok) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const token = jwt.sign({ sub: String(user.id) }, jwtSecret, { algorithm: 'HS256', expiresIn: '1h' });
    res.cookie('session', token, SESSION_COOKIE);
    return res.json({ ok: true });
  });

  router.post('/logout', requireAuth, (req, res) => {
    res.clearCookie('session', SESSION_COOKIE);
    return res.json({ ok: true });
  });

  return router;
}

module.exports = { authRoutes };
