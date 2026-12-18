import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { ArrowRight, Check, Share2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatDate } from '../lib/media';
import { useSite } from '../context/SiteContext';
import { ImageWithFallback, SkeletonBlock } from '../components/ui/Primitives';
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
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <SkeletonBlock className="h-10 w-3/4" />
        <SkeletonBlock className="h-5 w-1/3" />
        <SkeletonBlock className="aspect-[16/9]" />
        <SkeletonBlock className="h-48" />
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold">{t('المقال غير موجود', 'Article not found')}</h1>
        <Link to="/blog" className="text-sm font-medium text-[#536DFE] dark:text-[#65D6E8] hover:underline">
          {t('العودة إلى المدونة', 'Back to Blog')}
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
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowRight className="w-4 h-4" />
          <span>{t('المدونة', 'Blog')}</span>
        </Link>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copied ? t('تم النسخ', 'Copied') : t('مشاركة', 'Share')}</span>
        </button>
      </div>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          {post.category_name_ar && (
            <>
              <span>{lang === 'ar' ? post.category_name_ar : post.category_name_en || post.category_name_ar}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span className="font-mono-tabular">{formatDate(post.published_at || post.created_at, lang)}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{post.reading_time_min} {t('دقائق قراءة', 'min read')}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{post.views_count} {t('مشاهدة', 'views')}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold leading-snug text-[var(--text-primary)]">
          {post.title}
        </h1>
        {post.excerpt && (
          <p className="text-lg text-[var(--text-secondary)] leading-relaxed">{post.excerpt}</p>
        )}
      </header>

      {post.cover_url && (
        <div className="rounded-3xl overflow-hidden border border-[var(--border-subtle)] aspect-[16/9]">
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
          className="text-base sm:text-lg leading-[1.9] text-[var(--text-secondary)] space-y-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[var(--text-primary)] [&_h2]:pt-4 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-[var(--text-primary)] [&_a]:text-[#536DFE] [&_a]:underline [&_ul]:list-disc [&_ul]:ps-6 [&_ol]:list-decimal [&_ol]:ps-6 [&_blockquote]:border-s-2 [&_blockquote]:border-[var(--brand-primary)] [&_blockquote]:ps-4 [&_blockquote]:italic"
          dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />
      ) : (
        <div className="text-base sm:text-lg leading-[1.95] text-[var(--text-secondary)] whitespace-pre-wrap">
          {post.content}
        </div>
      )}

      {post.tags.length > 0 && (
        <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
          <span>{t('الوسوم:', 'Tags:')}</span>
          <span>{post.tags.map((tg) => tg.name).join(' · ')}</span>
        </div>
      )}

      {related.length > 0 && (
        <section className="pt-8 border-t border-[var(--border-subtle)] space-y-4">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">{t('مقالات ذات صلة', 'Related Articles')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map((r) => (
              <Link
                key={r.id}
                to={`/blog/${encodeURIComponent(r.slug)}`}
                className="surface-card rounded-2xl p-4 space-y-1.5 hover:border-[var(--brand-primary)]"
              >
                <p className="text-xs font-mono-tabular text-[var(--text-muted)]">
                  {formatDate(r.published_at || r.created_at, lang)}
                </p>
                <h3 className="text-sm font-bold text-[var(--text-primary)] line-clamp-2">{r.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      <CommentSection targetType="post" targetId={post.id} />
    </article>
  );
}
