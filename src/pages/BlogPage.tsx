import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpLeft, BookOpen, Search } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatDate } from '../lib/media';
import { useSite } from '../context/SiteContext';
import { EmptyState, ImageWithFallback, MotionReveal, SectionHeader, SkeletonBlock } from '../components/ui/Primitives';
import type { BlogCategory, BlogPost, TagItem } from '../types/site';

export function BlogPage() {
  const { lang, t } = useSite();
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

  const featuredPost = posts[0] || null;
  const remainingPosts = posts.length > 1 ? posts.slice(1) : [];

  return (
    <section className="relative py-16 md:py-24 overflow-hidden min-h-screen">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 end-1/4 w-[36rem] h-[24rem] rounded-full opacity-20 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #C9A45C 0%, #8C6B3A 55%, transparent 80%)' }}
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 space-y-12">
        <MotionReveal>
          <SectionHeader
            eyebrow="JOURNAL"
            title={t('المدونة والمقالات', 'Journal & Essays')}
            subtitle={t(
              'كتابات وأفكار ومقالات منظمة مع تصنيفات ووسوم وتعليقات تفاعلية.',
              'Essays, perspectives, and articles organized with categories, tags, and moderated discussion.'
            )}
          />
        </MotionReveal>

        {(posts.length > 0 || categories.length > 0 || query) && (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-[var(--border-subtle)]">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('ابحث في المقالات...', 'Search articles...')}
                className="studio-input ps-10 pe-4 py-2.5"
              />
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl border border-[var(--border-subtle)] bg-[#0E0D0A] dark:bg-[#0E0D0A]">
                <button
                  type="button"
                  onClick={() => setActiveCat('all')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    activeCat === 'all'
                      ? 'bg-[#C9A45C] text-[#14110B]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t('الكل', 'All')}
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveCat(c.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      activeCat === c.id
                        ? 'bg-[#C9A45C] text-[#14110B]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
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
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <span className="font-mono-tabular text-[var(--text-muted)]">{t('الوسوم:', 'TAGS:')}</span>
            {activeTag && (
              <button
                type="button"
                onClick={() => setActiveTag('')}
                className="text-rose-400 hover:underline font-medium"
              >
                {t('إلغاء التصفية', 'Clear filter')}
              </button>
            )}
            {tags.map((tg) => (
              <button
                key={tg.id}
                type="button"
                onClick={() => setActiveTag(activeTag === tg.slug ? '' : tg.slug)}
                className={`transition-colors ${
                  activeTag === tg.slug
                    ? 'text-[#D8B878] font-semibold underline underline-offset-4'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                #{tg.name}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="space-y-8">
            <SkeletonBlock className="h-80 rounded-3xl" />
            <div className="space-y-4">
              <SkeletonBlock className="h-24" />
              <SkeletonBlock className="h-24" />
            </div>
          </div>
        ) : posts.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-6 h-6" />}
            title={t('لا توجد مقالات منشورة حالياً', 'No published articles yet')}
            description={t(
              'أنشئ مقالك الأول واحفظه كمسودة أو انشره للزوار عبر استوديو المحتوى في لوحة التحكم.',
              'Write your first draft or publish an article from the Content Studio in Admin.'
            )}
          />
        ) : (
          <div className="space-y-14">
            {/* Lead Featured Article */}
            {featuredPost && (
              <MotionReveal>
                <Link
                  to={`/blog/${encodeURIComponent(featuredPost.slug)}`}
                  className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-3xl border border-[#2A251D] bg-[#0E0D0A] dark:bg-[#0E0D0A] overflow-hidden hover:border-[#D8B878]/60 transition-all duration-300"
                >
                  {featuredPost.cover_url ? (
                    <div className="lg:col-span-6 aspect-[16/10] lg:aspect-[4/3] overflow-hidden bg-[#12100D]">
                      <ImageWithFallback
                        src={featuredPost.cover_url}
                        alt={featuredPost.title}
                        fallbackLabel={featuredPost.title}
                        loading="eager"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                  ) : null}
                  <div className={`${featuredPost.cover_url ? 'lg:col-span-6' : 'lg:col-span-12'} p-7 sm:p-10 space-y-5`}>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                      <span className="font-mono-tabular text-[#D8B878] font-medium">
                        {t('مقال مميز', 'FEATURED')}
                      </span>
                      {featuredPost.category_name_ar && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {lang === 'ar'
                              ? featuredPost.category_name_ar
                              : featuredPost.category_name_en || featuredPost.category_name_ar}
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {formatDate(featuredPost.published_at || featuredPost.created_at, lang)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {featuredPost.reading_time_min} {t('دقائق قراءة', 'min read')}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold leading-snug text-[var(--text-primary)] group-hover:text-[#D8B878] transition-colors">
                      {featuredPost.title}
                    </h2>
                    {featuredPost.excerpt && (
                      <p className="text-base leading-relaxed text-[var(--text-secondary)] line-clamp-3">
                        {featuredPost.excerpt}
                      </p>
                    )}
                    <div className="pt-2 inline-flex items-center gap-2 text-sm font-medium text-[#D8B878]">
                      <span>{t('قراءة المقال', 'Read Article')}</span>
                      <ArrowUpLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </Link>
              </MotionReveal>
            )}

            {/* Editorial Hairline Index List */}
            {remainingPosts.length > 0 && (
              <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                {remainingPosts.map((post, index) => (
                  <MotionReveal key={post.id} delay={Math.min(index * 0.04, 0.2)}>
                    <Link
                      to={`/blog/${encodeURIComponent(post.slug)}`}
                      className="group py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center hover:bg-[#0E0D0A]/60 transition-colors px-2 -mx-2 rounded-2xl"
                    >
                      <div className="md:col-span-2 flex md:flex-col items-center md:items-start gap-3 md:gap-1">
                        <span className="font-mono-tabular text-sm font-medium text-[#D8B878]">
                          {String(index + 2).padStart(2, '0')}
                        </span>
                        <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                          {formatDate(post.published_at || post.created_at, lang)}
                        </span>
                      </div>

                      <div className={`${post.cover_url ? 'md:col-span-7' : 'md:col-span-9'} space-y-2`}>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                          {post.category_name_ar && (
                            <>
                              <span className="text-[#8C6B3A] dark:text-[#B8955A]">
                                {lang === 'ar'
                                  ? post.category_name_ar
                                  : post.category_name_en || post.category_name_ar}
                              </span>
                              <span aria-hidden="true">·</span>
                            </>
                          )}
                          <span className="font-mono-tabular">
                            {post.reading_time_min} {t('دقائق قراءة', 'min read')}
                          </span>
                        </div>
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] group-hover:text-[#D8B878] transition-colors">
                          {post.title}
                        </h3>
                        {post.excerpt && (
                          <p className="text-sm text-[var(--text-muted)] leading-relaxed line-clamp-2">
                            {post.excerpt}
                          </p>
                        )}
                      </div>

                      {post.cover_url ? (
                        <div className="md:col-span-3 aspect-[16/10] rounded-xl overflow-hidden border border-[#2A251D] bg-[#12100D]">
                          <ImageWithFallback
                            src={post.cover_url}
                            alt={post.title}
                            fallbackLabel={post.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      ) : (
                        <div className="hidden md:flex md:col-span-1 justify-end text-[var(--text-muted)] group-hover:text-[#D8B878] transition-colors">
                          <ArrowUpLeft className="w-5 h-5" />
                        </div>
                      )}
                    </Link>
                  </MotionReveal>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
