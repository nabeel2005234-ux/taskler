import crypto from 'crypto';
import { get, run } from './db.js';

const SESSION_TTL_DAYS = 30;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();
  run(
    `INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)`,
    [token, userId, expiresAt]
  );
  return { token, expiresAt };
}

export function deleteSession(token) {
  if (!token) return;
  run(`DELETE FROM sessions WHERE token = ?`, [token]);
}

export function sanitizeUser(userRow) {
  if (!userRow) return null;
  const { password_hash, ...safeUser } = userRow;
  return safeUser;
}

export function extractBearerToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function getUserFromRequest(req) {
  const token = extractBearerToken(req);
  if (!token) return null;

  const session = get(
    `SELECT s.token, s.user_id, s.expires_at, u.id, u.name, u.email, u.avatar_url, u.role, u.created_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token = ?`,
    [token]
  );

  if (!session) return null;

  if (new Date(session.expires_at).getTime() < Date.now()) {
    deleteSession(token);
    return null;
  }

  return {
    token,
    user: {
      id: session.id,
      name: session.name,
      email: session.email,
      avatar_url: session.avatar_url,
      role: session.role || 'member',
      created_at: session.created_at
    }
  };
}

export function attachAuth(req, _res, next) {
  const authInfo = getUserFromRequest(req);
  req.authUser = authInfo ? authInfo.user : null;
  req.authToken = authInfo ? authInfo.token : null;
  next();
}

export function requireAuth(req, res, next) {
  if (!req.authUser) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  next();
}
