# معمارية المشروع — PROJECT_ARCHITECTURE.md

يوضح هذا المستند البنية المعمارية والتقنية لمنصة **محمد الهميس | Mohammed Al-Humaisi**.

## 1. طبقات النظام

1. **طبقة العرض (React 19 + TypeScript + Tailwind v4):**
   - فصل كامل بين الواجهة العامة (`PublicLayout` + الصفحات العامة) ولوحة التحكم الإدارية (`AdminDashboardPage` المستقلة).
   - نظام تصميم مزدوج عبر متغيرات CSS الدلالية (`:root` و`.dark`) مع دعم `@custom-variant dark` في Tailwind v4 وربط حي بإعدادات استوديو المظهر.
2. **طبقة الحالة والاتصال (`SiteContext` و`src/lib/api.ts`):**
   - تحميل أولي سريع عبر نقطة موحدة `/api/public/bootstrap`.
   - تخزين تفضيل المظهر (`mah_theme_pref`) واللغة (`mah_lang_pref`) في `localStorage`.
   - تخزين رمز جلسة الإدارة داخل الذاكرة فقط (`Authorization: Bearer`) وتمريره تلقائياً في الطلبات الإدارية.
3. **طبقة الخادم والـ API (Express 4 + Zod):**
   - `/api/auth/*`: التهيئة الذرية لأول حساب، تسجيل الدخول، التحقق، الخروج، وتغيير كلمة المرور.
   - `/api/public/*`: جلب البيانات العامة، التصفية والبحث، التعليقات والردود، سجل الزوار، التواصل، وتسجيل المشاهدات.
   - `/api/admin/*`: محمية بالكامل بوسيط `requireAdmin` مع التحقق من الجلسة في قاعدة البيانات.
   - نقاط توليد ديناميكية لـ `/sitemap.xml` و`/robots.txt` وحقن وسوم Open Graph في صفحة HTML.
4. **طبقة البيانات والتخزين (`server/db.ts` و`server/migrations.ts` و`server/uploads.ts`):**
   - قاعدة بيانات SQLite علائقية باستخدام `node:sqlite` (`DatabaseSync`) مع وضع `WAL` وتفعيل المفاتيح الأجنبية `PRAGMA foreign_keys = ON`.
   - تخزين الملفات المرفوعة في مجلد `uploads/` المعزول مع أسماء `UUID` آمنة، وفحص الارتباطات قبل أي حذف.

## 2. نموذج قاعدة البيانات (22 جدولاً)

| المجموعة | الجداول |
| :--- | :--- |
| الهوية والمصادقة | `schema_migrations`, `admin_users`, `admin_sessions`, `audit_logs` |
| الملف الشخصي والروابط | `profile`, `social_links`, `website_sections` |
| الوسائط والمعرض | `media_files`, `video_categories`, `videos`, `gallery_albums`, `gallery_images` |
| المدونة والرحلة | `blog_categories`, `tags`, `blog_posts`, `blog_post_tags`, `journey_items`, `interests` |
| التفاعل والمراجعة | `comments`, `comment_replies`, `guestbook_messages`, `contact_messages` |
| الإعدادات والتحليلات | `website_settings`, `seo_settings`, `analytics_events` |

## 3. تدفق عمل منشئ الموقع (Draft / Publish)

يحتفظ جدول `website_sections` بنسختين لكل قسم:
- النسخة المنشورة للزوار (`title_*`, `subtitle_*`, `is_visible`, `sort_order`).
- نسخة المسودة الإدارية (`draft_*`) مع مؤشر `has_unpublished_changes`.

عند الحفظ كمسودة لا يتأثر الموقع العام؛ وعند الضغط على **نشر التغييرات** تُنسخ المسودة ذرياً داخل معاملة SQL (`BEGIN IMMEDIATE ... COMMIT`).

## 4. آلية إدارة الوسائط الآمنة

1. تمر كل عملية رفع عبر `multer` بقائمة بيضاء صارمة لصيغ الصور والفيديو.
2. حد الحجم الأقصى: `10MB` للصور و`50MB` للفيديو.
3. تُمنع أسماء الملفات الأصلية من الوصول إلى نظام الملفات وتُستبدل بمعرفات `UUID`.
4. قبل حذف أي ملف من `media_files` يفحص `getMediaUsages()` جميع الجداول المرتبطة (الملف الشخصي، المقالات، الفيديوهات، المعرض، الرحلة، المظهر، SEO) ويمنع الحذف إذا كان الملف مستخدماً.
5. تُقدم الملفات تحت `/uploads` مع ترويسة `X-Content-Type-Options: nosniff`.

## 5. نظام المصادقة والصلاحيات

- لا توجد بيانات اعتماد ثابتة في الكود.
- عند فراغ جدول `admin_users` يعمل مسار `POST /api/auth/setup` لمرة واحدة فقط داخل معاملة ذرية.
- يتم تجزئة كلمات المرور باستخدام `crypto.scryptSync` مع ملح عشوائي (16 بايت)، والتحقق باستخدام `crypto.timingSafeEqual`.
- تُطبق حدود معدل الطلبات (Sliding-Window Rate Limiting) على الدخول والتهيئة والتعليقات وسجل الزوار ونموذج التواصل.
