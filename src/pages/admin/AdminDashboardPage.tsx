import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  FileText,
  Globe,
  Images,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Palette,
  QrCode,
  Settings,
  Share2,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { DashboardOverview } from '../../components/admin/DashboardOverview';
import { ProfileManagerPanel, SocialManagerPanel } from '../../components/admin/ProfileAndSocialPanels';
import { ContentStudioPanel } from '../../components/admin/ContentStudioPanel';
import { MediaLibraryPanel, WebsiteBuilderPanel } from '../../components/admin/MediaAndBuilderPanels';
import { InboxModerationPanel, QrStudioPanel, SettingsStudioPanel } from '../../components/admin/InboxAndToolsPanels';

type AdminTab =
  | 'dashboard'
  | 'profile'
  | 'social'
  | 'content'
  | 'media'
  | 'builder'
  | 'appearance'
  | 'inbox'
  | 'qr'
  | 'seo'
  | 'settings';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { adminUser, logoutAdmin, refreshSite, theme, toggleTheme, lang, toggleLang, t } = useSite();
  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!adminUser) {
      navigate('/admin/login', { replace: true });
    }
  }, [adminUser, navigate]);

  if (!adminUser) return null;

  const navItems: Array<{ key: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { key: 'dashboard', label: t('نظرة عامة', 'Dashboard'), icon: LayoutDashboard },
    { key: 'profile', label: t('الملف الشخصي', 'Profile Manager'), icon: User },
    { key: 'social', label: t('الحسابات الاجتماعية', 'Social Media'), icon: Share2 },
    { key: 'content', label: t('استوديو المحتوى', 'Content Studio'), icon: FileText },
    { key: 'media', label: t('مكتبة الوسائط', 'Media Library'), icon: Images },
    { key: 'builder', label: t('منشئ الموقع', 'Website Builder'), icon: LayoutTemplate },
    { key: 'appearance', label: t('استوديو المظهر', 'Appearance'), icon: Palette },
    { key: 'inbox', label: t('التعليقات والرسائل', 'Inbox & Comments'), icon: MessageSquare },
    { key: 'qr', label: t('استوديو QR', 'QR Studio'), icon: QrCode },
    { key: 'seo', label: t('إعدادات SEO', 'SEO Settings'), icon: Globe },
    { key: 'settings', label: t('الإعدادات والأمان', 'Settings'), icon: Settings },
  ];

  const activeNav = navItems.find((n) => n.key === tab) || navItems[0];

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-e border-[var(--border-subtle)] bg-[#0D1220] dark:bg-[#0D1220] sticky top-0 h-screen">
        <div className="p-5 border-b border-[var(--border-subtle)]">
          <p className="font-display font-bold text-base text-[var(--text-primary)] truncate">
            {t('لوحة التحكم الإدارية', 'Admin Console')}
          </p>
          <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">{adminUser.display_name}</p>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors text-start ${
                  active
                    ? 'bg-[#4F6DCE]/18 text-[#638BFF] border border-[#4F6DCE]/35'
                    : 'text-[var(--text-secondary)] hover:bg-[#151D2D] hover:text-[var(--text-primary)] border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--border-subtle)] space-y-1.5">
          <Link
            to="/"
            target="_blank"
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
          >
            <ExternalLink className="w-4 h-4" />
            <span>{t('معاينة الموقع العام', 'Preview Website')}</span>
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logoutAdmin();
              navigate('/admin/login', { replace: true });
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-rose-500 hover:bg-rose-500/10"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('تسجيل الخروج', 'Sign Out')}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-[#05070C]/80 backdrop-blur-sm" onClick={() => setSidebarOpen(false)}>
          <div
            className="w-72 h-full bg-[#0D1220] dark:bg-[#0D1220] border-e border-[var(--border-subtle)] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <span className="font-display font-bold text-sm">{t('لوحة التحكم', 'Admin')}</span>
              <button type="button" onClick={() => setSidebarOpen(false)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setTab(item.key);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-start ${
                      tab === item.key
                        ? 'bg-[#4F6DCE]/18 text-[#638BFF] border border-[#4F6DCE]/35'
                        : 'text-[var(--text-secondary)] border border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={async () => {
                  await logoutAdmin();
                  navigate('/admin/login', { replace: true });
                }}
                className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs text-rose-500"
              >
                <LogOut className="w-4 h-4" />
                <span>{t('تسجيل الخروج', 'Sign Out')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 border-b border-[var(--border-subtle)] bg-[#080B12]/88 dark:bg-[#080B12]/88 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[var(--border-subtle)]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display font-bold text-lg truncate">{activeNav.label}</h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Theme"
              className="p-2 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-muted)]"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={toggleLang}
              className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-medium hover:bg-[var(--bg-surface-muted)]"
            >
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {tab === 'dashboard' && <DashboardOverview onNavigate={(next) => setTab(next as AdminTab)} />}
          {tab === 'profile' && <ProfileManagerPanel onSaved={refreshSite} />}
          {tab === 'social' && <SocialManagerPanel onSaved={refreshSite} />}
          {tab === 'content' && <ContentStudioPanel onSaved={refreshSite} />}
          {tab === 'media' && <MediaLibraryPanel />}
          {tab === 'builder' && <WebsiteBuilderPanel onPublished={refreshSite} />}
          {tab === 'appearance' && <SettingsStudioPanel mode="appearance" onSaved={refreshSite} />}
          {tab === 'inbox' && <InboxModerationPanel />}
          {tab === 'qr' && <QrStudioPanel />}
          {tab === 'seo' && <SettingsStudioPanel mode="seo" onSaved={refreshSite} />}
          {tab === 'settings' && <SettingsStudioPanel mode="general" onSaved={refreshSite} />}
        </main>
      </div>
    </div>
  );
}
