import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { Check, Download, FileText, Globe, Mail, Phone, Share2, User, UserPlus } from 'lucide-react';
import { LuxAvatar, LuxCover } from '../components/LuxMedia';
import { useSite } from '../context/SiteContext';
import { getSafeHref } from '../lib/media';
import { renderPlatformIcon } from '../components/IconPicker';
import { QrCodeBox, SectionHeader } from '../components/ui/Primitives';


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
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-14 space-y-10">
      <SectionHeader
        eyebrow="IDENTITY CARD"
        title={t('البطاقة الرقمية', 'Digital Business Card')}
        subtitle={t('بطاقة شخصية فاخرة جاهزة للمشاركة الفورية والتنزيل بصيغة PNG وPDF وvCard.', 'A dark studio identity card ready to share or download as PNG, PDF, or vCard.')}
      />

      {/* Exportable Obsidian Digital Card */}
      <div
        ref={cardRef}
        className="relative overflow-hidden rounded-[2rem] border border-[#2A251D] bg-[#090806] text-[#F5F1E8] p-8 sm:p-12 shadow-[0_30px_80px_-28px_rgba(0,0,0,0.85)]"
      >
<LuxCover src={profile.visibility.showCover ? profile.cover_url : null} intensity="soft" />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -start-24 w-96 h-96 rounded-full blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(140, 107, 58,0.22) 0%, transparent 70%)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#090806]/70 via-[#0E0D0A]/72 to-[#090806]/88 pointer-events-none" />

        <div className="relative grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-6">
            <div className="flex items-center gap-5">
              <LuxAvatar src={profile.visibility.showAvatar ? profile.avatar_url : null} name={namePrimary} className="w-24 h-24 sm:w-28 sm:h-28" />
              <div className="space-y-1 min-w-0">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F1E8] truncate">
                  {namePrimary}
                </h2>
                {nameSecondary && <p className="text-sm text-[#A69C8A] tracking-wide">{nameSecondary}</p>}
                {specialty && <p className="text-sm text-[#D8B878] font-medium pt-0.5">{specialty}</p>}
              </div>
            </div>

            {bio && <p className="text-sm leading-relaxed text-[#CFC5B3] max-w-xl">{bio}</p>}

            {(profile.email || profile.phone || profile.website_url) && (
              <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-xs text-[#CFC5B3] pt-4 border-t border-[#2A251D]">
                {profile.email && (
                  <span className="inline-flex items-center gap-2 font-mono-tabular" dir="ltr">
                    <Mail className="w-3.5 h-3.5 text-[#D8B878]" />
                    {profile.email}
                  </span>
                )}
                {profile.phone && (
                  <span className="inline-flex items-center gap-2 font-mono-tabular" dir="ltr">
                    <Phone className="w-3.5 h-3.5 text-[#D8B878]" />
                    {profile.phone}
                  </span>
                )}
                {profile.website_url && (
                  <span className="inline-flex items-center gap-2 font-mono-tabular" dir="ltr">
                    <Globe className="w-3.5 h-3.5 text-[#D8B878]" />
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15130F]/80 border border-[#2A251D] text-xs text-[#F5F1E8]/90 hover:border-[#D8B878] transition-colors"
                  >
                    {renderPlatformIcon(s.icon_key, 'w-3.5 h-3.5')}
                    <span>{s.label}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-4 flex flex-col items-center gap-3">
            <QrCodeBox value={cardUrl} size={150} fgColor="#090806" bgColor="#F5F1E8" />
            <span className="text-xs font-mono-tabular text-[#A69C8A]">{t('امسح لفتح البطاقة', 'Scan to open')}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={exporting !== null}
          className="btn-shape inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold btn-gold text-[#14110B] disabled:opacity-60 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>{exporting === 'png' ? t('جاري التصدير...', 'Exporting...') : t('تنزيل PNG', 'Download PNG')}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={exporting !== null}
          className="btn-shape inline-flex items-center gap-2 px-6 py-3 text-sm font-medium border border-[#2A251D] bg-[#15130F] text-[#F5F1E8] hover:border-[#D8B878] transition-colors"
        >
          <FileText className="w-4 h-4 text-[#D8B878]" />
          <span>{exporting === 'pdf' ? t('جاري التصدير...', 'Exporting...') : t('تنزيل PDF', 'Download PDF')}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadVCard}
          className="btn-shape inline-flex items-center gap-2 px-6 py-3 text-sm font-medium border border-[#2A251D] bg-[#15130F] text-[#F5F1E8] hover:border-[#D8B878] transition-colors"
        >
          <UserPlus className="w-4 h-4 text-[#D8B878]" />
          <span>{t('حفظ جهة الاتصال', 'Save vCard')}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="btn-shape inline-flex items-center gap-2 px-6 py-3 text-sm font-medium border border-[#2A251D] bg-[#15130F] text-[#F5F1E8] hover:border-[#D8B878] transition-colors"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4 text-[#D8B878]" />}
          <span>{copied ? t('تم النسخ', 'Copied') : t('مشاركة البطاقة', 'Share')}</span>
        </button>
      </div>
    </div>
  );
}
