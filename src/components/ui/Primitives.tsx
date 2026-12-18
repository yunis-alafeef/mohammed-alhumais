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
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const { site } = useSite();
  const reduceMotion = site?.settings.reduce_motion_default;

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.42, delay, ease: [0.16, 1, 0.3, 1] }}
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
        className={`flex flex-col items-center justify-center bg-[#EEF1F9] dark:bg-[#1B2347] text-[#6C738B] dark:text-[#98A2C6] gap-2 p-4 ${className}`}
      >
        <ImageOff className="w-6 h-6 opacity-60" />
        {fallbackLabel && <span className="text-xs text-center line-clamp-2">{fallbackLabel}</span>}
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
    <div className="surface-card rounded-2xl p-8 md:p-12 text-center flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#536DFE]/10 dark:bg-[#A9A7FF]/12 text-[#536DFE] dark:text-[#A9A7FF]">
        {icon}
      </div>
      <div className="max-w-md space-y-1.5">
        <h3 className="text-lg font-semibold text-[#20243A] dark:text-[#F4F6FF]">{title}</h3>
        <p className="text-sm leading-relaxed text-[#6C738B] dark:text-[#98A2C6]">{description}</p>
      </div>
      {action}
      {showAdminLink && !action && (
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#536DFE] dark:text-[#65D6E8] hover:underline whitespace-nowrap"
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
  fgColor = '#171B3A',
  bgColor = '#FFFFFF',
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
    <div className="inline-flex flex-col items-center gap-3">
      <div className="p-2.5 rounded-xl bg-white border border-black/10 shadow-sm inline-flex">
        <canvas ref={canvasRef} width={size} height={size} className="rounded-md max-w-full h-auto" />
      </div>
      {downloadable && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={downloadPng}
            className="btn-shape inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#536DFE] text-white hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t('تنزيل PNG', 'Download PNG')}</span>
          </button>
          <button
            type="button"
            onClick={downloadSvg}
            className="btn-shape inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors whitespace-nowrap"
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
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
      <div className="space-y-1.5 max-w-2xl">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm md:text-base text-[var(--text-muted)] leading-relaxed">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
