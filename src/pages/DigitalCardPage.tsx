import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { Check, Download, FileText, Globe, Mail, Phone, Share2, User, UserPlus } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { getSafeHref } from '../lib/media';
import { renderPlatformIcon } from '../components/IconPicker';
import { QrCodeBox, SectionHeader } from '../components/ui/Primitives';

const CARD_TEXTURE = '/src/assets/images/card_emblem_bg_1797627364976.jpg';

export function DigitalCardPage() {
  const { site, lang, t } = useSite();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [exporting, setExporting] = useState<'png' | 'pdf' | null>(null);
  const [copied, setCopied] = useState(false);

  if (!site) return null;
  const { profile, socialLinks } = site;
  const cardUrl = `${window.location.origin}/card`;
  const namePrimary = lang === 'ar' ? profile.name_ar : profile.name_en || profile.name_ar;
  const nameSecondary = lang === 'ar' ? profile.name_en : profile.name_ar;
  const specialty = lang === 'ar' ? profile.specialty_ar : profile.specialty_en || profile.specialty_ar;
  const bio = lang === 'ar' ? profile.short_bio_ar : profile.short_bio_en || profile.short_bio_ar;

  const handleDownloadPng = async () => {
    if (!cardRef.current) return;
    setExporting('png');
    try {
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2.5, cacheBust: true });
      const link = document.createElement('a');
      link.download = 'mohammed-alhumaisi-card.png';
      link.href = dataUrl;
      link.click();
    } catch {
      // Ignore export error
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (!cardRef.current) return;
    setExporting('pdf');
    try {
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2.5, cacheBust: true });
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = reject;
        img.src = dataUrl;
      });
      const pdf = new jsPDF({
        orientation: img.width >= img.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [img.width / 2, img.height / 2],
      });
      pdf.addImage(dataUrl, 'PNG', 0, 0, img.width / 2, img.height / 2);
      pdf.save('mohammed-alhumaisi-card.pdf');
    } catch {
      // Ignore export error
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadVCard = () => {
    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${profile.name_en || profile.name_ar}`,
      `N:${profile.name_ar};;;`,
      specialty ? `TITLE:${specialty}` : '',
      profile.email ? `EMAIL:${profile.email}` : '',
      profile.phone ? `TEL:${profile.phone}` : '',
      `URL:${profile.website_url || window.location.origin}`,
      bio ? `NOTE:${bio.replace(/\r?\n/g, ' ')}` : '',
      'END:VCARD',
    ].filter(Boolean);

    const blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = 'mohammed-alhumaisi.vcf';
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: namePrimary,
          text: specialty || bio || namePrimary,
          url: cardUrl,
        });
        return;
      } catch {
        // Fallback copy
      }
    }
    try {
      await navigator.clipboard.writeText(cardUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <SectionHeader
        title={t('البطاقة الرقمية', 'Digital Business Card')}
        subtitle={t('بطاقة تعريفية جاهزة للمشاركة الفورية أو التنزيل بصيغة PNG وPDF وvCard.', 'A personal card ready to share or download as PNG, PDF, or vCard.')}
      />

      {/* Exportable Card Container */}
      <div
        ref={cardRef}
        className="relative overflow-hidden rounded-3xl border border-[#A9A7FF]/25 bg-[#171B3A] text-[#F4F6FF] p-8 sm:p-10 shadow-2xl"
      >
        <img
          src={CARD_TEXTURE}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#171B3A]/92 via-[#202B55]/85 to-[#171B3A]/95 pointer-events-none" />

        <div className="relative grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#A9A7FF]/30 bg-[#202B55] shrink-0 flex items-center justify-center">
                {profile.avatar_url && profile.visibility.showAvatar ? (
                  <img
                    src={profile.avatar_url}
                    alt={namePrimary}
                    className="w-full h-full object-cover"
                    crossOrigin="anonymous"
                  />
                ) : (
                  <User className="w-9 h-9 text-[#A9A7FF]" />
                )}
              </div>
              <div className="space-y-1 min-w-0">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white truncate">{namePrimary}</h2>
                {nameSecondary && <p className="text-sm text-[#A9A7FF]">{nameSecondary}</p>}
                {specialty && <p className="text-sm text-[#65D6E8] font-medium pt-0.5">{specialty}</p>}
              </div>
            </div>

            {bio && <p className="text-sm leading-relaxed text-[#CBD1EC] max-w-xl">{bio}</p>}

            {(profile.email || profile.phone || profile.website_url) && (
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#CBD1EC] pt-2 border-t border-[#A9A7FF]/15">
                {profile.email && (
                  <span className="inline-flex items-center gap-1.5" dir="ltr">
                    <Mail className="w-3.5 h-3.5 text-[#65D6E8]" />
                    {profile.email}
                  </span>
                )}
                {profile.phone && (
                  <span className="inline-flex items-center gap-1.5" dir="ltr">
                    <Phone className="w-3.5 h-3.5 text-[#65D6E8]" />
                    {profile.phone}
                  </span>
                )}
                {profile.website_url && (
                  <span className="inline-flex items-center gap-1.5" dir="ltr">
                    <Globe className="w-3.5 h-3.5 text-[#65D6E8]" />
                    {profile.website_url}
                  </span>
                )}
              </div>
            )}

            {socialLinks.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {socialLinks.slice(0, 6).map((s) => (
                  <a
                    key={s.id}
                    href={getSafeHref(s.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 border border-white/12 text-xs text-white/90 hover:bg-white/14"
                  >
                    {renderPlatformIcon(s.icon_key, 'w-3.5 h-3.5')}
                    <span>{s.label}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-4 flex flex-col items-center gap-2.5">
            <QrCodeBox value={cardUrl} size={146} fgColor="#171B3A" bgColor="#FFFFFF" />
            <span className="text-xs text-[#A9A7FF]/90">{t('امسح الرمز لحفظ البطاقة', 'Scan to open card')}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={exporting !== null}
          className="btn-shape inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Download className="w-4 h-4" />
          <span>{exporting === 'png' ? t('جاري التصدير...', 'Exporting...') : t('تنزيل PNG', 'Download PNG')}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={exporting !== null}
          className="btn-shape inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
        >
          <FileText className="w-4 h-4" />
          <span>{exporting === 'pdf' ? t('جاري التصدير...', 'Exporting...') : t('تنزيل PDF', 'Download PDF')}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadVCard}
          className="btn-shape inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
        >
          <UserPlus className="w-4 h-4" />
          <span>{t('حفظ جهة الاتصال', 'Save vCard')}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="btn-shape inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
          <span>{copied ? t('تم نسخ الرابط', 'Link Copied') : t('مشاركة البطاقة', 'Share Card')}</span>
        </button>
      </div>
    </div>
  );
}
