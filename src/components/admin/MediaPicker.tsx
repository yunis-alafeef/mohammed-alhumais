import React, { useEffect, useState } from 'react';
import { Check, Image as ImageIcon, Upload, X } from 'lucide-react';
import { apiRequest, uploadMediaFile } from '../../lib/api';
import { formatBytes } from '../../lib/media';
import { useSite } from '../../context/SiteContext';
import type { MediaFile } from '../../types/site';

export function MediaPickerField({
  label,
  valueId,
  valueUrl,
  category = 'image',
  onSelect,
}: {
  label: string;
  valueId: number | null;
  valueUrl?: string | null;
  category?: 'image' | 'video' | 'all';
  onSelect: (media: MediaFile | null) => void;
}) {
  const { t } = useSite();
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[var(--text-secondary)]">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        {valueUrl ? (
          <div className="w-20 h-16 rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-canvas)] shrink-0">
            {category === 'video' ? (
              <video src={valueUrl} className="w-full h-full object-cover" />
            ) : (
              <img src={valueUrl} alt={label} className="w-full h-full object-cover" />
            )}
          </div>
        ) : (
          <div className="w-20 h-16 rounded-xl border border-dashed border-[var(--border-strong)] flex items-center justify-center text-[var(--text-muted)] shrink-0">
            <ImageIcon className="w-5 h-5 opacity-60" />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="btn-shape px-3.5 py-2 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-muted)]"
          >
            {valueId ? t('تغيير الملف', 'Change File') : t('اختيار أو رفع ملف', 'Choose or Upload')}
          </button>
          {valueId && (
            <button
              type="button"
              onClick={() => onSelect(null)}
              className="px-3 py-2 text-xs text-rose-500 hover:underline"
            >
              {t('إزالة', 'Remove')}
            </button>
          )}
        </div>
      </div>

      {open && (
        <MediaPickerModal
          category={category}
          selectedId={valueId}
          onClose={() => setOpen(false)}
          onSelect={(m) => {
            onSelect(m);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

export function MediaPickerModal({
  category = 'image',
  selectedId,
  onSelect,
  onClose,
}: {
  category?: 'image' | 'video' | 'all';
  selectedId?: number | null;
  onSelect: (media: MediaFile) => void;
  onClose: () => void;
}) {
  const { t } = useSite();
  const [items, setItems] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const qs = category === 'all' ? '' : `?category=${category}`;
      const res = await apiRequest<{ items: MediaFile[] }>(`/api/admin/media${qs}`);
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحميل المكتبة.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [category]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const res = await uploadMediaFile<{ item: MediaFile }>(file, file.name);
      setItems((prev) => [res.item, ...prev]);
      onSelect(res.item);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('تعذر رفع الملف.', 'Upload failed.'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
          <h3 className="font-bold text-[var(--text-primary)]">{t('مكتبة الوسائط', 'Media Library')}</h3>
          <div className="flex items-center gap-3">
            <label className="btn-shape inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer" style={{ backgroundColor: 'var(--brand-primary)' }}>
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? t('جاري الرفع...', 'Uploading...') : t('رفع ملف جديد', 'Upload New')}</span>
              <input
                type="file"
                accept={category === 'video' ? 'video/*' : category === 'image' ? 'image/*' : 'image/*,video/*'}
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg inline-flex items-center justify-center hover:bg-[var(--bg-surface-muted)]">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {error && <p className="text-sm text-rose-500">{error}</p>}
          {loading ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              <div className="aspect-square skeleton-pulse rounded-xl" />
              <div className="aspect-square skeleton-pulse rounded-xl" />
              <div className="aspect-square skeleton-pulse rounded-xl" />
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--text-muted)]">
              {t('لا توجد ملفات مرفوعة بعد. استخدم زر الرفع بالأعلى.', 'No files uploaded yet. Click Upload above.')}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {items.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelect(m)}
                  className={`relative rounded-xl overflow-hidden border text-start transition-all ${
                    selectedId === m.id
                      ? 'border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary)]/30'
                      : 'border-[var(--border-subtle)] hover:border-[var(--brand-primary)]'
                  }`}
                >
                  <div className="aspect-square bg-[var(--bg-canvas)]">
                    {m.category === 'video' ? (
                      <video src={m.url} className="w-full h-full object-cover" />
                    ) : (
                      <img src={m.url} alt={m.alt_text || m.original_name} className="w-full h-full object-cover" />
                    )}
                  </div>
                  {selectedId === m.id && (
                    <span className="absolute top-2 end-2 w-6 h-6 rounded-full bg-[var(--brand-primary)] text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                  <div className="p-2 text-[11px] text-[var(--text-muted)]">
                    <p className="truncate text-[var(--text-primary)]">{m.original_name}</p>
                    <p className="font-mono-tabular">{formatBytes(m.size_bytes)}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
