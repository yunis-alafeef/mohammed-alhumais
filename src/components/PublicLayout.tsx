import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X, Globe, ShieldCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { apiRequest } from '../lib/api';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { site, theme, toggleTheme, lang, toggleLang, t } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    // Real lightweight page view tracking
    apiRequest('/api/public/analytics', {
      method: 'POST',
      body: JSON.stringify({
        path: location.pathname,
        referrer: document.referrer || '',
      }),
    }).catch(() => {});
  }, [location.pathname]);

  const brandName =
    site?.settings.logo_text?.trim() ||
    (lang === 'ar'
      ? site?.profile.name_ar || 'محمد الهميس'
      : site?.profile.name_en || 'Mohammed Al-Humaisi');

  const navItems = [
    { to: '/about', label: t('نبذة', 'About') },
    { to: '/videos', label: t('الفيديوهات', 'Videos') },
    { to: '/gallery', label: t('المعرض', 'Gallery') },
    { to: '/blog', label: t('المدونة', 'Blog') },
    { to: '/contact', label: t('تواصل', 'Contact') },
  ];

  const footerLinks = [
    { to: '/about', label: t('نبذة عني', 'About Me') },
    { to: '/social', label: t('الحسابات الاجتماعية', 'Social Media') },
    { to: '/videos', label: t('الفيديوهات والمقاطع', 'Videos & Reels') },
    { to: '/gallery', label: t('معرض الصور', 'Gallery') },
    { to: '/blog', label: t('المدونة', 'Blog') },
    { to: '/journey', label: t('الرحلة والإنجازات', 'My Journey') },
    { to: '/interests', label: t('الاهتمامات', 'Interests') },
    { to: '/guestbook', label: t('سجل الزوار', 'Guestbook') },
    { to: '/card', label: t('البطاقة الرقمية', 'Digital Card') },
    { to: '/contact', label: t('تواصل معي', 'Contact') },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200">
      {/* Top Bar Contract: Zone 1 (Wordmark) — Zone 2 (5 concise nav links) — Zone 3 (1 primary CTA + mobile menu) */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/88 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity"
          >
            {brandName}
          </Link>

          {/* Zone 2: 5 clean single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--text-secondary)]">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] ${
                    isActive
                      ? 'text-[var(--text-primary)] font-semibold after:content-[""] after:absolute after:bottom-0 after:inset-x-0 after:h-[2px] after:bg-[var(--brand-primary)] after:rounded-full'
                      : ''
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 primary action + compact mobile menu trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/card"
              className="hidden sm:inline-flex btn-shape items-center justify-center px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:opacity-92 transition-opacity"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              {t('البطاقة الرقمية', 'Digital Card')}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={t('القائمة', 'Toggle menu')}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 space-y-4">
            <div className="grid grid-cols-2 gap-1.5">
              {footerLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#536DFE]/12 text-[#536DFE] dark:text-[#A9A7FF]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)]"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  <span>{theme === 'dark' ? t('الوضع الفاتح', 'Light') : t('الوضع الداكن', 'Dark')}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleLang}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)]"
                >
                  <Globe className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
                </button>
              </div>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{t('الإدارة', 'Admin')}</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
            <div className="space-y-2 max-w-sm">
              <div className="font-display text-xl font-bold text-[var(--text-primary)]">
                {site?.profile.name_ar || 'محمد الهميس'}
                {site?.profile.name_en && (
                  <span className="block text-sm font-normal text-[var(--text-muted)] mt-0.5">
                    {site.profile.name_en}
                  </span>
                )}
              </div>
              {(lang === 'ar' ? site?.profile.short_bio_ar : site?.profile.short_bio_en) && (
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  {lang === 'ar' ? site?.profile.short_bio_ar : site?.profile.short_bio_en}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-x-6 gap-y-2.5 text-sm">
              {footerLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-2">
              <span>© {new Date().getFullYear()} {brandName}</span>
              <span aria-hidden="true">·</span>
              <span>{t('جميع الحقوق محفوظة', 'All rights reserved')}</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-muted)] text-[var(--text-primary)] transition-colors whitespace-nowrap"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{theme === 'dark' ? t('الوضع الفاتح', 'Light Mode') : t('الوضع الداكن', 'Dark Mode')}</span>
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-muted)] text-[var(--text-primary)] transition-colors whitespace-nowrap"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'EN' : 'العربية'}</span>
              </button>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t('لوحة التحكم', 'Admin')}</span>
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
