import { useState } from 'react';
import { ExternalLink, QrCode, Share2, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { getSafeHref } from '../lib/media';
import { renderPlatformIcon } from '../components/IconPicker';
import { EmptyState, MotionReveal, QrCodeBox, SectionHeader } from '../components/ui/Primitives';
import type { SocialLink } from '../types/site';

export function SocialPage() {
  const { site, t } = useSite();
  const [qrItem, setQrItem] = useState<SocialLink | null>(null);

  if (!site) return null;
  const { socialLinks } = site;

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14">
      <MotionReveal>
        <SectionHeader
          eyebrow="PRESENCE"
          title={t('الحسابات الاجتماعية', 'Social Media')}
          subtitle={t('جميع الحسابات الرسمية وروابط التواصل المباشرة مع رموز QR جاهزة للمشاركة.', 'Official profiles and direct links with downloadable QR codes.')}
        />

        {socialLinks.length === 0 ? (
          <EmptyState
            icon={<Share2 className="w-6 h-6" />}
            title={t('لا توجد حسابات مضافة حتى الآن', 'No social accounts yet')}
            description={t('أضف حساباتك الاجتماعية أو منصات مخصصة مع رموز QR من لوحة التحكم.', 'Add your social profiles or custom links in Admin.')}
          />
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {socialLinks.map((item) => (
              <div
                key={item.id}
                className="group py-6 px-3 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5 hover:bg-[#151D2D]/55 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-5 min-w-0">
                  <div className="w-14 h-14 rounded-2xl border border-[#263249] bg-[#151D2D] flex items-center justify-center text-[#9AA6BB] group-hover:text-[#638BFF] group-hover:border-[#638BFF]/60 transition-colors shrink-0">
                    {renderPlatformIcon(item.icon_key, 'w-6 h-6')}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">{item.label}</h3>
                    {item.username && (
                      <p className="text-sm font-mono-tabular text-[#638BFF]" dir="ltr">
                        {item.username}
                      </p>
                    )}
                    {item.description && (
                      <p className="text-sm text-[var(--text-muted)] line-clamp-2">{item.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {item.show_qr && (
                    <button
                      type="button"
                      onClick={() => setQrItem(item)}
                      className="btn-shape inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border border-[#263249] bg-[#0D1220] text-[#F3F5FA] hover:border-[#638BFF] transition-colors"
                    >
                      <QrCode className="w-4 h-4 text-[#638BFF]" />
                      <span>QR</span>
                    </button>
                  )}
                  <a
                    href={getSafeHref(item.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-shape inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#4F6DCE] hover:bg-[#638BFF] text-[#F3F5FA] transition-colors whitespace-nowrap"
                  >
                    <span>{t('فتح الحساب', 'Open')}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </MotionReveal>

      {qrItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05070C]/85 backdrop-blur-md"
          onClick={() => setQrItem(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#0D1220] border border-[#263249] p-6 space-y-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-[#F3F5FA]">{qrItem.label}</h3>
              <button
                type="button"
                onClick={() => setQrItem(null)}
                className="w-9 h-9 rounded-full border border-[#263249] inline-flex items-center justify-center text-[#9AA6BB] hover:text-[#F3F5FA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <QrCodeBox
              value={qrItem.url}
              size={200}
              fgColor="#080B12"
              bgColor="#F3F5FA"
              downloadable
              fileName={`qr-${qrItem.platform}`}
            />
            <p className="text-xs font-mono-tabular text-[#9AA6BB] break-all" dir="ltr">
              {qrItem.url}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
