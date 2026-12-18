export type ThemeMode = 'dark' | 'light';
export type LangCode = 'ar' | 'en';
export type ButtonStyle = 'soft' | 'rounded' | 'sharp';
export type CardStyle = 'bordered' | 'elevated' | 'glass';

export interface ProfileVisibility {
  showBio: boolean;
  showSpecialty: boolean;
  showLocation: boolean;
  showEmail: boolean;
  showPhone: boolean;
  showWebsite: boolean;
  showSkills: boolean;
  showExtraInfo: boolean;
  showAvatar: boolean;
  showCover: boolean;
}

export interface ExtraInfoField {
  id: string;
  label_ar: string;
  label_en: string;
  value: string;
}

export interface MediaFile {
  id: number;
  filename: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  category: 'image' | 'video';
  url: string;
  alt_text: string;
  width: number | null;
  height: number | null;
  created_at: string;
  usages?: string[];
}

export interface ProfileData {
  id: number;
  name_ar: string;
  name_en: string;
  headline_ar: string;
  headline_en: string;
  short_bio_ar: string;
  short_bio_en: string;
  bio_ar: string;
  bio_en: string;
  specialty_ar: string;
  specialty_en: string;
  location_ar: string;
  location_en: string;
  email: string;
  phone: string;
  website_url: string;
  avatar_media_id: number | null;
  cover_media_id: number | null;
  avatar_url: string | null;
  cover_url: string | null;
  skills: string[];
  extra_info: ExtraInfoField[];
  visibility: ProfileVisibility;
  updated_at: string;
}

export interface SocialLink {
  id: number;
  platform: string;
  label: string;
  username: string;
  url: string;
  icon_key: string;
  description: string;
  show_qr: boolean;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
}

export interface WebsiteSection {
  id: number;
  key: string;
  title_ar: string;
  title_en: string;
  subtitle_ar: string;
  subtitle_en: string;
  is_visible: boolean;
  sort_order: number;
  config: Record<string, unknown>;
  draft_title_ar: string;
  draft_title_en: string;
  draft_subtitle_ar: string;
  draft_subtitle_en: string;
  draft_is_visible: boolean;
  draft_sort_order: number;
  draft_config: Record<string, unknown>;
  has_unpublished_changes: boolean;
  updated_at: string;
}

export interface VideoCategory {
  id: number;
  name_ar: string;
  name_en: string;
  slug: string;
  sort_order: number;
}

export interface VideoItem {
  id: number;
  title: string;
  description: string;
  url: string;
  platform: 'youtube' | 'tiktok' | 'instagram' | 'external' | 'upload';
  aspect_ratio: '16:9' | '9:16';
  thumbnail_url: string;
  thumbnail_media_id: number | null;
  video_media_id: number | null;
  resolved_thumbnail_url: string | null;
  resolved_video_url: string | null;
  category_id: number | null;
  category_name_ar?: string | null;
  category_name_en?: string | null;
  published_at: string;
  is_featured: boolean;
  is_visible: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface GalleryImage {
  id: number;
  album_id: number;
  media_id: number;
  url: string;
  alt_text: string;
  caption: string;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
}

export interface GalleryAlbum {
  id: number;
  title: string;
  description: string;
  cover_media_id: number | null;
  cover_url: string | null;
  is_visible: boolean;
  sort_order: number;
  images_count?: number;
  images?: GalleryImage[];
  created_at: string;
}

export interface BlogCategory {
  id: number;
  name_ar: string;
  name_en: string;
  slug: string;
  sort_order: number;
}

export interface TagItem {
  id: number;
  name: string;
  slug: string;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_media_id: number | null;
  cover_url: string | null;
  category_id: number | null;
  category_name_ar?: string | null;
  category_name_en?: string | null;
  status: 'draft' | 'published';
  published_at: string | null;
  reading_time_min: number;
  views_count: number;
  tags: TagItem[];
  created_at: string;
  updated_at: string;
}

export interface JourneyItem {
  id: number;
  title: string;
  description: string;
  date_label: string;
  media_id: number | null;
  media_url: string | null;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
}

export interface InterestItem {
  id: number;
  title: string;
  description: string;
  icon_key: string;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
}

export interface CommentReply {
  id: number;
  comment_id: number;
  author_name: string;
  is_admin: boolean;
  body: string;
  status: 'pending' | 'approved' | 'hidden';
  created_at: string;
}

export interface CommentItem {
  id: number;
  target_type: 'post' | 'video';
  target_id: number;
  target_title?: string;
  author_name: string;
  author_email?: string;
  body: string;
  status: 'pending' | 'approved' | 'hidden';
  created_at: string;
  replies: CommentReply[];
}

export interface GuestbookMessage {
  id: number;
  visitor_name: string;
  message: string;
  status: 'pending' | 'approved' | 'hidden';
  created_at: string;
}

export interface ContactMessage {
  id: number;
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'archived';
  created_at: string;
}

export interface WebsiteSettings {
  id: number;
  site_name_ar: string;
  site_name_en: string;
  logo_text: string;
  logo_media_id: number | null;
  logo_url: string | null;
  default_lang: LangCode;
  default_theme: ThemeMode;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  font_display: string;
  font_body: string;
  button_style: ButtonStyle;
  card_style: CardStyle;
  reduce_motion_default: boolean;
  bg_media_id: number | null;
  bg_url: string | null;
  require_comment_moderation: boolean;
  require_guestbook_moderation: boolean;
  privacy_note: string;
  contact_enabled: boolean;
  guestbook_enabled: boolean;
  comments_enabled: boolean;
  updated_at: string;
}

export interface SeoSettings {
  id: number;
  title_template: string;
  site_title: string;
  site_description: string;
  keywords: string;
  og_image_media_id: number | null;
  og_image_url: string | null;
  twitter_handle: string;
  robots_allow: boolean;
  canonical_url: string;
  updated_at: string;
}

export interface PublicSiteBootstrap {
  profile: ProfileData;
  socialLinks: SocialLink[];
  sections: WebsiteSection[];
  settings: WebsiteSettings;
  seo: SeoSettings;
  counts: {
    posts: number;
    videos: number;
    albums: number;
    images: number;
    journey: number;
    interests: number;
    guestbook: number;
  };
  featuredVideos: VideoItem[];
  recentPosts: BlogPost[];
  albums: GalleryAlbum[];
  journey: JourneyItem[];
  interests: InterestItem[];
  guestbook: GuestbookMessage[];
}

export interface AdminUserSummary {
  id: number;
  username: string;
  email: string;
  display_name: string;
  role: string;
  created_at: string;
  last_login_at: string | null;
}

export interface AuditLogEntry {
  id: number;
  admin_id: number | null;
  admin_name?: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: string;
  created_at: string;
}

export interface DashboardSummary {
  stats: {
    publishedPosts: number;
    draftPosts: number;
    videos: number;
    albums: number;
    images: number;
    socialLinks: number;
    journeyItems: number;
    interests: number;
    mediaFiles: number;
    pendingComments: number;
    pendingGuestbook: number;
    newContactMessages: number;
    pageViews: number;
  };
  recentLogs: AuditLogEntry[];
  topPages: Array<{ path: string; views: number }>;
  setupProgress: Array<{ key: string; label_ar: string; label_en: string; done: boolean; targetTab: string }>;
}
