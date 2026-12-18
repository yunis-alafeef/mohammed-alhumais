import { z } from 'zod';

export function isSafeUrl(url: string, allowRelative = true): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (allowRelative && (trimmed.startsWith('/') || trimmed.startsWith('#'))) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:';
  } catch {
    return false;
  }
}

export const safeUrlSchema = (allowRelative = true) =>
  z.string().max(1000).refine((val) => isSafeUrl(val, allowRelative), {
    message: 'الرابط غير صالح أو يستخدم بروتوكولاً غير مدعوم.',
  });

export function slugify(input: string): string {
  const base = input
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\p{L}\p{N}-]+/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return base || `item-${Date.now()}`;
}

export function estimateReadingTime(content: string): number {
  const words = content
    .replace(/<[^>]*>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

export const setupAdminSchema = z.object({
  username: z.string().trim().min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل').max(40).regex(/^[a-zA-Z0-9._-]+$/, 'استخدم أحرفاً إنجليزية وأرقاماً فقط'),
  email: z.string().trim().email('البريد الإلكتروني غير صالح').max(120),
  display_name: z.string().trim().min(2).max(80),
  password: z.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل').max(128),
  setup_token: z.string().max(256).optional().default(''),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'أدخل اسم المستخدم أو البريد الإلكتروني').max(120),
  password: z.string().min(1, 'أدخل كلمة المرور').max(128),
});

export const changePasswordSchema = z.object({
  current_password: z.string().min(1).max(128),
  new_password: z.string().min(8, 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل').max(128),
});

export const profileUpdateSchema = z.object({
  name_ar: z.string().trim().min(1).max(100),
  name_en: z.string().trim().max(100).default(''),
  headline_ar: z.string().trim().max(160).default(''),
  headline_en: z.string().trim().max(160).default(''),
  short_bio_ar: z.string().trim().max(400).default(''),
  short_bio_en: z.string().trim().max(400).default(''),
  bio_ar: z.string().trim().max(5000).default(''),
  bio_en: z.string().trim().max(5000).default(''),
  specialty_ar: z.string().trim().max(160).default(''),
  specialty_en: z.string().trim().max(160).default(''),
  location_ar: z.string().trim().max(120).default(''),
  location_en: z.string().trim().max(120).default(''),
  email: z.string().trim().max(160).refine((v) => !v || z.string().email().safeParse(v).success, 'البريد الإلكتروني غير صالح').default(''),
  phone: z.string().trim().max(40).default(''),
  website_url: safeUrlSchema(false).default(''),
  avatar_media_id: z.number().int().positive().nullable().default(null),
  cover_media_id: z.number().int().positive().nullable().default(null),
  skills: z.array(z.string().trim().min(1).max(60)).max(50).default([]),
  extra_info: z.array(z.object({
    id: z.string().max(60),
    label_ar: z.string().trim().max(80),
    label_en: z.string().trim().max(80),
    value: z.string().trim().max(300),
  })).max(30).default([]),
  visibility: z.object({
    showBio: z.boolean(),
    showSpecialty: z.boolean(),
    showLocation: z.boolean(),
    showEmail: z.boolean(),
    showPhone: z.boolean(),
    showWebsite: z.boolean(),
    showSkills: z.boolean(),
    showExtraInfo: z.boolean(),
    showAvatar: z.boolean(),
    showCover: z.boolean(),
  }),
});

export const socialLinkSchema = z.object({
  platform: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(80),
  username: z.string().trim().max(100).default(''),
  url: safeUrlSchema(false).refine((v) => v.trim().length > 0, 'الرابط مطلوب'),
  icon_key: z.string().trim().max(40).default('globe'),
  description: z.string().trim().max(240).default(''),
  show_qr: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(9999).default(0),
  is_visible: z.boolean().default(true),
});

export const videoSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000).default(''),
  url: safeUrlSchema(true).default(''),
  platform: z.enum(['youtube', 'tiktok', 'instagram', 'external', 'upload']),
  aspect_ratio: z.enum(['16:9', '9:16']).default('16:9'),
  thumbnail_url: safeUrlSchema(true).default(''),
  thumbnail_media_id: z.number().int().positive().nullable().default(null),
  video_media_id: z.number().int().positive().nullable().default(null),
  category_id: z.number().int().positive().nullable().default(null),
  published_at: z.string().trim().max(40).default(''),
  is_featured: z.boolean().default(false),
  is_visible: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(9999).default(0),
});

export const albumSchema = z.object({
  title: z.string().trim().min(1).max(140),
  description: z.string().trim().max(1000).default(''),
  cover_media_id: z.number().int().positive().nullable().default(null),
  is_visible: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(9999).default(0),
});

export const albumImageSchema = z.object({
  media_id: z.number().int().positive(),
  caption: z.string().trim().max(400).default(''),
  alt_text: z.string().trim().max(200).default(''),
  sort_order: z.number().int().min(0).max(9999).default(0),
  is_visible: z.boolean().default(true),
});

export const blogPostSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z.string().trim().max(180).optional().default(''),
  excerpt: z.string().trim().max(500).default(''),
  content: z.string().max(100000).default(''),
  cover_media_id: z.number().int().positive().nullable().default(null),
  category_id: z.number().int().positive().nullable().default(null),
  status: z.enum(['draft', 'published']).default('draft'),
  published_at: z.string().trim().max(40).nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
});

export const journeySchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000).default(''),
  date_label: z.string().trim().max(60).default(''),
  media_id: z.number().int().positive().nullable().default(null),
  sort_order: z.number().int().min(0).max(9999).default(0),
  is_visible: z.boolean().default(true),
});

export const interestSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(600).default(''),
  icon_key: z.string().trim().max(40).default('compass'),
  sort_order: z.number().int().min(0).max(9999).default(0),
  is_visible: z.boolean().default(true),
});

export const commentCreateSchema = z.object({
  target_type: z.enum(['post', 'video']),
  target_id: z.number().int().positive(),
  author_name: z.string().trim().min(2, 'يرجى إدخال الاسم').max(80),
  author_email: z.string().trim().max(120).optional().default(''),
  body: z.string().trim().min(3, 'التعليق قصير جداً').max(1500),
  website_honeypot: z.string().max(100).optional().default(''),
});

export const replyCreateSchema = z.object({
  comment_id: z.number().int().positive(),
  author_name: z.string().trim().min(2).max(80),
  body: z.string().trim().min(2).max(1500),
  website_honeypot: z.string().max(100).optional().default(''),
});

export const guestbookCreateSchema = z.object({
  visitor_name: z.string().trim().min(2, 'يرجى إدخال الاسم').max(80),
  message: z.string().trim().min(3, 'الرسالة قصيرة جداً').max(1200),
  website_honeypot: z.string().max(100).optional().default(''),
});

export const contactCreateSchema = z.object({
  sender_name: z.string().trim().min(2, 'يرجى إدخال الاسم').max(80),
  sender_email: z.string().trim().email('البريد الإلكتروني غير صالح').max(120),
  subject: z.string().trim().min(2, 'يرجى إدخال الموضوع').max(160),
  message: z.string().trim().min(5, 'يرجى كتابة نص الرسالة').max(3000),
  website_honeypot: z.string().max(100).optional().default(''),
});

const hexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'صيغة اللون غير صالحة');

export const websiteSettingsSchema = z.object({
  site_name_ar: z.string().trim().min(1).max(100),
  site_name_en: z.string().trim().max(100).default(''),
  logo_text: z.string().trim().max(60).default(''),
  logo_media_id: z.number().int().positive().nullable().default(null),
  default_lang: z.enum(['ar', 'en']).default('ar'),
  default_theme: z.enum(['dark', 'light']).default('dark'),
  primary_color: hexColorSchema.default('#536DFE'),
  secondary_color: hexColorSchema.default('#65D6E8'),
  accent_color: hexColorSchema.default('#A9A7FF'),
  font_display: z.enum(['Alexandria', 'IBM Plex Sans Arabic', 'Tajawal']).default('Alexandria'),
  font_body: z.enum(['IBM Plex Sans Arabic', 'Tajawal', 'Alexandria']).default('IBM Plex Sans Arabic'),
  button_style: z.enum(['soft', 'rounded', 'sharp']).default('soft'),
  card_style: z.enum(['bordered', 'elevated', 'glass']).default('bordered'),
  reduce_motion_default: z.boolean().default(false),
  bg_media_id: z.number().int().positive().nullable().default(null),
  require_comment_moderation: z.boolean().default(true),
  require_guestbook_moderation: z.boolean().default(true),
  privacy_note: z.string().trim().max(1000).default(''),
  contact_enabled: z.boolean().default(true),
  guestbook_enabled: z.boolean().default(true),
  comments_enabled: z.boolean().default(true),
});

export const seoSettingsSchema = z.object({
  title_template: z.string().trim().max(140).default('%s | محمد الهميس'),
  site_title: z.string().trim().min(1).max(160),
  site_description: z.string().trim().max(400).default(''),
  keywords: z.string().trim().max(500).default(''),
  og_image_media_id: z.number().int().positive().nullable().default(null),
  twitter_handle: z.string().trim().max(60).default(''),
  robots_allow: z.boolean().default(true),
  canonical_url: safeUrlSchema(false).default(''),
});

export const sectionDraftUpdateSchema = z.object({
  sections: z.array(z.object({
    id: z.number().int().positive(),
    draft_title_ar: z.string().trim().min(1).max(120),
    draft_title_en: z.string().trim().max(120).default(''),
    draft_subtitle_ar: z.string().trim().max(300).default(''),
    draft_subtitle_en: z.string().trim().max(300).default(''),
    draft_is_visible: z.boolean(),
    draft_sort_order: z.number().int().min(0).max(999),
  })).min(1).max(30),
});
