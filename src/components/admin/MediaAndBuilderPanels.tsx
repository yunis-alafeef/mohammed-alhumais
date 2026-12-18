import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  RotateCcw,
  Save,
  Search,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import { apiRequest, uploadMediaFile } from '../../lib/api';
import { formatBytes } from '../../lib/media';
import { useSite } from '../../context/SiteContext';
import type { MediaFile, WebsiteSection } from '../../types/site';

export function MediaLibraryPanel() {
  const { t } = useSite();
  const [items, setItems] = useState<MediaFile[]>([]);
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all');
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = async () => {
    const params = new URLSearchParams();
    if (filter !== 'all') params.set('category', filter);
    if (search.trim()) params.set('q', search.trim());
    const res = await apiRequest<{ items: MediaFile[] }>(`/api/admin/media?${params.toString()}`);
    setItems(res.items);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [filter, search]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setNotice(null);
    try {
      await uploadMediaFile<{ item: MediaFile }>(file, file.name);
      await load();
      setNotice({ type: 'ok', text: t('تم رفع الملف بنجاح.', 'File uploaded successfully.') });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : t('تعذر رفع الملف.', 'Upload failed.') });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (m: MediaFile) => {
    setNotice(null);
    try {
      await apiRequest(`/api/admin/media/${m.id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((x) => x.id !== m.id));
      setNotice({ type: 'ok', text: t('تم حذف الملف.', 'File deleted.') });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : t('تعذر الحذف.', 'Delete failed.') });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('بحث في الملفات...', 'Search files...')}
              className="ps-9 pe-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm w-56"
            />
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-muted)]">
            {(['all', 'image', 'video'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg ${
                  filter === cat ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
                }`}
              >
                {cat === 'all' ? t('الكل', 'All') : cat === 'image' ? t('صور', 'Images') : t('فيديوهات', 'Videos')}
              </button>
            ))}
          </div>
        </div>

        <label
          className="btn-shape inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Upload className="w-4 h-4" />
          <span>{uploading ? t('جاري الرفع...', 'Uploading...') : t('رفع صورة أو فيديو', 'Upload File')}</span>
          <input type="file" accept="image/*,video/*" onChange={handleUpload} className="hidden" />
        </label>
      </div>

      {notice && (
        <p className={`text-sm font-medium ${notice.type === 'ok' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
          {notice.text}
        </p>
      )}

      {items.length === 0 ? (
        <div className="surface-card rounded-2xl p-12 text-center text-sm text-[var(--text-muted)]">
          {t('مكتبة الوسائط فارغة. ارفع الصور أو مقاطع الفيديو لاستخدامها في أي قسم بالموقع.', 'Media library is empty. Upload images or videos to use across the site.')}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((m) => (
            <div key={m.id} className="surface-card rounded-2xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[var(--bg-canvas)] overflow-hidden">
                {m.category === 'video' ? (
                  <video src={m.url} controls preload="metadata" className="w-full h-full object-cover" />
                ) : (
                  <img src={m.url} alt={m.alt_text || m.original_name} className="w-full h-full object-cover" />
                )}
              </div>
              <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{m.original_name}</p>
                  <p className="text-[11px] font-mono-tabular text-[var(--text-muted)]">
                    {formatBytes(m.size_bytes)} · {m.mime_type.split('/')[1]}
                  </p>
                  {m.usages && m.usages.length > 0 ? (
                    <p className="text-[11px] text-[#536DFE] dark:text-[#65D6E8]">
                      {t('مستخدم في:', 'Used in:')} {m.usages.join('، ')}
                    </p>
                  ) : (
                    <p className="text-[11px] text-[var(--text-muted)]">{t('غير مستخدم حالياً', 'Unused')}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(m)}
                  className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg border border-rose-500/30 text-xs text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t('حذف', 'Delete')}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function WebsiteBuilderPanel({ onPublished }: { onPublished: () => void }) {
  const { t } = useSite();
  const [sections, setSections] = useState<WebsiteSection[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    apiRequest<{ items: WebsiteSection[] }>('/api/admin/sections')
      .then((res) => setSections(res.items))
      .catch(() => {});
  }, []);

  const hasDraft = sections.some((s) => s.has_unpublished_changes);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= sections.length || from === to) return;
    const next = [...sections];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setSections(next.map((s, idx) => ({ ...s, draft_sort_order: idx + 1, has_unpublished_changes: true })));
  };

  const updateField = (id: number, patch: Partial<WebsiteSection>) => {
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch, has_unpublished_changes: true } : s)));
  };

  const saveDraft = async () => {
    setSaving(true);
    setNotice('');
    try {
      const res = await apiRequest<{ items: WebsiteSection[] }>('/api/admin/sections/draft', {
        method: 'PUT',
        body: JSON.stringify({
          sections: sections.map((s, idx) => ({
            id: s.id,
            draft_title_ar: s.draft_title_ar,
            draft_title_en: s.draft_title_en,
            draft_subtitle_ar: s.draft_subtitle_ar,
            draft_subtitle_en: s.draft_subtitle_en,
            draft_is_visible: s.draft_is_visible,
            draft_sort_order: idx + 1,
          })),
        }),
      });
      setSections(res.items);
      setNotice(t('تم حفظ المسودة. اضغط «نشر التغييرات» لتطبيقها للزوار.', 'Draft saved. Click Publish Changes to go live.'));
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'تعذر حفظ المسودة.');
    } finally {
      setSaving(false);
    }
  };

  const publish = async () => {
    setSaving(true);
    setNotice('');
    try {
      // Save latest edits first, then publish atomically
      await apiRequest('/api/admin/sections/draft', {
        method: 'PUT',
        body: JSON.stringify({
          sections: sections.map((s, idx) => ({
            id: s.id,
            draft_title_ar: s.draft_title_ar,
            draft_title_en: s.draft_title_en,
            draft_subtitle_ar: s.draft_subtitle_ar,
            draft_subtitle_en: s.draft_subtitle_en,
            draft_is_visible: s.draft_is_visible,
            draft_sort_order: idx + 1,
          })),
        }),
      });
      const res = await apiRequest<{ items: WebsiteSection[] }>('/api/admin/sections/publish', {
        method: 'POST',
      });
      setSections(res.items);
      setNotice(t('تم نشر ترتيب ومحتوى الأقسام على الموقع العام بنجاح.', 'Published live successfully.'));
      onPublished();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'تعذر النشر.');
    } finally {
      setSaving(false);
    }
  };

  const discard = async () => {
    const res = await apiRequest<{ items: WebsiteSection[] }>('/api/admin/sections/discard', { method: 'POST' });
    setSections(res.items);
    setNotice(t('تم التراجع عن المسودة.', 'Draft discarded.'));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[var(--text-muted)]">
          {t('اسحب الأقسام لإعادة ترتيبها، عدّل عناوينها وأظهرها أو أخفها، ثم احفظ كمسودة أو انشر مباشرة.', 'Drag to reorder sections, edit headings, toggle visibility, save drafts, or publish live.')}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {hasDraft && (
            <button type="button" onClick={discard} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-medium">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t('تراجع', 'Discard')}</span>
            </button>
          )}
          <button type="button" disabled={saving} onClick={saveDraft} className="btn-shape inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)]">
            <Save className="w-3.5 h-3.5" />
            <span>{t('حفظ المسودة', 'Save Draft')}</span>
          </button>
          <button type="button" disabled={saving} onClick={publish} className="btn-shape inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white" style={{ backgroundColor: 'var(--brand-primary)' }}>
            <Send className="w-3.5 h-3.5" />
            <span>{t('نشر التغييرات', 'Publish Live')}</span>
          </button>
        </div>
      </div>

      {notice && <p className="text-sm font-medium text-[#536DFE] dark:text-[#65D6E8]">{notice}</p>}

      <div className="space-y-3">
        {sections.map((s, idx) => (
          <div
            key={s.id}
            draggable
            onDragStart={() => setDragIndex(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIndex !== null) move(dragIndex, idx);
              setDragIndex(null);
            }}
            className={`surface-card rounded-2xl p-4 space-y-3 ${!s.draft_is_visible ? 'opacity-65' : ''}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <GripVertical className="w-4 h-4 text-[var(--text-muted)] cursor-grab" />
                <span className="font-mono-tabular text-xs text-[var(--text-muted)]">#{idx + 1}</span>
                <span className="font-semibold text-sm text-[var(--text-primary)]">{s.draft_title_ar}</span>
                {s.has_unpublished_changes && (
                  <span className="text-xs text-amber-500 font-medium">{t('مسودة', 'Draft')}</span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => move(idx, idx - 1)} disabled={idx === 0} className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-muted)] disabled:opacity-30">
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => move(idx, idx + 1)} disabled={idx === sections.length - 1} className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-muted)] disabled:opacity-30">
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => updateField(s.id, { draft_is_visible: !s.draft_is_visible })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs"
                >
                  {s.draft_is_visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{s.draft_is_visible ? t('ظاهر', 'Visible') : t('مخفي', 'Hidden')}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input value={s.draft_title_ar} onChange={(e) => updateField(s.id, { draft_title_ar: e.target.value })} placeholder={t('العنوان عربي', 'Title AR')} className="px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs" />
              <input dir="ltr" value={s.draft_title_en} onChange={(e) => updateField(s.id, { draft_title_en: e.target.value })} placeholder="Title EN" className="px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs" />
              <input value={s.draft_subtitle_ar} onChange={(e) => updateField(s.id, { draft_subtitle_ar: e.target.value })} placeholder={t('وصف مختصر عربي', 'Subtitle AR')} className="px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs" />
              <input dir="ltr" value={s.draft_subtitle_en} onChange={(e) => updateField(s.id, { draft_subtitle_en: e.target.value })} placeholder="Subtitle EN" className="px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
