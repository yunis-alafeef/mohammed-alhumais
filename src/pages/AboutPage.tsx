import { Link } from 'react-router-dom';
import { ArrowUpLeft, Globe, Mail, MapPin, Phone, User } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { getSafeHref } from '../lib/media';
import { renderInterestIcon } from '../components/IconPicker';
import { LuxPortrait } from '../components/LuxMedia';
import { EmptyState, MotionReveal, SectionHeader } from '../components/ui/Primitives';

export function AboutPage() {
  const { site, lang, t } = useSite();
  if (!site) return null;

  const { profile, interests } = site;
  const namePrimary = lang === 'ar' ? profile.name_ar : profile.name_en || profile.name_ar;
  const nameSecondary = lang === 'ar' ? profile.name_en : profile.name_ar;
  const bio = lang === 'ar' ? profile.bio_ar : profile.bio_en || profile.bio_ar;
  const specialty = lang === 'ar' ? profile.specialty_ar : profile.specialty_en || profile.specialty_ar;
  const location = lang === 'ar' ? profile.location_ar : profile.location_en || profile.location_ar;

  const hasDetails = Boolean(
    bio ||
      specialty ||
      location ||
      profile.email ||
      profile.phone ||
      profile.website_url ||
      profile.skills.length ||
      profile.extra_info.length
  );

  return (
    <div className="min-h-screen">
      {/* Editorial Monograph Header & Profile */}
      <section className="relative overflow-hidden py-16 md:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 start-1/4 w-[38rem] h-[26rem] rounded-full opacity-25 blur-[120px]"
          style={{ background: 'radial-gradient(circle, #C9A45C 0%, #8C6B3A 50%, transparent 80%)' }}
        />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <MotionReveal>
            <SectionHeader
              eyebrow="01 / PROFILE"
              title={t('نبذة عني', 'About Me')}
              subtitle={t(
                'التعريف الشخصي، المسار المهني، المهارات، والبيانات العامة المعتمدة.',
                'Personal monograph, discipline, skills, and verified public details.'
              )}
            />

            {!hasDetails && !profile.avatar_url ? (
              <EmptyState
                icon={<User className="w-6 h-6" />}
                title={t('لم تتم إضافة المعلومات الشخصية بعد', 'Personal profile details are empty')}
                description={t(
                  'يمكن لصاحب الموقع إضافة السيرة الذاتية، التخصص، المهارات، الصورة الشخصية، والبيانات الاختيارية من لوحة التحكم.',
                  'The owner can add biography, specialty, skills, portrait, and optional public fields inside the Admin Dashboard.'
                )}
              />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                {/* Portrait Column */}
                <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
                  <div className="pt-4 pb-10">
                    <LuxPortrait
                      size="md"
                      src={profile.visibility.showAvatar ? profile.avatar_url : null}
                      name={namePrimary}
                      caption={nameSecondary || undefined}
                    />
                  </div>

                  {/* Direct Metadata Ledger */}
                  {(specialty || location || profile.email || profile.phone || profile.website_url) && (
                    <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-sm">
                      {specialty && (
                        <div className="py-3.5 flex items-center justify-between gap-4">
                          <span className="text-[var(--text-muted)]">{t('التخصص', 'Discipline')}</span>
                          <span className="font-medium text-[#D8B878] text-end">{specialty}</span>
                        </div>
                      )}
                      {location && (
                        <div className="py-3.5 flex items-center justify-between gap-4">
                          <span className="text-[var(--text-muted)] inline-flex items-center gap-2">
                            <MapPin className="w-4 h-4 opacity-70" />
                            <span>{t('الموقع', 'Location')}</span>
                          </span>
                          <span className="text-[var(--text-primary)]">{location}</span>
                        </div>
                      )}
                      {profile.email && (
                        <a
                          href={`mailto:${profile.email}`}
                          className="py-3.5 flex items-center justify-between gap-4 group hover:text-[#D8B878] transition-colors"
                        >
                          <span className="text-[var(--text-muted)] inline-flex items-center gap-2">
                            <Mail className="w-4 h-4 opacity-70" />
                            <span>{t('البريد', 'Email')}</span>
                          </span>
                          <span dir="ltr" className="truncate text-[var(--text-primary)] group-hover:text-[#D8B878] transition-colors">
                            {profile.email}
                          </span>
                        </a>
                      )}
                      {profile.phone && (
                        <a
                          href={`tel:${profile.phone}`}
                          className="py-3.5 flex items-center justify-between gap-4 group hover:text-[#D8B878] transition-colors"
                        >
                          <span className="text-[var(--text-muted)] inline-flex items-center gap-2">
                            <Phone className="w-4 h-4 opacity-70" />
                            <span>{t('الهاتف', 'Phone')}</span>
                          </span>
                          <span dir="ltr" className="font-mono-tabular text-[var(--text-primary)] group-hover:text-[#D8B878] transition-colors">
                            {profile.phone}
                          </span>
                        </a>
                      )}
                      {profile.website_url && (
                        <a
                          href={getSafeHref(profile.website_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-3.5 flex items-center justify-between gap-4 group hover:text-[#D8B878] transition-colors"
                        >
                          <span className="text-[var(--text-muted)] inline-flex items-center gap-2">
                            <Globe className="w-4 h-4 opacity-70" />
                            <span>{t('الموقع الإلكتروني', 'Website')}</span>
                          </span>
                          <span dir="ltr" className="truncate text-[var(--text-primary)] group-hover:text-[#D8B878] transition-colors">
                            {profile.website_url.replace(/^https?:\/\//, '')}
                          </span>
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {/* Narrative Column */}
                <div className="lg:col-span-7 space-y-12">
                  {profile.cover_url && profile.visibility.showCover && (
                    <div className="relative gold-ring rounded-[2rem] overflow-hidden aspect-[16/9] sm:aspect-[21/9] bg-[#0E0D0A] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)]">
                      <img
                        src={profile.cover_url}
                        alt={namePrimary}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover cover-grade"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#090806]/85 via-[#090806]/15 to-transparent" />
                      <div className="absolute inset-0 lux-vignette opacity-70" />
                      <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 flex items-end justify-between gap-4">
                        <div>
                          <p className="font-serif-latin italic text-sm tracking-[0.2em] text-[#D8B878]">{nameSecondary}</p>
                          <p className="font-display text-xl sm:text-2xl font-bold text-[#F5F1E8]">{namePrimary}</p>
                        </div>
                        <span className="hidden sm:block w-24 gold-hairline" />
                      </div>
                    </div>
                  )}

                  {bio && (
                    <div className="space-y-4">
                      <p className="font-mono-tabular text-xs tracking-wider text-[#D8B878]">
                        {t('السيرة الذاتية', 'BIOGRAPHY')}
                      </p>
                      <p className="text-lg sm:text-xl leading-[1.95] text-[var(--text-primary)]/92 font-light whitespace-pre-wrap">
                        {bio}
                      </p>
                    </div>
                  )}

                  {profile.skills.length > 0 && (
                    <div className="pt-8 border-t border-[var(--border-subtle)] space-y-5">
                      <p className="font-mono-tabular text-xs tracking-wider text-[#D8B878]">
                        {t('المهارات والخبرات', 'CAPABILITIES & SKILLS')}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-0 divide-y divide-[var(--border-subtle)] sm:divide-y-0">
                        {profile.skills.map((skill, idx) => (
                          <div
                            key={`${skill}-${idx}`}
                            className="py-3.5 sm:border-b sm:border-[var(--border-subtle)] flex items-baseline gap-4"
                          >
                            <span className="font-mono-tabular text-xs text-[#D8B878]/80">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="text-base font-medium text-[var(--text-primary)]">{skill}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {profile.extra_info.length > 0 && (
                    <div className="pt-8 border-t border-[var(--border-subtle)] space-y-5">
                      <p className="font-mono-tabular text-xs tracking-wider text-[#D8B878]">
                        {t('معلومات إضافية', 'ADDITIONAL DETAILS')}
                      </p>
                      <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                        {profile.extra_info.map((info) => (
                          <div
                            key={info.id}
                            className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                          >
                            <span className="text-[var(--text-muted)]">
                              {lang === 'ar' ? info.label_ar : info.label_en || info.label_ar}
                            </span>
                            <span className="font-medium text-[var(--text-primary)]">{info.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-4 flex flex-wrap items-center gap-4">
                    <Link
                      to="/contact"
                      className="btn-shape inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-[#14110B] btn-gold transition-colors shadow-[0_14px_34px_-12px_rgba(201, 164, 92,0.55)]"
                    >
                      <Mail className="w-4 h-4" />
                      <span>{t('تواصل معي', 'Start a Conversation')}</span>
                    </Link>
                    <Link
                      to="/card"
                      className="btn-shape inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium border border-[#2A251D] text-[var(--text-primary)] hover:border-[#D8B878] transition-colors"
                    >
                      <span>{t('البطاقة الرقمية', 'Digital Card')}</span>
                      <ArrowUpLeft className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </MotionReveal>
        </div>
      </section>

      {/* Interests Open Editorial Band */}
      {interests.length > 0 && (
        <section className="py-20 bg-[#0E0D0A] dark:bg-[#0E0D0A] border-t border-[var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
            <MotionReveal>
              <SectionHeader
                eyebrow="02 / INTERESTS"
                title={t('الاهتمامات والهوايات', 'Interests & Focus')}
                subtitle={t('المجالات التي أتابعها وأشغف بها.', 'Areas and disciplines I actively explore.')}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
                {interests.map((item) => (
                  <div
                    key={item.id}
                    className="group pb-8 border-b border-[var(--border-subtle)] flex items-start gap-4"
                  >
                    <div className="w-11 h-11 rounded-xl border border-[#2A251D] bg-[#15130F] text-[#D8B878] flex items-center justify-center shrink-0 group-hover:border-[#D8B878]/60 transition-colors">
                      {renderInterestIcon(item.icon_key)}
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </MotionReveal>
          </div>
        </section>
      )}
    </div>
  );
}
