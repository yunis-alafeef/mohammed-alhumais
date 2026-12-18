import { useState } from 'react';
import { getPlatformBrand } from './BrandIcons';
import { renderPlatformIcon } from './IconPicker';
import { getSafeHref } from '../lib/media';
import { BRAND_MONOGRAM_AR } from '../lib/brand';
import type { SocialLink } from '../types/site';

/** Cinematic full-bleed cover: graded photo + gold atmosphere, or pure CSS backdrop. */
export function LuxCover({
  src,
  className = '',
  intensity = 'strong',
}: {
  src?: string | null;
  className?: string;
  intensity?: 'soft' | 'strong';
}) {
  const [failed, setFailed] = useState(false);
  const showPhoto = Boolean(src) && !failed;
  return (
    <div aria-hidden="true" className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`}>
      <div className="absolute inset-0 lux-backdrop" />
      {showPhoto && (
        <img
          src={src!}
          alt=""
          loading="eager"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center cover-grade scale-[1.03]"
        />
      )}
      {/* warm gold light leak */}
      <div
        className="ambient-drift absolute -top-32 end-[-10%] w-[70vw] max-w-[900px] aspect-square rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(216,184,120,0.20) 0%, rgba(140,107,58,0.08) 40%, transparent 70%)' }}
      />
      {/* legibility gradients */}
      <div
        className={`absolute inset-0 ${
          intensity === 'strong'
            ? 'bg-gradient-to-b from-[#090806]/55 via-[#090806]/45 to-[var(--bg-canvas)]'
            : 'bg-gradient-to-b from-[#090806]/25 via-transparent to-[#090806]/80'
        }`}
      />
      <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-[#090806]/60 rtl:bg-gradient-to-r" />
      <div className="absolute inset-0 lux-vignette" />
    </div>
  );
}

/** Arch-framed portrait with gold hairline ring, offset frame and nameplate. */
export function LuxPortrait({
  src,
  name,
  caption,
  size = 'lg',
  showFrame = true,
}: {
  src?: string | null;
  name: string;
  caption?: string;
  size?: 'md' | 'lg';
  showFrame?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const hasImg = Boolean(src) && !failed;
  const width = size === 'lg' ? 'w-[78vw] max-w-[400px] lg:max-w-[440px]' : 'w-full max-w-[360px]';

  return (
    <div className={`relative ${width} mx-auto`}>
      {/* halo */}
      <div className="absolute -inset-10 portrait-glow blur-2xl opacity-80" aria-hidden="true" />
      {/* offset architectural frame */}
      {showFrame && (
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-x-3 translate-y-3 rtl:-translate-x-3 portrait-arch border border-[#D8B878]/25"
        />
      )}
      <div className="relative gold-ring portrait-arch overflow-hidden aspect-[4/5] bg-[#0E0D0A] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]">
        {hasImg ? (
          <>
            <img
              src={src!}
              alt={name}
              loading="eager"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-[50%_22%]"
            />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#090806]/90 via-[#090806]/30 to-transparent" />
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_50%_35%,#1B1711_0%,#0B0A08_70%)]">
            <span className="font-display text-[7rem] leading-none font-bold text-gold-gradient select-none">
              {BRAND_MONOGRAM_AR}
            </span>
          </div>
        )}
        <div className="absolute inset-0 gold-sheen" aria-hidden="true" />
      </div>

      {/* nameplate */}
      <div className="absolute -bottom-5 inset-x-6 sm:inset-x-10 z-10">
        <div className="rounded-2xl border border-[#D8B878]/30 bg-[#0E0D0A]/85 backdrop-blur-md px-5 py-3 text-center shadow-xl">
          <p className="font-display text-sm font-semibold text-[#F5F1E8] truncate">{name}</p>
          {caption && <p className="text-[11px] tracking-[0.2em] uppercase text-[#D8B878]/90 truncate font-serif-latin">{caption}</p>}
        </div>
      </div>
    </div>
  );
}

/** Circular avatar with gold ring — for cards, headers and compact places. */
export function LuxAvatar({ src, name, className = 'w-24 h-24' }: { src?: string | null; name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const hasImg = Boolean(src) && !failed;
  return (
    <div className={`relative rounded-full p-[2px] bg-[linear-gradient(135deg,#F7EBD0,#C9A45C_45%,#8C6B3A_75%,#E9CF98)] shadow-[0_12px_30px_-12px_rgba(201,164,92,0.6)] shrink-0 ${className}`}>
      <div className="w-full h-full rounded-full overflow-hidden bg-[#0E0D0A] ring-2 ring-[#090806] flex items-center justify-center">
        {hasImg ? (
          <img
            src={src!}
            alt={name}
            referrerPolicy="no-referrer"
            crossOrigin="anonymous"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover object-[50%_22%]"
          />
        ) : (
          <span className="font-display text-3xl font-bold text-gold-gradient">{BRAND_MONOGRAM_AR}</span>
        )}
      </div>
    </div>
  );
}

/** Brand-colored social icon button. */
export function SocialIconButton({ link, size = 'md' }: { link: SocialLink; size?: 'sm' | 'md' }) {
  const brand = getPlatformBrand(link.platform) || getPlatformBrand(link.icon_key);
  const dim = size === 'sm' ? 'w-10 h-10' : 'w-12 h-12';
  const icon = size === 'sm' ? 'w-[18px] h-[18px]' : 'w-5 h-5';
  return (
    <a
      href={getSafeHref(link.url)}
      target="_blank"
      rel="noopener noreferrer"
      title={link.label}
      aria-label={link.label}
      className={`group relative inline-flex items-center justify-center ${dim} rounded-full border border-[#D8B878]/25 bg-[#0E0D0A]/70 backdrop-blur-sm text-[#E9CF98] overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent`}
    >
      {brand && (
        <span
          aria-hidden="true"
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: brand.gradient }}
        />
      )}
      <span className="relative transition-colors duration-300" style={{ color: undefined }}>
        <span className={`block ${brand ? 'group-hover:[color:var(--ink)]' : ''}`} style={{ ['--ink' as string]: brand?.ink || '#F5F1E8' }}>
          {renderPlatformIcon(link.icon_key, icon)}
        </span>
      </span>
    </a>
  );
}

/** Premium social account card with brand-gradient tile. */
export function SocialCard({
  link,
  openLabel,
  onQr,
}: {
  link: SocialLink;
  openLabel: string;
  onQr?: (link: SocialLink) => void;
}) {
  const brand = getPlatformBrand(link.platform) || getPlatformBrand(link.icon_key);
  return (
    <div className="group relative rounded-3xl border border-[#2A251D] bg-gradient-to-b from-[#15130F] to-[#0E0D0A] p-6 sm:p-7 overflow-hidden transition-all duration-300 hover:border-[#D8B878]/45 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(201,164,92,0.35)]">
      <div
        aria-hidden="true"
        className="absolute -top-16 -end-16 w-48 h-48 rounded-full blur-3xl opacity-20 group-hover:opacity-35 transition-opacity"
        style={{ background: brand?.color || '#C9A45C' }}
      />
      <div className="relative flex items-start justify-between gap-4">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg shrink-0"
          style={{ background: brand?.gradient || 'linear-gradient(135deg,#E9CF98,#A8823F)', color: brand?.ink || '#14110B' }}
        >
          {renderPlatformIcon(link.icon_key, 'w-7 h-7')}
        </div>
        {onQr && link.show_qr && (
          <button
            type="button"
            onClick={() => onQr(link)}
            className="text-[11px] font-mono-tabular tracking-wider px-3 py-1.5 rounded-full border border-[#2A251D] text-[#A69C8A] hover:text-[#F5F1E8] hover:border-[#D8B878]/60 transition-colors"
          >
            QR
          </button>
        )}
      </div>
      <div className="relative mt-6 space-y-1.5 min-w-0">
        <h3 className="font-display text-xl font-semibold text-[#F5F1E8]">{link.label}</h3>
        {link.username && (
          <p className="text-sm font-mono-tabular text-[#D8B878] truncate" dir="ltr">
            {link.username}
          </p>
        )}
        {link.description && <p className="text-sm text-[#A69C8A] line-clamp-2 leading-relaxed">{link.description}</p>}
      </div>
      <a
        href={getSafeHref(link.url)}
        target="_blank"
        rel="noopener noreferrer"
        className="relative mt-6 btn-shape btn-ghost-gold w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium"
      >
        <span>{openLabel}</span>
        <span aria-hidden="true" className="transition-transform group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5">←</span>
      </a>
    </div>
  );
}
