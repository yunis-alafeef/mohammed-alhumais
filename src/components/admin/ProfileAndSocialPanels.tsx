import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useSite } from '../../context/SiteContext';
import { SOCIAL_PLATFORM_PRESETS, renderPlatformIcon } from '../IconPicker';
import { MediaPickerField } from './MediaPicker';
import type { ProfileData, SocialLink } from '../../types/site';

export function ProfileManagerPanel({ onSaved }: { onSaved: () => void }) {
  const { t } = useSite();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [skillsText, setSkillsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    apiRequest<{ profile: ProfileData }>('/api/admin/profile')
      .then((res) => {
        setProfile(res.profile);
        setSkillsText(res.profile.skills.join('، '));
      })
      .catch(() => {});
  }, []);

  if (!profile) return <div className="h-64 skeleton-pulse rounded-2xl" />;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      const skills = skillsText
        .split(/[,،\n]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await apiRequest<{ profile: ProfileData }>('/api/admin/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name_ar: profile.name_ar,
          name_en: profile.name_en,
          headline_ar: profile.headline_ar,
          headline_en: profile.headline_en,
          short_bio_ar: profile.short_bio_ar,
          short_bio_en: profile.short_bio_en,
          bio_ar: profile.bio_ar,
          bio_en: profile.bio_en,
          specialty_ar: profile.specialty_ar,
          specialty_en: profile.specialty_en,
          location_ar: profile.location_ar,
          location_en: profile.location_en,
          email: profile.email,
          phone: profile.phone,
          website_url: profile.website_url,
          avatar_media_id: profile.avatar_media_id,
          cover_media_id: profile.cover_media_id,
          skills,
          extra_info: profile.extra_info,
          visibility: profile.visibility,
        }),
      });
      setProfile(res.profile);
      setNotice(t('تم حفظ بيانات الملف الشخصي بنجاح.', 'Profile saved successfully.'));
      onSaved();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : t('تعذر الحفظ.', 'Save failed.'));
    } finally {
      setSaving(false);
    }
  };

  const addExtraInfo = () => {
    setProfile({
      ...profile,
      extra_info: [
        ...profile.extra_info,
        { id: String(Date.now()), label_ar: '', label_en: '', value: '' },
      ],
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="surface-card rounded-2xl p-6 space-y-5">
        <h3 className="font-bold text-base">{t('الصور والهوية الأساسية', 'Portraits & Core Identity')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <MediaPickerField
            label={t('الصورة الشخصية الرئيسية', 'Main Portrait')}
            valueId={profile.avatar_media_id}
            valueUrl={profile.avatar_url}
            onSelect={(m) =>
              setProfile({ ...profile, avatar_media_id: m?.id ?? null, avatar_url: m?.url ?? null })
            }
          />
          <MediaPickerField
            label={t('صورة الغلاف', 'Cover Image')}
            valueId={profile.cover_media_id}
            valueUrl={profile.cover_url}
            onSelect={(m) =>
              setProfile({ ...profile, cover_media_id: m?.id ?? null, cover_url: m?.url ?? null })
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label={t('الاسم بالعربية', 'Arabic Name')} value={profile.name_ar} onChange={(v) => setProfile({ ...profile, name_ar: v })} required />
          <InputField label={t('الاسم بالإنجليزية', 'English Name')} value={profile.name_en} onChange={(v) => setProfile({ ...profile, name_en: v })} dir="ltr" />
          <InputField label={t('التخصص (عربي)', 'Specialty (AR)')} value={profile.specialty_ar} onChange={(v) => setProfile({ ...profile, specialty_ar: v })} />
          <InputField label={t('التخصص (إنجليزي)', 'Specialty (EN)')} value={profile.specialty_en} onChange={(v) => setProfile({ ...profile, specialty_en: v })} dir="ltr" />
          <InputField label={t('العنوان المختصر (عربي)', 'Headline (AR)')} value={profile.headline_ar} onChange={(v) => setProfile({ ...profile, headline_ar: v })} />
          <InputField label={t('العنوان المختصر (إنجليزي)', 'Headline (EN)')} value={profile.headline_en} onChange={(v) => setProfile({ ...profile, headline_en: v })} dir="ltr" />
          <InputField label={t('الموقع / المدينة (عربي)', 'Location (AR)')} value={profile.location_ar} onChange={(v) => setProfile({ ...profile, location_ar: v })} />
          <InputField label={t('الموقع / المدينة (إنجليزي)', 'Location (EN)')} value={profile.location_en} onChange={(v) => setProfile({ ...profile, location_en: v })} dir="ltr" />
        </div>
      </div>

      <div className="surface-card rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-base">{t('النبذة التعريفية والمهارات', 'Biography & Skills')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextareaField label={t('نبذة قصيرة للرئيسية (عربي)', 'Short Bio (AR)')} value={profile.short_bio_ar} onChange={(v) => setProfile({ ...profile, short_bio_ar: v })} rows={3} />
          <TextareaField label={t('نبذة قصيرة للرئيسية (إنجليزي)', 'Short Bio (EN)')} value={profile.short_bio_en} onChange={(v) => setProfile({ ...profile, short_bio_en: v })} rows={3} dir="ltr" />
          <TextareaField label={t('النبذة الكاملة (عربي)', 'Full Bio (AR)')} value={profile.bio_ar} onChange={(v) => setProfile({ ...profile, bio_ar: v })} rows={5} />
          <TextareaField label={t('النبذة الكاملة (إنجليزي)', 'Full Bio (EN)')} value={profile.bio_en} onChange={(v) => setProfile({ ...profile, bio_en: v })} rows={5} dir="ltr" />
        </div>
        <TextareaField
          label={t('المهارات (افصل بينها بفاصلة)', 'Skills (comma separated)')}
          value={skillsText}
          onChange={setSkillsText}
          rows={2}
        />
      </div>

      <div className="surface-card rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-base">{t('بيانات التواصل ومعلومات إضافية', 'Contact & Custom Fields')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label={t('البريد الإلكتروني', 'Email')} type="email" dir="ltr" value={profile.email} onChange={(v) => setProfile({ ...profile, email: v })} />
          <InputField label={t('رقم الهاتف', 'Phone')} dir="ltr" value={profile.phone} onChange={(v) => setProfile({ ...profile, phone: v })} />
          <InputField label={t('الموقع الإلكتروني', 'Website URL')} dir="ltr" value={profile.website_url} onChange={(v) => setProfile({ ...profile, website_url: v })} />
        </div>

        <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{t('حقول معلومات إضافية اختيارية', 'Optional Extra Info')}</span>
            <button type="button" onClick={addExtraInfo} className="inline-flex items-center gap-1 text-xs font-medium text-[#638BFF] hover:text-[#F3F5FA] transition-colors">
              <Plus className="w-3.5 h-3.5" />
              <span>{t('إضافة حقل', 'Add Field')}</span>
            </button>
          </div>
          {profile.extra_info.map((row, idx) => (
            <div key={row.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <input
                type="text"
                placeholder={t('العنوان عربي', 'Label AR')}
                value={row.label_ar}
                onChange={(e) => {
                  const next = [...profile.extra_info];
                  next[idx] = { ...row, label_ar: e.target.value };
                  setProfile({ ...profile, extra_info: next });
                }}
                className="sm:col-span-3 px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
              />
              <input
                type="text"
                placeholder={t('العنوان إنجليزي', 'Label EN')}
                dir="ltr"
                value={row.label_en}
                onChange={(e) => {
                  const next = [...profile.extra_info];
                  next[idx] = { ...row, label_en: e.target.value };
                  setProfile({ ...profile, extra_info: next });
                }}
                className="sm:col-span-3 px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
              />
              <input
                type="text"
                placeholder={t('القيمة', 'Value')}
                value={row.value}
                onChange={(e) => {
                  const next = [...profile.extra_info];
                  next[idx] = { ...row, value: e.target.value };
                  setProfile({ ...profile, extra_info: next });
                }}
                className="sm:col-span-5 px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  setProfile({ ...profile, extra_info: profile.extra_info.filter((x) => x.id !== row.id) })
                }
                className="sm:col-span-1 p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg justify-self-center"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="surface-card rounded-2xl p-6 space-y-3">
        <h3 className="font-bold text-base">{t('إعدادات الظهور للزوار', 'Public Visibility Settings')}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          {(
            [
              ['showAvatar', t('الصورة الشخصية', 'Portrait')],
              ['showCover', t('صورة الغلاف', 'Cover')],
              ['showBio', t('النبذة', 'Bio')],
              ['showSpecialty', t('التخصص', 'Specialty')],
              ['showLocation', t('الموقع', 'Location')],
              ['showEmail', t('البريد', 'Email')],
              ['showPhone', t('الهاتف', 'Phone')],
              ['showWebsite', t('الموقع الإلكتروني', 'Website')],
              ['showSkills', t('المهارات', 'Skills')],
              ['showExtraInfo', t('معلومات إضافية', 'Extra Info')],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={profile.visibility[key]}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    visibility: { ...profile.visibility, [key]: e.target.checked },
                  })
                }
                className="accent-[#4F6DCE]"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-[#638BFF]">{notice}</span>
        <button
          type="submit"
          disabled={saving}
          className="btn-shape inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Save className="w-4 h-4" />
          <span>{saving ? t('جاري الحفظ...', 'Saving...') : t('حفظ التغييرات', 'Save Changes')}</span>
        </button>
      </div>
    </form>
  );
}

export function SocialManagerPanel({ onSaved }: { onSaved: () => void }) {
  const { t } = useSite();
  const [items, setItems] = useState<SocialLink[]>([]);
  const [editing, setEditing] = useState<Partial<SocialLink> | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<{ items: SocialLink[] }>('/api/admin/social')
      .then((res) => setItems(res.items))
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError('');
    try {
      const payload = {
        platform: editing.platform || 'custom',
        label: editing.label || '',
        username: editing.username || '',
        url: editing.url || '',
        icon_key: editing.icon_key || 'globe',
        description: editing.description || '',
        show_qr: editing.show_qr ?? true,
        sort_order: editing.sort_order ?? items.length,
        is_visible: editing.is_visible ?? true,
      };
      const res = editing.id
        ? await apiRequest<{ items: SocialLink[] }>(`/api/admin/social/${editing.id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        : await apiRequest<{ items: SocialLink[] }>('/api/admin/social', {
            method: 'POST',
            body: JSON.stringify(payload),
          });
      setItems(res.items);
      setEditing(null);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ الحساب.');
    }
  };

  const handleDelete = async (id: number) => {
    const res = await apiRequest<{ items: SocialLink[] }>(`/api/admin/social/${id}`, { method: 'DELETE' });
    setItems(res.items);
    onSaved();
  };

  const move = async (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    const res = await apiRequest<{ items: SocialLink[] }>('/api/admin/social/reorder', {
      method: 'POST',
      body: JSON.stringify({ ids: next.map((x) => x.id) }),
    });
    setItems(res.items);
    onSaved();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-[var(--text-muted)]">
          {t('أضف حساباتك الاجتماعية أو روابط مخصصة ورتبها وتحكم بظهورها.', 'Manage, reorder, and toggle visibility for social links.')}
        </p>
        <button
          type="button"
          onClick={() =>
            setEditing({ platform: 'instagram', label: 'Instagram', icon_key: 'instagram', show_qr: true, is_visible: true })
          }
          className="btn-shape inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Plus className="w-4 h-4" />
          <span>{t('إضافة حساب', 'Add Account')}</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="surface-card rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t('المنصة', 'Platform')}</label>
              <select
                value={editing.platform || 'custom'}
                onChange={(e) => {
                  const preset = SOCIAL_PLATFORM_PRESETS.find((p) => p.key === e.target.value);
                  setEditing({
                    ...editing,
                    platform: e.target.value,
                    label: preset && e.target.value !== 'custom' ? preset.name : editing.label || '',
                    icon_key: preset?.icon || 'globe',
                  });
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
              >
                {SOCIAL_PLATFORM_PRESETS.map((p) => (
                  <option key={p.key} value={p.key}>{p.name}</option>
                ))}
              </select>
            </div>
            <InputField label={t('اسم العرض', 'Display Label')} required value={editing.label || ''} onChange={(v) => setEditing({ ...editing, label: v })} />
            <InputField label={t('اسم المستخدم', 'Username')} dir="ltr" value={editing.username || ''} onChange={(v) => setEditing({ ...editing, username: v })} />
          </div>
          <InputField label={t('الرابط الكامل (https://...)', 'Profile URL')} required dir="ltr" value={editing.url || ''} onChange={(v) => setEditing({ ...editing, url: v })} />
          <InputField label={t('وصف اختياري', 'Optional Description')} value={editing.description || ''} onChange={(v) => setEditing({ ...editing, description: v })} />
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={editing.show_qr ?? true} onChange={(e) => setEditing({ ...editing, show_qr: e.target.checked })} className="accent-[#4F6DCE]" />
              <span>{t('إتاحة رمز QR', 'Enable QR Code')}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={editing.is_visible ?? true} onChange={(e) => setEditing({ ...editing, is_visible: e.target.checked })} className="accent-[#4F6DCE]" />
              <span>{t('ظاهر للزوار', 'Visible publicly')}</span>
            </label>
          </div>
          {error && <p className="text-sm text-rose-500">{error}</p>}
          <div className="flex items-center gap-3">
            <button type="submit" className="btn-shape px-5 py-2 text-xs font-semibold text-white" style={{ backgroundColor: 'var(--brand-primary)' }}>
              {t('حفظ', 'Save')}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-xs text-[var(--text-muted)]">
              {t('إلغاء', 'Cancel')}
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
          {t('لا توجد حسابات اجتماعية مضافة بعد.', 'No social accounts added yet.')}
        </div>
      ) : (
        <div className="surface-card rounded-2xl divide-y divide-[var(--border-subtle)] overflow-hidden">
          {items.map((item, idx) => (
            <div key={item.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#4F6DCE]/15 border border-[#263249] text-[#638BFF] flex items-center justify-center shrink-0">
                  {renderPlatformIcon(item.icon_key, 'w-5 h-5')}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[var(--text-primary)] truncate">
                    {item.label} {!item.is_visible && <span className="text-xs text-[var(--text-muted)]">({t('مخفي', 'Hidden')})</span>}
                  </p>
                  <p className="text-xs font-mono-tabular text-[var(--text-muted)] truncate" dir="ltr">{item.url}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="p-2 rounded-lg hover:bg-[var(--bg-surface-muted)] disabled:opacity-30">
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => move(idx, 1)} disabled={idx === items.length - 1} className="p-2 rounded-lg hover:bg-[var(--bg-surface-muted)] disabled:opacity-30">
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => setEditing(item)} className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-muted)]">
                  {t('تعديل', 'Edit')}
                </button>
                <button type="button" onClick={() => handleDelete(item.id)} className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
  dir,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  dir?: 'ltr' | 'rtl';
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
        {label} {required && '*'}
      </label>
      <input
        type={type}
        required={required}
        dir={dir}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)]"
      />
    </div>
  );
}

function TextareaField({
  label,
  value,
  onChange,
  rows = 3,
  dir,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  dir?: 'ltr' | 'rtl';
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{label}</label>
      <textarea
        rows={rows}
        dir={dir}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] resize-y"
      />
    </div>
  );
}
