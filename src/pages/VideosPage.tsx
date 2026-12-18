import { useEffect, useState } from 'react';
import { Film, Play } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatDate, getCardClass } from '../lib/media';
import { useSite } from '../context/SiteContext';
import { EmptyState, ImageWithFallback, SectionHeader, SkeletonBlock } from '../components/ui/Primitives';
import { VideoModal } from '../components/VideoModal';
import type { VideoCategory, VideoItem } from '../types/site';

export function VideosPage() {
  const { site, lang, t } = useSite();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [categories, setCategories] = useState<VideoCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState<number | 'all'>('all');
  const [activeRatio, setActiveRatio] = useState<'all' | '16:9' | '9:16'>('all');
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  useEffect(() => {
    apiRequest<{ items: VideoItem[]; categories: VideoCategory[] }>('/api/public/videos')
      .then((res) => {
        setVideos(res.items);
        setCategories(res.categories);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = videos.filter((v) => {
    if (activeCat !== 'all' && v.category_id !== activeCat) return false;
    if (activeRatio !== 'all' && v.aspect_ratio !== activeRatio) return false;
    return true;
  });

  const cardCls = getCardClass(site?.settings.card_style || 'bordered');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <SectionHeader
        title={t('الفيديوهات والمقاطع', 'Videos & Reels')}
        subtitle={t('فيديوهات YouTube، TikTok، Instagram Reels والمقاطع المرفوعة مباشرة.', 'YouTube videos, TikTok clips, Instagram Reels, and direct uploads.')}
      />

      {videos.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-surface-muted)]">
            <button
              type="button"
              onClick={() => setActiveCat('all')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                activeCat === 'all' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
              }`}
            >
              {t('الكل', 'All')}
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCat(c.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeCat === c.id ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
                }`}
              >
                {lang === 'ar' ? c.name_ar : c.name_en || c.name_ar}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-muted)]">
            {(['all', '16:9', '9:16'] as const).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setActiveRatio(ratio)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap font-mono-tabular ${
                  activeRatio === ratio ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
                }`}
              >
                {ratio === 'all' ? t('الكل', 'All') : ratio === '16:9' ? t('أفقي 16:9', '16:9') : t('عمودي 9:16', '9:16')}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonBlock className="aspect-video" />
          <SkeletonBlock className="aspect-video" />
          <SkeletonBlock className="aspect-video" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Film className="w-6 h-6" />}
          title={t('لا توجد فيديوهات متاحة حالياً', 'No videos available yet')}
          description={t('أضف فيديوهات YouTube أو TikTok أو Instagram Reels أو ارفع ملفات فيديو من لوحة التحكم.', 'Add YouTube, TikTok, Instagram Reels, or uploaded videos from the Admin Dashboard.')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
          {filtered.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setActiveVideo(v)}
              className={`${cardCls} rounded-2xl overflow-hidden text-start group hover:border-[var(--brand-primary)]`}
            >
              <div className={`relative w-full overflow-hidden bg-[#171B3A] ${v.aspect_ratio === '9:16' ? 'aspect-[9/16]' : 'aspect-video'}`}>
                <ImageWithFallback
                  src={v.resolved_thumbnail_url}
                  alt={v.title}
                  fallbackLabel={v.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-center justify-center">
                  <span className="w-12 h-12 rounded-full bg-white/90 text-[#171B3A] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 ms-0.5 fill-current" />
                  </span>
                </div>
              </div>
              <div className="p-4 space-y-1.5">
                <h3 className="text-base font-bold text-[var(--text-primary)] line-clamp-2">{v.title}</h3>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                  <span>{v.platform}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{v.aspect_ratio}</span>
                  {v.published_at && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{formatDate(v.published_at, lang)}</span>
                    </>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
}
