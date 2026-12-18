import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, ArrowUpLeft } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatDate } from '../../lib/media';
import { useSite } from '../../context/SiteContext';
import type { DashboardSummary } from '../../types/site';

export function DashboardOverview({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { lang, t } = useSite();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<DashboardSummary>('/api/admin/dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="h-24 skeleton-pulse rounded-2xl" />
        <div className="h-24 skeleton-pulse rounded-2xl" />
        <div className="h-24 skeleton-pulse rounded-2xl" />
        <div className="h-24 skeleton-pulse rounded-2xl" />
      </div>
    );
  }

  const metrics = [
    { label: t('المقالات المنشورة', 'Published Posts'), value: data.stats.publishedPosts, tab: 'content' },
    { label: t('الفيديوهات والمقاطع', 'Videos & Reels'), value: data.stats.videos, tab: 'content' },
    { label: t('الصور والألبومات', 'Gallery Photos'), value: data.stats.images, tab: 'content' },
    { label: t('الحسابات الاجتماعية', 'Social Links'), value: data.stats.socialLinks, tab: 'social' },
    { label: t('تعليقات بانتظار المراجعة', 'Pending Comments'), value: data.stats.pendingComments, tab: 'inbox' },
    { label: t('رسائل سجل الزوار', 'Pending Guestbook'), value: data.stats.pendingGuestbook, tab: 'inbox' },
    { label: t('رسائل تواصل جديدة', 'New Contact Messages'), value: data.stats.newContactMessages, tab: 'inbox' },
    { label: t('مشاهدات الصفحات الفعلية', 'Recorded Page Views'), value: data.stats.pageViews, tab: 'dashboard' },
  ];

  return (
    <div className="space-y-8">
      {/* Real Database Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <button
            key={m.label}
            type="button"
            onClick={() => onNavigate(m.tab)}
            className="surface-card rounded-2xl p-5 text-start hover:border-[var(--brand-primary)] transition-colors space-y-2"
          >
            <p className="text-xs text-[var(--text-muted)]">{m.label}</p>
            <p className="font-mono-tabular text-3xl font-bold text-[var(--text-primary)]">{m.value}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Setup Checklist */}
        <div className="lg:col-span-5 surface-card rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-base text-[var(--text-primary)]">
            {t('جاهزية الموقع الشخصي', 'Website Setup Checklist')}
          </h3>
          <div className="divide-y divide-[var(--border-subtle)]">
            {data.setupProgress.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.targetTab)}
                className="w-full py-3 flex items-center justify-between gap-3 text-start hover:text-[var(--brand-primary)] transition-colors"
              >
                <div className="flex items-center gap-3 text-sm">
                  {item.done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  )}
                  <span className={item.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}>
                    {lang === 'ar' ? item.label_ar : item.label_en}
                  </span>
                </div>
                <ArrowUpLeft className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Top Pages + Audit Activity */}
        <div className="lg:col-span-7 space-y-6">
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-base text-[var(--text-primary)]">
              {t('آخر النشاطات الإدارية', 'Recent Admin Activity')}
            </h3>
            {data.recentLogs.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">{t('لا توجد نشاطات مسجلة بعد.', 'No activity logged yet.')}</p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)] text-sm">
                {data.recentLogs.slice(0, 8).map((log) => (
                  <div key={log.id} className="py-2.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[var(--text-primary)] truncate">{log.details || log.action}</p>
                      <p className="text-xs text-[var(--text-muted)]">{log.admin_name || log.entity_type}</p>
                    </div>
                    <span className="text-xs font-mono-tabular text-[var(--text-muted)] shrink-0">
                      {formatDate(log.created_at, lang)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {data.topPages.length > 0 && (
            <div className="surface-card rounded-2xl p-6 space-y-3">
              <h3 className="font-bold text-base text-[var(--text-primary)]">
                {t('الصفحات الأكثر زيارة', 'Top Viewed Pages')}
              </h3>
              <div className="divide-y divide-[var(--border-subtle)] text-sm">
                {data.topPages.map((p) => (
                  <div key={p.path} className="py-2 flex items-center justify-between gap-4">
                    <span className="font-mono-tabular text-[var(--text-secondary)]" dir="ltr">{p.path}</span>
                    <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">{p.views}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
