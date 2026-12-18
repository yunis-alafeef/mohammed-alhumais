import { db } from './db.ts';
import type {
  BlogPost,
  CommentItem,
  CommentReply,
  ExtraInfoField,
  GalleryAlbum,
  GalleryImage,
  InterestItem,
  JourneyItem,
  ProfileData,
  ProfileVisibility,
  SeoSettings,
  SocialLink,
  TagItem,
  VideoItem,
  WebsiteSection,
  WebsiteSettings,
} from '../src/types/site.ts';

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const DEFAULT_VISIBILITY: ProfileVisibility = {
  showBio: true,
  showSpecialty: true,
  showLocation: true,
  showEmail: true,
  showPhone: true,
  showWebsite: true,
  showSkills: true,
  showExtraInfo: true,
  showAvatar: true,
  showCover: true,
};

export async function getMediaUrlById(id: number | null | undefined): Promise<string | null> {
  if (!id) return null;
  const row = await db.prepare('SELECT url FROM media_files WHERE id = ?').get(id) as { url: string } | undefined;
  return row ? row.url : null;
}

export async function getProfile(respectVisibility = false): Promise<ProfileData> {
  const row = await db.prepare(`
    SELECT p.*,
      am.url AS avatar_url,
      cm.url AS cover_url
    FROM profile p
    LEFT JOIN media_files am ON am.id = p.avatar_media_id
    LEFT JOIN media_files cm ON cm.id = p.cover_media_id
    WHERE p.id = 1
  `).get() as Record<string, unknown>;

  const visibility: ProfileVisibility = {
    ...DEFAULT_VISIBILITY,
    ...safeJsonParse<Partial<ProfileVisibility>>(row?.visibility_json, {}),
  };

  const data: ProfileData = {
    id: 1,
    name_ar: String(row?.name_ar ?? 'محمد الهميس'),
    name_en: String(row?.name_en ?? 'Mohammed Al-Humaisi'),
    headline_ar: String(row?.headline_ar ?? ''),
    headline_en: String(row?.headline_en ?? ''),
    short_bio_ar: String(row?.short_bio_ar ?? ''),
    short_bio_en: String(row?.short_bio_en ?? ''),
    bio_ar: String(row?.bio_ar ?? ''),
    bio_en: String(row?.bio_en ?? ''),
    specialty_ar: String(row?.specialty_ar ?? ''),
    specialty_en: String(row?.specialty_en ?? ''),
    location_ar: String(row?.location_ar ?? ''),
    location_en: String(row?.location_en ?? ''),
    email: String(row?.email ?? ''),
    phone: String(row?.phone ?? ''),
    website_url: String(row?.website_url ?? ''),
    avatar_media_id: (row?.avatar_media_id as number | null) ?? null,
    cover_media_id: (row?.cover_media_id as number | null) ?? null,
    avatar_url: (row?.avatar_url as string | null) ?? null,
    cover_url: (row?.cover_url as string | null) ?? null,
    skills: safeJsonParse<string[]>(row?.skills_json, []),
    extra_info: safeJsonParse<ExtraInfoField[]>(row?.extra_info_json, []),
    visibility,
    updated_at: String(row?.updated_at ?? ''),
  };

  if (respectVisibility) {
    if (!visibility.showBio) {
      data.bio_ar = '';
      data.bio_en = '';
    }
    if (!visibility.showSpecialty) {
      data.specialty_ar = '';
      data.specialty_en = '';
    }
    if (!visibility.showLocation) {
      data.location_ar = '';
      data.location_en = '';
    }
    if (!visibility.showEmail) data.email = '';
    if (!visibility.showPhone) data.phone = '';
    if (!visibility.showWebsite) data.website_url = '';
    if (!visibility.showSkills) data.skills = [];
    if (!visibility.showExtraInfo) data.extra_info = [];
    if (!visibility.showAvatar) data.avatar_url = null;
    if (!visibility.showCover) data.cover_url = null;
  }

  return data;
}

export async function getWebsiteSettings(): Promise<WebsiteSettings> {
  const row = await db.prepare(`
    SELECT s.*,
      lm.url AS logo_url,
      bm.url AS bg_url
    FROM website_settings s
    LEFT JOIN media_files lm ON lm.id = s.logo_media_id
    LEFT JOIN media_files bm ON bm.id = s.bg_media_id
    WHERE s.id = 1
  `).get() as Record<string, unknown>;

  return {
    id: 1,
    site_name_ar: String(row?.site_name_ar ?? 'محمد الهميس'),
    site_name_en: String(row?.site_name_en ?? 'Mohammed Al-Humaisi'),
    logo_text: String(row?.logo_text ?? ''),
    logo_media_id: (row?.logo_media_id as number | null) ?? null,
    logo_url: (row?.logo_url as string | null) ?? null,
    default_lang: row?.default_lang === 'en' ? 'en' : 'ar',
    default_theme: row?.default_theme === 'light' ? 'light' : 'dark',
    primary_color: String(row?.primary_color ?? '#C9A45C'),
    secondary_color: String(row?.secondary_color ?? '#8C6B3A'),
    accent_color: String(row?.accent_color ?? '#D8B878'),
    font_display: String(row?.font_display ?? 'Alexandria'),
    font_body: String(row?.font_body ?? 'IBM Plex Sans Arabic'),
    button_style: (row?.button_style as WebsiteSettings['button_style']) || 'soft',
    card_style: (row?.card_style as WebsiteSettings['card_style']) || 'bordered',
    reduce_motion_default: Boolean(row?.reduce_motion_default),
    bg_media_id: (row?.bg_media_id as number | null) ?? null,
    bg_url: (row?.bg_url as string | null) ?? null,
    require_comment_moderation: Boolean(row?.require_comment_moderation),
    require_guestbook_moderation: Boolean(row?.require_guestbook_moderation),
    privacy_note: String(row?.privacy_note ?? ''),
    contact_enabled: Boolean(row?.contact_enabled),
    guestbook_enabled: Boolean(row?.guestbook_enabled),
    comments_enabled: Boolean(row?.comments_enabled),
    updated_at: String(row?.updated_at ?? ''),
  };
}

export async function getSeoSettings(): Promise<SeoSettings> {
  const row = await db.prepare(`
    SELECT s.*, om.url AS og_image_url
    FROM seo_settings s
    LEFT JOIN media_files om ON om.id = s.og_image_media_id
    WHERE s.id = 1
  `).get() as Record<string, unknown>;

  return {
    id: 1,
    title_template: String(row?.title_template ?? '%s | محمد الهميس'),
    site_title: String(row?.site_title ?? 'محمد الهميس | Mohammed Al-Humaisi'),
    site_description: String(row?.site_description ?? ''),
    keywords: String(row?.keywords ?? ''),
    og_image_media_id: (row?.og_image_media_id as number | null) ?? null,
    og_image_url: (row?.og_image_url as string | null) ?? null,
    twitter_handle: String(row?.twitter_handle ?? ''),
    robots_allow: Boolean(row?.robots_allow),
    canonical_url: String(row?.canonical_url ?? ''),
    updated_at: String(row?.updated_at ?? ''),
  };
}

export async function getWebsiteSections(includeHidden = false): Promise<WebsiteSection[]> {
  const rows = await db.prepare(
      includeHidden
        ? 'SELECT * FROM website_sections ORDER BY draft_sort_order ASC, id ASC'
        : 'SELECT * FROM website_sections ORDER BY sort_order ASC, id ASC'
    ).all() as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: Number(r.id),
    key: String(r.key),
    title_ar: String(r.title_ar),
    title_en: String(r.title_en),
    subtitle_ar: String(r.subtitle_ar ?? ''),
    subtitle_en: String(r.subtitle_en ?? ''),
    is_visible: Boolean(r.is_visible),
    sort_order: Number(r.sort_order),
    config: safeJsonParse<Record<string, unknown>>(r.config_json, {}),
    draft_title_ar: String(r.draft_title_ar),
    draft_title_en: String(r.draft_title_en),
    draft_subtitle_ar: String(r.draft_subtitle_ar ?? ''),
    draft_subtitle_en: String(r.draft_subtitle_en ?? ''),
    draft_is_visible: Boolean(r.draft_is_visible),
    draft_sort_order: Number(r.draft_sort_order),
    draft_config: safeJsonParse<Record<string, unknown>>(r.draft_config_json, {}),
    has_unpublished_changes: Boolean(r.has_unpublished_changes),
    updated_at: String(r.updated_at ?? ''),
  }));
}

export async function getSocialLinks(onlyVisible = true): Promise<SocialLink[]> {
  const sql = onlyVisible
    ? 'SELECT * FROM social_links WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC'
    : 'SELECT * FROM social_links ORDER BY sort_order ASC, id ASC';
  const rows = await db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    platform: String(r.platform),
    label: String(r.label),
    username: String(r.username ?? ''),
    url: String(r.url),
    icon_key: String(r.icon_key ?? 'globe'),
    description: String(r.description ?? ''),
    show_qr: Boolean(r.show_qr),
    sort_order: Number(r.sort_order),
    is_visible: Boolean(r.is_visible),
    created_at: String(r.created_at ?? ''),
  }));
}

export function mapVideoRow(r: Record<string, unknown>): VideoItem {
  return {
    id: Number(r.id),
    title: String(r.title),
    description: String(r.description ?? ''),
    url: String(r.url ?? ''),
    platform: r.platform as VideoItem['platform'],
    aspect_ratio: r.aspect_ratio === '9:16' ? '9:16' : '16:9',
    thumbnail_url: String(r.thumbnail_url ?? ''),
    thumbnail_media_id: (r.thumbnail_media_id as number | null) ?? null,
    video_media_id: (r.video_media_id as number | null) ?? null,
    resolved_thumbnail_url: (r.thumb_file_url as string | null) || String(r.thumbnail_url ?? '') || null,
    resolved_video_url: (r.video_file_url as string | null) || String(r.url ?? '') || null,
    category_id: (r.category_id as number | null) ?? null,
    category_name_ar: (r.category_name_ar as string | null) ?? null,
    category_name_en: (r.category_name_en as string | null) ?? null,
    published_at: String(r.published_at ?? ''),
    is_featured: Boolean(r.is_featured),
    is_visible: Boolean(r.is_visible),
    sort_order: Number(r.sort_order),
    created_at: String(r.created_at ?? ''),
    updated_at: String(r.updated_at ?? ''),
  };
}

export async function getVideos(options: { onlyVisible?: boolean; featuredOnly?: boolean; categoryId?: number; limit?: number } = {}): Promise<VideoItem[]> {
  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (options.onlyVisible !== false) conditions.push('v.is_visible = 1');
  if (options.featuredOnly) conditions.push('v.is_featured = 1');
  if (options.categoryId) {
    conditions.push('v.category_id = ?');
    params.push(options.categoryId);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limitSql = options.limit ? `LIMIT ${Math.max(1, Math.min(200, options.limit))}` : '';

  const rows = await db.prepare(`
    SELECT v.*,
      tm.url AS thumb_file_url,
      vm.url AS video_file_url,
      vc.name_ar AS category_name_ar,
      vc.name_en AS category_name_en
    FROM videos v
    LEFT JOIN media_files tm ON tm.id = v.thumbnail_media_id
    LEFT JOIN media_files vm ON vm.id = v.video_media_id
    LEFT JOIN video_categories vc ON vc.id = v.category_id
    ${where}
    ORDER BY v.is_featured DESC, v.sort_order ASC, v.id DESC
    ${limitSql}
  `).all(...params) as Array<Record<string, unknown>>;

  return rows.map(mapVideoRow);
}

export async function getAlbums(onlyVisible = true, includeImages = false): Promise<GalleryAlbum[]> {
  const where = onlyVisible ? 'WHERE a.is_visible = 1' : '';
  const rows = await db.prepare(`
    SELECT a.*,
      cm.url AS cover_url,
      (SELECT COUNT(*) FROM gallery_images gi WHERE gi.album_id = a.id ${onlyVisible ? 'AND gi.is_visible = 1' : ''}) AS images_count
    FROM gallery_albums a
    LEFT JOIN media_files cm ON cm.id = a.cover_media_id
    ${where}
    ORDER BY a.sort_order ASC, a.id DESC
  `).all() as Array<Record<string, unknown>>;

  const imageStmt = db.prepare(`
    SELECT gi.*, mf.url
    FROM gallery_images gi
    INNER JOIN media_files mf ON mf.id = gi.media_id
    WHERE gi.album_id = ? ${onlyVisible ? 'AND gi.is_visible = 1' : ''}
    ORDER BY gi.sort_order ASC, gi.id ASC
  `);

  return await Promise.all(rows.map(async (r) => {
      const albumId = Number(r.id);
      const images: GalleryImage[] | undefined = includeImages
        ? (await imageStmt.all(albumId) as Array<Record<string, unknown>>).map((img) => ({
            id: Number(img.id),
            album_id: Number(img.album_id),
            media_id: Number(img.media_id),
            url: String(img.url),
            alt_text: String(img.alt_text ?? ''),
            caption: String(img.caption ?? ''),
            sort_order: Number(img.sort_order),
            is_visible: Boolean(img.is_visible),
            created_at: String(img.created_at ?? ''),
          }))
        : undefined;

      return {
        id: albumId,
        title: String(r.title),
        description: String(r.description ?? ''),
        cover_media_id: (r.cover_media_id as number | null) ?? null,
        cover_url: (r.cover_url as string | null) ?? (images?.[0]?.url ?? null),
        is_visible: Boolean(r.is_visible),
        sort_order: Number(r.sort_order),
        images_count: Number(r.images_count ?? 0),
        images,
        created_at: String(r.created_at ?? ''),
      };
    }));
}

async function getTagsForPost(postId: number): Promise<TagItem[]> {
  const rows = await db.prepare(`
    SELECT t.id, t.name, t.slug
    FROM tags t
    INNER JOIN blog_post_tags pt ON pt.tag_id = t.id
    WHERE pt.post_id = ?
    ORDER BY t.name ASC
  `).all(postId) as Array<Record<string, unknown>>;
  return rows.map((r) => ({ id: Number(r.id), name: String(r.name), slug: String(r.slug) }));
}

export async function mapBlogPostRow(r: Record<string, unknown>): Promise<BlogPost> {
  const id = Number(r.id);
  return {
    id,
    title: String(r.title),
    slug: String(r.slug),
    excerpt: String(r.excerpt ?? ''),
    content: String(r.content ?? ''),
    cover_media_id: (r.cover_media_id as number | null) ?? null,
    cover_url: (r.cover_url as string | null) ?? null,
    category_id: (r.category_id as number | null) ?? null,
    category_name_ar: (r.category_name_ar as string | null) ?? null,
    category_name_en: (r.category_name_en as string | null) ?? null,
    status: r.status === 'published' ? 'published' : 'draft',
    published_at: (r.published_at as string | null) ?? null,
    reading_time_min: Number(r.reading_time_min ?? 1),
    views_count: Number(r.views_count ?? 0),
    tags: await getTagsForPost(id),
    created_at: String(r.created_at ?? ''),
    updated_at: String(r.updated_at ?? ''),
  };
}

export async function getBlogPosts(options: { onlyPublished?: boolean; categoryId?: number; tagSlug?: string; search?: string; limit?: number } = {}): Promise<BlogPost[]> {
  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (options.onlyPublished !== false) conditions.push("p.status = 'published'");
  if (options.categoryId) {
    conditions.push('p.category_id = ?');
    params.push(options.categoryId);
  }
  if (options.tagSlug) {
    conditions.push('EXISTS (SELECT 1 FROM blog_post_tags pt INNER JOIN tags t ON t.id = pt.tag_id WHERE pt.post_id = p.id AND t.slug = ?)');
    params.push(options.tagSlug);
  }
  if (options.search) {
    conditions.push('(p.title LIKE ? OR p.excerpt LIKE ?)');
    const pattern = `%${options.search}%`;
    params.push(pattern, pattern);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limitSql = options.limit ? `LIMIT ${Math.max(1, Math.min(200, options.limit))}` : '';

  const rows = await db.prepare(`
    SELECT p.*,
      cm.url AS cover_url,
      bc.name_ar AS category_name_ar,
      bc.name_en AS category_name_en
    FROM blog_posts p
    LEFT JOIN media_files cm ON cm.id = p.cover_media_id
    LEFT JOIN blog_categories bc ON bc.id = p.category_id
    ${where}
    ORDER BY COALESCE(p.published_at, p.created_at) DESC, p.id DESC
    ${limitSql}
  `).all(...params) as Array<Record<string, unknown>>;

  return Promise.all(rows.map(mapBlogPostRow));
}

export async function getJourneyItems(onlyVisible = true): Promise<JourneyItem[]> {
  const where = onlyVisible ? 'WHERE j.is_visible = 1' : '';
  const rows = await db.prepare(`
    SELECT j.*, mf.url AS media_url
    FROM journey_items j
    LEFT JOIN media_files mf ON mf.id = j.media_id
    ${where}
    ORDER BY j.sort_order ASC, j.id DESC
  `).all() as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    description: String(r.description ?? ''),
    date_label: String(r.date_label ?? ''),
    media_id: (r.media_id as number | null) ?? null,
    media_url: (r.media_url as string | null) ?? null,
    sort_order: Number(r.sort_order),
    is_visible: Boolean(r.is_visible),
    created_at: String(r.created_at ?? ''),
  }));
}

export async function getInterests(onlyVisible = true): Promise<InterestItem[]> {
  const where = onlyVisible ? 'WHERE is_visible = 1' : '';
  const rows = await db.prepare(`
    SELECT * FROM interests ${where} ORDER BY sort_order ASC, id ASC
  `).all() as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    description: String(r.description ?? ''),
    icon_key: String(r.icon_key ?? 'compass'),
    sort_order: Number(r.sort_order),
    is_visible: Boolean(r.is_visible),
    created_at: String(r.created_at ?? ''),
  }));
}

export async function getCommentsWithReplies(options: {
  targetType?: 'post' | 'video';
  targetId?: number;
  includeAll?: boolean;
}): Promise<CommentItem[]> {
  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (options.targetType && options.targetId) {
    conditions.push('c.target_type = ? AND c.target_id = ?');
    params.push(options.targetType, options.targetId);
  }
  if (!options.includeAll) {
    conditions.push("c.status = 'approved'");
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await db.prepare(`
    SELECT c.*,
      CASE
        WHEN c.target_type = 'post' THEN (SELECT title FROM blog_posts WHERE id = c.target_id)
        WHEN c.target_type = 'video' THEN (SELECT title FROM videos WHERE id = c.target_id)
      END AS target_title
    FROM comments c
    ${where}
    ORDER BY c.created_at DESC, c.id DESC
    LIMIT 200
  `).all(...params) as Array<Record<string, unknown>>;

  const replyStmt = db.prepare(
    options.includeAll
      ? 'SELECT * FROM comment_replies WHERE comment_id = ? ORDER BY created_at ASC, id ASC'
      : "SELECT * FROM comment_replies WHERE comment_id = ? AND status = 'approved' ORDER BY created_at ASC, id ASC"
  );

  return await Promise.all(rows.map(async (r) => {
      const id = Number(r.id);
      const replies: CommentReply[] = (await replyStmt.all(id) as Array<Record<string, unknown>>).map((rep) => ({
        id: Number(rep.id),
        comment_id: Number(rep.comment_id),
        author_name: String(rep.author_name),
        is_admin: Boolean(rep.is_admin),
        body: String(rep.body),
        status: rep.status as CommentReply['status'],
        created_at: String(rep.created_at ?? ''),
      }));

      return {
        id,
        target_type: r.target_type === 'video' ? 'video' : 'post',
        target_id: Number(r.target_id),
        target_title: (r.target_title as string | null) ?? undefined,
        author_name: String(r.author_name),
        ...(options.includeAll ? { author_email: String(r.author_email ?? '') } : {}),
        body: String(r.body),
        status: r.status as CommentItem['status'],
        created_at: String(r.created_at ?? ''),
        replies,
      };
    }));
}
