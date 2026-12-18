import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { ArrowRight, Check, Share2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatDate } from '../lib/media';
import { useSite } from '../context/SiteContext';
import { ImageWithFallback, MotionReveal, SkeletonBlock } from '../components/ui/Primitives';
import { CommentSection } from '../components/CommentSection';
import type { BlogPost } from '../types/site';

export function BlogPostPage() {
  const { slug } = useParams();
  const { lang, t } = useSite();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [related, setRelated] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setNotFound(false);
    apiRequest<{ post: BlogPost; related: BlogPost[] }>(`/api/public/blog/${encodeURIComponent(slug)}`)
      .then((res) => {
        setPost(res.post);
        setRelated(res.related);
        document.title = `${res.post.title} | محمد الهميس`;
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: post?.title || '', url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-20 space-y-6">
        <SkeletonBlock className="h-10 w-3/4" />
        <SkeletonBlock className="h-5 w-1/3" />
        <SkeletonBlock className="aspect-[16/9] rounded-3xl" />
        <SkeletonBlock className="h-56" />
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-28 text-center space-y-5">
        <p className="font-mono-tabular text-xs text-[#D8B878]">404</p>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
          {t('المقال غير موجود', 'Article not found')}
        </h1>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#D8B878] hover:text-[#F5F1E8] transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          <span>{t('العودة إلى المدونة', 'Back to Blog')}</span>
        </Link>
      </div>
    );
  }

  const sanitizedHtml = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'b', 'i', 'u', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote', 'a', 'code', 'pre', 'hr'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
  });
  const looksLikeHtml = /<\/?(p|h[1-6]|ul|ol|li|blockquote|strong|em|br|div)\b/i.test(post.content);

  return (
    <article className="relative py-14 md:py-20 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-1/2 -translate-x-1/2 w-[42rem] h-[22rem] rounded-full opacity-18 blur-[130px]"
        style={{ background: 'radial-gradient(circle, #C9A45C 0%, #8C6B3A 55%, transparent 80%)' }}
      />

      <div className="relative max-w-3xl mx-auto px-5 sm:px-8 space-y-10">
        <div className="flex items-center justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[#F5F1E8] transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>{t('العودة للمدونة', 'All Articles')}</span>
          </Link>
          <button
            type="button"
            onClick={handleShare}
            className="btn-shape inline-flex items-center gap-2 px-4 py-2 border border-[#2A251D] bg-[#0E0D0A] text-xs font-medium text-[var(--text-primary)] hover:border-[#D8B878] transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copied ? t('تم النسخ', 'Copied') : t('مشاركة', 'Share')}</span>
          </button>
        </div>

        <MotionReveal className="space-y-5">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--text-muted)]">
            {post.category_name_ar && (
              <>
                <span className="text-[#D8B878] font-medium">
                  {lang === 'ar' ? post.category_name_ar : post.category_name_en || post.category_name_ar}
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="font-mono-tabular">{formatDate(post.published_at || post.created_at, lang)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {post.reading_time_min} {t('دقائق قراءة', 'min read')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {post.views_count} {t('مشاهدة', 'views')}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-bold leading-[1.3] text-[var(--text-primary)]">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-lg sm:text-xl text-[var(--text-secondary)] font-light leading-relaxed">
              {post.excerpt}
            </p>
          )}
        </MotionReveal>

        {post.cover_url && (
          <div className="rounded-3xl overflow-hidden border border-[#2A251D] aspect-[16/9] bg-[#0E0D0A]">
            <ImageWithFallback
              src={post.cover_url}
              alt={post.title}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {looksLikeHtml ? (
          <div
            className="text-base sm:text-[1.0625rem] leading-[2] text-[var(--text-secondary)] space-y-5 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[var(--text-primary)] [&_h2]:pt-6 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-[var(--text-primary)] [&_h3]:pt-4 [&_a]:text-[#D8B878] [&_a]:underline [&_a]:underline-offset-4 [&_ul]:list-disc [&_ul]:ps-6 [&_ol]:list-decimal [&_ol]:ps-6 [&_blockquote]:border-s-2 [&_blockquote]:border-[#C9A45C] [&_blockquote]:ps-5 [&_blockquote]:py-1 [&_blockquote]:text-[var(--text-primary)]/90 [&_blockquote]:italic [&_code]:font-mono-tabular [&_code]:text-sm [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-[#15130F] [&_pre]:p-5 [&_pre]:rounded-2xl [&_pre]:bg-[#0E0D0A] [&_pre]:border [&_pre]:border-[#2A251D] [&_pre]:overflow-x-auto [&_hr]:border-[var(--border-subtle)]"
            dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
          />
        ) : (
          <div className="text-base sm:text-[1.0625rem] leading-[2] text-[var(--text-secondary)] whitespace-pre-wrap">
            {post.content}
          </div>
        )}

        {post.tags.length > 0 && (
          <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--text-muted)]">
            <span className="font-mono-tabular">{t('الوسوم:', 'TAGS:')}</span>
            {post.tags.map((tg) => (
              <span key={tg.id} className="text-[var(--text-secondary)]">
                #{tg.name}
              </span>
            ))}
          </div>
        )}

        {related.length > 0 && (
          <section className="pt-10 border-t border-[var(--border-subtle)] space-y-5">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {t('مقالات ذات صلة', 'Related Articles')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/blog/${encodeURIComponent(r.slug)}`}
                  className="surface-card hover-glow rounded-2xl p-5 space-y-2"
                >
                  <p className="text-xs font-mono-tabular text-[#D8B878]">
                    {formatDate(r.published_at || r.created_at, lang)}
                  </p>
                  <h3 className="text-sm font-bold text-[var(--text-primary)] line-clamp-2 leading-snug">
                    {r.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}

        <CommentSection targetType="post" targetId={post.id} />
      </div>
    </article>
  );
}
