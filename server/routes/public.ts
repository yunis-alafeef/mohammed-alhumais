import { Router } from 'express';
import { db } from '../db.ts';
import { createRateLimiter, hashContent, hashIp } from '../auth.ts';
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
  mapBlogPostRow,
} from '../serializers.ts';
import {
  commentCreateSchema,
  contactCreateSchema,
  guestbookCreateSchema,
  replyCreateSchema,
} from '../validation.ts';

const router = Router();

const interactionLimiter = createRateLimiter({
  keyPrefix: 'interact',
  windowMs: 10 * 60 * 1000,
  maxRequests: 15,
  message: 'تم إرسال عدد كبير من الطلبات خلال فترة قصيرة. يرجى المحاولة لاحقاً.',
});

const contactLimiter = createRateLimiter({
  keyPrefix: 'contact',
  windowMs: 15 * 60 * 1000,
  maxRequests: 6,
  message: 'تم إرسال عدة رسائل مؤخراً. يرجى الانتظار قليلاً قبل الإرسال مجدداً.',
});

function getClientIp(req: { headers: Record<string, string | string[] | undefined>; socket: { remoteAddress?: string } }): string {
  return String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
}

// Single fast bootstrap payload for initial site hydration
router.get('/bootstrap', async (_req, res) => {
  const profile = await getProfile(true);
  const socialLinks = await getSocialLinks(true);
  const sections = await getWebsiteSections(false);
  const settings = await getWebsiteSettings();
  const seo = await getSeoSettings();

  const counts = {
    posts: (await db.prepare("SELECT COUNT(*) AS c FROM blog_posts WHERE status = 'published'").get() as { c: number }).c,
    videos: (await db.prepare('SELECT COUNT(*) AS c FROM videos WHERE is_visible = 1').get() as { c: number }).c,
    albums: (await db.prepare('SELECT COUNT(*) AS c FROM gallery_albums WHERE is_visible = 1').get() as { c: number }).c,
    images: (await db.prepare('SELECT COUNT(*) AS c FROM gallery_images WHERE is_visible = 1').get() as { c: number }).c,
    journey: (await db.prepare('SELECT COUNT(*) AS c FROM journey_items WHERE is_visible = 1').get() as { c: number }).c,
    interests: (await db.prepare('SELECT COUNT(*) AS c FROM interests WHERE is_visible = 1').get() as { c: number }).c,
    guestbook: (await db.prepare("SELECT COUNT(*) AS c FROM guestbook_messages WHERE status = 'approved'").get() as { c: number }).c,
  };

  const featuredVideos = await getVideos({ onlyVisible: true, limit: 6 });
  const recentPosts = await getBlogPosts({ onlyPublished: true, limit: 4 });
  const albums = (await getAlbums(true, false)).slice(0, 4);
  const journey = await getJourneyItems(true);
  const interests = await getInterests(true);
  const guestbook = (
    await db.prepare(
            "SELECT id, visitor_name, message, status, created_at FROM guestbook_messages WHERE status = 'approved' ORDER BY created_at DESC LIMIT 6"
          ).all() as Array<Record<string, unknown>>
  ).map((g) => ({
    id: Number(g.id),
    visitor_name: String(g.visitor_name),
    message: String(g.message),
    status: 'approved' as const,
    created_at: String(g.created_at),
  }));

  res.json({
    profile,
    socialLinks,
    sections,
    settings,
    seo,
    counts,
    featuredVideos,
    recentPosts,
    albums,
    journey,
    interests,
    guestbook,
  });
});

router.get('/social', async (_req, res) => {
  res.json({ items: await getSocialLinks(true) });
});

router.get('/videos', async (req, res) => {
  const categoryId = req.query.category ? Number(req.query.category) : undefined;
  const videos = await getVideos({
      onlyVisible: true,
      categoryId: categoryId && Number.isFinite(categoryId) ? categoryId : undefined,
    });
  const categories = await db.prepare('SELECT * FROM video_categories ORDER BY sort_order ASC, id ASC').all();
  res.json({ items: videos, categories });
});

router.get('/gallery', async (_req, res) => {
  const albums = await getAlbums(true, true);
  res.json({ items: albums });
});

router.get('/blog', async (req, res) => {
  const categoryId = req.query.category ? Number(req.query.category) : undefined;
  const tagSlug = typeof req.query.tag === 'string' ? req.query.tag.trim() : undefined;
  const search = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : undefined;
  const posts = await getBlogPosts({
      onlyPublished: true,
      categoryId: categoryId && Number.isFinite(categoryId) ? categoryId : undefined,
      tagSlug: tagSlug || undefined,
      search: search || undefined,
    });
  const categories = await db.prepare('SELECT * FROM blog_categories ORDER BY sort_order ASC, id ASC').all();
  const tags = await db.prepare(`
    SELECT t.* FROM tags t
    WHERE EXISTS (
      SELECT 1 FROM blog_post_tags pt
      INNER JOIN blog_posts p ON p.id = pt.post_id
      WHERE pt.tag_id = t.id AND p.status = 'published'
    )
    ORDER BY t.name ASC
  `).all();
  res.json({ items: posts, categories, tags });
});

router.get('/blog/:slug', async (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const row = await db.prepare(`
    SELECT p.*, cm.url AS cover_url, bc.name_ar AS category_name_ar, bc.name_en AS category_name_en
    FROM blog_posts p
    LEFT JOIN media_files cm ON cm.id = p.cover_media_id
    LEFT JOIN blog_categories bc ON bc.id = p.category_id
    WHERE p.slug = ? AND p.status = 'published'
    LIMIT 1
  `).get(slug) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'المقال غير موجود.' });
    return;
  }

  const post = await mapBlogPostRow(row);
  await db.prepare('UPDATE blog_posts SET views_count = views_count + 1 WHERE id = ?').run(post.id);

  // Related posts by same category
  const related = (await getBlogPosts({
      onlyPublished: true,
      categoryId: post.category_id || undefined,
      limit: 4,
    })).filter((p) => p.id !== post.id).slice(0, 3);

  const comments = await getCommentsWithReplies({ targetType: 'post', targetId: post.id, includeAll: false });
  res.json({ post: { ...post, views_count: post.views_count + 1 }, related, comments });
});

router.get('/journey', async (_req, res) => {
  res.json({ items: await getJourneyItems(true) });
});

router.get('/interests', async (_req, res) => {
  res.json({ items: await getInterests(true) });
});

router.get('/comments', async (req, res) => {
  const targetType = req.query.target_type === 'video' ? 'video' : 'post';
  const targetId = Number(req.query.target_id);
  if (!Number.isInteger(targetId) || targetId <= 0) {
    res.status(400).json({ error: 'معرف المحتوى غير صالح.' });
    return;
  }
  res.json({ items: await getCommentsWithReplies({ targetType, targetId, includeAll: false }) });
});

router.post('/comments', interactionLimiter, async (req, res) => {
  const settings = await getWebsiteSettings();
  if (!settings.comments_enabled) {
    res.status(403).json({ error: 'التعليقات متوقفة حالياً.' });
    return;
  }

  const parsed = commentCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات التعليق غير صالحة.' });
    return;
  }

  // Honeypot anti-spam trap
  if (parsed.data.website_honeypot.trim().length > 0) {
    res.status(201).json({ ok: true, moderated: true });
    return;
  }

  // Ensure target exists
  const exists =
    parsed.data.target_type === 'post'
      ? await db.prepare("SELECT id FROM blog_posts WHERE id = ? AND status = 'published'").get(parsed.data.target_id)
      : await db.prepare('SELECT id FROM videos WHERE id = ? AND is_visible = 1').get(parsed.data.target_id);
  if (!exists) {
    res.status(404).json({ error: 'المحتوى غير موجود.' });
    return;
  }

  const ipHash = hashIp(getClientIp(req));
  const contentHash = hashContent(`${parsed.data.target_type}:${parsed.data.target_id}:${parsed.data.body}`);

  const duplicate = await db.prepare(`
    SELECT id FROM comments
    WHERE content_hash = ? AND created_at > datetime('now', '-5 minutes')
    LIMIT 1
  `).get(contentHash);
  if (duplicate) {
    res.status(409).json({ error: 'تم إرسال نفس التعليق مسبقاً. يرجى الانتظار.' });
    return;
  }

  const status = settings.require_comment_moderation ? 'pending' : 'approved';
  const info = await db.prepare(`
    INSERT INTO comments (target_type, target_id, author_name, author_email, body, status, ip_hash, content_hash)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
      parsed.data.target_type,
      parsed.data.target_id,
      parsed.data.author_name,
      parsed.data.author_email || '',
      parsed.data.body,
      status,
      ipHash,
      contentHash
    );

  res.status(201).json({
    ok: true,
    id: Number(info.lastInsertRowid),
    status,
    moderated: status === 'pending',
    message:
      status === 'pending'
        ? 'تم إرسال تعليقك بنجاح وسيظهر بعد مراجعته واعتماده.'
        : 'تم نشر تعليقك بنجاح.',
  });
});

router.post('/comments/reply', interactionLimiter, async (req, res) => {
  const settings = await getWebsiteSettings();
  if (!settings.comments_enabled) {
    res.status(403).json({ error: 'التعليقات متوقفة حالياً.' });
    return;
  }

  const parsed = replyCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات الرد غير صالحة.' });
    return;
  }

  if (parsed.data.website_honeypot.trim().length > 0) {
    res.status(201).json({ ok: true, moderated: true });
    return;
  }

  const parent = await db.prepare("SELECT id FROM comments WHERE id = ? AND status = 'approved'").get(parsed.data.comment_id);
  if (!parent) {
    res.status(404).json({ error: 'التعليق الأساسي غير موجود.' });
    return;
  }

  const status = settings.require_comment_moderation ? 'pending' : 'approved';
  await db.prepare(`
    INSERT INTO comment_replies (comment_id, author_name, is_admin, body, status)
    VALUES (?, ?, 0, ?, ?)
  `).run(parsed.data.comment_id, parsed.data.author_name, parsed.data.body, status);

  res.status(201).json({
    ok: true,
    status,
    moderated: status === 'pending',
    message: status === 'pending' ? 'تم إرسال ردك وسيظهر بعد المراجعة.' : 'تم إضافة ردك بنجاح.',
  });
});

router.get('/guestbook', async (_req, res) => {
  const items = (
    await db.prepare(
            "SELECT id, visitor_name, message, status, created_at FROM guestbook_messages WHERE status = 'approved' ORDER BY created_at DESC LIMIT 100"
          ).all() as Array<Record<string, unknown>>
  ).map((g) => ({
    id: Number(g.id),
    visitor_name: String(g.visitor_name),
    message: String(g.message),
    status: 'approved',
    created_at: String(g.created_at),
  }));
  res.json({ items });
});

router.post('/guestbook', interactionLimiter, async (req, res) => {
  const settings = await getWebsiteSettings();
  if (!settings.guestbook_enabled) {
    res.status(403).json({ error: 'سجل الزوار متوقف حالياً.' });
    return;
  }

  const parsed = guestbookCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات الرسالة غير صالحة.' });
    return;
  }

  if (parsed.data.website_honeypot.trim().length > 0) {
    res.status(201).json({ ok: true, moderated: true });
    return;
  }

  const ipHash = hashIp(getClientIp(req));
  const contentHash = hashContent(parsed.data.message);
  const duplicate = await db.prepare(`
    SELECT id FROM guestbook_messages
    WHERE content_hash = ? AND created_at > datetime('now', '-10 minutes')
    LIMIT 1
  `).get(contentHash);
  if (duplicate) {
    res.status(409).json({ error: 'تم إرسال هذه الرسالة مسبقاً.' });
    return;
  }

  const status = settings.require_guestbook_moderation ? 'pending' : 'approved';
  await db.prepare(`
    INSERT INTO guestbook_messages (visitor_name, message, status, ip_hash, content_hash)
    VALUES (?, ?, ?, ?, ?)
  `).run(parsed.data.visitor_name, parsed.data.message, status, ipHash, contentHash);

  res.status(201).json({
    ok: true,
    status,
    moderated: status === 'pending',
    message:
      status === 'pending'
        ? 'شكراً لك! تم استلام رسالتك وستظهر في سجل الزوار بعد مراجعتها.'
        : 'شكراً لك! تمت إضافة رسالتك بنجاح.',
  });
});

router.post('/contact', contactLimiter, async (req, res) => {
  const settings = await getWebsiteSettings();
  if (!settings.contact_enabled) {
    res.status(403).json({ error: 'نموذج التواصل متوقف حالياً.' });
    return;
  }

  const parsed = contactCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'بيانات الرسالة غير صالحة.' });
    return;
  }

  if (parsed.data.website_honeypot.trim().length > 0) {
    res.status(201).json({ ok: true });
    return;
  }

  const ipHash = hashIp(getClientIp(req));
  await db.prepare(`
    INSERT INTO contact_messages (sender_name, sender_email, subject, message, status, ip_hash)
    VALUES (?, ?, ?, ?, 'new', ?)
  `).run(
        parsed.data.sender_name,
        parsed.data.sender_email,
        parsed.data.subject,
        parsed.data.message,
        ipHash
      );

  res.status(201).json({
    ok: true,
    message: 'تم إرسال رسالتك بنجاح. شكراً لتواصلك!',
  });
});

router.post('/analytics', async (req, res) => {
  const pagePath = typeof req.body?.path === 'string' ? req.body.path.trim().slice(0, 200) : '/';
  const referrer = typeof req.body?.referrer === 'string' ? req.body.referrer.trim().slice(0, 300) : '';
  if (!pagePath.startsWith('/admin') && pagePath.startsWith('/')) {
    await db.prepare(`
      INSERT INTO analytics_events (event_type, path, referrer)
      VALUES ('page_view', ?, ?)
    `).run(pagePath, referrer);
  }
  res.status(204).end();
});

export default router;
