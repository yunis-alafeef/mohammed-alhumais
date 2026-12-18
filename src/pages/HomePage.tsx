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
import type { VideoItem } from '../types/site';

const OBSIDIAN_BACKDROP = '/src/assets/images/cinematic_obsidian_backdrop_1797628158166.jpg';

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
      <div className="min-h-screen bg-[#080B12] flex items-center">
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
    const hasPortrait = Boolean(profile.avatar_url && profile.visibility.showAvatar);
    const backdropSrc = settings.bg_url || OBSIDIAN_BACKDROP;
    const reduceMotion = settings.reduce_motion_default;

    return (
      <section
        key="hero"
        ref={heroRef}
        className="relative min-h-[100svh] flex flex-col justify-center overflow-hidden bg-[var(--bg-canvas)]"
      >
        {/* Layered Atmospheric Backdrop */}
        <motion.div
          style={reduceMotion ? undefined : { opacity: glowOpacity }}
          className="absolute inset-0 pointer-events-none select-none"
        >
          <img
            src={backdropSrc}
            alt=""
            aria-hidden="true"
            loading="eager"
            className="w-full h-full object-cover opacity-75 dark:opacity-80"
          />
          {/* Deep radial royal-blue + dark-teal atmospheric light */}
          <div
            className="ambient-drift absolute -top-24 end-[-8%] w-[62vw] max-w-[780px] aspect-square rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(79,109,206,0.22) 0%, rgba(40,127,145,0.12) 38%, transparent 72%)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#080B12]/30 via-[#080B12]/40 to-[var(--bg-canvas)]" />
        </motion.div>

        <div className="relative max-w-7xl w-full mx-auto px-5 sm:px-8 pt-24 pb-16 lg:pt-28 lg:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center min-h-[76svh]">
            {/* Portrait — THE Hero Centerpiece (leads first on mobile!) */}
            <motion.div
              style={reduceMotion ? undefined : { y: portraitY }}
              initial={reduceMotion ? undefined : { opacity: 0, scale: 1.04 }}
              animate={reduceMotion ? undefined : { opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 order-1 lg:order-2 flex items-end justify-center relative"
            >
              {/* Soft backlight behind portrait */}
              <div
                aria-hidden="true"
                className="absolute inset-x-8 bottom-8 top-8 rounded-full blur-3xl opacity-45 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, rgba(79,109,206,0.34) 0%, rgba(40,127,145,0.18) 55%, transparent 75%)',
                }}
              />

              {hasPortrait ? (
                <div className="relative w-full max-w-[460px] lg:max-w-[560px] aspect-[4/5] lg:aspect-[5/6]">
                  <img
                    src={profile.avatar_url!}
                    alt={displayNamePrimary}
                    loading="eager"
                    fetchPriority="high"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top portrait-mask-desktop select-none"
                  />
                  {/* Seamless cinematic bottom fade into #080B12 */}
                  <div className="absolute inset-0 portrait-mask-bottom pointer-events-none" />
                </div>
              ) : (
                /* Architectural dark studio frame awaiting Mohammed's portrait — ZERO fake human image */
                <div className="relative w-full max-w-[400px] lg:max-w-[460px] aspect-[4/5] flex flex-col items-center justify-center p-10 text-center">
                  <div className="absolute inset-0 rounded-[2rem] border border-[#263249]/75 bg-gradient-to-b from-[#151D2D]/55 via-[#0D1220]/45 to-transparent backdrop-blur-[2px]" />
                  <div className="relative space-y-5 flex flex-col items-center">
                    <div className="w-24 h-24 rounded-3xl border border-[#263249] bg-[#0D1220]/90 flex items-center justify-center text-[#638BFF] shadow-xl">
                      <User className="w-10 h-10 opacity-75" strokeWidth={1.5} />
                    </div>
                    <div className="space-y-1.5">
                      <p className="font-display text-lg font-medium text-[#F3F5FA]">
                        {t('مساحة الصورة الشخصية', 'Portrait Showcase')}
                      </p>
                      <p className="text-xs leading-relaxed text-[#9AA6BB] max-w-[240px]">
                        {t(
                          'ارفع صورتك الشخصية من لوحة التحكم لتندمج تلقائياً هنا بأسلوب سينمائي.',
                          'Upload your real portrait in Admin to appear seamlessly blended here.'
                        )}
                      </p>
                    </div>
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#638BFF] hover:text-[#F3F5FA] transition-colors"
                    >
                      <span>{t('رفع الصورة الآن', 'Upload Portrait')}</span>
                      <ArrowUpLeft className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Editorial Typography Column */}
            <div className="lg:col-span-6 order-2 lg:order-1 flex flex-col justify-center space-y-7 text-center lg:text-start items-center lg:items-start">
              {(specialty || headline) && (
                <motion.p
                  initial={reduceMotion ? undefined : { opacity: 0, y: 14 }}
                  animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                  className="text-sm font-medium tracking-wide text-[#638BFF]"
                >
                  {[specialty, headline].filter(Boolean).join(' · ')}
                </motion.p>
              )}

              <motion.div
                initial={reduceMotion ? undefined : { opacity: 0, y: 20 }}
                animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-3"
              >
                <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[4.25rem] leading-[1.1] tracking-tight text-[#F3F5FA]">
                  {displayNamePrimary}
                </h1>
                {displayNameSecondary && (
                  <p className="font-display text-lg sm:text-2xl font-light tracking-wider text-[#9AA6BB]">
                    {displayNameSecondary}
                  </p>
                )}
              </motion.div>

              {shortBio && (
                <motion.p
                  initial={reduceMotion ? undefined : { opacity: 0, y: 16 }}
                  animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
                  className="text-base sm:text-lg leading-[1.8] text-[#B9C4D6] max-w-xl"
                >
                  {shortBio}
                </motion.p>
              )}

              <motion.div
                initial={reduceMotion ? undefined : { opacity: 0, y: 14 }}
                animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.44, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-1"
              >
                <a
                  href={`#${firstSectionId}`}
                  className="btn-shape inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold text-[#F3F5FA] bg-[#4F6DCE] hover:bg-[#638BFF] transition-colors whitespace-nowrap"
                >
                  <span>{t('استكشف الموقع', 'Explore')}</span>
                  <ArrowDown className="w-4 h-4" />
                </a>
                <Link
                  to="/contact"
                  className="btn-shape inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-medium border border-[#263249] bg-[#0D1220]/70 text-[#F3F5FA] hover:border-[#638BFF] transition-colors whitespace-nowrap"
                >
                  <Mail className="w-4 h-4 text-[#638BFF]" />
                  <span>{t('تواصل معي', 'Contact')}</span>
                </Link>
              </motion.div>

              {/* Real available social links only */}
              {socialLinks.length > 0 && (
                <motion.div
                  initial={reduceMotion ? undefined : { opacity: 0 }}
                  animate={reduceMotion ? undefined : { opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.56 }}
                  className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-4 border-t border-[#263249]/70 w-full max-w-md"
                >
                  {socialLinks.slice(0, 6).map((s) => (
                    <a
                      key={s.id}
                      href={getSafeHref(s.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={s.label}
                      className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#263249] bg-[#0D1220]/60 text-[#9AA6BB] hover:text-[#F3F5FA] hover:border-[#638BFF] transition-colors"
                    >
                      {renderPlatformIcon(s.icon_key, 'w-4 h-4')}
                    </a>
                  ))}
                </motion.div>
              )}

              {locationText && (
                <p className="text-xs font-mono-tabular text-[#9AA6BB]/80 pt-1">{locationText}</p>
              )}
            </div>
          </div>
        </div>

        {/* Elegant Scroll Down Cue */}
        <a
          href={`#${firstSectionId}`}
          aria-label={t('النزول للاستكشاف', 'Scroll to explore')}
          className="hidden sm:flex flex-col items-center gap-2 absolute bottom-6 start-1/2 -translate-x-1/2 text-[#9AA6BB] hover:text-[#F3F5FA] transition-colors"
        >
          <span className="text-[11px] font-mono-tabular tracking-widest uppercase">
            {t('اكتشف', 'Scroll')}
          </span>
          <span className="w-[1px] h-9 bg-[#263249] relative overflow-hidden">
            <span className="absolute inset-x-0 top-0 h-5 bg-[#638BFF] scroll-indicator-bar" />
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
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#638BFF] hover:text-[#F3F5FA] transition-colors whitespace-nowrap"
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
                        <p className="text-xs font-mono-tabular tracking-wider text-[#638BFF]">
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
                  <Link to="/social" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#638BFF] hover:text-[#F3F5FA] transition-colors whitespace-nowrap">
                    <span>{t('عرض الكل وQR', 'View all & QR')}</span>
                    <ArrowUpLeft className="w-4 h-4" />
                  </Link>
                }
              />
              {socialLinks.length > 0 ? (
                <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                  {socialLinks.map((item) => (
                    <a
                      key={item.id}
                      href={getSafeHref(item.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group py-5 px-2 sm:px-4 flex items-center justify-between gap-4 hover:bg-[#151D2D]/60 transition-colors"
                    >
                      <div className="flex items-center gap-5 min-w-0">
                        <div className="w-12 h-12 rounded-2xl border border-[#263249] bg-[#151D2D] flex items-center justify-center text-[#9AA6BB] group-hover:text-[#638BFF] group-hover:border-[#638BFF]/60 transition-colors shrink-0">
                          {renderPlatformIcon(item.icon_key, 'w-5 h-5')}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] group-hover:text-[#638BFF] transition-colors truncate">
                            {item.label}
                          </h3>
                          {item.username && (
                            <p className="text-xs font-mono-tabular text-[var(--text-muted)] truncate" dir="ltr">
                              {item.username}
                            </p>
                          )}
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[#F3F5FA] group-hover:-translate-y-0.5 transition-all shrink-0" />
                    </a>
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
                  <Link to="/videos" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#638BFF] hover:text-[#F3F5FA] transition-colors whitespace-nowrap">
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
                      className="group relative rounded-2xl overflow-hidden border border-[#263249] bg-[#0D1220] text-start hover-glow transition-all"
                    >
                      <div className={`relative w-full overflow-hidden ${v.aspect_ratio === '9:16' ? 'aspect-[4/5]' : 'aspect-video'}`}>
                        <ImageWithFallback
                          src={v.resolved_thumbnail_url}
                          alt={v.title}
                          fallbackLabel={v.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#080B12] via-[#080B12]/35 to-transparent" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="w-14 h-14 rounded-full border border-white/25 bg-[#080B12]/65 backdrop-blur-md text-[#F3F5FA] flex items-center justify-center group-hover:bg-[#4F6DCE] group-hover:border-[#638BFF] group-hover:scale-105 transition-all">
                            <Play className="w-5 h-5 ms-0.5 fill-current" />
                          </span>
                        </div>
                        <div className="absolute bottom-0 inset-x-0 p-5 space-y-1">
                          <h3 className="font-display text-base font-semibold text-[#F3F5FA] line-clamp-1">
                            {v.title}
                          </h3>
                          <p className="text-xs text-[#9AA6BB] flex items-center gap-2">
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
                  <Link to="/gallery" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#638BFF] hover:text-[#F3F5FA] transition-colors whitespace-nowrap">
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
                      className={`group relative rounded-2xl overflow-hidden border border-[#263249] hover-glow ${
                        i === 0 && albums.length > 1 ? 'md:col-span-7 aspect-[16/10]' : 'md:col-span-5 aspect-[4/3]'
                      }`}
                    >
                      <ImageWithFallback
                        src={a.cover_url}
                        alt={a.title}
                        fallbackLabel={a.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#080B12]/90 via-[#080B12]/25 to-transparent" />
                      <div className="absolute bottom-0 inset-x-0 p-6 flex items-end justify-between gap-4">
                        <div>
                          <h3 className="font-display text-lg font-bold text-[#F3F5FA]">{a.title}</h3>
                          <p className="text-xs font-mono-tabular text-[#9AA6BB]">
                            {a.images_count || 0} {t('صورة', 'photos')}
                          </p>
                        </div>
                        <ArrowUpLeft className="w-5 h-5 text-[#F3F5FA]/70 group-hover:text-[#638BFF]" />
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
                  <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#638BFF] hover:text-[#F3F5FA] transition-colors whitespace-nowrap">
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
                      <div className="rounded-2xl overflow-hidden border border-[#263249] aspect-[16/10]">
                        <ImageWithFallback
                          src={recentPosts[0].cover_url}
                          alt={recentPosts[0].title}
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                        />
                      </div>
                    )}
                    <div className="space-y-2.5">
                      <p className="text-xs font-mono-tabular text-[#9AA6BB]">
                        {formatDate(recentPosts[0].published_at || recentPosts[0].created_at, lang)} · {recentPosts[0].reading_time_min} {t('دقائق', 'min')}
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] group-hover:text-[#638BFF] transition-colors">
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
                        <p className="text-xs font-mono-tabular text-[#9AA6BB]">
                          {formatDate(post.published_at || post.created_at, lang)}
                        </p>
                        <h4 className="font-display text-lg font-semibold text-[var(--text-primary)] group-hover:text-[#638BFF] transition-colors">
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
                  <Link to="/journey" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#638BFF] hover:text-[#F3F5FA] transition-colors whitespace-nowrap">
                    <span>{t('المسار الكامل', 'Full timeline')}</span>
                    <ArrowUpLeft className="w-4 h-4" />
                  </Link>
                }
              />
              {journey.length > 0 ? (
                <div className="relative border-s border-[#263249] ps-8 space-y-10 ms-2">
                  {journey.slice(0, 5).map((item) => (
                    <div key={item.id} className="relative space-y-1.5">
                      <span className="absolute -start-[37px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#638BFF] ring-4 ring-[var(--bg-canvas)]" />
                      <p className="font-mono-tabular text-xs font-medium text-[#638BFF]">{item.date_label}</p>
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
                    <div key={item.id} className="py-7 sm:px-6 space-y-3 border-[#263249]/60">
                      <div className="text-[#638BFF]">{renderInterestIcon(item.icon_key, 'w-5 h-5')}</div>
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
                  <Link to="/guestbook" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#638BFF] hover:text-[#F3F5FA] transition-colors whitespace-nowrap">
                    <span>{t('اترك رسالة', 'Sign guestbook')}</span>
                    <ArrowUpLeft className="w-4 h-4" />
                  </Link>
                }
              />
              {guestbook.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {guestbook.slice(0, 3).map((g) => (
                    <blockquote key={g.id} className="space-y-4 border-t border-[#263249] pt-5">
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
                    <Link to="/guestbook" className="btn-shape px-6 py-2.5 text-sm font-semibold bg-[#4F6DCE] hover:bg-[#638BFF] text-[#F3F5FA] transition-colors">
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
              <div className="relative overflow-hidden rounded-3xl border border-[#263249] bg-[#0D1220] p-8 sm:p-14 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
                <div
                  aria-hidden="true"
                  className="absolute -top-24 -end-24 w-96 h-96 rounded-full blur-3xl pointer-events-none"
                  style={{ background: 'radial-gradient(circle, rgba(79,109,206,0.22) 0%, transparent 70%)' }}
                />
                <div className="relative md:col-span-8 space-y-5">
                  <p className="font-mono-tabular text-xs tracking-wider text-[#638BFF]">09 · IDENTITY</p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F3F5FA]">{title}</h2>
                  <p className="text-sm sm:text-base text-[#9AA6BB] leading-relaxed max-w-xl">
                    {t(
                      'بطاقة رقمية فاخرة تحمل بياناتك وروابطك ورمز QR جاهز للمشاركة والتنزيل بصيغة PNG وPDF وvCard.',
                      'A sleek digital business card with your profile, links, and downloadable QR in PNG, PDF, and vCard formats.'
                    )}
                  </p>
                  <div className="pt-2">
                    <Link
                      to="/card"
                      className="btn-shape inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold bg-[#4F6DCE] hover:bg-[#638BFF] text-[#F3F5FA] transition-colors"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>{t('فتح البطاقة الرقمية', 'Open Digital Card')}</span>
                    </Link>
                  </div>
                </div>
                <div className="relative md:col-span-4 flex justify-center md:justify-end">
                  <QrCodeBox value={`${window.location.origin}/card`} size={156} fgColor="#080B12" bgColor="#F3F5FA" />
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
                <p className="font-mono-tabular text-xs tracking-wider text-[#638BFF]">10 · CONTACT</p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold text-[var(--text-primary)]">{title}</h2>
                <p className="text-base text-[var(--text-muted)] leading-relaxed">
                  {subtitle || t('تواصل عبر القنوات المباشرة أو أرسل رسالة آمنة.', 'Reach out directly or send a secure message.')}
                </p>
              </div>
              <Link
                to="/contact"
                className="btn-shape inline-flex items-center gap-2 px-8 py-4 text-sm font-semibold bg-[#4F6DCE] hover:bg-[#638BFF] text-[#F3F5FA] transition-colors whitespace-nowrap shrink-0"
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
