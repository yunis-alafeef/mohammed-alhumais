import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setAuthToken } from '../lib/api';
import { BRAND_COVER, BRAND_PORTRAIT } from '../lib/brand';
import type {
  AdminUserSummary,
  LangCode,
  PublicSiteBootstrap,
  ThemeMode,
  WebsiteSection,
} from '../types/site';

interface SiteContextValue {
  site: PublicSiteBootstrap | null;
  loading: boolean;
  error: string | null;
  refreshSite: () => Promise<void>;
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  toggleLang: () => void;
  t: (ar: string, en: string) => string;
  getSection: (key: string) => WebsiteSection | undefined;
  adminUser: AdminUserSummary | null;
  setAdminSession: (token: string | null, user: AdminUserSummary | null) => void;
  logoutAdmin: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

const THEME_STORAGE_KEY = 'mah_theme_pref';
const LANG_STORAGE_KEY = 'mah_lang_pref';

function applyAppearanceToDom(site: PublicSiteBootstrap | null, theme: ThemeMode, lang: LangCode) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';

  if (site) {
    const s = site.settings;
    // Legacy blue/cyan defaults are treated as "unset" so the luxury gold identity applies.
    const LEGACY = new Set(['#536DFE', '#65D6E8', '#A9A7FF', '#4F6DCE', '#287F91', '#638BFF']);
    const pick = (value: string | undefined, fallback: string) =>
      value && !LEGACY.has(value.toUpperCase()) ? value : fallback;
    root.style.setProperty('--brand-primary', pick(s.primary_color, '#C9A45C'));
    root.style.setProperty('--brand-secondary', pick(s.secondary_color, '#8C6B3A'));
    root.style.setProperty('--brand-accent', pick(s.accent_color, '#D8B878'));
    root.style.setProperty('--brand-luminous', pick(s.accent_color, '#D8B878'));

    const radiusMap: Record<string, string> = {
      sharp: '0.25rem',
      soft: '0.75rem',
      rounded: '9999px',
    };
    root.style.setProperty('--btn-radius', radiusMap[s.button_style] || '0.75rem');

    const fontStack = (name: string) =>
      `"${name}", "IBM Plex Sans Arabic", "Alexandria", system-ui, sans-serif`;
    root.style.setProperty('--font-display', fontStack(s.font_display || 'Alexandria'));
    root.style.setProperty('--font-body', fontStack(s.font_body || 'IBM Plex Sans Arabic'));

    if (site.seo.site_title) {
      document.title = site.seo.site_title;
    }
  }
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [site, setSite] = useState<PublicSiteBootstrap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage access issues
    }
    return 'dark';
  });

  const [lang, setLangState] = useState<LangCode>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'ar') return saved;
    } catch {
      // Ignore
    }
    return 'ar';
  });

  const [adminUser, setAdminUser] = useState<AdminUserSummary | null>(null);

  const refreshSite = useCallback(async () => {
    try {
      setError(null);
      const data = await apiRequest<PublicSiteBootstrap>('/api/public/bootstrap');
      // Brand default portrait & cover when the owner hasn't picked any yet
      if (!data.profile.avatar_url && BRAND_PORTRAIT) data.profile.avatar_url = BRAND_PORTRAIT;
      if (!data.profile.cover_url && BRAND_COVER) data.profile.cover_url = BRAND_COVER;
      setSite(data);

      // Apply DB defaults only if user hasn't stored a preference yet
      try {
        if (!localStorage.getItem(THEME_STORAGE_KEY)) {
          setThemeState(data.settings.default_theme);
        }
        if (!localStorage.getItem(LANG_STORAGE_KEY)) {
          setLangState(data.settings.default_lang);
        }
      } catch {
        // Ignore
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحميل بيانات الموقع.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  useEffect(() => {
    applyAppearanceToDom(site, theme, lang);
  }, [site, theme, lang]);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const setLang = useCallback((next: LangCode) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'ar' ? 'en' : 'ar');
  }, [lang, setLang]);

  const t = useCallback((ar: string, en: string) => (lang === 'ar' ? ar : en), [lang]);

  const getSection = useCallback(
    (key: string) => site?.sections.find((s) => s.key === key),
    [site]
  );

  const setAdminSession = useCallback((token: string | null, user: AdminUserSummary | null) => {
    setAuthToken(token);
    setAdminUser(user);
  }, []);

  const logoutAdmin = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout network failure
    } finally {
      setAuthToken(null);
      setAdminUser(null);
    }
  }, []);

  return (
    <SiteContext.Provider
      value={{
        site,
        loading,
        error,
        refreshSite,
        theme,
        setTheme,
        toggleTheme,
        lang,
        setLang,
        toggleLang,
        t,
        getSection,
        adminUser,
        setAdminSession,
        logoutAdmin,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
