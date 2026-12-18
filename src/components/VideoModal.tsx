import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, X } from 'lucide-react';
import { getSafeHref, getVideoEmbedInfo, formatDate } from '../lib/media';
import { useSite } from '../context/SiteContext';
import { CommentSection } from './CommentSection';
import type { VideoItem } from '../types/site';

export function VideoModal({
  video,
  onClose,
}: {
  video: VideoItem | null;
  onClose: () => void;
}) {
  const { lang, t } = useSite();

  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [video, onClose]);

  const embed = video ? getVideoEmbedInfo(video) : null;
  const isVertical = video?.aspect_ratio === '9:16';

  return (
    <AnimatePresence>
      {video && embed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#05070C]/92 backdrop-blur-md overflow-y-auto"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className={`relative w-full ${isVertical ? 'max-w-xl' : 'max-w-4xl'} bg-[#0D1220] border border-[#263249] rounded-3xl overflow-hidden my-auto max-h-[92vh] overflow-y-auto shadow-[0_32px_90px_-20px_rgba(0,0,0,0.9)]`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#263249]">
              <div className="min-w-0">
                <h3 className="font-display text-base sm:text-lg font-bold text-[#F3F5FA] truncate">
                  {video.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-[#9AA6BB]">
                  <span className="text-[#638BFF] font-medium">{video.platform}</span>
                  {video.published_at && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{formatDate(video.published_at, lang)}</span>
                    </>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('إغلاق', 'Close')}
                className="w-10 h-10 rounded-xl border border-[#263249] bg-[#151D2D] inline-flex items-center justify-center hover:border-[#638BFF] text-[#F3F5FA] shrink-0 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              <div
                className={`w-full mx-auto rounded-2xl overflow-hidden bg-[#080B12] border border-[#263249]/80 ${
                  isVertical ? 'max-w-[340px] aspect-[9/16]' : 'aspect-video'
                }`}
              >
                {embed.kind === 'iframe' ? (
                  <iframe
                    src={embed.src}
                    title={video.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                  />
                ) : embed.kind === 'video' ? (
                  <video
                    src={embed.src}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-8 text-center text-[#F3F5FA]">
                    <p className="text-sm text-[#9AA6BB] max-w-sm">
                      {t('يمكن مشاهدة هذا المقطع عبر الرابط الأصلي للمنصة.', 'Watch this clip directly on the source platform.')}
                    </p>
                    <a
                      href={getSafeHref(embed.src)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-shape inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#F3F5FA] bg-[#4F6DCE] hover:bg-[#638BFF] transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>{t('فتح الفيديو', 'Open Video')}</span>
                    </a>
                  </div>
                )}
              </div>

              {video.description && (
                <p className="text-sm sm:text-base leading-relaxed text-[#B9C4D6] whitespace-pre-wrap">
                  {video.description}
                </p>
              )}

              <CommentSection targetType="video" targetId={video.id} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
