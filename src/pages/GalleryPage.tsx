import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useSite } from '../context/SiteContext';
import { EmptyState, ImageWithFallback, SectionHeader, SkeletonBlock } from '../components/ui/Primitives';
import type { GalleryAlbum, GalleryImage } from '../types/site';

export function GalleryPage() {
  const { t } = useSite();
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

  const activeImage = lightboxIndex !== null ? displayedImages[lightboxIndex] : null;

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 space-y-10">
      <SectionHeader
        eyebrow="ARCHIVE"
        title={t('معرض الصور', 'Gallery')}
        subtitle={t('تخطيط تحريري للألبومات واللقطات مع عارض Lightbox داكن وتنقل سلس.', 'Editorial masonry photography gallery with dark fullscreen Lightbox.')}
      />

      {albums.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-4">
          <button
            type="button"
            onClick={() => {
              setSelectedAlbumId('all');
              setLightboxIndex(null);
            }}
            className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              selectedAlbumId === 'all'
                ? 'bg-[#C9A45C] text-[#14110B]'
                : 'text-[#A69C8A] hover:text-[#F5F1E8] hover:bg-[#15130F]'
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
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                selectedAlbumId === a.id
                  ? 'bg-[#C9A45C] text-[#14110B]'
                  : 'text-[#A69C8A] hover:text-[#F5F1E8] hover:bg-[#15130F]'
              }`}
            >
              {a.title}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="columns-2 md:columns-3 gap-4 space-y-4">
          <SkeletonBlock className="h-64 w-full" />
          <SkeletonBlock className="h-80 w-full" />
          <SkeletonBlock className="h-56 w-full" />
        </div>
      ) : displayedImages.length === 0 ? (
        <EmptyState
          icon={<Images className="w-6 h-6" />}
          title={t('معرض الصور فارغ حالياً', 'No photos published yet')}
          description={t('أنشئ ألبوماً وارفع صورك عبر مكتبة الوسائط في لوحة التحكم.', 'Create an album and upload photos from the Media Library in Admin.')}
        />
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {displayedImages.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative block w-full break-inside-avoid rounded-2xl overflow-hidden border border-[#2A251D] bg-[#0E0D0A] hover-glow text-start"
            >
              <ImageWithFallback
                src={img.url}
                alt={img.alt_text || img.caption || t('صورة', 'Photo')}
                className="w-full h-auto object-cover group-hover:scale-103 transition-transform duration-500"
              />
              {img.caption && (
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#090806]/90 via-[#090806]/40 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-xs text-[#F5F1E8] line-clamp-2">{img.caption}</p>
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {activeImage && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#050403]/96 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setLightboxIndex(null)}
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label={t('إغلاق', 'Close')}
              className="absolute top-5 end-5 w-11 h-11 rounded-full border border-[#2A251D] bg-[#0E0D0A] text-[#F5F1E8] hover:border-[#D8B878] flex items-center justify-center transition-colors"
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
                  className="absolute start-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full border border-[#2A251D] bg-[#0E0D0A] text-[#F5F1E8] hover:border-[#D8B878] flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex + 1) % displayedImages.length);
                  }}
                  aria-label={t('التالية', 'Next')}
                  className="absolute end-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full border border-[#2A251D] bg-[#0E0D0A] text-[#F5F1E8] hover:border-[#D8B878] flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </>
            )}

            <motion.div
              key={activeImage.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="max-w-5xl max-h-[88vh] flex flex-col items-center gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={activeImage.url}
                alt={activeImage.alt_text || activeImage.caption || ''}
                className="max-h-[78vh] max-w-full object-contain rounded-xl border border-[#2A251D]/60"
              />
              <div className="text-center text-sm space-y-1">
                {activeImage.caption && <p className="text-[#F5F1E8]">{activeImage.caption}</p>}
                <p className="text-xs font-mono-tabular text-[#A69C8A]">
                  {lightboxIndex + 1} / {displayedImages.length}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
