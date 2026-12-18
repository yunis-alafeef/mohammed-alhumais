import { db, runInTransaction, type Db } from './db.ts';

interface Migration {
  version: number;
  name: string;
  up: (db: Db) => Promise<void>;
}

const DEFAULT_VISIBILITY_JSON = JSON.stringify({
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
});

const DEFAULT_SECTIONS = [
  { key: 'hero', title_ar: 'الواجهة الرئيسية', title_en: 'Home', subtitle_ar: '', subtitle_en: '', sort_order: 1 },
  { key: 'about', title_ar: 'نبذة عني', title_en: 'About Me', subtitle_ar: 'التعريف الشخصي، التخصص، المهارات، والمعلومات العامة', subtitle_en: 'Personal overview, discipline, skills, and selected details', sort_order: 2 },
  { key: 'social', title_ar: 'الحسابات الاجتماعية', title_en: 'Social Media', subtitle_ar: 'روابط التواصل المباشرة والمنصات الرسمية', subtitle_en: 'Official social profiles and direct links', sort_order: 3 },
  { key: 'videos', title_ar: 'الفيديوهات والمقاطع', title_en: 'Videos & Reels', subtitle_ar: 'المقاطع الأفقية والعمودية المختارة', subtitle_en: 'Selected horizontal videos and vertical reels', sort_order: 4 },
  { key: 'gallery', title_ar: 'معرض الصور', title_en: 'Gallery', subtitle_ar: 'الألبومات واللقطات المصورة', subtitle_en: 'Curated photography albums and moments', sort_order: 5 },
  { key: 'blog', title_ar: 'المدونة والمقالات', title_en: 'Blog', subtitle_ar: 'كتابات وأفكار ومقالات منظمة', subtitle_en: 'Thoughts, essays, and structured articles', sort_order: 6 },
  { key: 'journey', title_ar: 'الرحلة والإنجازات', title_en: 'My Journey', subtitle_ar: 'المحطات الزمنية والمراحل البارزة', subtitle_en: 'Personal milestones and timeline chapters', sort_order: 7 },
  { key: 'interests', title_ar: 'الاهتمامات والهوايات', title_en: 'My Interests', subtitle_ar: 'المجالات والأنشطة التي أتابعها وأستمتع بها', subtitle_en: 'Fields, hobbies, and topics I care about', sort_order: 8 },
  { key: 'guestbook', title_ar: 'سجل الزوار', title_en: 'Guestbook', subtitle_ar: 'مساحة لرسائل الزوار بعد مراجعتها واعتمادها', subtitle_en: 'Messages from visitors, published after review', sort_order: 9 },
  { key: 'card', title_ar: 'البطاقة الرقمية', title_en: 'Digital Card', subtitle_ar: 'بطاقة تعريفية جاهزة للمشاركة والحفظ والتنزيل', subtitle_en: 'Shareable and downloadable personal identity card', sort_order: 10 },
  { key: 'contact', title_ar: 'تواصل معي', title_en: 'Contact', subtitle_ar: 'قنوات التواصل المباشر ونموذج المراسلة الآمن', subtitle_en: 'Direct contact channels and secure message form', sort_order: 11 },
];

const migrations: Migration[] = [
  {
    version: 1,
    name: 'initial_schema',
    up: async (db: Db) => {
      await db.exec(`
        CREATE TABLE IF NOT EXISTS admin_users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT NOT NULL UNIQUE COLLATE NOCASE,
          email TEXT NOT NULL UNIQUE COLLATE NOCASE,
          display_name TEXT NOT NULL DEFAULT '',
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'owner',
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          last_login_at TEXT
        );

        CREATE TABLE IF NOT EXISTS admin_sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          admin_id INTEGER NOT NULL,
          token_hash TEXT NOT NULL UNIQUE,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          expires_at TEXT NOT NULL,
          ip_address TEXT DEFAULT '',
          user_agent TEXT DEFAULT '',
          FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_admin_sessions_token ON admin_sessions(token_hash);

        CREATE TABLE IF NOT EXISTS media_files (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          filename TEXT NOT NULL UNIQUE,
          original_name TEXT NOT NULL,
          mime_type TEXT NOT NULL,
          size_bytes INTEGER NOT NULL,
          category TEXT NOT NULL CHECK (category IN ('image', 'video')),
          url TEXT NOT NULL,
          alt_text TEXT NOT NULL DEFAULT '',
          width INTEGER,
          height INTEGER,
          uploaded_by INTEGER,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (uploaded_by) REFERENCES admin_users(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS profile (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          name_ar TEXT NOT NULL DEFAULT 'محمد الهميس',
          name_en TEXT NOT NULL DEFAULT 'Mohammed Al-Humaisi',
          headline_ar TEXT NOT NULL DEFAULT '',
          headline_en TEXT NOT NULL DEFAULT '',
          short_bio_ar TEXT NOT NULL DEFAULT '',
          short_bio_en TEXT NOT NULL DEFAULT '',
          bio_ar TEXT NOT NULL DEFAULT '',
          bio_en TEXT NOT NULL DEFAULT '',
          specialty_ar TEXT NOT NULL DEFAULT '',
          specialty_en TEXT NOT NULL DEFAULT '',
          location_ar TEXT NOT NULL DEFAULT '',
          location_en TEXT NOT NULL DEFAULT '',
          email TEXT NOT NULL DEFAULT '',
          phone TEXT NOT NULL DEFAULT '',
          website_url TEXT NOT NULL DEFAULT '',
          avatar_media_id INTEGER,
          cover_media_id INTEGER,
          skills_json TEXT NOT NULL DEFAULT '[]',
          extra_info_json TEXT NOT NULL DEFAULT '[]',
          visibility_json TEXT NOT NULL DEFAULT '{}',
          updated_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (avatar_media_id) REFERENCES media_files(id) ON DELETE SET NULL,
          FOREIGN KEY (cover_media_id) REFERENCES media_files(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS social_links (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          platform TEXT NOT NULL,
          label TEXT NOT NULL,
          username TEXT NOT NULL DEFAULT '',
          url TEXT NOT NULL,
          icon_key TEXT NOT NULL DEFAULT 'globe',
          description TEXT NOT NULL DEFAULT '',
          show_qr INTEGER NOT NULL DEFAULT 1,
          sort_order INTEGER NOT NULL DEFAULT 0,
          is_visible INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS website_sections (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          key TEXT NOT NULL UNIQUE,
          title_ar TEXT NOT NULL,
          title_en TEXT NOT NULL,
          subtitle_ar TEXT NOT NULL DEFAULT '',
          subtitle_en TEXT NOT NULL DEFAULT '',
          is_visible INTEGER NOT NULL DEFAULT 1,
          sort_order INTEGER NOT NULL DEFAULT 0,
          config_json TEXT NOT NULL DEFAULT '{}',
          draft_title_ar TEXT NOT NULL,
          draft_title_en TEXT NOT NULL,
          draft_subtitle_ar TEXT NOT NULL DEFAULT '',
          draft_subtitle_en TEXT NOT NULL DEFAULT '',
          draft_is_visible INTEGER NOT NULL DEFAULT 1,
          draft_sort_order INTEGER NOT NULL DEFAULT 0,
          draft_config_json TEXT NOT NULL DEFAULT '{}',
          has_unpublished_changes INTEGER NOT NULL DEFAULT 0,
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS video_categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name_ar TEXT NOT NULL,
          name_en TEXT NOT NULL DEFAULT '',
          slug TEXT NOT NULL UNIQUE,
          sort_order INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS videos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          url TEXT NOT NULL DEFAULT '',
          platform TEXT NOT NULL DEFAULT 'youtube' CHECK (platform IN ('youtube', 'tiktok', 'instagram', 'external', 'upload')),
          aspect_ratio TEXT NOT NULL DEFAULT '16:9' CHECK (aspect_ratio IN ('16:9', '9:16')),
          thumbnail_url TEXT NOT NULL DEFAULT '',
          thumbnail_media_id INTEGER,
          video_media_id INTEGER,
          category_id INTEGER,
          published_at TEXT NOT NULL DEFAULT (date('now')),
          is_featured INTEGER NOT NULL DEFAULT 0,
          is_visible INTEGER NOT NULL DEFAULT 1,
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (thumbnail_media_id) REFERENCES media_files(id) ON DELETE SET NULL,
          FOREIGN KEY (video_media_id) REFERENCES media_files(id) ON DELETE SET NULL,
          FOREIGN KEY (category_id) REFERENCES video_categories(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS gallery_albums (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          cover_media_id INTEGER,
          is_visible INTEGER NOT NULL DEFAULT 1,
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (cover_media_id) REFERENCES media_files(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS gallery_images (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          album_id INTEGER NOT NULL,
          media_id INTEGER NOT NULL,
          caption TEXT NOT NULL DEFAULT '',
          alt_text TEXT NOT NULL DEFAULT '',
          sort_order INTEGER NOT NULL DEFAULT 0,
          is_visible INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (album_id) REFERENCES gallery_albums(id) ON DELETE CASCADE,
          FOREIGN KEY (media_id) REFERENCES media_files(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS blog_categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name_ar TEXT NOT NULL,
          name_en TEXT NOT NULL DEFAULT '',
          slug TEXT NOT NULL UNIQUE,
          sort_order INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS tags (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL UNIQUE,
          slug TEXT NOT NULL UNIQUE
        );

        CREATE TABLE IF NOT EXISTS blog_posts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          slug TEXT NOT NULL UNIQUE,
          excerpt TEXT NOT NULL DEFAULT '',
          content TEXT NOT NULL DEFAULT '',
          cover_media_id INTEGER,
          category_id INTEGER,
          status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
          published_at TEXT,
          reading_time_min INTEGER NOT NULL DEFAULT 1,
          views_count INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (cover_media_id) REFERENCES media_files(id) ON DELETE SET NULL,
          FOREIGN KEY (category_id) REFERENCES blog_categories(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS blog_post_tags (
          post_id INTEGER NOT NULL,
          tag_id INTEGER NOT NULL,
          PRIMARY KEY (post_id, tag_id),
          FOREIGN KEY (post_id) REFERENCES blog_posts(id) ON DELETE CASCADE,
          FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS journey_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          date_label TEXT NOT NULL DEFAULT '',
          media_id INTEGER,
          sort_order INTEGER NOT NULL DEFAULT 0,
          is_visible INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (media_id) REFERENCES media_files(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS interests (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          icon_key TEXT NOT NULL DEFAULT 'compass',
          sort_order INTEGER NOT NULL DEFAULT 0,
          is_visible INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS comments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          target_type TEXT NOT NULL CHECK (target_type IN ('post', 'video')),
          target_id INTEGER NOT NULL,
          author_name TEXT NOT NULL,
          author_email TEXT NOT NULL DEFAULT '',
          body TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'hidden')),
          ip_hash TEXT NOT NULL DEFAULT '',
          content_hash TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        CREATE INDEX IF NOT EXISTS idx_comments_target ON comments(target_type, target_id, status);

        CREATE TABLE IF NOT EXISTS comment_replies (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          comment_id INTEGER NOT NULL,
          author_name TEXT NOT NULL,
          is_admin INTEGER NOT NULL DEFAULT 0,
          body TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'hidden')),
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS guestbook_messages (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          visitor_name TEXT NOT NULL,
          message TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'hidden')),
          ip_hash TEXT NOT NULL DEFAULT '',
          content_hash TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS contact_messages (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          sender_name TEXT NOT NULL,
          sender_email TEXT NOT NULL DEFAULT '',
          subject TEXT NOT NULL DEFAULT '',
          message TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'archived')),
          ip_hash TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS website_settings (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          site_name_ar TEXT NOT NULL DEFAULT 'محمد الهميس',
          site_name_en TEXT NOT NULL DEFAULT 'Mohammed Al-Humaisi',
          logo_text TEXT NOT NULL DEFAULT '',
          logo_media_id INTEGER,
          default_lang TEXT NOT NULL DEFAULT 'ar' CHECK (default_lang IN ('ar', 'en')),
          default_theme TEXT NOT NULL DEFAULT 'dark' CHECK (default_theme IN ('dark', 'light')),
          primary_color TEXT NOT NULL DEFAULT '#C9A45C',
          secondary_color TEXT NOT NULL DEFAULT '#8C6B3A',
          accent_color TEXT NOT NULL DEFAULT '#D8B878',
          font_display TEXT NOT NULL DEFAULT 'Alexandria',
          font_body TEXT NOT NULL DEFAULT 'IBM Plex Sans Arabic',
          button_style TEXT NOT NULL DEFAULT 'soft' CHECK (button_style IN ('soft', 'rounded', 'sharp')),
          card_style TEXT NOT NULL DEFAULT 'bordered' CHECK (card_style IN ('bordered', 'elevated', 'glass')),
          reduce_motion_default INTEGER NOT NULL DEFAULT 0,
          bg_media_id INTEGER,
          require_comment_moderation INTEGER NOT NULL DEFAULT 1,
          require_guestbook_moderation INTEGER NOT NULL DEFAULT 1,
          privacy_note TEXT NOT NULL DEFAULT '',
          contact_enabled INTEGER NOT NULL DEFAULT 1,
          guestbook_enabled INTEGER NOT NULL DEFAULT 1,
          comments_enabled INTEGER NOT NULL DEFAULT 1,
          updated_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (logo_media_id) REFERENCES media_files(id) ON DELETE SET NULL,
          FOREIGN KEY (bg_media_id) REFERENCES media_files(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS seo_settings (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          title_template TEXT NOT NULL DEFAULT '%s | محمد الهميس',
          site_title TEXT NOT NULL DEFAULT 'محمد الهميس | Mohammed Al-Humaisi',
          site_description TEXT NOT NULL DEFAULT 'المنصة الشخصية الرسمية لمحمد الهميس.',
          keywords TEXT NOT NULL DEFAULT '',
          og_image_media_id INTEGER,
          twitter_handle TEXT NOT NULL DEFAULT '',
          robots_allow INTEGER NOT NULL DEFAULT 1,
          canonical_url TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (og_image_media_id) REFERENCES media_files(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS analytics_events (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          event_type TEXT NOT NULL,
          path TEXT NOT NULL,
          referrer TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        CREATE INDEX IF NOT EXISTS idx_analytics_path ON analytics_events(event_type, path);

        CREATE TABLE IF NOT EXISTS audit_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          admin_id INTEGER,
          action TEXT NOT NULL,
          entity_type TEXT NOT NULL,
          entity_id TEXT,
          details TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE SET NULL
        );
      `);
    },
  },
  {
    version: 2,
    name: 'initialize_empty_structural_rows',
    up: async (db: Db) => {
      // ONLY empty technical rows & structural section definitions — NO fake personal content!
      const insertProfile = db.prepare(`
        INSERT OR IGNORE INTO profile (id, name_ar, name_en, visibility_json)
        VALUES (1, 'محمد الهميس', 'Mohammed Al-Humaisi', ?)
      `);
      await insertProfile.run(DEFAULT_VISIBILITY_JSON);

      const insertSettings = db.prepare(`
        INSERT OR IGNORE INTO website_settings (id) VALUES (1)
      `);
      await insertSettings.run();

      const insertSeo = db.prepare(`
        INSERT OR IGNORE INTO seo_settings (id) VALUES (1)
      `);
      await insertSeo.run();

      const insertSection = db.prepare(`
        INSERT OR IGNORE INTO website_sections (
          key, title_ar, title_en, subtitle_ar, subtitle_en, is_visible, sort_order, config_json,
          draft_title_ar, draft_title_en, draft_subtitle_ar, draft_subtitle_en, draft_is_visible, draft_sort_order, draft_config_json,
          has_unpublished_changes
        ) VALUES (?, ?, ?, ?, ?, 1, ?, '{}', ?, ?, ?, ?, 1, ?, '{}', 0)
      `);
      for (const s of DEFAULT_SECTIONS) {
        await insertSection.run(
                    s.key,
                    s.title_ar,
                    s.title_en,
                    s.subtitle_ar,
                    s.subtitle_en,
                    s.sort_order,
                    s.title_ar,
                    s.title_en,
                    s.subtitle_ar,
                    s.subtitle_en,
                    s.sort_order
                  );
      }
    },
  },
  {
    version: 3,
    name: 'seed_default_instagram_snapchat_links',
    up: async (db: Db) => {
      // Default official platforms (Instagram + Snapchat). The owner edits the
      // username and URL from Admin → Social Links. Only inserted when missing.
      const exists = db.prepare('SELECT COUNT(*) AS c FROM social_links WHERE platform = ?');
      const insert = db.prepare(`
        INSERT INTO social_links (platform, label, username, url, icon_key, description, show_qr, sort_order, is_visible)
        VALUES (?, ?, ?, ?, ?, ?, 1, ?, 1)
      `);
      const defaults = [
        {
          platform: 'instagram',
          label: 'Instagram',
          username: '@username',
          url: 'https://www.instagram.com/',
          icon_key: 'instagram',
          description: 'الحساب الرسمي على إنستغرام',
          sort_order: 0,
        },
        {
          platform: 'snapchat',
          label: 'Snapchat',
          username: '@username',
          url: 'https://www.snapchat.com/',
          icon_key: 'snapchat',
          description: 'الحساب الرسمي على سناب شات',
          sort_order: 1,
        },
      ];
      for (const d of defaults) {
        const row = await exists.get(d.platform) as { c: number } | undefined;
        if (!row || Number(row.c) === 0) {
          await insert.run(d.platform, d.label, d.username, d.url, d.icon_key, d.description, d.sort_order);
        }
      }
    },
  },
];

export async function runMigrations(): Promise<void> {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const getApplied = db.prepare('SELECT version FROM schema_migrations');
  const applied = new Set(
    (await getApplied.all() as Array<{ version: number }>).map((row) => row.version)
  );

  for (const migration of migrations) {
    if (applied.has(migration.version)) continue;
    await runInTransaction(async (tx) => {
      // Re-check inside the write lock: several serverless instances may cold-start at once.
      const already = await tx.prepare('SELECT 1 AS ok FROM schema_migrations WHERE version = ?').get(migration.version);
      if (already) return;
      await migration.up(tx);
      await tx.prepare('INSERT INTO schema_migrations (version, name) VALUES (?, ?)').run(
        migration.version,
        migration.name
      );
    });
  }
}

let migrationsPromise: Promise<void> | null = null;

/** Runs migrations once per process (safe to call on every request). */
export function ensureMigrations(): Promise<void> {
  if (!migrationsPromise) {
    migrationsPromise = runMigrations().catch((error) => {
      migrationsPromise = null;
      throw error;
    });
  }
  return migrationsPromise;
}
