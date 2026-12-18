import crypto from 'crypto';
import { Router } from 'express';
import { db, runInTransaction } from '../db.ts';
import {
  createRateLimiter,
  createSession,
  hashPassword,
  logAudit,
  requireAdmin,
  verifyPassword,
  type AuthenticatedRequest,
} from '../auth.ts';
import { changePasswordSchema, loginSchema, setupAdminSchema } from '../validation.ts';
import { z } from 'zod';

const router = Router();

const authRateLimiter = createRateLimiter({
  keyPrefix: 'auth',
  windowMs: 15 * 60 * 1000,
  maxRequests: 12,
  message: 'تم تجاوز الحد المسموح من المحاولات. يرجى الانتظار بضع دقائق ثم المحاولة مجدداً.',
});

// Check whether first-run setup is needed (returns NO sensitive data)
router.get('/status', async (_req, res) => {
  const count = (await db.prepare('SELECT COUNT(*) AS c FROM admin_users').get() as { c: number }).c;
  const setupTokenRequired = Boolean(process.env.ADMIN_SETUP_TOKEN && process.env.ADMIN_SETUP_TOKEN.trim().length > 0);
  res.json({
    needsSetup: count === 0,
    setupTokenRequired,
    envPasswordConfigured: Boolean(process.env.ADMIN_BOOTSTRAP_PASSWORD && process.env.ADMIN_BOOTSTRAP_PASSWORD.trim().length > 0),
  });
});

// One-time atomic first-run admin setup
router.post('/setup', authRateLimiter, async (req, res) => {
  const parsed = setupAdminSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات غير صالحة.' });
    return;
  }

  const expectedToken = (process.env.ADMIN_SETUP_TOKEN || '').trim();
  if (expectedToken) {
    const provided = parsed.data.setup_token || '';
    const a = Buffer.from(provided);
    const b = Buffer.from(expectedToken);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(403).json({ error: 'رمز التهيئة غير صحيح.' });
      return;
    }
  }

  const passwordHash = hashPassword(parsed.data.password);

  try {
    const result = await runInTransaction(async (tx) => {
          const existingCount = (await tx.prepare('SELECT COUNT(*) AS c FROM admin_users').get() as { c: number }).c;
          if (existingCount > 0) {
            return null;
          }

          const info = await tx.prepare(`
        INSERT INTO admin_users (username, email, display_name, password_hash, role, last_login_at)
        VALUES (?, ?, ?, ?, 'owner', datetime('now'))
      `).run(parsed.data.username, parsed.data.email, parsed.data.display_name, passwordHash);

          return Number(info.lastInsertRowid);
        });

    if (result === null) {
      res.status(409).json({ error: 'تم إعداد حساب المدير مسبقاً. يرجى تسجيل الدخول.' });
      return;
    }

    const session = await createSession(result, req);
    await logAudit(result, 'ADMIN_SETUP', 'admin_user', result, 'تهيئة أول حساب إداري');

    const user = await db.prepare(
          'SELECT id, username, email, display_name, role, created_at, last_login_at FROM admin_users WHERE id = ?'
        ).get(result);

    res.status(201).json({
      token: session.token,
      expiresAt: session.expiresAt,
      user,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('UNIQUE')) {
      res.status(409).json({ error: 'اسم المستخدم أو البريد الإلكتروني مستخدم مسبقاً.' });
      return;
    }
    res.status(500).json({ error: 'تعذر إنشاء حساب المدير.' });
  }
});

// Login endpoint with scrypt verification + optional ADMIN_BOOTSTRAP_PASSWORD env override
router.post('/login', authRateLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات الدخول غير صالحة.' });
    return;
  }

  const { identifier, password } = parsed.data;
  const user = await db.prepare(`
    SELECT id, username, email, display_name, password_hash, role, created_at, last_login_at
    FROM admin_users
    WHERE username = ? OR email = ?
    LIMIT 1
  `).get(identifier, identifier) as
    | {
        id: number;
        username: string;
        email: string;
        display_name: string;
        password_hash: string;
        role: string;
        created_at: string;
        last_login_at: string | null;
      }
    | undefined;

  if (!user) {
    res.status(401).json({ error: 'بيانات الدخول غير صحيحة.' });
    return;
  }

  const envOverride = (process.env.ADMIN_BOOTSTRAP_PASSWORD || '').trim();
  let isValid = false;

  if (envOverride) {
    const a = Buffer.from(password);
    const b = Buffer.from(envOverride);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      isValid = true;
    }
  } else {
    isValid = verifyPassword(password, user.password_hash);
  }

  if (!isValid) {
    res.status(401).json({ error: 'بيانات الدخول غير صحيحة.' });
    return;
  }

  await db.prepare("UPDATE admin_users SET last_login_at = datetime('now') WHERE id = ?").run(user.id);
  const session = await createSession(user.id, req);
  await logAudit(user.id, 'LOGIN', 'admin_user', user.id, 'تسجيل دخول إلى لوحة التحكم');

  res.json({
    token: session.token,
    expiresAt: session.expiresAt,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      display_name: user.display_name,
      role: user.role,
      created_at: user.created_at,
      last_login_at: new Date().toISOString(),
    },
  });
});

router.get('/me', requireAdmin, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.admin });
});

router.post('/logout', requireAdmin, async (req: AuthenticatedRequest, res) => {
  if (req.sessionTokenHash) {
    await db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(req.sessionTokenHash);
  }
  await logAudit(req.admin?.id ?? null, 'LOGOUT', 'admin_user', req.admin?.id ?? null, 'تسجيل خروج');
  res.json({ ok: true });
});

router.post('/change-password', requireAdmin, async (req: AuthenticatedRequest, res) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات غير صالحة.' });
    return;
  }

  const row = await db.prepare('SELECT password_hash FROM admin_users WHERE id = ?').get(req.admin!.id) as
    | { password_hash: string }
    | undefined;
  if (!row || !verifyPassword(parsed.data.current_password, row.password_hash)) {
    res.status(400).json({ error: 'كلمة المرور الحالية غير صحيحة.' });
    return;
  }

  const newHash = hashPassword(parsed.data.new_password);
  await db.prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?').run(newHash, req.admin!.id);
  // Revoke all other sessions for safety
  await db.prepare('DELETE FROM admin_sessions WHERE admin_id = ? AND token_hash != ?').run(
        req.admin!.id,
        req.sessionTokenHash || ''
      );
  await logAudit(req.admin!.id, 'CHANGE_PASSWORD', 'admin_user', req.admin!.id, 'تغيير كلمة مرور الحساب الإداري');
  res.json({ ok: true });
});

router.patch('/account', requireAdmin, async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    display_name: z.string().trim().min(2).max(80),
    email: z.string().trim().email('البريد الإلكتروني غير صالح').max(120),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات غير صالحة.' });
    return;
  }

  try {
    await db.prepare('UPDATE admin_users SET display_name = ?, email = ? WHERE id = ?').run(
            parsed.data.display_name,
            parsed.data.email,
            req.admin!.id
          );
    await logAudit(req.admin!.id, 'UPDATE_ACCOUNT', 'admin_user', req.admin!.id, 'تحديث بيانات الحساب الإداري');
    const user = await db.prepare(
          'SELECT id, username, email, display_name, role, created_at, last_login_at FROM admin_users WHERE id = ?'
        ).get(req.admin!.id);
    res.json({ user });
  } catch {
    res.status(409).json({ error: 'البريد الإلكتروني مستخدم بالفعل.' });
  }
});

export default router;
