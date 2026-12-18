import { useState } from 'react';
import { Share2, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SocialCard } from '../components/LuxMedia';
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {socialLinks.map((item) => (
              <SocialCard key={item.id} link={item} openLabel={t('فتح الحساب', 'Open profile')} onQr={setQrItem} />
            ))}
          </div>
        )}
      </MotionReveal>

      {qrItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050403]/85 backdrop-blur-md"
          onClick={() => setQrItem(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#0E0D0A] border border-[#2A251D] p-6 space-y-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-[#F5F1E8]">{qrItem.label}</h3>
              <button
                type="button"
                onClick={() => setQrItem(null)}
                className="w-9 h-9 rounded-full border border-[#2A251D] inline-flex items-center justify-center text-[#A69C8A] hover:text-[#F5F1E8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <QrCodeBox
              value={qrItem.url}
              size={200}
              fgColor="#090806"
              bgColor="#F5F1E8"
              downloadable
              fileName={`qr-${qrItem.platform}`}
            />
            <p className="text-xs font-mono-tabular text-[#A69C8A] break-all" dir="ltr">
              {qrItem.url}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
