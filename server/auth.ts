import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import { readStore, type UserRecord, type UserRole } from './store.js';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_SECRET;
}

export function createSignedCadDownloadToken(fileId: string, ttlMs = 7 * 24 * 60 * 60 * 1000): { exp: number; sig: string } {
  const exp = Date.now() + ttlMs;
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`cad:${fileId}:${exp}`)
    .digest('base64url');
  return { exp, sig };
}

export function verifySignedCadDownloadToken(fileId: string, expRaw: unknown, sigRaw: unknown): boolean {
  const exp = Number(expRaw);
  const sig = typeof sigRaw === 'string' ? sigRaw.trim() : '';
  if (!Number.isFinite(exp) || exp < Date.now() || !sig) return false;
  const expected = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`cad:${fileId}:${exp}`)
    .digest('base64url');
  return safeEqualString(sig, expected);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(key, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export interface SessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  name: string;
  company: string;
  exp: number;
}

export function createSessionToken(user: {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  company: string;
}): string {
  const payload: SessionPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    company: user.company,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  if (!safeEqualString(sig, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    if (!parsed.userId || !parsed.email || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    for (const chunk of cookieHeader.split(';')) {
      const [k, ...rest] = chunk.trim().split('=');
      if (k === 'dew_session') {
        return decodeURIComponent(rest.join('='));
      }
    }
  }
  return null;
}

export interface AuthenticatedRequest extends Request {
  user?: SessionPayload;
}

export function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (token) {
    const verified = verifySessionToken(token);
    if (verified) {
      req.user = verified;
    }
  }
  next();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const verified = verifySessionToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Session expired or invalid.' });
    return;
  }
  req.user = verified;
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator access required.' });
      return;
    }
    next();
  });
}

export function isEnvAdminMatch(email: string, password: string): boolean {
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD;
  if (!envEmail || !envPassword) return false;
  return safeEqualString(email.trim().toLowerCase(), envEmail) && safeEqualString(password, envPassword);
}

export function isEnvAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD);
}

export function isAdminClaimed(): boolean {
  return Boolean(readStore().adminCredential);
}

export function isClaimedAdminMatch(email: string, password: string): boolean {
  if (isEnvAdminConfigured()) return false; // env credentials always override claimed hash
  const cred = readStore().adminCredential;
  if (!cred) return false;
  return safeEqualString(email.trim().toLowerCase(), cred.email.toLowerCase()) && verifyPassword(password, cred.passwordHash);
}

export function isAdminConfigured(): boolean {
  return isEnvAdminConfigured() || isAdminClaimed();
}

export function hashResetCode(code: string): string {
  return crypto.createHash('sha256').update(code.trim()).digest('hex');
}

export function sanitizeUser(user: UserRecord) {
  return {
    id: user.id,
    name: user.name,
    company: user.company,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export function findUserByEmail(email: string): UserRecord | undefined {
  const normalized = email.trim().toLowerCase();
  return readStore().users.find((u) => u.email.toLowerCase() === normalized);
}
