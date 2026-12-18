import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatDate } from '../../lib/media';
import { useSite } from '../../context/SiteContext';
import { INTEREST_ICON_KEYS, renderInterestIcon } from '../IconPicker';
import { MediaPickerField, MediaPickerModal } from './MediaPicker';
import type {
  BlogCategory,
  BlogPost,
  GalleryAlbum,
  InterestItem,
  JourneyItem,
  VideoCategory,
  VideoItem,
} from '../../types/site';

type SubTab = 'blog' | 'videos' | 'gallery' | 'journey' | 'interests';

export function ContentStudioPanel({ onSaved }: { onSaved: () => void }) {
  const { t } = useSite();
  const [sub, setSub] = useState<SubTab>('blog');

  const tabs: Array<{ key: SubTab; label: string }> = [
    { key: 'blog', label: t('المقالات', 'Blog') },
    { key: 'videos', label: t('الفيديوهات', 'Videos') },
    { key: 'gallery', label: t('الألبومات والصور', 'Gallery') },
    { key: 'journey', label: t('الرحلة والإنجازات', 'Journey') },
    { key: 'interests', label: t('الاهتمامات', 'Interests') },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-muted)] w-fit">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setSub(item.key)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              sub === item.key ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {sub === 'blog' && <BlogEditor onSaved={onSaved} />}
      {sub === 'videos' && <VideosEditor onSaved={onSaved} />}
      {sub === 'gallery' && <GalleryEditor onSaved={onSaved} />}
      {sub === 'journey' && <JourneyEditor onSaved={onSaved} />}
      {sub === 'interests' && <InterestsEditor onSaved={onSaved} />}
    </div>
  );
}

function BlogEditor({ onSaved }: { onSaved: () => void }) {
  const { lang, t } = useSite();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [editing, setEditing] = useState<Partial<BlogPost> & { tagsText?: string } | null>(null);
  const [newCat, setNewCat] = useState('');

  useEffect(() => {
    apiRequest<{ items: BlogPost[]; categories: BlogCategory[] }>('/api/admin/blog')
      .then((res) => {
        setPosts(res.items);
        setCategories(res.categories);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const payload = {
      title: editing.title || '',
      slug: editing.slug || '',
      excerpt: editing.excerpt || '',
      content: editing.content || '',
      cover_media_id: editing.cover_media_id ?? null,
      category_id: editing.category_id ?? null,
      status: editing.status || 'draft',
      tags: (editing.tagsText || '')
        .split(/[,،]/)
        .map((s) => s.trim())
        .filter(Boolean),
    };
    const res = editing.id
      ? await apiRequest<{ items: BlogPost[] }>(`/api/admin/blog/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      : await apiRequest<{ items: BlogPost[] }>('/api/admin/blog', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
    setPosts(res.items);
    setEditing(null);
    onSaved();
  };

  const addCat = async () => {
    if (!newCat.trim()) return;
    const res = await apiRequest<{ categories: BlogCategory[] }>('/api/admin/blog/categories', {
      method: 'POST',
      body: JSON.stringify({ name_ar: newCat.trim(), name_en: '' }),
    });
    setCategories(res.categories);
    setNewCat('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            placeholder={t('تصنيف جديد...', 'New category...')}
            className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs"
          />
          <button type="button" onClick={addCat} className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium">
            {t('إضافة تصنيف', 'Add Category')}
          </button>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ title: '', content: '', excerpt: '', status: 'draft', tagsText: '' })}
          className="btn-shape inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Plus className="w-4 h-4" />
          <span>{t('مقال جديد', 'New Article')}</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="surface-card rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder={t('عنوان المقال *', 'Title *')} value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
            <input dir="ltr" placeholder="slug (اختياري)" value={editing.slug || ''} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
            <select value={editing.category_id || ''} onChange={(e) => setEditing({ ...editing, category_id: e.target.value ? Number(e.target.value) : null })} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm">
              <option value="">{t('بدون تصنيف', 'No Category')}</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}
            </select>
            <select value={editing.status || 'draft'} onChange={(e) => setEditing({ ...editing, status: e.target.value as 'draft' | 'published' })} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm">
              <option value="draft">{t('مسودة', 'Draft')}</option>
              <option value="published">{t('منشور', 'Published')}</option>
            </select>
          </div>
          <input placeholder={t('مقتطف قصير للمقال', 'Short excerpt')} value={editing.excerpt || ''} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
          <input placeholder={t('الوسوم (افصل بينها بفاصلة)', 'Tags (comma separated)')} value={editing.tagsText || ''} onChange={(e) => setEditing({ ...editing, tagsText: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
          <MediaPickerField
            label={t('صورة الغلاف', 'Cover Image')}
            valueId={editing.cover_media_id ?? null}
            valueUrl={editing.cover_url}
            onSelect={(m) => setEditing({ ...editing, cover_media_id: m?.id ?? null, cover_url: m?.url ?? null })}
          />
          <textarea rows={9} placeholder={t('اكتب محتوى المقال هنا (يدعم النص العادي أو HTML الآمن)...', 'Write article content...')} value={editing.content || ''} onChange={(e) => setEditing({ ...editing, content: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm leading-relaxed" />
          <div className="flex items-center gap-3">
            <button type="submit" className="btn-shape px-5 py-2 text-xs font-semibold text-white" style={{ backgroundColor: 'var(--brand-primary)' }}>{t('حفظ المقال', 'Save Article')}</button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-xs text-[var(--text-muted)]">{t('إلغاء', 'Cancel')}</button>
          </div>
        </form>
      )}

      {posts.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">{t('لا توجد مقالات بعد.', 'No articles yet.')}</div>
      ) : (
        <div className="surface-card rounded-2xl divide-y divide-[var(--border-subtle)]">
          {posts.map((p) => (
            <div key={p.id} className="p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-[var(--text-primary)] truncate">{p.title}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {p.status === 'published' ? t('منشور', 'Published') : t('مسودة', 'Draft')} · <span className="font-mono-tabular">{formatDate(p.published_at || p.created_at, lang)}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setEditing({ ...p, tagsText: p.tags.map((x) => x.name).join('، ') })} className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs">{t('تعديل', 'Edit')}</button>
                <button type="button" onClick={async () => { const res = await apiRequest<{ items: BlogPost[] }>(`/api/admin/blog/${p.id}`, { method: 'DELETE' }); setPosts(res.items); onSaved(); }} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function VideosEditor({ onSaved }: { onSaved: () => void }) {
  const { t } = useSite();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [categories, setCategories] = useState<VideoCategory[]>([]);
  const [editing, setEditing] = useState<Partial<VideoItem> | null>(null);
  const [newCat, setNewCat] = useState('');

  useEffect(() => {
    apiRequest<{ items: VideoItem[]; categories: VideoCategory[] }>('/api/admin/videos')
      .then((res) => { setVideos(res.items); setCategories(res.categories); })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const payload = {
      title: editing.title || '',
      description: editing.description || '',
      url: editing.url || '',
      platform: editing.platform || 'youtube',
      aspect_ratio: editing.aspect_ratio || '16:9',
      thumbnail_url: editing.thumbnail_url || '',
      thumbnail_media_id: editing.thumbnail_media_id ?? null,
      video_media_id: editing.video_media_id ?? null,
      category_id: editing.category_id ?? null,
      published_at: editing.published_at || '',
      is_featured: Boolean(editing.is_featured),
      is_visible: editing.is_visible ?? true,
      sort_order: editing.sort_order ?? 0,
    };
    const res = editing.id
      ? await apiRequest<{ items: VideoItem[] }>(`/api/admin/videos/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) })
      : await apiRequest<{ items: VideoItem[] }>('/api/admin/videos', { method: 'POST', body: JSON.stringify(payload) });
    setVideos(res.items);
    setEditing(null);
    onSaved();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder={t('تصنيف فيديو...', 'Video category...')} className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs" />
          <button type="button" onClick={async () => { if (!newCat.trim()) return; const r = await apiRequest<{ categories: VideoCategory[] }>('/api/admin/videos/categories', { method: 'POST', body: JSON.stringify({ name_ar: newCat.trim(), name_en: '' }) }); setCategories(r.categories); setNewCat(''); }} className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium">{t('إضافة', 'Add')}</button>
        </div>
        <button type="button" onClick={() => setEditing({ platform: 'youtube', aspect_ratio: '16:9', is_visible: true, is_featured: false })} className="btn-shape inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white" style={{ backgroundColor: 'var(--brand-primary)' }}>
          <Plus className="w-4 h-4" /><span>{t('فيديو جديد', 'New Video')}</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="surface-card rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input required placeholder={t('عنوان الفيديو *', 'Title *')} value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
            <select value={editing.platform || 'youtube'} onChange={(e) => setEditing({ ...editing, platform: e.target.value as VideoItem['platform'] })} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm">
              <option value="youtube">YouTube</option>
              <option value="tiktok">TikTok</option>
              <option value="instagram">Instagram Reels</option>
              <option value="external">{t('رابط خارجي', 'External Link')}</option>
              <option value="upload">{t('رفع ملف فيديو', 'Uploaded File')}</option>
            </select>
            <select value={editing.aspect_ratio || '16:9'} onChange={(e) => setEditing({ ...editing, aspect_ratio: e.target.value as '16:9' | '9:16' })} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm">
              <option value="16:9">{t('أفقي 16:9', 'Horizontal 16:9')}</option>
              <option value="9:16">{t('عمودي 9:16 (Reels/TikTok)', 'Vertical 9:16')}</option>
            </select>
          </div>
          {editing.platform === 'upload' ? (
            <MediaPickerField label={t('ملف الفيديو', 'Video File')} category="video" valueId={editing.video_media_id ?? null} valueUrl={editing.resolved_video_url} onSelect={(m) => setEditing({ ...editing, video_media_id: m?.id ?? null, resolved_video_url: m?.url ?? null })} />
          ) : (
            <input dir="ltr" placeholder="https://youtube.com/..." value={editing.url || ''} onChange={(e) => setEditing({ ...editing, url: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
          )}
          <MediaPickerField label={t('صورة الغلاف', 'Thumbnail')} valueId={editing.thumbnail_media_id ?? null} valueUrl={editing.resolved_thumbnail_url} onSelect={(m) => setEditing({ ...editing, thumbnail_media_id: m?.id ?? null, resolved_thumbnail_url: m?.url ?? null })} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select value={editing.category_id || ''} onChange={(e) => setEditing({ ...editing, category_id: e.target.value ? Number(e.target.value) : null })} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm">
              <option value="">{t('بدون تصنيف', 'No Category')}</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}
            </select>
            <input type="date" value={editing.published_at || ''} onChange={(e) => setEditing({ ...editing, published_at: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
          </div>
          <textarea rows={3} placeholder={t('وصف اختياري', 'Description')} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
          <div className="flex items-center gap-6 text-xs">
            <label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(editing.is_featured)} onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })} className="accent-[#C9A45C]" /><span>{t('تثبيت في الرئيسية', 'Pin to Home')}</span></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={editing.is_visible ?? true} onChange={(e) => setEditing({ ...editing, is_visible: e.target.checked })} className="accent-[#C9A45C]" /><span>{t('ظاهر للزوار', 'Visible')}</span></label>
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" className="btn-shape px-5 py-2 text-xs font-semibold text-white" style={{ backgroundColor: 'var(--brand-primary)' }}>{t('حفظ الفيديو', 'Save Video')}</button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-xs text-[var(--text-muted)]">{t('إلغاء', 'Cancel')}</button>
          </div>
        </form>
      )}

      {videos.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">{t('لا توجد فيديوهات بعد.', 'No videos yet.')}</div>
      ) : (
        <div className="surface-card rounded-2xl divide-y divide-[var(--border-subtle)]">
          {videos.map((v) => (
            <div key={v.id} className="p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-[var(--text-primary)] truncate">{v.title}</p>
                <p className="text-xs text-[var(--text-muted)]">{v.platform} · <span className="font-mono-tabular">{v.aspect_ratio}</span> {v.is_featured ? `· ${t('مثبت', 'Pinned')}` : ''}</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setEditing(v)} className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs">{t('تعديل', 'Edit')}</button>
                <button type="button" onClick={async () => { const r = await apiRequest<{ items: VideoItem[] }>(`/api/admin/videos/${v.id}`, { method: 'DELETE' }); setVideos(r.items); onSaved(); }} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function GalleryEditor({ onSaved }: { onSaved: () => void }) {
  const { t } = useSite();
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [addingToAlbumId, setAddingToAlbumId] = useState<number | null>(null);

  useEffect(() => {
    apiRequest<{ items: GalleryAlbum[] }>('/api/admin/gallery').then((res) => setAlbums(res.items)).catch(() => {});
  }, []);

  const createAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const res = await apiRequest<{ items: GalleryAlbum[] }>('/api/admin/gallery/albums', {
      method: 'POST',
      body: JSON.stringify({ title: newTitle.trim(), description: newDesc.trim(), is_visible: true }),
    });
    setAlbums(res.items);
    setNewTitle('');
    setNewDesc('');
    onSaved();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={createAlbum} className="surface-card rounded-2xl p-5 flex flex-col sm:flex-row gap-3">
        <input required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={t('اسم الألبوم الجديد', 'New album title')} className="flex-1 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
        <input value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder={t('وصف اختياري', 'Optional description')} className="flex-1 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
        <button type="submit" className="btn-shape px-5 py-2 text-xs font-semibold text-white whitespace-nowrap" style={{ backgroundColor: 'var(--brand-primary)' }}>{t('إنشاء ألبوم', 'Create Album')}</button>
      </form>

      {albums.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">{t('لا توجد ألبومات بعد.', 'No albums yet.')}</div>
      ) : (
        albums.map((a) => (
          <div key={a.id} className="surface-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-base">{a.title}</h4>
                {a.description && <p className="text-xs text-[var(--text-muted)]">{a.description}</p>}
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setAddingToAlbumId(a.id)} className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium">{t('إضافة صورة', 'Add Photo')}</button>
                <button type="button" onClick={async () => { const r = await apiRequest<{ items: GalleryAlbum[] }>(`/api/admin/gallery/albums/${a.id}`, { method: 'DELETE' }); setAlbums(r.items); onSaved(); }} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
            {(a.images || []).length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {(a.images || []).map((img) => (
                  <div key={img.id} className="relative group rounded-xl overflow-hidden border border-[var(--border-subtle)] aspect-square">
                    <img src={img.url} alt={img.alt_text} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={async () => { const r = await apiRequest<{ items: GalleryAlbum[] }>(`/api/admin/gallery/images/${img.id}`, { method: 'DELETE' }); setAlbums(r.items); onSaved(); }}
                      className="absolute top-1.5 end-1.5 p-1.5 rounded-lg bg-black/70 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      )}

      {addingToAlbumId !== null && (
        <MediaPickerModal
          category="image"
          onClose={() => setAddingToAlbumId(null)}
          onSelect={async (m) => {
            const res = await apiRequest<{ items: GalleryAlbum[] }>(`/api/admin/gallery/albums/${addingToAlbumId}/images`, {
              method: 'POST',
              body: JSON.stringify({ media_id: m.id, caption: '', alt_text: m.alt_text || m.original_name }),
            });
            setAlbums(res.items);
            setAddingToAlbumId(null);
            onSaved();
          }}
        />
      )}
    </div>
  );
}

function JourneyEditor({ onSaved }: { onSaved: () => void }) {
  const { t } = useSite();
  const [items, setItems] = useState<JourneyItem[]>([]);
  const [editing, setEditing] = useState<Partial<JourneyItem> | null>(null);

  useEffect(() => {
    apiRequest<{ items: JourneyItem[] }>('/api/admin/journey').then((r) => setItems(r.items)).catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const payload = {
      title: editing.title || '',
      description: editing.description || '',
      date_label: editing.date_label || '',
      media_id: editing.media_id ?? null,
      sort_order: editing.sort_order ?? items.length,
      is_visible: editing.is_visible ?? true,
    };
    const r = editing.id
      ? await apiRequest<{ items: JourneyItem[] }>(`/api/admin/journey/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) })
      : await apiRequest<{ items: JourneyItem[] }>('/api/admin/journey', { method: 'POST', body: JSON.stringify(payload) });
    setItems(r.items);
    setEditing(null);
    onSaved();
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button type="button" onClick={() => setEditing({ title: '', date_label: '', description: '', is_visible: true })} className="btn-shape inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white" style={{ backgroundColor: 'var(--brand-primary)' }}>
          <Plus className="w-4 h-4" /><span>{t('محطة جديدة', 'Add Milestone')}</span>
        </button>
      </div>
      {editing && (
        <form onSubmit={handleSave} className="surface-card rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required placeholder={t('العنوان *', 'Title *')} value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
            <input placeholder={t('التاريخ (مثال: 2026)', 'Date label')} value={editing.date_label || ''} onChange={(e) => setEditing({ ...editing, date_label: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
          </div>
          <textarea rows={3} placeholder={t('الوصف', 'Description')} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
          <MediaPickerField label={t('صورة اختيارية', 'Optional Image')} valueId={editing.media_id ?? null} valueUrl={editing.media_url} onSelect={(m) => setEditing({ ...editing, media_id: m?.id ?? null, media_url: m?.url ?? null })} />
          <div className="flex gap-3">
            <button type="submit" className="btn-shape px-5 py-2 text-xs font-semibold text-white" style={{ backgroundColor: 'var(--brand-primary)' }}>{t('حفظ', 'Save')}</button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-xs text-[var(--text-muted)]">{t('إلغاء', 'Cancel')}</button>
          </div>
        </form>
      )}
      {items.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">{t('لا توجد محطات مسجلة بعد.', 'No milestones yet.')}</div>
      ) : (
        <div className="surface-card rounded-2xl divide-y divide-[var(--border-subtle)]">
          {items.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-sm">{item.title}</p>
                <p className="text-xs font-mono-tabular text-[var(--text-muted)]">{item.date_label}</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setEditing(item)} className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs">{t('تعديل', 'Edit')}</button>
                <button type="button" onClick={async () => { const r = await apiRequest<{ items: JourneyItem[] }>(`/api/admin/journey/${item.id}`, { method: 'DELETE' }); setItems(r.items); onSaved(); }} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InterestsEditor({ onSaved }: { onSaved: () => void }) {
  const { t } = useSite();
  const [items, setItems] = useState<InterestItem[]>([]);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [iconKey, setIconKey] = useState('compass');

  useEffect(() => {
    apiRequest<{ items: InterestItem[] }>('/api/admin/interests').then((r) => setItems(r.items)).catch(() => {});
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const r = await apiRequest<{ items: InterestItem[] }>('/api/admin/interests', {
      method: 'POST',
      body: JSON.stringify({ title: title.trim(), description: desc.trim(), icon_key: iconKey, sort_order: items.length, is_visible: true }),
    });
    setItems(r.items);
    setTitle('');
    setDesc('');
    onSaved();
  };

  return (
    <div className="space-y-5">
      <form onSubmit={add} className="surface-card rounded-2xl p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('اسم الاهتمام *', 'Interest title *')} className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
          <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder={t('وصف مختصر', 'Short description')} className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
          <select value={iconKey} onChange={(e) => setIconKey(e.target.value)} className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm">
            {INTEREST_ICON_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>
        <button type="submit" className="btn-shape px-5 py-2 text-xs font-semibold text-white" style={{ backgroundColor: 'var(--brand-primary)' }}>{t('إضافة اهتمام', 'Add Interest')}</button>
      </form>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((item) => (
          <div key={item.id} className="surface-card rounded-2xl p-4 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#C9A45C]/15 border border-[#2A251D] text-[#D8B878] flex items-center justify-center shrink-0">{renderInterestIcon(item.icon_key, 'w-4 h-4')}</div>
              <div>
                <p className="font-semibold text-sm">{item.title}</p>
                {item.description && <p className="text-xs text-[var(--text-muted)]">{item.description}</p>}
              </div>
            </div>
            <button type="button" onClick={async () => { const r = await apiRequest<{ items: InterestItem[] }>(`/api/admin/interests/${item.id}`, { method: 'DELETE' }); setItems(r.items); onSaved(); }} className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
