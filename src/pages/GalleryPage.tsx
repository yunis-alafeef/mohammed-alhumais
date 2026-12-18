import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { getCardClass } from '../lib/media';
import { useSite } from '../context/SiteContext';
import { EmptyState, ImageWithFallback, SectionHeader, SkeletonBlock } from '../components/ui/Primitives';
import type { GalleryAlbum, GalleryImage } from '../types/site';

export function GalleryPage() {
  const { site, t } = useSite();
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlbumId, setSelectedAlbumId] = useState<number | 'all'>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    apiRequest<{ items: GalleryAlbum[] }>('/api/public/gallery')
      .then((res) => setAlbums(res.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const displayedImages: GalleryImage[] =
    selectedAlbumId === 'all'
      ? albums.flatMap((a) => a.images || [])
      : albums.find((a) => a.id === selectedAlbumId)?.images || [];

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i === null ? null : (i + 1) % displayedImages.length));
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i === null ? null : (i - 1 + displayedImages.length) % displayedImages.length));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [lightboxIndex, displayedImages.length]);

  const cardCls = getCardClass(site?.settings.card_style || 'bordered');
  const activeImage = lightboxIndex !== null ? displayedImages[lightboxIndex] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <SectionHeader
        title={t('معرض الصور', 'Gallery')}
        subtitle={t('ألبومات مصورة مع عارض صور بالحجم الكامل وتنقل سلس.', 'Curated photo albums with fullscreen Lightbox navigation.')}
      />

      {albums.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-surface-muted)] w-fit">
          <button
            type="button"
            onClick={() => {
              setSelectedAlbumId('all');
              setLightboxIndex(null);
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              selectedAlbumId === 'all' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
            }`}
          >
            {t('جميع الألبومات', 'All Albums')}
          </button>
          {albums.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                setSelectedAlbumId(a.id);
                setLightboxIndex(null);
              }}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                selectedAlbumId === a.id ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
              }`}
            >
              {a.title}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <SkeletonBlock className="aspect-square" />
          <SkeletonBlock className="aspect-square" />
          <SkeletonBlock className="aspect-square" />
          <SkeletonBlock className="aspect-square" />
        </div>
      ) : displayedImages.length === 0 ? (
        <EmptyState
          icon={<Images className="w-6 h-6" />}
          title={t('معرض الصور فارغ حالياً', 'No photos published yet')}
          description={t('أنشئ ألبوماً وارفع صورك عبر مكتبة الوسائط في لوحة التحكم لتظهر هنا.', 'Create an album and upload photos through the Media Library in Admin.')}
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {displayedImages.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className={`${cardCls} rounded-2xl overflow-hidden text-start group hover:border-[var(--brand-primary)]`}
            >
              <div className="aspect-square overflow-hidden">
                <ImageWithFallback
                  src={img.url}
                  alt={img.alt_text || img.caption || t('صورة', 'Photo')}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              {img.caption && (
                <div className="p-3">
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-1">{img.caption}</p>
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Viewer */}
      {activeImage && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label={t('إغلاق', 'Close')}
            className="absolute top-4 end-4 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>

          {displayedImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex - 1 + displayedImages.length) % displayedImages.length);
                }}
                aria-label={t('السابقة', 'Previous')}
                className="absolute start-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % displayedImages.length);
                }}
                aria-label={t('التالية', 'Next')}
                className="absolute end-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            </>
          )}

          <div className="max-w-5xl max-h-[88vh] flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <img
              src={activeImage.url}
              alt={activeImage.alt_text || activeImage.caption || ''}
              className="max-h-[78vh] max-w-full object-contain rounded-xl"
            />
            <div className="text-center text-white/85 text-sm space-y-1">
              {activeImage.caption && <p>{activeImage.caption}</p>}
              <p className="text-xs font-mono-tabular text-white/55">
                {lightboxIndex + 1} / {displayedImages.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
