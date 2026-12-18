import { Link } from 'react-router-dom';
import { Compass, Globe, Mail, MapPin, Phone, User } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { getCardClass, getSafeHref } from '../lib/media';
import { renderInterestIcon } from '../components/IconPicker';
import { EmptyState, MotionReveal, SectionHeader } from '../components/ui/Primitives';

export function AboutPage() {
  const { site, lang, t } = useSite();
  if (!site) return null;

  const { profile, interests, settings } = site;
  const cardCls = getCardClass(settings.card_style);
  const namePrimary = lang === 'ar' ? profile.name_ar : profile.name_en || profile.name_ar;
  const nameSecondary = lang === 'ar' ? profile.name_en : profile.name_ar;
  const bio = lang === 'ar' ? profile.bio_ar : profile.bio_en || profile.bio_ar;
  const specialty = lang === 'ar' ? profile.specialty_ar : profile.specialty_en || profile.specialty_ar;
  const location = lang === 'ar' ? profile.location_ar : profile.location_en || profile.location_ar;

  const hasDetails = Boolean(bio || specialty || location || profile.email || profile.phone || profile.website_url || profile.skills.length || profile.extra_info.length);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <MotionReveal>
        <SectionHeader
          title={t('نبذة عني', 'About Me')}
          subtitle={t('التعريف الشخصي والتخصص والمهارات والمعلومات العامة.', 'Personal overview, discipline, skills, and public details.')}
        />

        {!hasDetails ? (
          <EmptyState
            icon={<User className="w-6 h-6" />}
            title={t('لم تتم إضافة المعلومات الشخصية بعد', 'Personal profile details are empty')}
            description={t('يمكن لصاحب الموقع إضافة السيرة الذاتية، التخصص، المهارات، الصورة الشخصية، والبيانات الاختيارية من لوحة التحكم.', 'The owner can add biography, specialty, skills, portrait, and optional public fields inside the Admin Dashboard.')}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-5">
              <div className={`${cardCls} rounded-3xl overflow-hidden`}>
                {profile.avatar_url && profile.visibility.showAvatar ? (
                  <img
                    src={profile.avatar_url}
                    alt={namePrimary}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-square object-cover"
                  />
                ) : (
                  <div className="w-full aspect-square flex items-center justify-center bg-[#EEF1F9] dark:bg-[#1B2347] text-[#536DFE] dark:text-[#A9A7FF]">
                    <User className="w-16 h-16 opacity-60" />
                  </div>
                )}
                <div className="p-6 space-y-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">{namePrimary}</h2>
                    {nameSecondary && <p className="text-sm text-[var(--text-muted)]">{nameSecondary}</p>}
                  </div>
                  {specialty && (
                    <p className="text-sm font-medium text-[#536DFE] dark:text-[#65D6E8]">{specialty}</p>
                  )}
                  <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5 text-sm text-[var(--text-secondary)]">
                    {location && (
                      <div className="flex items-center gap-2.5">
                        <MapPin className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                        <span>{location}</span>
                      </div>
                    )}
                    {profile.email && (
                      <a href={`mailto:${profile.email}`} className="flex items-center gap-2.5 hover:text-[var(--brand-primary)]">
                        <Mail className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                        <span dir="ltr" className="truncate">{profile.email}</span>
                      </a>
                    )}
                    {profile.phone && (
                      <a href={`tel:${profile.phone}`} className="flex items-center gap-2.5 hover:text-[var(--brand-primary)]">
                        <Phone className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                        <span dir="ltr">{profile.phone}</span>
                      </a>
                    )}
                    {profile.website_url && (
                      <a href={getSafeHref(profile.website_url)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-[var(--brand-primary)]">
                        <Globe className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                        <span dir="ltr" className="truncate">{profile.website_url}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-6">
              {profile.cover_url && profile.visibility.showCover && (
                <div className="rounded-3xl overflow-hidden border border-[var(--border-subtle)] aspect-[21/9]">
                  <img src={profile.cover_url} alt={namePrimary} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
              )}

              {bio && (
                <div className={`${cardCls} rounded-2xl p-6 sm:p-8 space-y-3`}>
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">{t('السيرة والنبذة', 'Biography')}</h3>
                  <p className="text-base leading-8 text-[var(--text-secondary)] whitespace-pre-wrap">{bio}</p>
                </div>
              )}

              {profile.skills.length > 0 && (
                <div className={`${cardCls} rounded-2xl p-6 sm:p-8 space-y-3`}>
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">{t('المهارات والخبرات', 'Skills')}</h3>
                  <p className="text-base leading-8 text-[var(--text-secondary)]">
                    {profile.skills.join('  ·  ')}
                  </p>
                </div>
              )}

              {profile.extra_info.length > 0 && (
                <div className={`${cardCls} rounded-2xl p-6 sm:p-8 space-y-3`}>
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">{t('معلومات إضافية', 'Additional Details')}</h3>
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {profile.extra_info.map((info) => (
                      <div key={info.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                        <span className="text-[var(--text-muted)]">{lang === 'ar' ? info.label_ar : info.label_en || info.label_ar}</span>
                        <span className="font-medium text-[var(--text-primary)]">{info.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2">
                <Link
                  to="/contact"
                  className="btn-shape inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  <Mail className="w-4 h-4" />
                  <span>{t('تواصل معي', 'Contact Me')}</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </MotionReveal>

      {interests.length > 0 && (
        <MotionReveal className="space-y-6">
          <SectionHeader
            title={t('الاهتمامات والهوايات', 'Interests')}
            subtitle={t('المجالات التي أتابعها وأشغف بها.', 'Areas and topics I actively explore.')}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {interests.map((item) => (
              <div key={item.id} className={`${cardCls} rounded-2xl p-5 space-y-2.5`}>
                <div className="w-10 h-10 rounded-xl bg-[#536DFE]/10 text-[#536DFE] dark:text-[#65D6E8] flex items-center justify-center">
                  {renderInterestIcon(item.icon_key)}
                </div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{item.title}</h3>
                {item.description && <p className="text-sm text-[var(--text-secondary)]">{item.description}</p>}
              </div>
            ))}
          </div>
        </MotionReveal>
      )}
    </div>
  );
}
