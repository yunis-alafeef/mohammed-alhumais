import { Link } from 'react-router-dom';
import { ArrowUpLeft, Globe, Mail, MapPin, Phone, User } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { getSafeHref } from '../lib/media';
import { renderInterestIcon } from '../components/IconPicker';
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
          style={{ background: 'radial-gradient(circle, #4F6DCE 0%, #287F91 50%, transparent 80%)' }}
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
                  <div className="relative rounded-3xl overflow-hidden bg-[#0D1220] border border-[#263249]/80">
                    {profile.avatar_url && profile.visibility.showAvatar ? (
                      <div className="relative aspect-[4/5]">
                        <img
                          src={profile.avatar_url}
                          alt={namePrimary}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0D1220] via-[#0D1220]/45 to-transparent" />
                        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 space-y-1">
                          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F3F5FA]">
                            {namePrimary}
                          </h2>
                          {nameSecondary && (
                            <p className="text-sm font-medium text-[#9AA6BB] tracking-wide" dir="ltr">
                              {nameSecondary}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="p-10 aspect-[4/5] flex flex-col items-center justify-center text-center gap-4 bg-gradient-to-b from-[#111827] to-[#080B12]">
                        <div className="w-20 h-20 rounded-2xl border border-[#263249] bg-[#151D2D] flex items-center justify-center text-[#638BFF]">
                          <User className="w-9 h-9 opacity-75" />
                        </div>
                        <div className="space-y-1">
                          <h2 className="font-display text-2xl font-bold text-[#F3F5FA]">{namePrimary}</h2>
                          {nameSecondary && (
                            <p className="text-sm text-[#9AA6BB]" dir="ltr">
                              {nameSecondary}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Direct Metadata Ledger */}
                  {(specialty || location || profile.email || profile.phone || profile.website_url) && (
                    <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-sm">
                      {specialty && (
                        <div className="py-3.5 flex items-center justify-between gap-4">
                          <span className="text-[var(--text-muted)]">{t('التخصص', 'Discipline')}</span>
                          <span className="font-medium text-[#638BFF] text-end">{specialty}</span>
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
                          className="py-3.5 flex items-center justify-between gap-4 group hover:text-[#638BFF] transition-colors"
                        >
                          <span className="text-[var(--text-muted)] inline-flex items-center gap-2">
                            <Mail className="w-4 h-4 opacity-70" />
                            <span>{t('البريد', 'Email')}</span>
                          </span>
                          <span dir="ltr" className="truncate text-[var(--text-primary)] group-hover:text-[#638BFF] transition-colors">
                            {profile.email}
                          </span>
                        </a>
                      )}
                      {profile.phone && (
                        <a
                          href={`tel:${profile.phone}`}
                          className="py-3.5 flex items-center justify-between gap-4 group hover:text-[#638BFF] transition-colors"
                        >
                          <span className="text-[var(--text-muted)] inline-flex items-center gap-2">
                            <Phone className="w-4 h-4 opacity-70" />
                            <span>{t('الهاتف', 'Phone')}</span>
                          </span>
                          <span dir="ltr" className="font-mono-tabular text-[var(--text-primary)] group-hover:text-[#638BFF] transition-colors">
                            {profile.phone}
                          </span>
                        </a>
                      )}
                      {profile.website_url && (
                        <a
                          href={getSafeHref(profile.website_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-3.5 flex items-center justify-between gap-4 group hover:text-[#638BFF] transition-colors"
                        >
                          <span className="text-[var(--text-muted)] inline-flex items-center gap-2">
                            <Globe className="w-4 h-4 opacity-70" />
                            <span>{t('الموقع الإلكتروني', 'Website')}</span>
                          </span>
                          <span dir="ltr" className="truncate text-[var(--text-primary)] group-hover:text-[#638BFF] transition-colors">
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
                    <div className="rounded-3xl overflow-hidden border border-[#263249] aspect-[21/9] bg-[#0D1220]">
                      <img
                        src={profile.cover_url}
                        alt={namePrimary}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {bio && (
                    <div className="space-y-4">
                      <p className="font-mono-tabular text-xs tracking-wider text-[#638BFF]">
                        {t('السيرة الذاتية', 'BIOGRAPHY')}
                      </p>
                      <p className="text-lg sm:text-xl leading-[1.95] text-[var(--text-primary)]/92 font-light whitespace-pre-wrap">
                        {bio}
                      </p>
                    </div>
                  )}

                  {profile.skills.length > 0 && (
                    <div className="pt-8 border-t border-[var(--border-subtle)] space-y-5">
                      <p className="font-mono-tabular text-xs tracking-wider text-[#638BFF]">
                        {t('المهارات والخبرات', 'CAPABILITIES & SKILLS')}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-0 divide-y divide-[var(--border-subtle)] sm:divide-y-0">
                        {profile.skills.map((skill, idx) => (
                          <div
                            key={`${skill}-${idx}`}
                            className="py-3.5 sm:border-b sm:border-[var(--border-subtle)] flex items-baseline gap-4"
                          >
                            <span className="font-mono-tabular text-xs text-[#638BFF]/80">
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
                      <p className="font-mono-tabular text-xs tracking-wider text-[#638BFF]">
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
                      className="btn-shape inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-[#F3F5FA] bg-[#4F6DCE] hover:bg-[#638BFF] transition-colors shadow-[0_14px_34px_-12px_rgba(79,109,206,0.55)]"
                    >
                      <Mail className="w-4 h-4" />
                      <span>{t('تواصل معي', 'Start a Conversation')}</span>
                    </Link>
                    <Link
                      to="/card"
                      className="btn-shape inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium border border-[#263249] text-[var(--text-primary)] hover:border-[#638BFF] transition-colors"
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
        <section className="py-20 bg-[#0D1220] dark:bg-[#0D1220] border-t border-[var(--border-subtle)]">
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
                    <div className="w-11 h-11 rounded-xl border border-[#263249] bg-[#151D2D] text-[#638BFF] flex items-center justify-center shrink-0 group-hover:border-[#638BFF]/60 transition-colors">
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
