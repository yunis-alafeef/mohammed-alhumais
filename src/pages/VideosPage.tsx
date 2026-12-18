import { useEffect, useState } from 'react';
import { Film, Play } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatDate } from '../lib/media';
import { useSite } from '../context/SiteContext';
import { EmptyState, ImageWithFallback, SectionHeader, SkeletonBlock } from '../components/ui/Primitives';
import { VideoModal } from '../components/VideoModal';
import type { VideoCategory, VideoItem } from '../types/site';

export function VideosPage() {
  const { lang, t } = useSite();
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

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 space-y-10">
      <SectionHeader
        eyebrow="MOTION"
        title={t('الفيديوهات والمقاطع', 'Videos & Reels')}
        subtitle={t('فيديوهات YouTube، TikTok، Instagram Reels والمقاطع المرفوعة بأبعاد 16:9 و9:16.', 'Cinema-framed 16:9 videos and 9:16 vertical reels loaded on demand.')}
      />

      {videos.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCat('all')}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                activeCat === 'all' ? 'bg-[#C9A45C] text-[#14110B]' : 'text-[#A69C8A] hover:text-[#F5F1E8] hover:bg-[#15130F]'
              }`}
            >
              {t('الكل', 'All')}
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCat(c.id)}
                className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeCat === c.id ? 'bg-[#C9A45C] text-[#14110B]' : 'text-[#A69C8A] hover:text-[#F5F1E8] hover:bg-[#15130F]'
                }`}
              >
                {lang === 'ar' ? c.name_ar : c.name_en || c.name_ar}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl border border-[#2A251D] bg-[#0E0D0A]">
            {(['all', '16:9', '9:16'] as const).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setActiveRatio(ratio)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap font-mono-tabular ${
                  activeRatio === ratio ? 'bg-[#15130F] text-[#F5F1E8]' : 'text-[#A69C8A] hover:text-[#F5F1E8]'
                }`}
              >
                {ratio === 'all' ? t('الكل', 'All') : ratio}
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
          title={t('لا توجد فيديوهات متاحة حالياً', 'No videos yet')}
          description={t('أضف فيديوهات YouTube أو TikTok أو Instagram Reels أو ارفع ملفات فيديو من لوحة التحكم.', 'Add YouTube, TikTok, Instagram Reels, or uploaded videos in Admin.')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
          {filtered.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setActiveVideo(v)}
              className="group relative rounded-2xl overflow-hidden border border-[#2A251D] bg-[#0E0D0A] text-start hover-glow transition-all"
            >
              <div className={`relative w-full overflow-hidden ${v.aspect_ratio === '9:16' ? 'aspect-[9/16]' : 'aspect-video'}`}>
                <ImageWithFallback
                  src={v.resolved_thumbnail_url}
                  alt={v.title}
                  fallbackLabel={v.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090806] via-[#090806]/35 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-14 h-14 rounded-full border border-white/25 bg-[#090806]/65 backdrop-blur-md text-[#F5F1E8] group-hover:text-[#14110B] flex items-center justify-center group-hover:bg-[#C9A45C] group-hover:border-[#D8B878] group-hover:scale-105 transition-all">
                    <Play className="w-5 h-5 ms-0.5 fill-current" />
                  </span>
                </div>
                <div className="absolute bottom-0 inset-x-0 p-5 space-y-1">
                  <h3 className="font-display text-base font-semibold text-[#F5F1E8] line-clamp-2">{v.title}</h3>
                  <p className="text-xs text-[#A69C8A] flex flex-wrap items-center gap-2">
                    <span>{v.platform}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{v.aspect_ratio}</span>
                    {v.published_at && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{formatDate(v.published_at, lang)}</span>
                      </>
                    )}
                  </p>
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
