import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpLeft,
  BookOpen,
  Compass,
  CreditCard,
  ExternalLink,
  Film,
  Images,
  Mail,
  MessageCircle,
  Milestone,
  Play,
  Share2,
  User,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { formatDate, getCardClass, getSafeHref } from '../lib/media';
import { renderInterestIcon, renderPlatformIcon } from '../components/IconPicker';
import {
  EmptyState,
  ImageWithFallback,
  MotionReveal,
  QrCodeBox,
  SectionHeader,
  SkeletonBlock,
} from '../components/ui/Primitives';
import { VideoModal } from '../components/VideoModal';
import type { VideoItem } from '../types/site';

const HERO_DARK_BG = '/src/assets/images/indigo_hero_mesh_dark_1797627362846.jpg';
const HERO_LIGHT_BG = '/src/assets/images/indigo_hero_mesh_light_1797627362371.jpg';

export function HomePage() {
  const { site, loading, theme, lang, t } = useSite();
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  if (loading || !site) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <SkeletonBlock className="h-14 w-3/4" />
            <SkeletonBlock className="h-6 w-1/2" />
            <SkeletonBlock className="h-20 w-full max-w-xl" />
            <div className="flex gap-3 pt-2">
              <SkeletonBlock className="h-11 w-36" />
              <SkeletonBlock className="h-11 w-36" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <SkeletonBlock className="aspect-[4/5] max-w-sm mx-auto rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  const { profile, socialLinks, sections, settings, featuredVideos, recentPosts, albums, journey, interests, guestbook } = site;
  const cardCls = getCardClass(settings.card_style);
  const visibleSections = [...sections]
    .filter((s) => s.is_visible)
    .sort((a, b) => a.sort_order - b.sort_order);

  const heroSection = sections.find((s) => s.key === 'hero');
  const displayNamePrimary = lang === 'ar' ? profile.name_ar : profile.name_en || profile.name_ar;
  const displayNameSecondary = lang === 'ar' ? profile.name_en : profile.name_ar;
  const headline = lang === 'ar' ? profile.headline_ar : profile.headline_en || profile.headline_ar;
  const shortBio = lang === 'ar' ? profile.short_bio_ar : profile.short_bio_en || profile.short_bio_ar;
  const specialty = lang === 'ar' ? profile.specialty_ar : profile.specialty_en || profile.specialty_ar;
  const fullBio = lang === 'ar' ? profile.bio_ar : profile.bio_en || profile.bio_ar;
  const locationText = lang === 'ar' ? profile.location_ar : profile.location_en || profile.location_ar;

  const renderHero = () => {
    const bgSrc = settings.bg_url || (theme === 'dark' ? HERO_DARK_BG : HERO_LIGHT_BG);
    return (
      <section key="hero" className="relative overflow-hidden border-b border-[var(--border-subtle)]">
        {/* Abstract optical glass backdrop */}
        <div className="absolute inset-0 pointer-events-none select-none">
          <img
            src={bgSrc}
            alt=""
            aria-hidden="true"
            loading="eager"
            className="w-full h-full object-cover opacity-55 dark:opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg-canvas)]/40 via-[var(--bg-canvas)]/65 to-[var(--bg-canvas)]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Typographic focal column */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              {(specialty || headline) && (
                <div className="text-sm font-medium text-[#536DFE] dark:text-[#65D6E8] tracking-wide">
                  {[specialty, headline].filter(Boolean).join(' · ')}
                </div>
              )}

              <div className="space-y-2">
                <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[3.75rem] leading-[1.15] text-[var(--text-primary)]">
                  {displayNamePrimary}
                </h1>
                {displayNameSecondary && (
                  <p className="font-display text-lg sm:text-2xl font-medium text-[var(--text-muted)]">
                    {displayNameSecondary}
                  </p>
                )}
              </div>

              {shortBio ? (
                <p className="text-base sm:text-lg leading-relaxed text-[var(--text-secondary)] max-w-2xl">
                  {shortBio}
                </p>
              ) : (
                <p className="text-sm sm:text-base leading-relaxed text-[var(--text-muted)] max-w-xl">
                  {t(
                    'المنصة الشخصية الرسمية جاهزة لإضافة النبذة التعريفية، التخصص، الروابط، والمحتوى مباشرة من لوحة التحكم دون تعديل الكود.',
                    'The official personal platform is ready for bio, discipline, links, and media managed directly from the Admin Dashboard.'
                  )}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/contact"
                  className="btn-shape inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white hover:opacity-92 transition-opacity whitespace-nowrap"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  <Mail className="w-4 h-4" />
                  <span>{t('تواصل معي', 'Get in Touch')}</span>
                </Link>
                <Link
                  to="/card"
                  className="btn-shape inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold border border-[var(--border-strong)] bg-[var(--bg-surface)]/80 text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors whitespace-nowrap"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>{t('البطاقة الرقمية', 'Digital Card')}</span>
                </Link>
              </div>

              {socialLinks.length > 0 && (
                <div className="flex flex-wrap items-center gap-2.5 pt-3">
                  {socialLinks.slice(0, 6).map((s) => (
                    <a
                      key={s.id}
                      href={getSafeHref(s.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={s.label}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors whitespace-nowrap"
                    >
                      {renderPlatformIcon(s.icon_key, 'w-4 h-4')}
                      <span>{s.label}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Dedicated Portrait / Monogram Frame — NEVER a fake person photo */}
            <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
              <div className="w-full max-w-sm lg:h-full min-h-[340px] rounded-3xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur-sm flex flex-col">
                {profile.avatar_url && profile.visibility.showAvatar ? (
                  <img
                    src={profile.avatar_url}
                    alt={displayNamePrimary}
                    loading="eager"
                    referrerPolicy="no-referrer"
                    className="w-full h-full min-h-[340px] object-cover"
                  />
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-10 text-center gap-5 bg-gradient-to-br from-[#202B55]/5 via-transparent to-[#65D6E8]/10 dark:from-[#536DFE]/14 dark:via-[#202B55]/30 dark:to-[#65D6E8]/10">
                    <div className="w-24 h-24 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] flex items-center justify-center text-[#536DFE] dark:text-[#A9A7FF]">
                      <User className="w-10 h-10 opacity-75" />
                    </div>
                    <div className="space-y-1.5">
                      <p className="font-display font-semibold text-base text-[var(--text-primary)]">
                        {t('مساحة الصورة الشخصية', 'Portrait Space')}
                      </p>
                      <p className="text-xs leading-relaxed text-[var(--text-muted)] max-w-[230px]">
                        {t(
                          'يمكن رفع الصورة الشخصية الرئيسية وإدارة ظهورها من قسم الملف الشخصي في لوحة التحكم.',
                          'Upload the main personal portrait from Profile Manager inside the Admin Dashboard.'
                        )}
                      </p>
                    </div>
                    <Link
                      to="/admin"
                      className="text-xs font-medium text-[#536DFE] dark:text-[#65D6E8] hover:underline"
                    >
                      {t('إضافة الصورة الآن', 'Upload Portrait')}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quiet factual summary row below the split */}
          {locationText && (
            <div className="mt-10 pt-6 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--text-muted)]">
              <span>{locationText}</span>
              {site.counts.posts > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{site.counts.posts} {t('مقال', 'articles')}</span>
                </>
              )}
              {site.counts.videos > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{site.counts.videos} {t('فيديو', 'videos')}</span>
                </>
              )}
              {site.counts.images > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{site.counts.images} {t('صورة', 'photos')}</span>
                </>
              )}
            </div>
          )}
        </div>
      </section>
    );
  };

  const renderSection = (key: string) => {
    const meta = visibleSections.find((s) => s.key === key);
    if (!meta) return null;
    const title = lang === 'ar' ? meta.title_ar : meta.title_en || meta.title_ar;
    const subtitle = lang === 'ar' ? meta.subtitle_ar : meta.subtitle_en || meta.subtitle_ar;

    switch (key) {
      case 'hero':
        return heroSection?.is_visible !== false ? renderHero() : null;

      case 'about':
        return (
          <MotionReveal key="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <SectionHeader
              title={title}
              subtitle={subtitle}
              action={
                <Link to="/about" className="inline-flex items-center gap-1 text-sm font-medium text-[#536DFE] dark:text-[#65D6E8] hover:underline whitespace-nowrap">
                  <span>{t('عرض الصفحة الكاملة', 'Full profile')}</span>
                  <ArrowUpLeft className="w-4 h-4" />
                </Link>
              }
            />
            {fullBio || profile.skills.length > 0 || profile.extra_info.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className={`lg:col-span-7 ${cardCls} rounded-2xl p-6 sm:p-8 space-y-4`}>
                  {fullBio ? (
                    <p className="text-base leading-8 text-[var(--text-secondary)] whitespace-pre-wrap">{fullBio}</p>
                  ) : (
                    <p className="text-sm text-[var(--text-muted)]">
                      {t('لم تُضف النبذة الكاملة بعد.', 'Full biography has not been added yet.')}
                    </p>
                  )}
                </div>
                <div className="lg:col-span-5 space-y-6">
                  {profile.skills.length > 0 && (
                    <div className={`${cardCls} rounded-2xl p-6 space-y-3`}>
                      <h3 className="text-base font-semibold text-[var(--text-primary)]">{t('المهارات', 'Skills')}</h3>
                      <p className="text-sm leading-7 text-[var(--text-secondary)]">
                        {profile.skills.join(' · ')}
                      </p>
                    </div>
                  )}
                  {profile.extra_info.length > 0 && (
                    <div className={`${cardCls} rounded-2xl p-6 divide-y divide-[var(--border-subtle)]`}>
                      {profile.extra_info.map((info) => (
                        <div key={info.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-sm">
                          <span className="text-[var(--text-muted)]">{lang === 'ar' ? info.label_ar : info.label_en || info.label_ar}</span>
                          <span className="font-medium text-[var(--text-primary)]">{info.value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <EmptyState
                icon={<User className="w-6 h-6" />}
                title={t('قسم نبذة عني بانتظار بياناتك', 'About Me is ready for your details')}
                description={t('أضف نبذتك الشخصية، تخصصك، مهاراتك، والمعلومات التي ترغب بإظهارها للزوار من لوحة التحكم.', 'Add your biography, specialty, skills, and public details from the Admin Dashboard.')}
              />
            )}
          </MotionReveal>
        );

      case 'social':
        return (
          <MotionReveal key="social" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <SectionHeader
              title={title}
              subtitle={subtitle}
              action={
                <Link to="/social" className="inline-flex items-center gap-1 text-sm font-medium text-[#536DFE] dark:text-[#65D6E8] hover:underline whitespace-nowrap">
                  <span>{t('عرض الكل', 'View all')}</span>
                  <ArrowUpLeft className="w-4 h-4" />
                </Link>
              }
            />
            {socialLinks.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {socialLinks.map((item) => (
                  <a
                    key={item.id}
                    href={getSafeHref(item.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${cardCls} rounded-2xl p-5 flex items-start justify-between gap-4 hover:border-[var(--brand-primary)] hover:-translate-y-0.5`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center bg-[#536DFE]/10 dark:bg-[#A9A7FF]/12 text-[#536DFE] dark:text-[#A9A7FF]">
                        {renderPlatformIcon(item.icon_key)}
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <h3 className="text-base font-semibold text-[var(--text-primary)] truncate">{item.label}</h3>
                        {item.username && (
                          <p className="text-xs font-mono-tabular text-[var(--text-muted)] truncate" dir="ltr">
                            {item.username}
                          </p>
                        )}
                        {item.description && (
                          <p className="text-xs text-[var(--text-secondary)] line-clamp-2 pt-1">{item.description}</p>
                        )}
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-1" />
                  </a>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Share2 className="w-6 h-6" />}
                title={t('لم تُضف حسابات اجتماعية بعد', 'No social profiles added yet')}
                description={t('أضف حساباتك في Instagram، YouTube، TikTok، X، LinkedIn أو أي منصة مخصصة من لوحة التحكم.', 'Add your profiles across Instagram, YouTube, TikTok, X, LinkedIn, or any custom link from Admin.')}
              />
            )}
          </MotionReveal>
        );

      case 'videos':
        return (
          <MotionReveal key="videos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <SectionHeader
              title={title}
              subtitle={subtitle}
              action={
                <Link to="/videos" className="inline-flex items-center gap-1 text-sm font-medium text-[#536DFE] dark:text-[#65D6E8] hover:underline whitespace-nowrap">
                  <span>{t('تصفح الفيديوهات', 'Browse videos')}</span>
                  <ArrowUpLeft className="w-4 h-4" />
                </Link>
              }
            />
            {featuredVideos.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {featuredVideos.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setActiveVideo(v)}
                    className={`${cardCls} rounded-2xl overflow-hidden text-start group hover:border-[var(--brand-primary)]`}
                  >
                    <div className={`relative w-full overflow-hidden bg-[#171B3A] ${v.aspect_ratio === '9:16' ? 'aspect-[4/5]' : 'aspect-video'}`}>
                      <ImageWithFallback
                        src={v.resolved_thumbnail_url}
                        alt={v.title}
                        fallbackLabel={v.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-white/90 text-[#171B3A] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <Play className="w-5 h-5 ms-0.5 fill-current" />
                        </span>
                      </div>
                    </div>
                    <div className="p-4 space-y-1.5">
                      <h3 className="text-base font-semibold text-[var(--text-primary)] line-clamp-1">{v.title}</h3>
                      <div className="text-xs text-[var(--text-muted)] flex items-center gap-2">
                        <span>{v.platform}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{v.aspect_ratio}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Film className="w-6 h-6" />}
                title={t('قسم الفيديوهات والمقاطع فارغ حالياً', 'No videos or reels yet')}
                description={t('أضف مقاطع YouTube أو TikTok أو Instagram Reels أو ارفع ملفات فيديو مباشرة بنسبة 16:9 أو 9:16.', 'Add YouTube, TikTok, Instagram Reels, or upload video files in 16:9 or 9:16 format.')}
              />
            )}
          </MotionReveal>
        );

      case 'gallery':
        return (
          <MotionReveal key="gallery" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <SectionHeader
              title={title}
              subtitle={subtitle}
              action={
                <Link to="/gallery" className="inline-flex items-center gap-1 text-sm font-medium text-[#536DFE] dark:text-[#65D6E8] hover:underline whitespace-nowrap">
                  <span>{t('فتح المعرض', 'Open gallery')}</span>
                  <ArrowUpLeft className="w-4 h-4" />
                </Link>
              }
            />
            {albums.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {albums.map((a) => (
                  <Link
                    key={a.id}
                    to="/gallery"
                    className={`${cardCls} rounded-2xl overflow-hidden group hover:border-[var(--brand-primary)]`}
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <ImageWithFallback
                        src={a.cover_url}
                        alt={a.title}
                        fallbackLabel={a.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4 space-y-1">
                      <h3 className="text-base font-semibold text-[var(--text-primary)] truncate">{a.title}</h3>
                      <p className="text-xs font-mono-tabular text-[var(--text-muted)]">
                        {a.images_count || 0} {t('صورة', 'photos')}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Images className="w-6 h-6" />}
                title={t('معرض الصور بانتظار ألبوماتك', 'Gallery awaits your albums')}
                description={t('أنشئ ألبوماتك وارفع الصور مع أوصافها وأغلفة مخصصة وعرض Lightbox متكامل.', 'Create albums and upload photos with captions, covers, and full Lightbox viewing.')}
              />
            )}
          </MotionReveal>
        );

      case 'blog':
        return (
          <MotionReveal key="blog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <SectionHeader
              title={title}
              subtitle={subtitle}
              action={
                <Link to="/blog" className="inline-flex items-center gap-1 text-sm font-medium text-[#536DFE] dark:text-[#65D6E8] hover:underline whitespace-nowrap">
                  <span>{t('جميع المقالات', 'All articles')}</span>
                  <ArrowUpLeft className="w-4 h-4" />
                </Link>
              }
            />
            {recentPosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recentPosts.map((post) => (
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
                      <div className="text-xs text-[var(--text-muted)] flex flex-wrap items-center gap-2">
                        {post.category_name_ar && (
                          <>
                            <span>{lang === 'ar' ? post.category_name_ar : post.category_name_en || post.category_name_ar}</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span className="font-mono-tabular">{formatDate(post.published_at || post.created_at, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{post.reading_time_min} {t('دقائق', 'min')}</span>
                      </div>
                      <h3 className="text-xl font-bold text-[var(--text-primary)]">{post.title}</h3>
                      {post.excerpt && (
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">{post.excerpt}</p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<BookOpen className="w-6 h-6" />}
                title={t('لم تُنشر مقالات بعد', 'No articles published yet')}
                description={t('اكتب مقالاتك واحفظها كمسودات أو انشرها بتصنيفات ووسوم وتعليقات تفاعلية.', 'Write drafts or publish articles with categories, tags, and interactive comments.')}
              />
            )}
          </MotionReveal>
        );

      case 'journey':
        return (
          <MotionReveal key="journey" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <SectionHeader
              title={title}
              subtitle={subtitle}
              action={
                <Link to="/journey" className="inline-flex items-center gap-1 text-sm font-medium text-[#536DFE] dark:text-[#65D6E8] hover:underline whitespace-nowrap">
                  <span>{t('عرض المسار الكامل', 'Full timeline')}</span>
                  <ArrowUpLeft className="w-4 h-4" />
                </Link>
              }
            />
            {journey.length > 0 ? (
              <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                {journey.slice(0, 5).map((item) => (
                  <div key={item.id} className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                    <div className="md:col-span-3 text-sm font-mono-tabular text-[#536DFE] dark:text-[#65D6E8]">
                      {item.date_label}
                    </div>
                    <div className="md:col-span-9 space-y-1.5">
                      <h3 className="text-lg font-bold text-[var(--text-primary)]">{item.title}</h3>
                      {item.description && (
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Milestone className="w-6 h-6" />}
                title={t('سجل الرحلة والإنجازات فارغ حالياً', 'Journey timeline is empty')}
                description={t('أضف محطاتك الزمنية وتجاربك وإنجازاتك الحقيقية بنفسك من لوحة التحكم.', 'Add your real personal milestones and achievements from the Admin Dashboard.')}
              />
            )}
          </MotionReveal>
        );

      case 'interests':
        return (
          <MotionReveal key="interests" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <SectionHeader title={title} subtitle={subtitle} />
            {interests.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {interests.map((item) => (
                  <div key={item.id} className={`${cardCls} rounded-2xl p-5 space-y-3`}>
                    <div className="w-10 h-10 rounded-xl bg-[#65D6E8]/12 text-[#536DFE] dark:text-[#65D6E8] flex items-center justify-center">
                      {renderInterestIcon(item.icon_key)}
                    </div>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">{item.title}</h3>
                    {item.description && (
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.description}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Compass className="w-6 h-6" />}
                title={t('لم تُضف اهتمامات بعد', 'No interests added yet')}
                description={t('أضف المجالات والهوايات التي تهتم بها لعرضها هنا.', 'Add hobbies and areas of interest to showcase here.')}
              />
            )}
          </MotionReveal>
        );

      case 'guestbook':
        return (
          <MotionReveal key="guestbook" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <SectionHeader
              title={title}
              subtitle={subtitle}
              action={
                <Link to="/guestbook" className="inline-flex items-center gap-1 text-sm font-medium text-[#536DFE] dark:text-[#65D6E8] hover:underline whitespace-nowrap">
                  <span>{t('اترك رسالة', 'Sign guestbook')}</span>
                  <ArrowUpLeft className="w-4 h-4" />
                </Link>
              }
            />
            {guestbook.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {guestbook.slice(0, 3).map((g) => (
                  <div key={g.id} className={`${cardCls} rounded-2xl p-5 space-y-3`}>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{g.message}</p>
                    <div className="text-xs text-[var(--text-muted)] flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
                      <span className="font-semibold text-[var(--text-primary)]">{g.visitor_name}</span>
                      <span className="font-mono-tabular">{formatDate(g.created_at, lang)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<MessageCircle className="w-6 h-6" />}
                title={t('سجل الزوار مفتوح لأول رسالة', 'Guestbook is open for its first message')}
                description={t('يمكن للزوار ترك رسائلهم هنا، وتظهر فقط بعد مراجعتك واعتمادها من لوحة التحكم.', 'Visitors can leave messages here; they appear only after your approval.')}
                showAdminLink={false}
                action={
                  <Link
                    to="/guestbook"
                    className="btn-shape inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  >
                    <span>{t('كتابة رسالة', 'Write a message')}</span>
                  </Link>
                }
              />
            )}
          </MotionReveal>
        );

      case 'card':
        return (
          <MotionReveal key="card" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className={`${cardCls} rounded-3xl p-8 md:p-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center`}>
              <div className="md:col-span-8 space-y-4">
                <h2 className="text-2xl md:text-3xl font-bold text-[var(--text-primary)]">{title}</h2>
                <p className="text-sm md:text-base text-[var(--text-secondary)] leading-relaxed max-w-xl">
                  {t(
                    'بطاقة رقمية أنيقة تجمع بيانات التواصل وروابط الحسابات الاجتماعية مع رمز QR جاهز للمشاركة والتنزيل بصيغة PNG أو PDF أو vCard.',
                    'A shareable digital business card combining contact details, social links, and QR code with PNG, PDF, and vCard downloads.'
                  )}
                </p>
                <div className="pt-2">
                  <Link
                    to="/card"
                    className="btn-shape inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>{t('فتح البطاقة الرقمية', 'Open Digital Card')}</span>
                  </Link>
                </div>
              </div>
              <div className="md:col-span-4 flex justify-center md:justify-end">
                <QrCodeBox
                  value={`${window.location.origin}/card`}
                  size={148}
                  fileName="mohammed-alhumaisi-card"
                />
              </div>
            </div>
          </MotionReveal>
        );

      case 'contact':
        return (
          <MotionReveal key="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className={`${cardCls} rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6`}>
              <div className="space-y-2 max-w-xl">
                <h2 className="text-2xl md:text-3xl font-bold text-[var(--text-primary)]">{title}</h2>
                <p className="text-sm md:text-base text-[var(--text-secondary)]">
                  {subtitle || t('تواصل عبر القنوات المباشرة أو أرسل رسالة آمنة.', 'Reach out directly or send a secure message.')}
                </p>
              </div>
              <Link
                to="/contact"
                className="btn-shape inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                <Mail className="w-4 h-4" />
                <span>{t('الانتقال لنموذج التواصل', 'Open Contact Form')}</span>
              </Link>
            </div>
          </MotionReveal>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {visibleSections.map((s) => renderSection(s.key))}
      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </>
  );
}
