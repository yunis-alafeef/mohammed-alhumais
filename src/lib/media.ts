import type { CardStyle, VideoItem } from '../types/site';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatDate(dateStr: string | null | undefined, lang: 'ar' | 'en'): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d);
}

export function getCardClass(cardStyle: CardStyle): string {
  switch (cardStyle) {
    case 'elevated':
      return 'surface-card-elevated';
    case 'glass':
      return 'surface-card-glass';
    default:
      return 'surface-card';
  }
}

export function extractYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      return parsed.pathname.slice(1).split('/')[0] || null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      const idx = parts.findIndex((p) => p === 'embed' || p === 'shorts');
      if (idx !== -1 && parts[idx + 1]) return parts[idx + 1];
    }
  } catch {
    return null;
  }
  return null;
}

export function getVideoEmbedInfo(video: VideoItem): {
  kind: 'iframe' | 'video' | 'external';
  src: string;
} {
  const url = video.resolved_video_url || video.url || '';
  if (video.platform === 'upload' && url) {
    return { kind: 'video', src: url };
  }
  if (video.platform === 'youtube') {
    const id = extractYouTubeId(url);
    if (id) {
      return {
        kind: 'iframe',
        src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1`,
      };
    }
  }
  if (video.platform === 'instagram') {
    const match = url.match(/instagram\.com\/(?:p|reel|reels|tv)\/([a-zA-Z0-9_-]+)/i);
    if (match?.[1]) {
      return {
        kind: 'iframe',
        src: `https://www.instagram.com/reel/${encodeURIComponent(match[1])}/embed`,
      };
    }
  }
  if (video.platform === 'tiktok') {
    const match = url.match(/\/video\/(\d+)/i);
    if (match?.[1]) {
      return {
        kind: 'iframe',
        src: `https://www.tiktok.com/embed/v2/${encodeURIComponent(match[1])}`,
      };
    }
  }
  if (url.match(/\.(mp4|webm|mov)(\?|$)/i)) {
    return { kind: 'video', src: url };
  }
  return { kind: 'external', src: url };
}

export function getSafeHref(url: string | null | undefined): string {
  if (!url) return '#';
  const t = url.trim();
  if (t.startsWith('/') && !t.startsWith('//')) return t;
  try {
    const parsed = new URL(t);
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)) {
      return t;
    }
  } catch {
    return '#';
  }
  return '#';
}
