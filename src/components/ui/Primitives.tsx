import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import QRCode from 'qrcode';
import { Download, ImageOff, ArrowUpLeft } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

export function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div className={`skeleton-pulse rounded-xl ${className}`} aria-hidden="true" />;
}

export function MotionReveal({
  children,
  className = '',
  delay = 0,
  y = 18,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const { site } = useSite();
  if (site?.settings.reduce_motion_default) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'lazy',
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#0E0D0A] text-[#A69C8A] gap-2 p-5 ${className}`}
      >
        <ImageOff className="w-6 h-6 opacity-45" />
        {fallbackLabel && <span className="text-xs text-center line-clamp-2 opacity-75">{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function EmptyState({
  icon,
  title,
  description,
  showAdminLink = true,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  showAdminLink?: boolean;
  action?: React.ReactNode;
}) {
  const { t } = useSite();
  return (
    <div className="rounded-2xl border border-[#2A251D]/80 bg-[#0E0D0A]/70 dark:bg-[#0E0D0A]/70 px-8 py-12 md:py-16 text-center flex flex-col items-center justify-center gap-5">
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center border border-[#2A251D] bg-[#15130F] text-[#D8B878]">
        {icon}
      </div>
      <div className="max-w-md space-y-2">
        <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">{title}</h3>
        <p className="text-sm leading-relaxed text-[var(--text-muted)]">{description}</p>
      </div>
      {action}
      {showAdminLink && !action && (
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D8B878] hover:text-[#F5F1E8] transition-colors whitespace-nowrap"
        >
          <span>{t('إضافة المحتوى من لوحة التحكم', 'Add content from Admin Dashboard')}</span>
          <ArrowUpLeft className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}

export function QrCodeBox({
  value,
  size = 180,
  fgColor = '#090806',
  bgColor = '#F5F1E8',
  downloadable = false,
  fileName = 'qr-code',
}: {
  value: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
  downloadable?: boolean;
  fileName?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const { t } = useSite();

  useEffect(() => {
    if (!value) return;
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, value, {
        width: size,
        margin: 2,
        color: { dark: fgColor, light: bgColor },
      }).catch(() => {});
    }
    if (downloadable) {
      QRCode.toString(value, {
        type: 'svg',
        width: size,
        margin: 2,
        color: { dark: fgColor, light: bgColor },
      })
        .then(setSvgMarkup)
        .catch(() => {});
    }
  }, [value, size, fgColor, bgColor, downloadable]);

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${fileName}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const downloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${fileName}.svg`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="inline-flex flex-col items-center gap-3.5">
      <div className="p-3 rounded-2xl bg-[#F5F1E8] border border-[#2A251D] shadow-lg inline-flex">
        <canvas ref={canvasRef} width={size} height={size} className="rounded-lg max-w-full h-auto" />
      </div>
      {downloadable && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={downloadPng}
            className="btn-shape inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold btn-gold text-[#14110B] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t('تنزيل PNG', 'Download PNG')}</span>
          </button>
          <button
            type="button"
            onClick={downloadSvg}
            className="btn-shape inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#2A251D] text-[var(--text-primary)] hover:border-[#D8B878] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>SVG</span>
          </button>
        </div>
      )}
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-12 pb-7">
      <div className="space-y-3 max-w-2xl">
        {eyebrow && (
          <p className="flex items-center gap-3 font-serif-latin text-sm font-medium tracking-[0.28em] uppercase text-[#D8B878]">
            <span className="w-8 h-px bg-[#D8B878]/70" />
            <span dir="ltr">{eyebrow}</span>
          </p>
        )}
        <h2 className="font-display text-3xl md:text-[2.75rem] leading-tight font-bold tracking-tight text-[var(--text-primary)]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm md:text-base text-[var(--text-muted)] leading-relaxed">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
      <div className="absolute bottom-0 inset-x-0 gold-hairline opacity-60" />
    </div>
  );
}
