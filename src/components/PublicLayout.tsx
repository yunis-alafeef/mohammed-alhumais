import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Globe, Menu, Moon, ShieldCheck, Sun, X, ArrowUpLeft } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { apiRequest } from '../lib/api';
import { SocialIconButton } from './LuxMedia';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { site, theme, toggleTheme, lang, toggleLang, t } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    apiRequest('/api/public/analytics', {
      method: 'POST',
      body: JSON.stringify({
        path: location.pathname,
        referrer: document.referrer || '',
      }),
    }).catch(() => {});
  }, [location.pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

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

  const allOverlayLinks = [
    { to: '/', label: t('الرئيسية', 'Home'), en: '01' },
    { to: '/about', label: t('نبذة عني', 'About Me'), en: '02' },
    { to: '/social', label: t('الحسابات الاجتماعية', 'Social Media'), en: '03' },
    { to: '/videos', label: t('الفيديوهات والمقاطع', 'Videos & Reels'), en: '04' },
    { to: '/gallery', label: t('معرض الصور', 'Gallery'), en: '05' },
    { to: '/blog', label: t('المدونة', 'Blog'), en: '06' },
    { to: '/journey', label: t('الرحلة والإنجازات', 'My Journey'), en: '07' },
    { to: '/interests', label: t('الاهتمامات', 'Interests'), en: '08' },
    { to: '/guestbook', label: t('سجل الزوار', 'Guestbook'), en: '09' },
    { to: '/card', label: t('البطاقة الرقمية', 'Digital Card'), en: '10' },
    { to: '/contact', label: t('تواصل معي', 'Contact'), en: '11' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] relative transition-colors duration-300">
      {/* Subtle architectural noise overlay */}
      <div className="fixed inset-0 pointer-events-none film-grain z-0" aria-hidden="true" />

      {/* Scroll-Aware Glass Navigation Bar (Clean 3-Zone Contract) */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled || !isHome
            ? 'bg-[var(--bg-canvas)]/80 backdrop-blur-xl border-b border-[#D8B878]/12 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.8)]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Distinctive single-line wordmark */}
          <Link to="/" className="group flex items-center gap-3 shrink-0" aria-label={brandName}>
            <span className="relative block w-10 h-10 rounded-full p-[1.5px] bg-[linear-gradient(135deg,#F7EBD0,#C9A45C_45%,#8C6B3A_75%,#E9CF98)] shadow-[0_8px_20px_-10px_rgba(201,164,92,0.7)]">
              <span className="w-full h-full rounded-full bg-[#0E0D0A] flex items-center justify-center">
                <span className="font-display text-lg font-bold text-gold-gradient">{lang === 'ar' ? 'م' : 'M'}</span>
              </span>
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-[var(--text-primary)] group-hover:text-[#E9CF98] transition-colors whitespace-nowrap">
                {brandName}
              </span>
              <span className="hidden sm:block font-serif-latin italic text-[11px] tracking-[0.2em] text-[#D8B878]/80">
                {lang === 'ar' ? site?.profile.name_en || 'Mohammed Al-Humaisi' : 'Official Website'}
              </span>
            </span>
          </Link>

          {/* Zone 2: 5 concise single-line nav links with animated active underline */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[var(--text-muted)]">
            {navItems.map((item) => {
              const isActive =
                location.pathname === item.to ||
                (item.to !== '/' && location.pathname.startsWith(item.to));
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] ${
                    isActive ? 'text-[var(--text-primary)]' : ''
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="navActiveIndicator"
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                      className="absolute -bottom-0.5 inset-x-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,#D8B878,transparent)]"
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA + sleek fullscreen mobile overlay trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/card"
              className="hidden sm:inline-flex btn-shape items-center justify-center px-5 py-2.5 text-xs font-semibold text-[#14110B] btn-gold transition-colors whitespace-nowrap shrink-0"
            >
              {t('البطاقة الرقمية', 'Digital Card')}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t('فتح القائمة', 'Open menu')}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/75 backdrop-blur-sm text-[var(--text-primary)] hover:border-[#D8B878] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Luxury Fullscreen Dark Mobile Navigation Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-[#090806]/96 backdrop-blur-xl flex flex-col md:hidden"
            role="dialog"
            aria-modal="true"
          >
            <div className="h-20 px-5 flex items-center justify-between border-b border-[#2A251D]/70">
              <span className="font-display text-lg font-semibold text-[#F5F1E8]">{brandName}</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={t('إغلاق القائمة', 'Close menu')}
                className="w-11 h-11 rounded-full border border-[#2A251D] flex items-center justify-center text-[#F5F1E8] hover:border-[#D8B878] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-6 py-8 flex flex-col justify-center">
              <ul className="space-y-1">
                {allOverlayLinks.map((item, idx) => {
                  const active = location.pathname === item.to;
                  return (
                    <motion.li
                      key={item.to}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ delay: idx * 0.028, duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Link
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center justify-between py-2.5 border-b border-[#2A251D]/45 transition-colors ${
                          active ? 'text-[#D8B878]' : 'text-[#F5F1E8] hover:text-[#D8B878]'
                        }`}
                      >
                        <div className="flex items-baseline gap-4">
                          <span className="font-mono-tabular text-xs text-[#A69C8A]">{item.en}</span>
                          <span className="font-display text-2xl font-medium">{item.label}</span>
                        </div>
                        <ArrowUpLeft className="w-4 h-4 opacity-50" />
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            <div className="px-6 py-5 border-t border-[#2A251D]/70 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#2A251D] text-xs font-medium text-[#F5F1E8]"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  <span>{theme === 'dark' ? t('فاتح', 'Light') : t('داكن', 'Dark')}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleLang}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#2A251D] text-xs font-medium text-[#F5F1E8]"
                >
                  <Globe className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
                </button>
              </div>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A69C8A] hover:text-[#F5F1E8]"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{t('لوحة التحكم', 'Admin')}</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content with Subtle Route Transition */}
      <main className={`flex-1 relative z-10 ${isHome ? '' : 'pt-20'}`}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.div>
      </main>

      {/* Minimal Obsidian Footer */}
      <footer className="relative z-10 bg-[var(--bg-secondary)]">
        <div className="gold-hairline" />
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <div className="font-display text-3xl font-bold text-[var(--text-primary)]">
                {site?.profile.name_ar || 'محمد الهميس'}
              </div>
              {site?.profile.name_en && (
                <p className="font-serif-latin italic text-lg tracking-wide text-gold-gradient">
                  {site.profile.name_en}
                </p>
              )}
              {site && site.socialLinks.length > 0 && (
                <div className="flex flex-wrap gap-2.5 pt-3">
                  {site.socialLinks.slice(0, 8).map((s) => (
                    <SocialIconButton key={s.id} link={s} size="sm" />
                  ))}
                </div>
              )}
              {(lang === 'ar' ? site?.profile.short_bio_ar : site?.profile.short_bio_en) && (
                <p className="text-sm text-[var(--text-muted)] leading-relaxed max-w-sm pt-1">
                  {lang === 'ar' ? site?.profile.short_bio_ar : site?.profile.short_bio_en}
                </p>
              )}
            </div>

            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3 text-sm">
              {allOverlayLinks.slice(1).map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-8 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-2">
              <span>© {new Date().getFullYear()} {brandName}</span>
              <span aria-hidden="true">·</span>
              <span>{t('جميع الحقوق محفوظة', 'All rights reserved')}</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] hover:border-[#D8B878] text-[var(--text-primary)] transition-colors whitespace-nowrap"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{theme === 'dark' ? t('الوضع الفاتح', 'Light') : t('الوضع الداكن', 'Dark')}</span>
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] hover:border-[#D8B878] text-[var(--text-primary)] transition-colors whitespace-nowrap"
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
