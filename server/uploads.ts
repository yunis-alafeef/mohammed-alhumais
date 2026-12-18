import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { db } from './db.ts';

export const UPLOADS_DIR = path.resolve(process.cwd(), process.env.UPLOADS_DIR || './uploads');

/** Uploads go to Vercel Blob when its token is present (Vercel → Storage → Blob); otherwise to local disk. */
export function isBlobStorage(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function ensureUploadsDir(): void {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

if (!isBlobStorage() && !process.env.VERCEL) {
  ensureUploadsDir();
}

const ALLOWED_IMAGE_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

const ALLOWED_VIDEO_MIME: Record<string, string> = {
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
};

export const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB max (images capped at 10MB in route check)
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    try {
      ensureUploadsDir();
    } catch {
      cb(new Error('لا يمكن حفظ الملفات على هذا الخادم. فعّل Vercel Blob من Storage.'), '');
      return;
    }
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_IMAGE_MIME[file.mimetype] || ALLOWED_VIDEO_MIME[file.mimetype];
    if (!ext) {
      cb(new Error('نوع الملف غير مسموح به.'), '');
      return;
    }
    const safeName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    cb(null, safeName);
  },
});

export const uploadMiddleware = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIME[file.mimetype] || ALLOWED_VIDEO_MIME[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('صيغة الملف غير مدعومة. المسموح: JPG, PNG, WebP, GIF, AVIF, MP4, WebM, MOV.'));
    }
  },
});

export function getExtensionForMime(mimeType: string): string | null {
  return ALLOWED_IMAGE_MIME[mimeType] || ALLOWED_VIDEO_MIME[mimeType] || null;
}

export function isBlobUrl(url: string): boolean {
  try {
    return new URL(url).hostname.endsWith('.blob.vercel-storage.com');
  } catch {
    return false;
  }
}

export function getMediaCategory(mimeType: string): 'image' | 'video' | null {
  if (ALLOWED_IMAGE_MIME[mimeType]) return 'image';
  if (ALLOWED_VIDEO_MIME[mimeType]) return 'video';
  return null;
}

export function resolveSafeUploadPath(filename: string): string | null {
  if (!filename || filename.includes('/') || filename.includes('\\') || filename.includes('..')) {
    return null;
  }
  const resolved = path.resolve(UPLOADS_DIR, path.basename(filename));
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

export async function getMediaUsages(mediaId: number): Promise<string[]> {
  const usages: string[] = [];

  const profile = await db.prepare('SELECT avatar_media_id, cover_media_id FROM profile WHERE id = 1').get() as
    | { avatar_media_id: number | null; cover_media_id: number | null }
    | undefined;
  if (profile?.avatar_media_id === mediaId) usages.push('الصورة الشخصية');
  if (profile?.cover_media_id === mediaId) usages.push('صورة غلاف الملف');

  const settings = await db.prepare('SELECT logo_media_id, bg_media_id FROM website_settings WHERE id = 1').get() as
    | { logo_media_id: number | null; bg_media_id: number | null }
    | undefined;
  if (settings?.logo_media_id === mediaId) usages.push('شعار الموقع');
  if (settings?.bg_media_id === mediaId) usages.push('خلفية الموقع');

  const seo = await db.prepare('SELECT og_image_media_id FROM seo_settings WHERE id = 1').get() as
    | { og_image_media_id: number | null }
    | undefined;
  if (seo?.og_image_media_id === mediaId) usages.push('صورة المشاركة SEO');

  const postCount = (await db.prepare('SELECT COUNT(*) as c FROM blog_posts WHERE cover_media_id = ?').get(mediaId) as { c: number }).c;
  if (postCount > 0) usages.push(`مقالات (${postCount})`);

  const videoThumb = (await db.prepare('SELECT COUNT(*) as c FROM videos WHERE thumbnail_media_id = ? OR video_media_id = ?').get(mediaId, mediaId) as { c: number }).c;
  if (videoThumb > 0) usages.push(`فيديوهات (${videoThumb})`);

  const albumCover = (await db.prepare('SELECT COUNT(*) as c FROM gallery_albums WHERE cover_media_id = ?').get(mediaId) as { c: number }).c;
  if (albumCover > 0) usages.push(`أغلفة ألبومات (${albumCover})`);

  const galleryImg = (await db.prepare('SELECT COUNT(*) as c FROM gallery_images WHERE media_id = ?').get(mediaId) as { c: number }).c;
  if (galleryImg > 0) usages.push(`صور المعرض (${galleryImg})`);

  const journeyCount = (await db.prepare('SELECT COUNT(*) as c FROM journey_items WHERE media_id = ?').get(mediaId) as { c: number }).c;
  if (journeyCount > 0) usages.push(`محطات الرحلة (${journeyCount})`);

  return usages;
}
