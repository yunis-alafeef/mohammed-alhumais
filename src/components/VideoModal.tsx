import { useEffect } from 'react';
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
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [video, onClose]);

  if (!video) return null;

  const embed = getVideoEmbedInfo(video);
  const isVertical = video.aspect_ratio === '9:16';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`relative w-full ${isVertical ? 'max-w-xl' : 'max-w-4xl'} bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden my-auto max-h-[92vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[var(--border-subtle)]">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-[var(--text-primary)] truncate">{video.title}</h3>
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span>{video.platform}</span>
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
            className="w-9 h-9 rounded-xl inline-flex items-center justify-center hover:bg-[var(--bg-surface-muted)] text-[var(--text-primary)] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div
            className={`w-full mx-auto rounded-xl overflow-hidden bg-[#0F132A] ${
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
              <video src={embed.src} controls playsInline preload="metadata" className="w-full h-full object-contain" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center text-white">
                <p className="text-sm text-white/80">
                  {t('يمكن مشاهدة هذا المقطع عبر الرابط الأصلي للمنصة.', 'Watch this clip directly on the source platform.')}
                </p>
                <a
                  href={getSafeHref(embed.src)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-shape inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>{t('فتح الفيديو', 'Open Video')}</span>
                </a>
              </div>
            )}
          </div>

          {video.description && (
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap">
              {video.description}
            </p>
          )}

          <CommentSection targetType="video" targetId={video.id} />
        </div>
      </div>
    </div>
  );
}
