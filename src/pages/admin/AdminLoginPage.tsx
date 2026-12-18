import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useSite } from '../../context/SiteContext';
import type { AdminUserSummary } from '../../types/site';

interface AuthStatus {
  needsSetup: boolean;
  setupTokenRequired: boolean;
  envPasswordConfigured: boolean;
}

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { setAdminSession, adminUser, t } = useSite();
  const [status, setStatus] = useState<AuthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // First-run setup fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [setupToken, setSetupToken] = useState('');

  useEffect(() => {
    if (adminUser) {
      navigate('/admin', { replace: true });
      return;
    }
    apiRequest<AuthStatus>('/api/auth/status')
      .then(setStatus)
      .catch(() => setError(t('تعذر التحقق من حالة الخادم.', 'Unable to reach server.')))
      .finally(() => setLoading(false));
  }, [adminUser, navigate, t]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ token: string; user: AdminUserSummary }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      setAdminSession(res.token, res.user);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('تعذر تسجيل الدخول.', 'Login failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (setupPassword !== confirmPassword) {
      setError(t('كلمتا المرور غير متطابقتين.', 'Passwords do not match.'));
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest<{ token: string; user: AdminUserSummary }>('/api/auth/setup', {
        method: 'POST',
        body: JSON.stringify({
          username,
          email,
          display_name: displayName,
          password: setupPassword,
          setup_token: setupToken,
        }),
      });
      setAdminSession(res.token, res.user);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('تعذر إنشاء الحساب الإداري.', 'Setup failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-hidden min-h-screen flex items-center justify-center p-5 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-1/2 -translate-x-1/2 w-[38rem] h-[24rem] rounded-full opacity-25 blur-[130px]"
        style={{ background: 'radial-gradient(circle, #C9A45C 0%, #8C6B3A 55%, transparent 80%)' }}
      />
      <div className="relative w-full max-w-md space-y-6">
        <div className="text-center space-y-2.5">
          <div className="w-14 h-14 mx-auto rounded-2xl border border-[#2A251D] bg-[#15130F] text-[#D8B878] flex items-center justify-center shadow-[0_12px_32px_-12px_rgba(201, 164, 92,0.45)]">
            {status?.needsSetup ? <KeyRound className="w-7 h-7" /> : <ShieldCheck className="w-7 h-7" />}
          </div>
          <h1 className="font-display text-2xl font-bold">
            {status?.needsSetup
              ? t('تهيئة أول حساب إداري', 'Initial Admin Setup')
              : t('دخول لوحة التحكم', 'Admin Sign In')}
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            {status?.needsSetup
              ? t('لم يتم إنشاء حساب المدير بعد. أنشئ بيانات الدخول الآمنة الآن لبدء إدارة الموقع.', 'No admin account exists yet. Create your owner credentials to unlock the dashboard.')
              : t('منطقة محمية لإدارة محتوى وهوية الموقع الشخصي.', 'Protected workspace for managing your personal website.')}
          </p>
        </div>

        <div className="rounded-3xl border border-[#2A251D] bg-[#0E0D0A] dark:bg-[#0E0D0A] p-6 sm:p-8 space-y-5 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.85)]">
          {loading ? (
            <div className="space-y-3">
              <div className="h-11 skeleton-pulse rounded-xl" />
              <div className="h-11 skeleton-pulse rounded-xl" />
              <div className="h-11 skeleton-pulse rounded-xl" />
            </div>
          ) : status?.needsSetup ? (
            <form onSubmit={handleSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  {t('الاسم الظاهر', 'Display Name')} *
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="محمد الهميس"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  {t('اسم المستخدم (إنجليزي)', 'Username')} *
                </label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  {t('البريد الإلكتروني', 'Email')} *
                </label>
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  {t('كلمة المرور (8 أحرف على الأقل)', 'Password (min 8 chars)')} *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  dir="ltr"
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  {t('تأكيد كلمة المرور', 'Confirm Password')} *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  dir="ltr"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
              {status.setupTokenRequired && (
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    {t('رمز التهيئة (ADMIN_SETUP_TOKEN)', 'Setup Token')} *
                  </label>
                  <input
                    type="password"
                    required
                    dir="ltr"
                    value={setupToken}
                    onChange={(e) => setSetupToken(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                  />
                </div>
              )}
              {error && <p className="text-sm text-rose-500 font-medium">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="btn-shape w-full py-3 text-sm font-semibold text-white disabled:opacity-60"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                {submitting ? t('جاري الإعداد...', 'Setting up...') : t('إنشاء الحساب والدخول', 'Create Owner Account')}
              </button>
              <p className="text-xs text-[var(--text-muted)] text-center leading-relaxed">
                {t('يتم إغلاق شاشة التهيئة تلقائياً فور إنشاء أول حساب، وتُحفظ كلمة المرور مشفرة عبر scrypt.', 'Setup locks automatically after the first account is created. Passwords are hashed with scrypt.')}
              </p>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  {t('اسم المستخدم أو البريد الإلكتروني', 'Username or Email')}
                </label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  {t('كلمة المرور', 'Password')}
                </label>
                <input
                  type="password"
                  required
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
              {error && <p className="text-sm text-rose-500 font-medium">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="btn-shape w-full py-3 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white disabled:opacity-60"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                <Lock className="w-4 h-4" />
                <span>{submitting ? t('جاري التحقق...', 'Signing in...') : t('تسجيل الدخول', 'Sign In')}</span>
              </button>
            </form>
          )}
        </div>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>{t('العودة إلى الموقع العام', 'Back to public website')}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
