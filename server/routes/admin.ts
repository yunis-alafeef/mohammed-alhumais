import crypto from 'crypto';
import fs from 'fs';
import { Router } from 'express';
import { del as blobDel, head as blobHead } from '@vercel/blob';
import { generateClientTokenFromReadWriteToken } from '@vercel/blob/client';
import { db, runInTransaction, type Db } from '../db.ts';
import { logAudit, requireAdmin, type AuthenticatedRequest } from '../auth.ts';
import {
  getAlbums,
  getBlogPosts,
  getCommentsWithReplies,
  getInterests,
  getJourneyItems,
  getProfile,
  getSeoSettings,
  getSocialLinks,
  getVideos,
  getWebsiteSections,
  getWebsiteSettings,
} from '../serializers.ts';
import {
  getExtensionForMime,
  getMediaCategory,
  getMediaUsages,
  isBlobStorage,
  isBlobUrl,
  MAX_FILE_BYTES,
  MAX_IMAGE_BYTES,
  resolveSafeUploadPath,
  uploadMiddleware,
} from '../uploads.ts';
import {
  albumImageSchema,
  albumSchema,
  blogPostSchema,
  estimateReadingTime,
  interestSchema,
  journeySchema,
  profileUpdateSchema,
  sectionDraftUpdateSchema,
  seoSettingsSchema,
  slugify,
  socialLinkSchema,
  videoSchema,
  websiteSettingsSchema,
} from '../validation.ts';
import { z } from 'zod';

const router = Router();

// Every single admin route strictly requires verified Bearer session
router.use(requireAdmin);

// 1. Dashboard Overview Summary (100% real DB numbers — zero fake stats)
router.get('/dashboard', async (_req, res) => {
  const count = async (sql: string) => (await db.prepare(sql).get() as { c: number }).c;
  const profile = await getProfile(false);
  const socialCount = await count('SELECT COUNT(*) AS c FROM social_links');
  const publishedPosts = await count("SELECT COUNT(*) AS c FROM blog_posts WHERE status = 'published'");
  const videosCount = await count('SELECT COUNT(*) AS c FROM videos');
  const albumsCount = await count('SELECT COUNT(*) AS c FROM gallery_albums');
  const imagesCount = await count('SELECT COUNT(*) AS c FROM gallery_images');

  const stats = {
    publishedPosts,
    draftPosts: await count("SELECT COUNT(*) AS c FROM blog_posts WHERE status = 'draft'"),
    videos: videosCount,
    albums: albumsCount,
    images: imagesCount,
    socialLinks: socialCount,
    journeyItems: await count('SELECT COUNT(*) AS c FROM journey_items'),
    interests: await count('SELECT COUNT(*) AS c FROM interests'),
    mediaFiles: await count('SELECT COUNT(*) AS c FROM media_files'),
    pendingComments: await count("SELECT COUNT(*) AS c FROM comments WHERE status = 'pending'") + await count("SELECT COUNT(*) AS c FROM comment_replies WHERE status = 'pending'"),
    pendingGuestbook: await count("SELECT COUNT(*) AS c FROM guestbook_messages WHERE status = 'pending'"),
    newContactMessages: await count("SELECT COUNT(*) AS c FROM contact_messages WHERE status = 'new'"),
    pageViews: await count("SELECT COUNT(*) AS c FROM analytics_events WHERE event_type = 'page_view'"),
  };

  const recentLogs = await db.prepare(`
    SELECT l.*, u.display_name AS admin_name
    FROM audit_logs l
    LEFT JOIN admin_users u ON u.id = l.admin_id
    ORDER BY l.created_at DESC, l.id DESC
    LIMIT 15
  `).all();

  const topPages = await db.prepare(`
    SELECT path, COUNT(*) AS views
    FROM analytics_events
    WHERE event_type = 'page_view'
    GROUP BY path
    ORDER BY views DESC
    LIMIT 6
  `).all();

  const setupProgress = [
    { key: 'bio', label_ar: 'إضافة النبذة والتخصص الشخصي', label_en: 'Add bio & specialty', done: Boolean(profile.bio_ar || profile.short_bio_ar || profile.specialty_ar), targetTab: 'profile' },
    { key: 'avatar', label_ar: 'رفع الصورة الشخصية الرئيسية', label_en: 'Upload personal photo', done: Boolean(profile.avatar_media_id), targetTab: 'profile' },
    { key: 'social', label_ar: 'إضافة أول حساب اجتماعي', label_en: 'Add first social link', done: socialCount > 0, targetTab: 'social' },
    { key: 'content', label_ar: 'نشر مقال أو فيديو أو ألبوم صور', label_en: 'Publish a post, video, or album', done: publishedPosts + videosCount + albumsCount > 0, targetTab: 'content' },
  ];

  res.json({ stats, recentLogs, topPages, setupProgress });
});

// 2. Profile Manager
router.get('/profile', async (_req, res) => {
  res.json({ profile: await getProfile(false) });
});

router.put('/profile', async (req: AuthenticatedRequest, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات الملف غير صالحة.' });
    return;
  }

  const d = parsed.data;
  await db.prepare(`
    UPDATE profile SET
      name_ar = ?, name_en = ?, headline_ar = ?, headline_en = ?,
      short_bio_ar = ?, short_bio_en = ?, bio_ar = ?, bio_en = ?,
      specialty_ar = ?, specialty_en = ?, location_ar = ?, location_en = ?,
      email = ?, phone = ?, website_url = ?,
      avatar_media_id = ?, cover_media_id = ?,
      skills_json = ?, extra_info_json = ?, visibility_json = ?,
      updated_at = datetime('now')
    WHERE id = 1
  `).run(
        d.name_ar, d.name_en, d.headline_ar, d.headline_en,
        d.short_bio_ar, d.short_bio_en, d.bio_ar, d.bio_en,
        d.specialty_ar, d.specialty_en, d.location_ar, d.location_en,
        d.email, d.phone, d.website_url,
        d.avatar_media_id, d.cover_media_id,
        JSON.stringify(d.skills),
        JSON.stringify(d.extra_info),
        JSON.stringify(d.visibility)
      );

  await logAudit(req.admin!.id, 'UPDATE_PROFILE', 'profile', 1, 'تحديث بيانات الهوية الشخصية');
  res.json({ profile: await getProfile(false) });
});

// 3. Social Media Manager
router.get('/social', async (_req, res) => {
  res.json({ items: await getSocialLinks(false) });
});

router.post('/social', async (req: AuthenticatedRequest, res) => {
  const parsed = socialLinkSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات الحساب غير صالحة.' });
    return;
  }
  const d = parsed.data;
  const info = await db.prepare(`
    INSERT INTO social_links (platform, label, username, url, icon_key, description, show_qr, sort_order, is_visible)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(d.platform, d.label, d.username, d.url, d.icon_key, d.description, d.show_qr ? 1 : 0, d.sort_order, d.is_visible ? 1 : 0);

  await logAudit(req.admin!.id, 'CREATE_SOCIAL', 'social_link', Number(info.lastInsertRowid), d.label);
  res.status(201).json({ items: await getSocialLinks(false), id: Number(info.lastInsertRowid) });
});

router.put('/social/:id', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const parsed = socialLinkSchema.safeParse(req.body);
  if (!parsed.success || !Number.isInteger(id)) {
    res.status(400).json({ error: parsed.success ? 'معرف غير صالح.' : parsed.error.issues[0]?.message });
    return;
  }
  const d = parsed.data;
  await db.prepare(`
    UPDATE social_links
    SET platform = ?, label = ?, username = ?, url = ?, icon_key = ?, description = ?, show_qr = ?, sort_order = ?, is_visible = ?
    WHERE id = ?
  `).run(d.platform, d.label, d.username, d.url, d.icon_key, d.description, d.show_qr ? 1 : 0, d.sort_order, d.is_visible ? 1 : 0, id);

  await logAudit(req.admin!.id, 'UPDATE_SOCIAL', 'social_link', id, d.label);
  res.json({ items: await getSocialLinks(false) });
});

router.delete('/social/:id', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  await db.prepare('DELETE FROM social_links WHERE id = ?').run(id);
  await logAudit(req.admin!.id, 'DELETE_SOCIAL', 'social_link', id, 'حذف رابط تواصل');
  res.json({ items: await getSocialLinks(false) });
});

router.post('/social/reorder', async (req: AuthenticatedRequest, res) => {
  const schema = z.object({ ids: z.array(z.number().int().positive()) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'بيانات الترتيب غير صالحة.' });
    return;
  }
  await runInTransaction(async (tx) => {
        const stmt = tx.prepare('UPDATE social_links SET sort_order = ? WHERE id = ?');
        for (const [index, id] of parsed.data.ids.entries()) { await stmt.run(index, id); }
      });
  res.json({ items: await getSocialLinks(false) });
});

// 4. Media Library
router.get('/media', async (req, res) => {
  const category = req.query.category === 'image' || req.query.category === 'video' ? req.query.category : null;
  const search = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
  const conditions: string[] = [];
  const params: string[] = [];
  if (category) {
    conditions.push('category = ?');
    params.push(category);
  }
  if (search) {
    conditions.push('(original_name LIKE ? OR alt_text LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }
  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await db.prepare(`SELECT * FROM media_files ${where} ORDER BY created_at DESC, id DESC`).all(...params) as Array<Record<string, unknown>>;
  const items = await Promise.all(rows.map(async (r) => ({
      id: Number(r.id),
      filename: String(r.filename),
      original_name: String(r.original_name),
      mime_type: String(r.mime_type),
      size_bytes: Number(r.size_bytes),
      category: r.category === 'video' ? 'video' : 'image',
      url: String(r.url),
      alt_text: String(r.alt_text ?? ''),
      width: (r.width as number | null) ?? null,
      height: (r.height as number | null) ?? null,
      created_at: String(r.created_at),
      usages: await getMediaUsages(Number(r.id)),
    })));
  res.json({ items });
});

router.get('/media/upload-config', (_req, res) => {
  res.json({ mode: isBlobStorage() ? 'blob' : 'local', maxImageBytes: MAX_IMAGE_BYTES, maxVideoBytes: MAX_FILE_BYTES });
});

async function insertMediaRow(
  adminId: number,
  file: { filename: string; originalName: string; mimeType: string; size: number; url: string; altText: string }
) {
  const category = getMediaCategory(file.mimeType)!;
  const info = await db.prepare(`
      INSERT INTO media_files (filename, original_name, mime_type, size_bytes, category, url, alt_text, uploaded_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(file.filename, file.originalName.slice(0, 200), file.mimeType, file.size, category, file.url, file.altText, adminId);
  const id = Number(info.lastInsertRowid);
  await logAudit(adminId, 'UPLOAD_MEDIA', 'media_file', id, file.originalName.slice(0, 100));
  return {
    id,
    filename: file.filename,
    original_name: file.originalName,
    mime_type: file.mimeType,
    size_bytes: file.size,
    category,
    url: file.url,
    alt_text: file.altText,
    width: null,
    height: null,
    created_at: new Date().toISOString(),
    usages: [] as string[],
  };
}

function validateMediaMeta(mimeType: string, size: number): string | null {
  const category = getMediaCategory(mimeType);
  if (!category) return 'صيغة الملف غير مدعومة. المسموح: JPG, PNG, WebP, GIF, AVIF, MP4, WebM, MOV.';
  if (category === 'image' && size > MAX_IMAGE_BYTES) return 'الحد الأقصى لحجم الصور هو 10 ميجابايت.';
  if (size > MAX_FILE_BYTES) return 'الحد الأقصى لحجم الملف هو 50 ميجابايت.';
  return null;
}

// Vercel Blob: step 1 — issue a short-lived client token for a direct browser → Blob upload
// (bypasses the 4.5 MB serverless request limit).
router.post('/media/blob-token', async (req: AuthenticatedRequest, res) => {
  if (!isBlobStorage()) {
    res.status(400).json({ error: 'تخزين Vercel Blob غير مفعّل.' });
    return;
  }
  const schema = z.object({
    filename: z.string().min(1).max(200),
    contentType: z.string().min(1).max(100),
    size: z.number().int().positive(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'بيانات الملف غير صالحة.' });
    return;
  }
  const { contentType, size } = parsed.data;
  const problem = validateMediaMeta(contentType, size);
  if (problem) {
    res.status(400).json({ error: problem });
    return;
  }
  const pathname = `media/${Date.now()}-${crypto.randomUUID()}${getExtensionForMime(contentType)}`;
  const limit = getMediaCategory(contentType) === 'image' ? MAX_IMAGE_BYTES : MAX_FILE_BYTES;
  const token = await generateClientTokenFromReadWriteToken({
    pathname,
    allowedContentTypes: [contentType],
    maximumSizeInBytes: limit,
    validUntil: Date.now() + 10 * 60 * 1000,
    addRandomSuffix: false,
  });
  res.json({ token, pathname });
});

// Vercel Blob: step 2 — register the uploaded blob in the media library (verified server-side).
router.post('/media/register', async (req: AuthenticatedRequest, res) => {
  if (!isBlobStorage()) {
    res.status(400).json({ error: 'تخزين Vercel Blob غير مفعّل.' });
    return;
  }
  const schema = z.object({
    url: z.string().url().max(500),
    original_name: z.string().min(1).max(200),
    alt_text: z.string().max(200).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success || !isBlobUrl(parsed.data.url) || !new URL(parsed.data.url).pathname.startsWith('/media/')) {
    res.status(400).json({ error: 'رابط الملف غير صالح.' });
    return;
  }
  let meta;
  try {
    meta = await blobHead(parsed.data.url);
  } catch {
    res.status(400).json({ error: 'تعذر العثور على الملف المرفوع.' });
    return;
  }
  const mimeType = meta.contentType.split(';')[0].trim();
  const problem = validateMediaMeta(mimeType, meta.size);
  if (problem) {
    await blobDel(meta.url).catch(() => undefined);
    res.status(400).json({ error: problem });
    return;
  }
  const item = await insertMediaRow(req.admin!.id, {
    filename: meta.pathname,
    originalName: parsed.data.original_name,
    mimeType,
    size: meta.size,
    url: meta.url,
    altText: (parsed.data.alt_text || '').trim(),
  });
  res.status(201).json({ item });
});

// Local disk upload (development / servers with a persistent disk)
router.post('/media/upload', (req: AuthenticatedRequest, res, next) => {
  uploadMiddleware.single('file')(req, res, async (err) => {
    try {
      if (err) {
        res.status(400).json({ error: err.message || 'تعذر رفع الملف.' });
        return;
      }
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'لم يتم اختيار أي ملف.' });
        return;
      }
      const problem = validateMediaMeta(file.mimetype, file.size);
      if (problem) {
        const safePath = resolveSafeUploadPath(file.filename);
        if (safePath && fs.existsSync(safePath)) fs.unlinkSync(safePath);
        res.status(400).json({ error: problem });
        return;
      }
      const altText = typeof req.body?.alt_text === 'string' ? req.body.alt_text.trim().slice(0, 200) : '';
      const item = await insertMediaRow(req.admin!.id, {
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: `/uploads/${file.filename}`,
        altText,
      });
      res.status(201).json({ item });
    } catch (e) {
      next(e);
    }
  });
});

router.delete('/media/:id', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const row = await db.prepare('SELECT id, filename, original_name, url FROM media_files WHERE id = ?').get(id) as
    | { id: number; filename: string; original_name: string; url: string }
    | undefined;
  if (!row) {
    res.status(404).json({ error: 'الملف غير موجود.' });
    return;
  }

  const usages = await getMediaUsages(id);
  if (usages.length > 0) {
    res.status(409).json({
      error: `لا يمكن حذف الملف لأنه مستخدم حالياً في: ${usages.join('، ')}. أزل الارتباط أولاً.`,
      usages,
    });
    return;
  }

  await db.prepare('DELETE FROM media_files WHERE id = ?').run(id);
  if (isBlobUrl(row.url)) {
    await blobDel(row.url).catch((e) => console.error('Blob delete failed:', (e as Error).message));
  } else {
    const safePath = resolveSafeUploadPath(row.filename);
    if (safePath && fs.existsSync(safePath)) {
      fs.unlinkSync(safePath);
    }
  }
  await logAudit(req.admin!.id, 'DELETE_MEDIA', 'media_file', id, row.original_name);
  res.json({ ok: true });
});

// 5. Videos & Categories
router.get('/videos', async (_req, res) => {
  const items = await getVideos({ onlyVisible: false });
  const categories = await db.prepare('SELECT * FROM video_categories ORDER BY sort_order ASC, id ASC').all();
  res.json({ items, categories });
});

router.post('/videos/categories', async (req: AuthenticatedRequest, res) => {
  const schema = z.object({ name_ar: z.string().trim().min(1).max(80), name_en: z.string().trim().max(80).default('') });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'اسم التصنيف مطلوب.' });
    return;
  }
  try {
    await db.prepare('INSERT INTO video_categories (name_ar, name_en, slug) VALUES (?, ?, ?)').run(
            parsed.data.name_ar,
            parsed.data.name_en,
            slugify(parsed.data.name_en || parsed.data.name_ar)
          );
    res.status(201).json({ categories: await db.prepare('SELECT * FROM video_categories ORDER BY sort_order ASC, id ASC').all() });
  } catch {
    res.status(409).json({ error: 'التصنيف موجود مسبقاً.' });
  }
});

router.post('/videos', async (req: AuthenticatedRequest, res) => {
  const parsed = videoSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات الفيديو غير صالحة.' });
    return;
  }
  const d = parsed.data;
  const info = await db.prepare(`
    INSERT INTO videos (
      title, description, url, platform, aspect_ratio, thumbnail_url,
      thumbnail_media_id, video_media_id, category_id, published_at, is_featured, is_visible, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
      d.title, d.description, d.url, d.platform, d.aspect_ratio, d.thumbnail_url,
      d.thumbnail_media_id, d.video_media_id, d.category_id,
      d.published_at || new Date().toISOString().slice(0, 10),
      d.is_featured ? 1 : 0, d.is_visible ? 1 : 0, d.sort_order
    );
  await logAudit(req.admin!.id, 'CREATE_VIDEO', 'video', Number(info.lastInsertRowid), d.title);
  res.status(201).json({ items: await getVideos({ onlyVisible: false }) });
});

router.put('/videos/:id', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const parsed = videoSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات الفيديو غير صالحة.' });
    return;
  }
  const d = parsed.data;
  await db.prepare(`
    UPDATE videos SET
      title = ?, description = ?, url = ?, platform = ?, aspect_ratio = ?, thumbnail_url = ?,
      thumbnail_media_id = ?, video_media_id = ?, category_id = ?, published_at = ?,
      is_featured = ?, is_visible = ?, sort_order = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
        d.title, d.description, d.url, d.platform, d.aspect_ratio, d.thumbnail_url,
        d.thumbnail_media_id, d.video_media_id, d.category_id,
        d.published_at || new Date().toISOString().slice(0, 10),
        d.is_featured ? 1 : 0, d.is_visible ? 1 : 0, d.sort_order, id
      );
  await logAudit(req.admin!.id, 'UPDATE_VIDEO', 'video', id, d.title);
  res.json({ items: await getVideos({ onlyVisible: false }) });
});

router.delete('/videos/:id', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  await db.prepare('DELETE FROM videos WHERE id = ?').run(id);
  await logAudit(req.admin!.id, 'DELETE_VIDEO', 'video', id, 'حذف فيديو');
  res.json({ items: await getVideos({ onlyVisible: false }) });
});

// 6. Gallery Albums & Images
router.get('/gallery', async (_req, res) => {
  res.json({ items: await getAlbums(false, true) });
});

router.post('/gallery/albums', async (req: AuthenticatedRequest, res) => {
  const parsed = albumSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات الألبوم غير صالحة.' });
    return;
  }
  const d = parsed.data;
  const info = await db.prepare(`
    INSERT INTO gallery_albums (title, description, cover_media_id, is_visible, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `).run(d.title, d.description, d.cover_media_id, d.is_visible ? 1 : 0, d.sort_order);
  await logAudit(req.admin!.id, 'CREATE_ALBUM', 'gallery_album', Number(info.lastInsertRowid), d.title);
  res.status(201).json({ items: await getAlbums(false, true) });
});

router.put('/gallery/albums/:id', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const parsed = albumSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات الألبوم غير صالحة.' });
    return;
  }
  const d = parsed.data;
  await db.prepare(`
    UPDATE gallery_albums SET title = ?, description = ?, cover_media_id = ?, is_visible = ?, sort_order = ?
    WHERE id = ?
  `).run(d.title, d.description, d.cover_media_id, d.is_visible ? 1 : 0, d.sort_order, id);
  await logAudit(req.admin!.id, 'UPDATE_ALBUM', 'gallery_album', id, d.title);
  res.json({ items: await getAlbums(false, true) });
});

router.delete('/gallery/albums/:id', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  await db.prepare('DELETE FROM gallery_albums WHERE id = ?').run(id);
  await logAudit(req.admin!.id, 'DELETE_ALBUM', 'gallery_album', id, 'حذف ألبوم');
  res.json({ items: await getAlbums(false, true) });
});

router.post('/gallery/albums/:id/images', async (req: AuthenticatedRequest, res) => {
  const albumId = Number(req.params.id);
  const parsed = albumImageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات الصورة غير صالحة.' });
    return;
  }
  const d = parsed.data;
  await db.prepare(`
    INSERT INTO gallery_images (album_id, media_id, caption, alt_text, sort_order, is_visible)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(albumId, d.media_id, d.caption, d.alt_text, d.sort_order, d.is_visible ? 1 : 0);
  await logAudit(req.admin!.id, 'ADD_GALLERY_IMAGE', 'gallery_album', albumId, 'إضافة صورة إلى ألبوم');
  res.status(201).json({ items: await getAlbums(false, true) });
});

router.delete('/gallery/images/:id', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  await db.prepare('DELETE FROM gallery_images WHERE id = ?').run(id);
  res.json({ items: await getAlbums(false, true) });
});

// 7. Blog Posts, Categories & Tags
router.get('/blog', async (_req, res) => {
  const items = await getBlogPosts({ onlyPublished: false });
  const categories = await db.prepare('SELECT * FROM blog_categories ORDER BY sort_order ASC, id ASC').all();
  res.json({ items, categories });
});

router.post('/blog/categories', async (req: AuthenticatedRequest, res) => {
  const schema = z.object({ name_ar: z.string().trim().min(1).max(80), name_en: z.string().trim().max(80).default('') });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'اسم التصنيف مطلوب.' });
    return;
  }
  try {
    await db.prepare('INSERT INTO blog_categories (name_ar, name_en, slug) VALUES (?, ?, ?)').run(
            parsed.data.name_ar,
            parsed.data.name_en,
            slugify(parsed.data.name_en || parsed.data.name_ar)
          );
    res.status(201).json({ categories: await db.prepare('SELECT * FROM blog_categories ORDER BY sort_order ASC, id ASC').all() });
  } catch {
    res.status(409).json({ error: 'التصنيف موجود مسبقاً.' });
  }
});

async function syncPostTags(tx: Db, postId: number, tags: string[]): Promise<void> {
  await tx.prepare('DELETE FROM blog_post_tags WHERE post_id = ?').run(postId);
  const findTag = tx.prepare('SELECT id FROM tags WHERE slug = ?');
  const insertTag = tx.prepare('INSERT INTO tags (name, slug) VALUES (?, ?)');
  const linkTag = tx.prepare('INSERT OR IGNORE INTO blog_post_tags (post_id, tag_id) VALUES (?, ?)');
  for (const rawName of tags) {
    const name = rawName.trim();
    if (!name) continue;
    const s = slugify(name);
    let existing = await findTag.get(s) as { id: number } | undefined;
    if (!existing) {
      const info = await insertTag.run(name, s);
      existing = { id: Number(info.lastInsertRowid) };
    }
    await linkTag.run(postId, existing.id);
  }
}

router.post('/blog', async (req: AuthenticatedRequest, res) => {
  const parsed = blogPostSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات المقال غير صالحة.' });
    return;
  }
  const d = parsed.data;
  let slug = slugify(d.slug || d.title);
  const exists = await db.prepare('SELECT id FROM blog_posts WHERE slug = ?').get(slug);
  if (exists) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;

  const publishedAt = d.status === 'published' ? d.published_at || new Date().toISOString() : null;
  const readingTime = estimateReadingTime(d.content);

  const postId = await runInTransaction(async (tx) => {
      const info = await tx.prepare(`
      INSERT INTO blog_posts (title, slug, excerpt, content, cover_media_id, category_id, status, published_at, reading_time_min)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(d.title, slug, d.excerpt, d.content, d.cover_media_id, d.category_id, d.status, publishedAt, readingTime);
      const id = Number(info.lastInsertRowid);
      await syncPostTags(tx, id, d.tags);
      return id;
    });

  await logAudit(req.admin!.id, 'CREATE_POST', 'blog_post', postId, d.title);
  res.status(201).json({ items: await getBlogPosts({ onlyPublished: false }), id: postId });
});

router.put('/blog/:id', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const parsed = blogPostSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات المقال غير صالحة.' });
    return;
  }
  const d = parsed.data;
  const current = await db.prepare('SELECT slug, published_at FROM blog_posts WHERE id = ?').get(id) as
    | { slug: string; published_at: string | null }
    | undefined;
  if (!current) {
    res.status(404).json({ error: 'المقال غير موجود.' });
    return;
  }

  let slug = d.slug ? slugify(d.slug) : current.slug;
  const collision = await db.prepare('SELECT id FROM blog_posts WHERE slug = ? AND id != ?').get(slug, id);
  if (collision) slug = `${slug}-${id}`;

  const publishedAt = d.status === 'published' ? d.published_at || current.published_at || new Date().toISOString() : null;
  const readingTime = estimateReadingTime(d.content);

  await runInTransaction(async (tx) => {
        await tx.prepare(`
      UPDATE blog_posts SET
        title = ?, slug = ?, excerpt = ?, content = ?, cover_media_id = ?, category_id = ?,
        status = ?, published_at = ?, reading_time_min = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(d.title, slug, d.excerpt, d.content, d.cover_media_id, d.category_id, d.status, publishedAt, readingTime, id);
        await syncPostTags(tx, id, d.tags);
      });

  await logAudit(req.admin!.id, 'UPDATE_POST', 'blog_post', id, d.title);
  res.json({ items: await getBlogPosts({ onlyPublished: false }) });
});

router.delete('/blog/:id', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  await db.prepare('DELETE FROM blog_posts WHERE id = ?').run(id);
  await logAudit(req.admin!.id, 'DELETE_POST', 'blog_post', id, 'حذف مقال');
  res.json({ items: await getBlogPosts({ onlyPublished: false }) });
});

// 8. Journey Items
router.get('/journey', async (_req, res) => {
  res.json({ items: await getJourneyItems(false) });
});

router.post('/journey', async (req: AuthenticatedRequest, res) => {
  const parsed = journeySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات غير صالحة.' });
    return;
  }
  const d = parsed.data;
  await db.prepare(`
    INSERT INTO journey_items (title, description, date_label, media_id, sort_order, is_visible)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(d.title, d.description, d.date_label, d.media_id, d.sort_order, d.is_visible ? 1 : 0);
  await logAudit(req.admin!.id, 'CREATE_JOURNEY', 'journey_item', null, d.title);
  res.status(201).json({ items: await getJourneyItems(false) });
});

router.put('/journey/:id', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const parsed = journeySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات غير صالحة.' });
    return;
  }
  const d = parsed.data;
  await db.prepare(`
    UPDATE journey_items SET title = ?, description = ?, date_label = ?, media_id = ?, sort_order = ?, is_visible = ?
    WHERE id = ?
  `).run(d.title, d.description, d.date_label, d.media_id, d.sort_order, d.is_visible ? 1 : 0, id);
  res.json({ items: await getJourneyItems(false) });
});

router.delete('/journey/:id', async (req: AuthenticatedRequest, res) => {
  await db.prepare('DELETE FROM journey_items WHERE id = ?').run(Number(req.params.id));
  res.json({ items: await getJourneyItems(false) });
});

// 9. Interests
router.get('/interests', async (_req, res) => {
  res.json({ items: await getInterests(false) });
});

router.post('/interests', async (req: AuthenticatedRequest, res) => {
  const parsed = interestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات غير صالحة.' });
    return;
  }
  const d = parsed.data;
  await db.prepare(`
    INSERT INTO interests (title, description, icon_key, sort_order, is_visible)
    VALUES (?, ?, ?, ?, ?)
  `).run(d.title, d.description, d.icon_key, d.sort_order, d.is_visible ? 1 : 0);
  res.status(201).json({ items: await getInterests(false) });
});

router.put('/interests/:id', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const parsed = interestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات غير صالحة.' });
    return;
  }
  const d = parsed.data;
  await db.prepare(`
    UPDATE interests SET title = ?, description = ?, icon_key = ?, sort_order = ?, is_visible = ?
    WHERE id = ?
  `).run(d.title, d.description, d.icon_key, d.sort_order, d.is_visible ? 1 : 0, id);
  res.json({ items: await getInterests(false) });
});

router.delete('/interests/:id', async (req: AuthenticatedRequest, res) => {
  await db.prepare('DELETE FROM interests WHERE id = ?').run(Number(req.params.id));
  res.json({ items: await getInterests(false) });
});

// 10. Website Builder (Draft / Publish / Discard)
router.get('/sections', async (_req, res) => {
  res.json({ items: await getWebsiteSections(true) });
});

router.put('/sections/draft', async (req: AuthenticatedRequest, res) => {
  const parsed = sectionDraftUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'بيانات الأقسام غير صالحة.' });
    return;
  }
  await runInTransaction(async (tx) => {
        const stmt = tx.prepare(`
      UPDATE website_sections SET
        draft_title_ar = ?, draft_title_en = ?,
        draft_subtitle_ar = ?, draft_subtitle_en = ?,
        draft_is_visible = ?, draft_sort_order = ?,
        has_unpublished_changes = 1,
        updated_at = datetime('now')
      WHERE id = ?
    `);
        for (const s of parsed.data.sections) {
          await stmt.run(s.draft_title_ar, s.draft_title_en, s.draft_subtitle_ar, s.draft_subtitle_en, s.draft_is_visible ? 1 : 0, s.draft_sort_order, s.id);
        }
      });
  await logAudit(req.admin!.id, 'SAVE_SECTIONS_DRAFT', 'website_sections', null, 'حفظ مسودة ترتيب ومحتوى الأقسام');
  res.json({ items: await getWebsiteSections(true) });
});

router.post('/sections/publish', async (req: AuthenticatedRequest, res) => {
  await runInTransaction(async (tx) => {
        await tx.prepare(`
      UPDATE website_sections SET
        title_ar = draft_title_ar,
        title_en = draft_title_en,
        subtitle_ar = draft_subtitle_ar,
        subtitle_en = draft_subtitle_en,
        is_visible = draft_is_visible,
        sort_order = draft_sort_order,
        config_json = draft_config_json,
        has_unpublished_changes = 0,
        updated_at = datetime('now')
    `).run();
      });
  await logAudit(req.admin!.id, 'PUBLISH_SECTIONS', 'website_sections', null, 'نشر تغييرات منشئ الموقع للزوار');
  res.json({ items: await getWebsiteSections(true) });
});

router.post('/sections/discard', async (_req, res) => {
  await db.prepare(`
    UPDATE website_sections SET
      draft_title_ar = title_ar,
      draft_title_en = title_en,
      draft_subtitle_ar = subtitle_ar,
      draft_subtitle_en = subtitle_en,
      draft_is_visible = is_visible,
      draft_sort_order = sort_order,
      draft_config_json = config_json,
      has_unpublished_changes = 0
  `).run();
  res.json({ items: await getWebsiteSections(true) });
});

// 11. Settings & Appearance Studio
router.get('/settings', async (_req, res) => {
  res.json({ settings: await getWebsiteSettings(), seo: await getSeoSettings() });
});

router.put('/settings', async (req: AuthenticatedRequest, res) => {
  const parsed = websiteSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'إعدادات الموقع غير صالحة.' });
    return;
  }
  const d = parsed.data;
  await db.prepare(`
    UPDATE website_settings SET
      site_name_ar = ?, site_name_en = ?, logo_text = ?, logo_media_id = ?,
      default_lang = ?, default_theme = ?,
      primary_color = ?, secondary_color = ?, accent_color = ?,
      font_display = ?, font_body = ?, button_style = ?, card_style = ?,
      reduce_motion_default = ?, bg_media_id = ?,
      require_comment_moderation = ?, require_guestbook_moderation = ?,
      privacy_note = ?, contact_enabled = ?, guestbook_enabled = ?, comments_enabled = ?,
      updated_at = datetime('now')
    WHERE id = 1
  `).run(
        d.site_name_ar, d.site_name_en, d.logo_text, d.logo_media_id,
        d.default_lang, d.default_theme,
        d.primary_color, d.secondary_color, d.accent_color,
        d.font_display, d.font_body, d.button_style, d.card_style,
        d.reduce_motion_default ? 1 : 0, d.bg_media_id,
        d.require_comment_moderation ? 1 : 0, d.require_guestbook_moderation ? 1 : 0,
        d.privacy_note, d.contact_enabled ? 1 : 0, d.guestbook_enabled ? 1 : 0, d.comments_enabled ? 1 : 0
      );
  await logAudit(req.admin!.id, 'UPDATE_SETTINGS', 'website_settings', 1, 'تحديث المظهر والإعدادات العامة');
  res.json({ settings: await getWebsiteSettings() });
});

router.put('/seo', async (req: AuthenticatedRequest, res) => {
  const parsed = seoSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'إعدادات SEO غير صالحة.' });
    return;
  }
  const d = parsed.data;
  await db.prepare(`
    UPDATE seo_settings SET
      title_template = ?, site_title = ?, site_description = ?, keywords = ?,
      og_image_media_id = ?, twitter_handle = ?, robots_allow = ?, canonical_url = ?,
      updated_at = datetime('now')
    WHERE id = 1
  `).run(
        d.title_template, d.site_title, d.site_description, d.keywords,
        d.og_image_media_id, d.twitter_handle, d.robots_allow ? 1 : 0, d.canonical_url
      );
  await logAudit(req.admin!.id, 'UPDATE_SEO', 'seo_settings', 1, 'تحديث إعدادات محركات البحث');
  res.json({ seo: await getSeoSettings() });
});

// 12. Comments, Replies, Guestbook & Contact Moderation
router.get('/inbox', async (_req, res) => {
  const comments = await getCommentsWithReplies({ includeAll: true });
  const guestbook = await db.prepare('SELECT * FROM guestbook_messages ORDER BY created_at DESC, id DESC LIMIT 200').all();
  const contacts = await db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC LIMIT 200').all();
  res.json({ comments, guestbook, contacts });
});

router.patch('/comments/:id/status', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const status = req.body?.status;
  if (!['pending', 'approved', 'hidden'].includes(status)) {
    res.status(400).json({ error: 'حالة غير صالحة.' });
    return;
  }
  await db.prepare('UPDATE comments SET status = ? WHERE id = ?').run(status, id);
  await logAudit(req.admin!.id, 'MODERATE_COMMENT', 'comment', id, status);
  res.json({ ok: true });
});

router.post('/comments/:id/reply', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const schema = z.object({ body: z.string().trim().min(1).max(1500) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'نص الرد مطلوب.' });
    return;
  }
  const authorName = req.admin!.display_name || req.admin!.username;
  await db.prepare(`
    INSERT INTO comment_replies (comment_id, author_name, is_admin, body, status)
    VALUES (?, ?, 1, ?, 'approved')
  `).run(id, authorName, parsed.data.body);
  await db.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").run(id);
  await logAudit(req.admin!.id, 'REPLY_COMMENT', 'comment', id, 'رد إداري على تعليق');
  res.status(201).json({ ok: true });
});

router.delete('/comments/:id', async (req: AuthenticatedRequest, res) => {
  await db.prepare('DELETE FROM comments WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

router.patch('/guestbook/:id/status', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const status = req.body?.status;
  if (!['pending', 'approved', 'hidden'].includes(status)) {
    res.status(400).json({ error: 'حالة غير صالحة.' });
    return;
  }
  await db.prepare('UPDATE guestbook_messages SET status = ? WHERE id = ?').run(status, id);
  await logAudit(req.admin!.id, 'MODERATE_GUESTBOOK', 'guestbook_message', id, status);
  res.json({ ok: true });
});

router.delete('/guestbook/:id', async (req: AuthenticatedRequest, res) => {
  await db.prepare('DELETE FROM guestbook_messages WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

router.patch('/contacts/:id/status', async (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const status = req.body?.status;
  if (!['new', 'read', 'archived'].includes(status)) {
    res.status(400).json({ error: 'حالة غير صالحة.' });
    return;
  }
  await db.prepare('UPDATE contact_messages SET status = ? WHERE id = ?').run(status, id);
  res.json({ ok: true });
});

router.delete('/contacts/:id', async (req: AuthenticatedRequest, res) => {
  await db.prepare('DELETE FROM contact_messages WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

export default router;
