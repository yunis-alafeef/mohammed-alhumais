import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import { db } from './db.ts';
import type { AdminUserSummary } from '../src/types/site.ts';

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export interface AuthenticatedRequest extends Request {
  admin?: AdminUserSummary;
  sessionTokenHash?: string;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, keyBuf.length);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(`site-ip-salt:${ip}`).digest('hex').slice(0, 24);
}

export function hashContent(text: string): string {
  return crypto.createHash('sha256').update(text.trim().toLowerCase()).digest('hex').slice(0, 24);
}

export async function createSession(adminId: number, req: Request): Promise<{ token: string; expiresAt: string }> {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS).toISOString();
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').slice(0, 100);
  const ua = String(req.headers['user-agent'] || '').slice(0, 255);

  // Prune expired sessions periodically
  await db.prepare(`DELETE FROM admin_sessions WHERE expires_at < datetime('now')`).run();

  await db.prepare(`
    INSERT INTO admin_sessions (admin_id, token_hash, expires_at, ip_address, user_agent)
    VALUES (?, ?, ?, ?, ?)
  `).run(adminId, tokenHash, expiresAt, ip, ua);

  return { token, expiresAt };
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length >= 32 ? token : null;
}

export async function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'غير مصرح. يرجى تسجيل الدخول أولاً.' });
    return;
  }

  const tokenHash = hashToken(token);
  const row = await db.prepare(`
    SELECT
      u.id, u.username, u.email, u.display_name, u.role, u.created_at, u.last_login_at,
      s.expires_at
    FROM admin_sessions s
    INNER JOIN admin_users u ON u.id = s.admin_id
    WHERE s.token_hash = ?
    LIMIT 1
  `).get(tokenHash) as (AdminUserSummary & { expires_at: string }) | undefined;

  if (!row) {
    res.status(401).json({ error: 'الجلسة غير صالحة أو منتهية.' });
    return;
  }

  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
    res.status(401).json({ error: 'انتهت صلاحية الجلسة. يرجى إعادة تسجيل الدخول.' });
    return;
  }

  req.admin = {
    id: row.id,
    username: row.username,
    email: row.email,
    display_name: row.display_name,
    role: row.role,
    created_at: row.created_at,
    last_login_at: row.last_login_at,
  };
  req.sessionTokenHash = tokenHash;
  next();
}

export async function logAudit(
  adminId: number | null,
  action: string,
  entityType: string,
  entityId: string | number | null,
  details = ''
): Promise<void> {
  try {
    await db.prepare(`
      INSERT INTO audit_logs (admin_id, action, entity_type, entity_id, details)
      VALUES (?, ?, ?, ?, ?)
    `).run(adminId, action, entityType, entityId !== null ? String(entityId) : null, details.slice(0, 400));
  } catch {
    // Non-fatal logging failure
  }
}

// Lightweight sliding-window rate limiter
interface RateBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateBucket>();

export function createRateLimiter(options: {
  keyPrefix: string;
  windowMs: number;
  maxRequests: number;
  message: string;
}) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const rawIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
    const key = `${options.keyPrefix}:${rawIp}`;
    const now = Date.now();

    // Opportunistic cleanup
    if (buckets.size > 2000) {
      for (const [k, v] of buckets.entries()) {
        if (v.resetAt <= now) buckets.delete(k);
      }
    }

    const existing = buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    if (existing.count >= options.maxRequests) {
      const retryAfter = Math.ceil((existing.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfter));
      res.status(429).json({ error: options.message });
      return;
    }

    existing.count += 1;
    next();
  };
}
