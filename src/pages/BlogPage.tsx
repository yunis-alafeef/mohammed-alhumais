import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatDate, getCardClass } from '../lib/media';
import { useSite } from '../context/SiteContext';
import { EmptyState, ImageWithFallback, SectionHeader, SkeletonBlock } from '../components/ui/Primitives';
import type { BlogCategory, BlogPost, TagItem } from '../types/site';

export function BlogPage() {
  const { site, lang, t } = useSite();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [tags, setTags] = useState<TagItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState<number | 'all'>('all');
  const [activeTag, setActiveTag] = useState<string>('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const params = new URLSearchParams();
    if (activeCat !== 'all') params.set('category', String(activeCat));
    if (activeTag) params.set('tag', activeTag);
    if (query.trim()) params.set('q', query.trim());

    setLoading(true);
    apiRequest<{ items: BlogPost[]; categories: BlogCategory[]; tags: TagItem[] }>(
      `/api/public/blog?${params.toString()}`
    )
      .then((res) => {
        setPosts(res.items);
        setCategories(res.categories);
        setTags(res.tags);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeCat, activeTag, query]);

  const cardCls = getCardClass(site?.settings.card_style || 'bordered');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <SectionHeader
        title={t('المدونة والمقالات', 'Blog')}
        subtitle={t('كتابات وأفكار ومقالات منظمة مع تصنيفات ووسوم وتعليقات.', 'Essays, notes, and articles with categories, tags, and comments.')}
      />

      {(posts.length > 0 || categories.length > 0 || query) && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('ابحث في المقالات...', 'Search articles...')}
              className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm"
            />
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-surface-muted)]">
              <button
                type="button"
                onClick={() => setActiveCat('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg ${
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
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg ${
                    activeCat === c.id ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {lang === 'ar' ? c.name_ar : c.name_en || c.name_ar}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="text-[var(--text-muted)]">{t('الوسوم:', 'Tags:')}</span>
          {activeTag && (
            <button
              type="button"
              onClick={() => setActiveTag('')}
              className="text-rose-500 hover:underline font-medium"
            >
              {t('إلغاء التصفية', 'Clear')}
            </button>
          )}
          {tags.map((tg) => (
            <button
              key={tg.id}
              type="button"
              onClick={() => setActiveTag(activeTag === tg.slug ? '' : tg.slug)}
              className={`hover:underline ${
                activeTag === tg.slug
                  ? 'text-[#536DFE] dark:text-[#65D6E8] font-semibold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {tg.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SkeletonBlock className="h-72" />
          <SkeletonBlock className="h-72" />
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-6 h-6" />}
          title={t('لا توجد مقالات منشورة حالياً', 'No published articles yet')}
          description={t('أنشئ مقالك الأول واحفظه كمسودة أو انشره للزوار عبر استوديو المحتوى في لوحة التحكم.', 'Write your first draft or publish an article from the Content Studio in Admin.')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post) => (
            <Link
              key={post.id}
              to={`/blog/${encodeURIComponent(post.slug)}`}
              className={`${cardCls} rounded-2xl overflow-hidden flex flex-col hover:border-[var(--brand-primary)]`}
            >
              {post.cover_url && (
                <div className="aspect-[16/9] overflow-hidden">
                  <ImageWithFallback
                    src={post.cover_url}
                    alt={post.title}
                    fallbackLabel={post.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-6 space-y-2.5 flex-1">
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
                </div>
                <h2 className="text-xl font-bold text-[var(--text-primary)]">{post.title}</h2>
                {post.excerpt && (
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3">{post.excerpt}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
