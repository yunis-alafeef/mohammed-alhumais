import React, { useEffect, useState } from 'react';
import { Check, ExternalLink, EyeOff, Reply, Save, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatDate } from '../../lib/media';
import { useSite } from '../../context/SiteContext';
import { QrCodeBox } from '../ui/Primitives';
import { MediaPickerField } from './MediaPicker';
import type {
  CommentItem,
  ContactMessage,
  GuestbookMessage,
  SeoSettings,
  SocialLink,
  WebsiteSettings,
} from '../../types/site';

export function InboxModerationPanel() {
  const { lang, t } = useSite();
  const [sub, setSub] = useState<'comments' | 'guestbook' | 'contacts'>('comments');
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [guestbook, setGuestbook] = useState<GuestbookMessage[]>([]);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [replyTarget, setReplyTarget] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');

  const load = async () => {
    const res = await apiRequest<{
      comments: CommentItem[];
      guestbook: GuestbookMessage[];
      contacts: ContactMessage[];
    }>('/api/admin/inbox');
    setComments(res.comments);
    setGuestbook(res.guestbook);
    setContacts(res.contacts);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[var(--bg-surface-muted)] w-fit">
        <button type="button" onClick={() => setSub('comments')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${sub === 'comments' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'}`}>
          {t('التعليقات', 'Comments')} ({comments.length})
        </button>
        <button type="button" onClick={() => setSub('guestbook')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${sub === 'guestbook' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'}`}>
          {t('سجل الزوار', 'Guestbook')} ({guestbook.length})
        </button>
        <button type="button" onClick={() => setSub('contacts')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${sub === 'contacts' ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'}`}>
          {t('رسائل التواصل', 'Contact')} ({contacts.length})
        </button>
      </div>

      {sub === 'comments' && (
        <div className="space-y-3">
          {comments.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">{t('لا توجد تعليقات حتى الآن.', 'No comments yet.')}</div>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="surface-card rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[var(--text-muted)] flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-[var(--text-primary)]">{c.author_name}</span>
                    <span>·</span>
                    <span>{c.status === 'approved' ? t('معتمد', 'Approved') : c.status === 'hidden' ? t('مخفي', 'Hidden') : t('بانتظار المراجعة', 'Pending')}</span>
                    {c.target_title && <><span>·</span><span>{c.target_title}</span></>}
                    <span>·</span>
                    <span className="font-mono-tabular">{formatDate(c.created_at, lang)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {c.status !== 'approved' && (
                      <button type="button" onClick={async () => { await apiRequest(`/api/admin/comments/${c.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'approved' }) }); load(); }} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                        <Check className="w-3.5 h-3.5" /><span>{t('موافقة', 'Approve')}</span>
                      </button>
                    )}
                    <button type="button" onClick={() => { setReplyTarget(replyTarget === c.id ? null : c.id); setReplyText(''); }} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs">
                      <Reply className="w-3.5 h-3.5" /><span>{t('رد', 'Reply')}</span>
                    </button>
                    <button type="button" onClick={async () => { await apiRequest(`/api/admin/comments/${c.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'hidden' }) }); load(); }} className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-muted)]">
                      <EyeOff className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={async () => { await apiRequest(`/api/admin/comments/${c.id}`, { method: 'DELETE' }); load(); }} className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap">{c.body}</p>
                {replyTarget === c.id && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await apiRequest(`/api/admin/comments/${c.id}/reply`, { method: 'POST', body: JSON.stringify({ body: replyText }) });
                      setReplyTarget(null);
                      setReplyText('');
                      load();
                    }}
                    className="flex gap-2 pt-2 border-t border-[var(--border-subtle)]"
                  >
                    <input required value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder={t('اكتب ردك الرسمي...', 'Write owner reply...')} className="flex-1 px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
                    <button type="submit" className="btn-shape px-4 py-2 text-xs font-semibold text-white" style={{ backgroundColor: 'var(--brand-primary)' }}>{t('إرسال', 'Send')}</button>
                  </form>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {sub === 'guestbook' && (
        <div className="space-y-3">
          {guestbook.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">{t('لا توجد رسائل في سجل الزوار.', 'No guestbook messages yet.')}</div>
          ) : (
            guestbook.map((g) => (
              <div key={g.id} className="surface-card rounded-2xl p-5 flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5 flex-1 min-w-[220px]">
                  <p className="text-xs text-[var(--text-muted)]">
                    <span className="font-bold text-sm text-[var(--text-primary)]">{g.visitor_name}</span> · {g.status === 'approved' ? t('منشورة', 'Approved') : g.status === 'hidden' ? t('مخفية', 'Hidden') : t('بانتظار الموافقة', 'Pending')} · <span className="font-mono-tabular">{formatDate(g.created_at, lang)}</span>
                  </p>
                  <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap">{g.message}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  {g.status !== 'approved' && (
                    <button type="button" onClick={async () => { await apiRequest(`/api/admin/guestbook/${g.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'approved' }) }); load(); }} className="px-3 py-1.5 rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 text-xs font-medium">{t('اعتماد', 'Approve')}</button>
                  )}
                  <button type="button" onClick={async () => { await apiRequest(`/api/admin/guestbook/${g.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'hidden' }) }); load(); }} className="p-2 rounded-lg hover:bg-[var(--bg-surface-muted)]"><EyeOff className="w-4 h-4" /></button>
                  <button type="button" onClick={async () => { await apiRequest(`/api/admin/guestbook/${g.id}`, { method: 'DELETE' }); load(); }} className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {sub === 'contacts' && (
        <div className="space-y-3">
          {contacts.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">{t('لا توجد رسائل تواصل واردة.', 'No contact messages yet.')}</div>
          ) : (
            contacts.map((m) => (
              <div key={m.id} className="surface-card rounded-2xl p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-sm text-[var(--text-primary)]">{m.subject}</p>
                    <p className="text-xs text-[var(--text-muted)]">{m.sender_name} · <span dir="ltr">{m.sender_email}</span> · <span className="font-mono-tabular">{formatDate(m.created_at, lang)}</span></p>
                  </div>
                  <div className="flex items-center gap-2">
                    {m.status === 'new' && (
                      <button type="button" onClick={async () => { await apiRequest(`/api/admin/contacts/${m.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'read' }) }); load(); }} className="px-3 py-1 rounded-lg border border-[var(--border-subtle)] text-xs">{t('تحديد كمقروءة', 'Mark Read')}</button>
                    )}
                    <button type="button" onClick={async () => { await apiRequest(`/api/admin/contacts/${m.id}`, { method: 'DELETE' }); load(); }} className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap">{m.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function QrStudioPanel() {
  const { t } = useSite();
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [value, setValue] = useState(window.location.origin);
  const [fgColor, setFgColor] = useState('#171B3A');
  const [bgColor, setBgColor] = useState('#FFFFFF');

  useEffect(() => {
    apiRequest<{ items: SocialLink[] }>('/api/admin/social').then((r) => setSocialLinks(r.items)).catch(() => {});
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 surface-card rounded-2xl p-6 space-y-5">
        <div className="space-y-2">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">{t('اختيار سريع', 'Quick Preset')}</label>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setValue(window.location.origin)} className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs hover:border-[var(--brand-primary)]">{t('الموقع الرئيسي', 'Main Website')}</button>
            <button type="button" onClick={() => setValue(`${window.location.origin}/card`)} className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs hover:border-[var(--brand-primary)]">{t('البطاقة الرقمية', 'Digital Card')}</button>
            {socialLinks.map((s) => (
              <button key={s.id} type="button" onClick={() => setValue(s.url)} className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs hover:border-[var(--brand-primary)]">{s.label}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t('الرابط أو النص', 'URL or Text')}</label>
          <input dir="ltr" value={value} onChange={(e) => setValue(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono-tabular" />
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 text-xs">
            <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="w-9 h-9 rounded-lg cursor-pointer" />
            <span>{t('لون الرمز', 'Foreground')}</span>
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-9 h-9 rounded-lg cursor-pointer" />
            <span>{t('لون الخلفية', 'Background')}</span>
          </label>
        </div>
      </div>
      <div className="lg:col-span-5 surface-card rounded-2xl p-8 flex flex-col items-center justify-center gap-4">
        <QrCodeBox value={value || window.location.origin} size={220} fgColor={fgColor} bgColor={bgColor} downloadable fileName="mohammed-alhumaisi-qr" />
      </div>
    </div>
  );
}

export function SettingsStudioPanel({ mode, onSaved }: { mode: 'appearance' | 'seo' | 'general'; onSaved: () => void }) {
  const { t, refreshSite } = useSite();
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [seo, setSeo] = useState<SeoSettings | null>(null);
  const [notice, setNotice] = useState('');
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passNotice, setPassNotice] = useState('');

  useEffect(() => {
    apiRequest<{ settings: WebsiteSettings; seo: SeoSettings }>('/api/admin/settings')
      .then((res) => {
        setSettings(res.settings);
        setSeo(res.seo);
      })
      .catch(() => {});
  }, []);

  if (!settings || !seo) return <div className="h-48 skeleton-pulse rounded-2xl" />;

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    try {
      const res = await apiRequest<{ settings: WebsiteSettings }>('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      setSettings(res.settings);
      await refreshSite();
      onSaved();
      setNotice(t('تم حفظ الإعدادات وتحديث الموقع.', 'Settings saved and applied.'));
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'تعذر الحفظ.');
    }
  };

  const saveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    try {
      const res = await apiRequest<{ seo: SeoSettings }>('/api/admin/seo', {
        method: 'PUT',
        body: JSON.stringify(seo),
      });
      setSeo(res.seo);
      await refreshSite();
      setNotice(t('تم حفظ إعدادات محركات البحث.', 'SEO settings saved.'));
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'تعذر الحفظ.');
    }
  };

  if (mode === 'appearance') {
    return (
      <form onSubmit={saveSettings} className="surface-card rounded-2xl p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t('الوضع الافتراضي', 'Default Theme')}</label>
            <select value={settings.default_theme} onChange={(e) => setSettings({ ...settings, default_theme: e.target.value as 'dark' | 'light' })} className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm">
              <option value="dark">{t('الوضع الداكن (Midnight Indigo)', 'Dark (Midnight Indigo)')}</option>
              <option value="light">{t('الوضع الفاتح (Off White)', 'Light (Off White)')}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t('خط العناوين', 'Display Font')}</label>
            <select value={settings.font_display} onChange={(e) => setSettings({ ...settings, font_display: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm">
              <option value="Alexandria">Alexandria</option>
              <option value="IBM Plex Sans Arabic">IBM Plex Sans Arabic</option>
              <option value="Tajawal">Tajawal</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t('خط النصوص', 'Body Font')}</label>
            <select value={settings.font_body} onChange={(e) => setSettings({ ...settings, font_body: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm">
              <option value="IBM Plex Sans Arabic">IBM Plex Sans Arabic</option>
              <option value="Tajawal">Tajawal</option>
              <option value="Alexandria">Alexandria</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t('شكل الأزرار', 'Button Style')}</label>
            <select value={settings.button_style} onChange={(e) => setSettings({ ...settings, button_style: e.target.value as WebsiteSettings['button_style'] })} className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm">
              <option value="soft">{t('ناعم', 'Soft')}</option>
              <option value="rounded">{t('دائري', 'Rounded')}</option>
              <option value="sharp">{t('حاد', 'Sharp')}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t('نمط البطاقات', 'Card Style')}</label>
            <select value={settings.card_style} onChange={(e) => setSettings({ ...settings, card_style: e.target.value as WebsiteSettings['card_style'] })} className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm">
              <option value="bordered">{t('حدود دقيقة', 'Bordered')}</option>
              <option value="elevated">{t('ظلال ناعمة', 'Elevated')}</option>
              <option value="glass">{t('زجاجي شفاف', 'Glass')}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 text-xs">
            <input type="color" value={settings.primary_color} onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })} className="w-9 h-9 rounded-lg" />
            <span>{t('اللون الأساسي (Royal Blue)', 'Primary')}</span>
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input type="color" value={settings.secondary_color} onChange={(e) => setSettings({ ...settings, secondary_color: e.target.value })} className="w-9 h-9 rounded-lg" />
            <span>{t('اللون الثانوي (Soft Cyan)', 'Secondary')}</span>
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input type="color" value={settings.accent_color} onChange={(e) => setSettings({ ...settings, accent_color: e.target.value })} className="w-9 h-9 rounded-lg" />
            <span>{t('لون التمييز (Lavender)', 'Accent')}</span>
          </label>
          <button
            type="button"
            onClick={() => setSettings({ ...settings, primary_color: '#536DFE', secondary_color: '#65D6E8', accent_color: '#A9A7FF' })}
            className="text-xs text-[#536DFE] hover:underline"
          >
            {t('استعادة ألوان الهوية الأصلية', 'Reset Palette')}
          </button>
        </div>

        <MediaPickerField
          label={t('صورة خلفية الواجهة الافتتاحية (اختيارية)', 'Custom Hero Background (optional)')}
          valueId={settings.bg_media_id}
          valueUrl={settings.bg_url}
          onSelect={(m) => setSettings({ ...settings, bg_media_id: m?.id ?? null, bg_url: m?.url ?? null })}
        />

        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={settings.reduce_motion_default} onChange={(e) => setSettings({ ...settings, reduce_motion_default: e.target.checked })} className="accent-[#536DFE]" />
          <span>{t('تقليل الحركات والتأثيرات افتراضياً', 'Reduce motion by default')}</span>
        </label>

        <div className="flex items-center justify-between gap-4 pt-2 border-t border-[var(--border-subtle)]">
          <span className="text-sm text-[#536DFE] dark:text-[#65D6E8]">{notice}</span>
          <button type="submit" className="btn-shape inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white" style={{ backgroundColor: 'var(--brand-primary)' }}>
            <Save className="w-4 h-4" /><span>{t('حفظ المظهر', 'Save Appearance')}</span>
          </button>
        </div>
      </form>
    );
  }

  if (mode === 'seo') {
    return (
      <form onSubmit={saveSeo} className="surface-card rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t('عنوان الموقع الرئيسي', 'Site Title')}</label>
            <input required value={seo.site_title} onChange={(e) => setSeo({ ...seo, site_title: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t('الرابط الأساسي (Canonical URL)', 'Canonical URL')}</label>
            <input dir="ltr" placeholder="https://example.com" value={seo.canonical_url} onChange={(e) => setSeo({ ...seo, canonical_url: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t('وصف الموقع (Meta Description)', 'Meta Description')}</label>
          <textarea rows={3} value={seo.site_description} onChange={(e) => setSeo({ ...seo, site_description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t('الكلمات المفتاحية', 'Keywords')}</label>
          <input value={seo.keywords} onChange={(e) => setSeo({ ...seo, keywords: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
        </div>
        <MediaPickerField
          label={t('صورة المشاركة (Open Graph)', 'OG Share Image')}
          valueId={seo.og_image_media_id}
          valueUrl={seo.og_image_url}
          onSelect={(m) => setSeo({ ...seo, og_image_media_id: m?.id ?? null, og_image_url: m?.url ?? null })}
        />
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={seo.robots_allow} onChange={(e) => setSeo({ ...seo, robots_allow: e.target.checked })} className="accent-[#536DFE]" />
          <span>{t('السماح لمحركات البحث بأرشفة الموقع', 'Allow search engine indexing')}</span>
        </label>
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#536DFE] hover:underline">
            <span>/sitemap.xml</span><ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#536DFE] hover:underline">
            <span>/robots.txt</span><ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
        <div className="flex items-center justify-between gap-4 pt-2 border-t border-[var(--border-subtle)]">
          <span className="text-sm text-[#536DFE] dark:text-[#65D6E8]">{notice}</span>
          <button type="submit" className="btn-shape inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white" style={{ backgroundColor: 'var(--brand-primary)' }}>
            <Save className="w-4 h-4" /><span>{t('حفظ SEO', 'Save SEO')}</span>
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <form onSubmit={saveSettings} className="surface-card rounded-2xl p-6 space-y-5">
        <h3 className="font-bold text-base">{t('الإعدادات العامة والخصوصية', 'General & Moderation')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input required value={settings.site_name_ar} onChange={(e) => setSettings({ ...settings, site_name_ar: e.target.value })} placeholder={t('اسم الموقع عربي', 'Site Name AR')} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
          <input dir="ltr" value={settings.site_name_en} onChange={(e) => setSettings({ ...settings, site_name_en: e.target.value })} placeholder="Site Name EN" className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
          <select value={settings.default_lang} onChange={(e) => setSettings({ ...settings, default_lang: e.target.value as 'ar' | 'en' })} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm">
            <option value="ar">{t('العربية افتراضياً', 'Arabic default')}</option>
            <option value="en">{t('English افتراضياً', 'English default')}</option>
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <label className="flex items-center gap-2"><input type="checkbox" checked={settings.require_comment_moderation} onChange={(e) => setSettings({ ...settings, require_comment_moderation: e.target.checked })} className="accent-[#536DFE]" /><span>{t('مراجعة التعليقات قبل النشر', 'Moderate comments')}</span></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={settings.require_guestbook_moderation} onChange={(e) => setSettings({ ...settings, require_guestbook_moderation: e.target.checked })} className="accent-[#536DFE]" /><span>{t('مراجعة سجل الزوار قبل النشر', 'Moderate guestbook')}</span></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={settings.comments_enabled} onChange={(e) => setSettings({ ...settings, comments_enabled: e.target.checked })} className="accent-[#536DFE]" /><span>{t('تفعيل نظام التعليقات', 'Enable comments')}</span></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={settings.guestbook_enabled} onChange={(e) => setSettings({ ...settings, guestbook_enabled: e.target.checked })} className="accent-[#536DFE]" /><span>{t('تفعيل سجل الزوار', 'Enable guestbook')}</span></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={settings.contact_enabled} onChange={(e) => setSettings({ ...settings, contact_enabled: e.target.checked })} className="accent-[#536DFE]" /><span>{t('تفعيل نموذج التواصل', 'Enable contact form')}</span></label>
        </div>
        <div className="flex items-center justify-between gap-4 pt-2 border-t border-[var(--border-subtle)]">
          <span className="text-sm text-[#536DFE] dark:text-[#65D6E8]">{notice}</span>
          <button type="submit" className="btn-shape px-6 py-2.5 text-sm font-semibold text-white" style={{ backgroundColor: 'var(--brand-primary)' }}>{t('حفظ الإعدادات', 'Save Settings')}</button>
        </div>
      </form>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setPassNotice('');
          try {
            await apiRequest('/api/auth/change-password', {
              method: 'POST',
              body: JSON.stringify({ current_password: currPass, new_password: newPass }),
            });
            setCurrPass('');
            setNewPass('');
            setPassNotice(t('تم تغيير كلمة المرور وإنهاء الجلسات الأخرى.', 'Password updated successfully.'));
          } catch (err) {
            setPassNotice(err instanceof Error ? err.message : 'تعذر تغيير كلمة المرور.');
          }
        }}
        className="surface-card rounded-2xl p-6 space-y-4"
      >
        <h3 className="font-bold text-base">{t('أمان الحساب الإداري — تغيير كلمة المرور', 'Admin Account Security')}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="password" required dir="ltr" value={currPass} onChange={(e) => setCurrPass(e.target.value)} placeholder={t('كلمة المرور الحالية', 'Current password')} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
          <input type="password" required minLength={8} dir="ltr" value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder={t('كلمة المرور الجديدة (8 أحرف+)', 'New password (8+ chars)')} className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm" />
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-[#536DFE] dark:text-[#65D6E8]">{passNotice}</span>
          <button type="submit" className="btn-shape px-5 py-2 text-xs font-semibold text-white" style={{ backgroundColor: 'var(--brand-primary)' }}>{t('تحديث كلمة المرور', 'Update Password')}</button>
        </div>
      </form>
    </div>
  );
}
