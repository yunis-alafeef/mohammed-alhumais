import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowDown,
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
import { formatDate, getSafeHref } from '../lib/media';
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
import { LuxCover, LuxPortrait, SocialCard, SocialIconButton } from '../components/LuxMedia';
import type { VideoItem } from '../types/site';


export function HomePage() {
  const { site, loading, lang, t } = useSite();
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const portraitY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.25]);

  if (loading || !site) {
    return (
      <div className="min-h-screen bg-[#090806] flex items-center">
        <div className="max-w-7xl w-full mx-auto px-5 sm:px-8 pt-24 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
            <SkeletonBlock className="h-4 w-40" />
            <SkeletonBlock className="h-16 w-4/5" />
            <SkeletonBlock className="h-7 w-1/2" />
            <SkeletonBlock className="h-20 w-full max-w-lg" />
            <div className="flex gap-3 pt-2">
              <SkeletonBlock className="h-12 w-36" />
              <SkeletonBlock className="h-12 w-36" />
            </div>
          </div>
          <div className="lg:col-span-6 order-1 lg:order-2">
            <SkeletonBlock className="aspect-[4/5] max-w-md mx-auto rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  const {
    profile,
    socialLinks,
    sections,
    settings,
    featuredVideos,
    recentPosts,
    albums,
    journey,
    interests,
    guestbook,
  } = site;

  const visibleSections = [...sections]
    .filter((s) => s.is_visible)
    .sort((a, b) => a.sort_order - b.sort_order);

  const displayNamePrimary = lang === 'ar' ? profile.name_ar : profile.name_en || profile.name_ar;
  const displayNameSecondary = lang === 'ar' ? profile.name_en : profile.name_ar;
  const headline = lang === 'ar' ? profile.headline_ar : profile.headline_en || profile.headline_ar;
  const shortBio = lang === 'ar' ? profile.short_bio_ar : profile.short_bio_en || profile.short_bio_ar;
  const specialty = lang === 'ar' ? profile.specialty_ar : profile.specialty_en || profile.specialty_ar;
  const fullBio = lang === 'ar' ? profile.bio_ar : profile.bio_en || profile.bio_ar;
  const locationText = lang === 'ar' ? profile.location_ar : profile.location_en || profile.location_ar;

  const nonHeroSections = visibleSections.filter((s) => s.key !== 'hero');
  const firstSectionId = nonHeroSections[0]?.key || 'about';

  const renderHero = () => {
    const portraitSrc = profile.visibility.showAvatar ? profile.avatar_url : null;
    const coverSrc = (profile.visibility.showCover ? profile.cover_url : null) || settings.bg_url;
    const reduceMotion = settings.reduce_motion_default;
    const ease = [0.16, 1, 0.3, 1] as const;
    const fade = (delay: number, y = 16) =>
      reduceMotion
        ? {}
        : { initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay, ease } };

    return (
      <section
        key="hero"
        ref={heroRef}
        className="relative min-h-[100svh] flex flex-col justify-center overflow-hidden bg-[var(--bg-canvas)]"
      >
        <motion.div style={reduceMotion ? undefined : { opacity: glowOpacity }} className="absolute inset-0">
          <LuxCover src={coverSrc} />
        </motion.div>

        {/* thin gold frame lines — editorial luxury detail */}
        <div aria-hidden="true" className="hidden lg:block absolute inset-x-8 top-24 bottom-10 border border-[#D8B878]/10 rounded-[2.5rem] pointer-events-none" />

        <div className="relative max-w-7xl w-full mx-auto px-5 sm:px-8 pt-28 pb-20 lg:pt-32 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 items-center min-h-[72svh]">
            {/* Portrait */}
            <motion.div
              style={reduceMotion ? undefined : { y: portraitY }}
              initial={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
              animate={reduceMotion ? undefined : { opacity: 1, scale: 1 }}
              transition={{ duration: 0.95, ease }}
              className="lg:col-span-5 order-1 lg:order-2 flex justify-center"
            >
              <LuxPortrait
                src={portraitSrc}
                name={displayNamePrimary}
                caption={specialty || displayNameSecondary || undefined}
              />
            </motion.div>

            {/* Typography */}
            <div className="lg:col-span-7 order-2 lg:order-1 flex flex-col justify-center space-y-8 text-center lg:text-start items-center lg:items-start">
              <motion.div {...fade(0.1, 10)} className="flex items-center gap-3">
                <span className="w-10 h-px bg-gradient-to-l from-[#D8B878] to-transparent rtl:bg-gradient-to-r" />
                <span className="text-xs sm:text-sm font-medium tracking-[0.18em] text-[#D8B878]">
                  {[specialty, headline].filter(Boolean).join(' · ') || t('الموقع الرسمي', 'OFFICIAL WEBSITE')}
                </span>
                <span className="w-10 h-px bg-gradient-to-r from-[#D8B878] to-transparent rtl:bg-gradient-to-l lg:hidden" />
              </motion.div>

              <motion.div {...fade(0.2, 20)} className="space-y-4">
                <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-[5.25rem] leading-[1.05] tracking-tight text-[#F5F1E8]">
                  {displayNamePrimary}
                </h1>
                {displayNameSecondary && (
                  <p className="font-serif-latin italic text-2xl sm:text-3xl lg:text-4xl font-medium tracking-wide text-gold-gradient">
                    {displayNameSecondary}
                  </p>
                )}
              </motion.div>

              <motion.div {...fade(0.3, 10)} className="gold-hairline w-full max-w-md" />

              {shortBio && (
                <motion.p {...fade(0.36)} className="text-base sm:text-lg leading-[1.9] text-[#CFC5B3] max-w-xl">
                  {shortBio}
                </motion.p>
              )}

              <motion.div {...fade(0.44, 12)} className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5">
                <a
                  href={`#${firstSectionId}`}
                  className="btn-shape btn-gold inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-semibold whitespace-nowrap"
                >
                  <span>{t('استكشف الموقع', 'Explore')}</span>
                  <ArrowDown className="w-4 h-4" />
                </a>
                <Link
                  to="/contact"
                  className="btn-shape btn-ghost-gold inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-medium whitespace-nowrap"
                >
                  <Mail className="w-4 h-4 text-[#D8B878]" />
                  <span>{t('تواصل معي', 'Contact')}</span>
                </Link>
              </motion.div>

              {socialLinks.length > 0 && (
                <motion.div {...fade(0.56, 8)} className="flex flex-col items-center lg:items-start gap-3 pt-2">
                  <span className="text-[11px] tracking-[0.25em] text-[#A69C8A] font-serif-latin uppercase">
                    {t('تابعني على', 'Follow')}
                  </span>
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                    {socialLinks.slice(0, 7).map((s) => (
                      <SocialIconButton key={s.id} link={s} />
                    ))}
                  </div>
                </motion.div>
              )}

              {locationText && (
                <p className="text-xs text-[#A69C8A]/80 inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D8B878]" />
                  {locationText}
                </p>
              )}
            </div>
          </div>
        </div>

        <a
          href={`#${firstSectionId}`}
          aria-label={t('النزول للاستكشاف', 'Scroll to explore')}
          className="hidden sm:flex flex-col items-center gap-2 absolute bottom-6 left-1/2 -translate-x-1/2 text-[#A69C8A] hover:text-[#F5F1E8] transition-colors"
        >
          <span className="text-[11px] font-serif-latin tracking-[0.3em] uppercase">{t('اكتشف', 'Scroll')}</span>
          <span className="w-[1px] h-9 bg-[#2A251D] relative overflow-hidden">
            <span className="absolute inset-x-0 top-0 h-5 bg-[#D8B878] scroll-indicator-bar" />
          </span>
        </a>
      </section>
    );
  };

  // Alternating section canvas tones for seamless depth transitions
  const getBandClass = (idx: number) => {
    const mod = idx % 3;
    if (mod === 0) return 'bg-[var(--bg-secondary)]';
    if (mod === 1) return 'bg-[var(--bg-canvas)]';
    return 'bg-[var(--bg-section)]';
  };

  const renderSection = (key: string, idx: number) => {
    const meta = visibleSections.find((s) => s.key === key);
    if (!meta) return null;
    const title = lang === 'ar' ? meta.title_ar : meta.title_en || meta.title_ar;
    const subtitle = lang === 'ar' ? meta.subtitle_ar : meta.subtitle_en || meta.subtitle_ar;
    const band = getBandClass(idx);

    switch (key) {
      case 'about':
        return (
          <section id="about" key="about" className={`${band} border-t border-[var(--border-subtle)] py-20 md:py-28`}>
            <MotionReveal className="max-w-7xl mx-auto px-5 sm:px-8">
              <SectionHeader
                eyebrow="01 · ABOUT"
                title={title}
                subtitle={subtitle}
                action={
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D8B878] hover:text-[#F5F1E8] transition-colors whitespace-nowrap"
                  >
                    <span>{t('السيرة الكاملة', 'Full profile')}</span>
                    <ArrowUpLeft className="w-4 h-4" />
                  </Link>
                }
              />
              {fullBio || profile.skills.length > 0 || profile.extra_info.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                  <div className="lg:col-span-7 space-y-6">
                    {fullBio && (
                      <p className="text-lg sm:text-xl leading-[1.95] text-[var(--text-secondary)] whitespace-pre-wrap font-light">
                        {fullBio}
                      </p>
                    )}
                    {profile.skills.length > 0 && (
                      <div className="pt-6 border-t border-[var(--border-subtle)] space-y-3">
                        <p className="text-xs font-mono-tabular tracking-wider text-[#D8B878]">
                          {t('المهارات والخبرات', 'SKILLS & FOCUS')}
                        </p>
                        <p className="text-base leading-8 text-[var(--text-primary)]">
                          {profile.skills.join('  ·  ')}
                        </p>
                      </div>
                    )}
                  </div>

                  {profile.extra_info.length > 0 && (
                    <div className="lg:col-span-5 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                      {profile.extra_info.map((info) => (
                        <div key={info.id} className="py-4 flex items-center justify-between gap-4 text-sm">
                          <span className="text-[var(--text-muted)]">
                            {lang === 'ar' ? info.label_ar : info.label_en || info.label_ar}
                          </span>
                          <span className="font-medium text-[var(--text-primary)]">{info.value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <EmptyState
                  icon={<User className="w-6 h-6" />}
                  title={t('قسم نبذة عني بانتظار بياناتك', 'About Me is ready for your details')}
                  description={t('أضف سيرتك الشخصية، تخصصك، مهاراتك، والمعلومات التي ترغب بإظهارها من لوحة التحكم.', 'Add your bio, specialty, skills, and public details from Admin.')}
                />
              )}
            </MotionReveal>
          </section>
        );

      case 'social':
        return (
          <section id="social" key="social" className={`${band} border-t border-[var(--border-subtle)] py-20 md:py-28`}>
            <MotionReveal className="max-w-7xl mx-auto px-5 sm:px-8">
              <SectionHeader
                eyebrow="02 · PRESENCE"
                title={title}
                subtitle={subtitle}
                action={
                  <Link to="/social" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D8B878] hover:text-[#F5F1E8] transition-colors whitespace-nowrap">
                    <span>{t('عرض الكل وQR', 'View all & QR')}</span>
                    <ArrowUpLeft className="w-4 h-4" />
                  </Link>
                }
              />
              {socialLinks.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {socialLinks.map((item) => (
                    <SocialCard key={item.id} link={item} openLabel={t('زيارة الحساب', 'Visit profile')} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Share2 className="w-6 h-6" />}
                  title={t('لم تُضف حسابات اجتماعية بعد', 'No social accounts yet')}
                  description={t('أضف حساباتك الاجتماعية أو روابط مخصصة من لوحة التحكم لتظهر هنا.', 'Add your social profiles or custom links in Admin.')}
                />
              )}
            </MotionReveal>
          </section>
        );

      case 'videos':
        return (
          <section id="videos" key="videos" className={`${band} border-t border-[var(--border-subtle)] py-20 md:py-28`}>
            <MotionReveal className="max-w-7xl mx-auto px-5 sm:px-8">
              <SectionHeader
                eyebrow="03 · MOTION"
                title={title}
                subtitle={subtitle}
                action={
                  <Link to="/videos" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D8B878] hover:text-[#F5F1E8] transition-colors whitespace-nowrap">
                    <span>{t('المكتبة الكاملة', 'Full library')}</span>
                    <ArrowUpLeft className="w-4 h-4" />
                  </Link>
                }
              />
              {featuredVideos.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {featuredVideos.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setActiveVideo(v)}
                      className="group relative rounded-2xl overflow-hidden border border-[#2A251D] bg-[#0E0D0A] text-start hover-glow transition-all"
                    >
                      <div className={`relative w-full overflow-hidden ${v.aspect_ratio === '9:16' ? 'aspect-[4/5]' : 'aspect-video'}`}>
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
                          <h3 className="font-display text-base font-semibold text-[#F5F1E8] line-clamp-1">
                            {v.title}
                          </h3>
                          <p className="text-xs text-[#A69C8A] flex items-center gap-2">
                            <span>{v.platform}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">{v.aspect_ratio}</span>
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Film className="w-6 h-6" />}
                  title={t('قسم الفيديوهات والمقاطع فارغ حالياً', 'No videos published yet')}
                  description={t('أضف مقاطع YouTube أو TikTok أو Instagram Reels أو ارفع ملفات فيديو من لوحة التحكم.', 'Add YouTube, TikTok, Instagram Reels, or upload video files in Admin.')}
                />
              )}
            </MotionReveal>
          </section>
        );

      case 'gallery':
        return (
          <section id="gallery" key="gallery" className={`${band} border-t border-[var(--border-subtle)] py-20 md:py-28`}>
            <MotionReveal className="max-w-7xl mx-auto px-5 sm:px-8">
              <SectionHeader
                eyebrow="04 · ARCHIVE"
                title={title}
                subtitle={subtitle}
                action={
                  <Link to="/gallery" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D8B878] hover:text-[#F5F1E8] transition-colors whitespace-nowrap">
                    <span>{t('دخول المعرض', 'Enter gallery')}</span>
                    <ArrowUpLeft className="w-4 h-4" />
                  </Link>
                }
              />
              {albums.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  {albums.map((a, i) => (
                    <Link
                      key={a.id}
                      to="/gallery"
                      className={`group relative rounded-2xl overflow-hidden border border-[#2A251D] hover-glow ${
                        i === 0 && albums.length > 1 ? 'md:col-span-7 aspect-[16/10]' : 'md:col-span-5 aspect-[4/3]'
                      }`}
                    >
                      <ImageWithFallback
                        src={a.cover_url}
                        alt={a.title}
                        fallbackLabel={a.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#090806]/90 via-[#090806]/25 to-transparent" />
                      <div className="absolute bottom-0 inset-x-0 p-6 flex items-end justify-between gap-4">
                        <div>
                          <h3 className="font-display text-lg font-bold text-[#F5F1E8]">{a.title}</h3>
                          <p className="text-xs font-mono-tabular text-[#A69C8A]">
                            {a.images_count || 0} {t('صورة', 'photos')}
                          </p>
                        </div>
                        <ArrowUpLeft className="w-5 h-5 text-[#F5F1E8]/70 group-hover:text-[#D8B878]" />
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Images className="w-6 h-6" />}
                  title={t('معرض الصور بانتظار ألبوماتك', 'Gallery awaits your albums')}
                  description={t('أنشئ ألبوماتك وارفع الصور لتظهر بتصميم تحريري وعرض Lightbox داكن.', 'Create albums and upload photos to display in an editorial grid.')}
                />
              )}
            </MotionReveal>
          </section>
        );

      case 'blog':
        return (
          <section id="blog" key="blog" className={`${band} border-t border-[var(--border-subtle)] py-20 md:py-28`}>
            <MotionReveal className="max-w-7xl mx-auto px-5 sm:px-8">
              <SectionHeader
                eyebrow="05 · JOURNAL"
                title={title}
                subtitle={subtitle}
                action={
                  <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D8B878] hover:text-[#F5F1E8] transition-colors whitespace-nowrap">
                    <span>{t('جميع المقالات', 'All essays')}</span>
                    <ArrowUpLeft className="w-4 h-4" />
                  </Link>
                }
              />
              {recentPosts.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Lead Editorial Feature */}
                  <Link
                    to={`/blog/${encodeURIComponent(recentPosts[0].slug)}`}
                    className="lg:col-span-7 group space-y-5"
                  >
                    {recentPosts[0].cover_url && (
                      <div className="rounded-2xl overflow-hidden border border-[#2A251D] aspect-[16/10]">
                        <ImageWithFallback
                          src={recentPosts[0].cover_url}
                          alt={recentPosts[0].title}
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                        />
                      </div>
                    )}
                    <div className="space-y-2.5">
                      <p className="text-xs font-mono-tabular text-[#A69C8A]">
                        {formatDate(recentPosts[0].published_at || recentPosts[0].created_at, lang)} · {recentPosts[0].reading_time_min} {t('دقائق', 'min')}
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] group-hover:text-[#D8B878] transition-colors">
                        {recentPosts[0].title}
                      </h3>
                      {recentPosts[0].excerpt && (
                        <p className="text-base text-[var(--text-muted)] leading-relaxed">{recentPosts[0].excerpt}</p>
                      )}
                    </div>
                  </Link>

                  {/* Hairline Editorial Index List */}
                  <div className="lg:col-span-5 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] lg:border-t-0">
                    {recentPosts.slice(1).map((post) => (
                      <Link
                        key={post.id}
                        to={`/blog/${encodeURIComponent(post.slug)}`}
                        className="group block py-5 space-y-1.5"
                      >
                        <p className="text-xs font-mono-tabular text-[#A69C8A]">
                          {formatDate(post.published_at || post.created_at, lang)}
                        </p>
                        <h4 className="font-display text-lg font-semibold text-[var(--text-primary)] group-hover:text-[#D8B878] transition-colors">
                          {post.title}
                        </h4>
                        {post.excerpt && (
                          <p className="text-sm text-[var(--text-muted)] line-clamp-2">{post.excerpt}</p>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <EmptyState
                  icon={<BookOpen className="w-6 h-6" />}
                  title={t('لم تُنشر مقالات بعد', 'No articles published yet')}
                  description={t('اكتب مقالاتك واحفظها كمسودات أو انشرها بتصنيفات ووسوم وتعليقات.', 'Draft or publish essays with categories, tags, and comments.')}
                />
              )}
            </MotionReveal>
          </section>
        );

      case 'journey':
        return (
          <section id="journey" key="journey" className={`${band} border-t border-[var(--border-subtle)] py-20 md:py-28`}>
            <MotionReveal className="max-w-7xl mx-auto px-5 sm:px-8">
              <SectionHeader
                eyebrow="06 · TIMELINE"
                title={title}
                subtitle={subtitle}
                action={
                  <Link to="/journey" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D8B878] hover:text-[#F5F1E8] transition-colors whitespace-nowrap">
                    <span>{t('المسار الكامل', 'Full timeline')}</span>
                    <ArrowUpLeft className="w-4 h-4" />
                  </Link>
                }
              />
              {journey.length > 0 ? (
                <div className="relative border-s border-[#2A251D] ps-8 space-y-10 ms-2">
                  {journey.slice(0, 5).map((item) => (
                    <div key={item.id} className="relative space-y-1.5">
                      <span className="absolute -start-[37px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#D8B878] ring-4 ring-[var(--bg-canvas)]" />
                      <p className="font-mono-tabular text-xs font-medium text-[#D8B878]">{item.date_label}</p>
                      <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">{item.title}</h3>
                      {item.description && (
                        <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed max-w-2xl">
                          {item.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Milestone className="w-6 h-6" />}
                  title={t('سجل الرحلة والإنجازات فارغ', 'Journey timeline is empty')}
                  description={t('أضف محطاتك وتجاربك وإنجازاتك الحقيقية من لوحة التحكم.', 'Add your real milestones and timeline chapters in Admin.')}
                />
              )}
            </MotionReveal>
          </section>
        );

      case 'interests':
        return (
          <section id="interests" key="interests" className={`${band} border-t border-[var(--border-subtle)] py-20 md:py-28`}>
            <MotionReveal className="max-w-7xl mx-auto px-5 sm:px-8">
              <SectionHeader eyebrow="07 · INTERESTS" title={title} subtitle={subtitle} />
              {interests.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 border-y border-[var(--border-subtle)]">
                  {interests.map((item) => (
                    <div key={item.id} className="py-7 sm:px-6 space-y-3 border-[#2A251D]/60">
                      <div className="text-[#D8B878]">{renderInterestIcon(item.icon_key, 'w-5 h-5')}</div>
                      <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">{item.title}</h3>
                      {item.description && (
                        <p className="text-sm text-[var(--text-muted)] leading-relaxed">{item.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Compass className="w-6 h-6" />}
                  title={t('لم تُضف اهتمامات بعد', 'No interests yet')}
                  description={t('أضف المجالات والهوايات التي تتابعها لعرضها هنا.', 'Add topics and hobbies to display here.')}
                />
              )}
            </MotionReveal>
          </section>
        );

      case 'guestbook':
        return (
          <section id="guestbook" key="guestbook" className={`${band} border-t border-[var(--border-subtle)] py-20 md:py-28`}>
            <MotionReveal className="max-w-7xl mx-auto px-5 sm:px-8">
              <SectionHeader
                eyebrow="08 · NOTES"
                title={title}
                subtitle={subtitle}
                action={
                  <Link to="/guestbook" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D8B878] hover:text-[#F5F1E8] transition-colors whitespace-nowrap">
                    <span>{t('اترك رسالة', 'Sign guestbook')}</span>
                    <ArrowUpLeft className="w-4 h-4" />
                  </Link>
                }
              />
              {guestbook.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {guestbook.slice(0, 3).map((g) => (
                    <blockquote key={g.id} className="space-y-4 border-t border-[#2A251D] pt-5">
                      <p className="text-base leading-relaxed text-[var(--text-secondary)]">“{g.message}”</p>
                      <footer className="text-xs text-[var(--text-muted)] flex items-center justify-between">
                        <span className="font-semibold text-[var(--text-primary)]">{g.visitor_name}</span>
                        <span className="font-mono-tabular">{formatDate(g.created_at, lang)}</span>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<MessageCircle className="w-6 h-6" />}
                  title={t('سجل الزوار مفتوح لأول رسالة', 'Guestbook is open')}
                  description={t('تُراجع الرسائل في لوحة التحكم قبل ظهورها للزوار.', 'Messages are reviewed before appearing publicly.')}
                  showAdminLink={false}
                  action={
                    <Link to="/guestbook" className="btn-shape px-6 py-2.5 text-sm font-semibold btn-gold text-[#14110B] transition-colors">
                      {t('كتابة رسالة', 'Write a message')}
                    </Link>
                  }
                />
              )}
            </MotionReveal>
          </section>
        );

      case 'card':
        return (
          <section id="card" key="card" className={`${band} border-t border-[var(--border-subtle)] py-20 md:py-28`}>
            <MotionReveal className="max-w-7xl mx-auto px-5 sm:px-8">
              <div className="relative overflow-hidden rounded-3xl border border-[#2A251D] bg-[#0E0D0A] p-8 sm:p-14 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
                <div
                  aria-hidden="true"
                  className="absolute -top-24 -end-24 w-96 h-96 rounded-full blur-3xl pointer-events-none"
                  style={{ background: 'radial-gradient(circle, rgba(201, 164, 92,0.22) 0%, transparent 70%)' }}
                />
                <div className="relative md:col-span-8 space-y-5">
                  <p className="font-mono-tabular text-xs tracking-wider text-[#D8B878]">09 · IDENTITY</p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F1E8]">{title}</h2>
                  <p className="text-sm sm:text-base text-[#A69C8A] leading-relaxed max-w-xl">
                    {t(
                      'بطاقة رقمية فاخرة تحمل بياناتك وروابطك ورمز QR جاهز للمشاركة والتنزيل بصيغة PNG وPDF وvCard.',
                      'A sleek digital business card with your profile, links, and downloadable QR in PNG, PDF, and vCard formats.'
                    )}
                  </p>
                  <div className="pt-2">
                    <Link
                      to="/card"
                      className="btn-shape inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold btn-gold text-[#14110B] transition-colors"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>{t('فتح البطاقة الرقمية', 'Open Digital Card')}</span>
                    </Link>
                  </div>
                </div>
                <div className="relative md:col-span-4 flex justify-center md:justify-end">
                  <QrCodeBox value={`${window.location.origin}/card`} size={156} fgColor="#090806" bgColor="#F5F1E8" />
                </div>
              </div>
            </MotionReveal>
          </section>
        );

      case 'contact':
        return (
          <section id="contact" key="contact" className={`${band} border-t border-[var(--border-subtle)] py-20 md:py-28`}>
            <MotionReveal className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <p className="font-mono-tabular text-xs tracking-wider text-[#D8B878]">10 · CONTACT</p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold text-[var(--text-primary)]">{title}</h2>
                <p className="text-base text-[var(--text-muted)] leading-relaxed">
                  {subtitle || t('تواصل عبر القنوات المباشرة أو أرسل رسالة آمنة.', 'Reach out directly or send a secure message.')}
                </p>
              </div>
              <Link
                to="/contact"
                className="btn-shape inline-flex items-center gap-2 px-8 py-4 text-sm font-semibold btn-gold text-[#14110B] transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-4 h-4" />
                <span>{t('بدء مراسلة', 'Start a Conversation')}</span>
              </Link>
            </MotionReveal>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {visibleSections.some((s) => s.key === 'hero') && renderHero()}
      {nonHeroSections.map((s, idx) => renderSection(s.key, idx))}
      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </>
  );
}
