import { useState } from 'react';
import { ExternalLink, QrCode, Share2, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { getCardClass, getSafeHref } from '../lib/media';
import { renderPlatformIcon } from '../components/IconPicker';
import { EmptyState, MotionReveal, QrCodeBox, SectionHeader } from '../components/ui/Primitives';
import type { SocialLink } from '../types/site';

export function SocialPage() {
  const { site, t } = useSite();
  const [qrItem, setQrItem] = useState<SocialLink | null>(null);

  if (!site) return null;
  const { socialLinks, settings } = site;
  const cardCls = getCardClass(settings.card_style);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <MotionReveal>
        <SectionHeader
          title={t('الحسابات الاجتماعية', 'Social Media')}
          subtitle={t('جميع الحسابات الرسمية وروابط التواصل المباشرة في مكان واحد.', 'All official profiles and direct links in one place.')}
        />

        {socialLinks.length === 0 ? (
          <EmptyState
            icon={<Share2 className="w-6 h-6" />}
            title={t('لا توجد حسابات مضافة حتى الآن', 'No social accounts added yet')}
            description={t('أضف حساباتك الاجتماعية (Instagram، TikTok، YouTube، X، LinkedIn وغيرها) أو منصات مخصصة مع رموز QR من لوحة التحكم.', 'Add your social profiles or custom links with QR codes inside the Admin Dashboard.')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {socialLinks.map((item) => (
              <div key={item.id} className={`${cardCls} rounded-2xl p-6 flex flex-col justify-between gap-5`}>
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#536DFE]/10 dark:bg-[#A9A7FF]/12 text-[#536DFE] dark:text-[#A9A7FF]">
                      {renderPlatformIcon(item.icon_key, 'w-6 h-6')}
                    </div>
                    {item.show_qr && (
                      <button
                        type="button"
                        onClick={() => setQrItem(item)}
                        aria-label={t('عرض رمز QR', 'Show QR Code')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>QR</span>
                      </button>
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">{item.label}</h3>
                    {item.username && (
                      <p className="text-sm font-mono-tabular text-[#536DFE] dark:text-[#65D6E8]" dir="ltr">
                        {item.username}
                      </p>
                    )}
                  </div>
                  {item.description && (
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{item.description}</p>
                  )}
                </div>

                <a
                  href={getSafeHref(item.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-shape inline-flex items-center justify-center gap-2 w-full py-2.5 text-sm font-semibold text-white hover:opacity-92 transition-opacity"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  <span>{t('فتح الحساب', 'Open Profile')}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        )}
      </MotionReveal>

      {qrItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setQrItem(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-5 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[var(--text-primary)]">{qrItem.label}</h3>
              <button
                type="button"
                onClick={() => setQrItem(null)}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center hover:bg-[var(--bg-surface-muted)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <QrCodeBox
              value={qrItem.url}
              size={200}
              downloadable
              fileName={`qr-${qrItem.platform}`}
            />
            <p className="text-xs font-mono-tabular text-[var(--text-muted)] break-all" dir="ltr">
              {qrItem.url}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
