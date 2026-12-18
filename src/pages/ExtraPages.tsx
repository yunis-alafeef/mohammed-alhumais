import React, { useEffect, useState } from 'react';
import { Compass, Globe, Mail, MessageCircle, Milestone, Phone, Send } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatDate, getCardClass, getSafeHref } from '../lib/media';
import { useSite } from '../context/SiteContext';
import { renderInterestIcon, renderPlatformIcon } from '../components/IconPicker';
import { EmptyState, ImageWithFallback, SectionHeader } from '../components/ui/Primitives';
import type { GuestbookMessage } from '../types/site';

export function JourneyPage() {
  const { site, t } = useSite();
  if (!site) return null;
  const { journey } = site;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <SectionHeader
        title={t('الرحلة والإنجازات', 'My Journey')}
        subtitle={t('المحطات والمراحل الشخصية الموثقة زمنياً.', 'Documented personal milestones and timeline chapters.')}
      />

      {journey.length === 0 ? (
        <EmptyState
          icon={<Milestone className="w-6 h-6" />}
          title={t('لم تُضف محطات أو إنجازات بعد', 'No journey items yet')}
          description={t('يمكن لصاحب الموقع إضافة المراحل والإنجازات الحقيقية مع التواريخ والصور من لوحة التحكم.', 'The owner can add real milestones, dates, and optional photos from Admin.')}
        />
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
          {journey.map((item) => (
            <div key={item.id} className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-3 space-y-1">
                <p className="font-mono-tabular text-sm font-medium text-[#536DFE] dark:text-[#65D6E8]">
                  {item.date_label}
                </p>
              </div>
              <div className="md:col-span-9 space-y-3">
                <h2 className="text-xl font-bold text-[var(--text-primary)]">{item.title}</h2>
                {item.description && (
                  <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap">
                    {item.description}
                  </p>
                )}
                {item.media_url && (
                  <div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] max-w-lg mt-3">
                    <ImageWithFallback src={item.media_url} alt={item.title} className="w-full h-auto object-cover" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function InterestsPage() {
  const { site, t } = useSite();
  if (!site) return null;
  const cardCls = getCardClass(site.settings.card_style);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <SectionHeader
        title={t('الاهتمامات والهوايات', 'My Interests')}
        subtitle={t('المجالات والأنشطة التي أتابعها باستمرار.', 'Fields, hobbies, and topics I care about.')}
      />

      {site.interests.length === 0 ? (
        <EmptyState
          icon={<Compass className="w-6 h-6" />}
          title={t('لم تُضف اهتمامات بعد', 'No interests added yet')}
          description={t('أضف اهتماماتك وهواياتك ومجالات شغفك من استوديو المحتوى في لوحة التحكم.', 'Add your hobbies and interests from Content Studio in Admin.')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {site.interests.map((item) => (
            <div key={item.id} className={`${cardCls} rounded-2xl p-6 space-y-3`}>
              <div className="w-11 h-11 rounded-xl bg-[#536DFE]/10 text-[#536DFE] dark:text-[#65D6E8] flex items-center justify-center">
                {renderInterestIcon(item.icon_key)}
              </div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">{item.title}</h2>
              {item.description && (
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{item.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function GuestbookPage() {
  const { site, lang, t } = useSite();
  const [messages, setMessages] = useState<GuestbookMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadMessages = async () => {
    try {
      const res = await apiRequest<{ items: GuestbookMessage[] }>('/api/public/guestbook');
      setMessages(res.items);
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSending(true);
    try {
      const res = await apiRequest<{ message: string; moderated: boolean }>('/api/public/guestbook', {
        method: 'POST',
        body: JSON.stringify({
          visitor_name: name,
          message,
          website_honeypot: honeypot,
        }),
      });
      setName('');
      setMessage('');
      setFeedback({ type: 'ok', text: res.message });
      if (!res.moderated) await loadMessages();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : t('تعذر إرسال الرسالة.', 'Failed to submit message.'),
      });
    } finally {
      setSending(false);
    }
  };

  const cardCls = getCardClass(site?.settings.card_style || 'bordered');

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <SectionHeader
        title={t('سجل الزوار', 'Guestbook')}
        subtitle={t('اترك كلمة أو رسالة طيبة. تُراجع الرسائل قبل عرضها للزوار.', 'Leave a note. Messages are reviewed before appearing publicly.')}
      />

      {site?.settings.guestbook_enabled !== false && (
        <form onSubmit={handleSubmit} className={`${cardCls} rounded-2xl p-6 space-y-4`}>
          <input
            type="text"
            tabIndex={-1}
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {t('اسم الزائر', 'Your Name')} *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('اكتب اسمك', 'Enter your name')}
              className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {t('رسالتك', 'Message')} *
            </label>
            <textarea
              required
              rows={3}
              minLength={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t('اكتب رسالتك هنا...', 'Write your message here...')}
              className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm resize-y"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-muted)]">
              {t('لن تُنشر أي رسالة قبل الموافقة عليها من لوحة التحكم.', 'Messages require approval before appearing.')}
            </span>
            <button
              type="submit"
              disabled={sending}
              className="btn-shape inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              <Send className="w-4 h-4" />
              <span>{sending ? t('جاري الإرسال...', 'Sending...') : t('إرسال الرسالة', 'Send Message')}</span>
            </button>
          </div>
          {feedback && (
            <p className={`text-sm font-medium ${feedback.type === 'ok' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {feedback.text}
            </p>
          )}
        </form>
      )}

      {loading ? (
        <div className="space-y-3">
          <div className="h-24 skeleton-pulse rounded-2xl" />
          <div className="h-24 skeleton-pulse rounded-2xl" />
        </div>
      ) : messages.length === 0 ? (
        <EmptyState
          icon={<MessageCircle className="w-6 h-6" />}
          title={t('لا توجد رسائل معتمدة حتى الآن', 'No approved messages yet')}
          description={t('كن أول من يترك رسالة في سجل الزوار.', 'Be the first to leave a message in the guestbook.')}
          showAdminLink={false}
        />
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div key={m.id} className={`${cardCls} rounded-2xl p-6 space-y-3`}>
              <p className="text-base leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap">{m.message}</p>
              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span className="font-semibold text-[var(--text-primary)]">{m.visitor_name}</span>
                <span className="font-mono-tabular">{formatDate(m.created_at, lang)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ContactPage() {
  const { site, t } = useSite();
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!site) return null;
  const { profile, socialLinks, settings } = site;
  const cardCls = getCardClass(settings.card_style);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSending(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/public/contact', {
        method: 'POST',
        body: JSON.stringify({
          sender_name: senderName,
          sender_email: senderEmail,
          subject,
          message,
          website_honeypot: honeypot,
        }),
      });
      setSenderName('');
      setSenderEmail('');
      setSubject('');
      setMessage('');
      setFeedback({ type: 'ok', text: res.message });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : t('تعذر إرسال الرسالة.', 'Failed to send message.'),
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <SectionHeader
        title={t('تواصل معي', 'Contact')}
        subtitle={t('قنوات التواصل المباشرة ونموذج المراسلة الآمن.', 'Direct contact channels and a secure message form.')}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className={`${cardCls} rounded-2xl p-6 space-y-4`}>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">{t('قنوات الاتصال', 'Direct Channels')}</h2>
            {profile.email || profile.phone || profile.website_url ? (
              <div className="space-y-3 text-sm">
                {profile.email && (
                  <a href={`mailto:${profile.email}`} className="flex items-center gap-3 text-[var(--text-secondary)] hover:text-[var(--brand-primary)]">
                    <Mail className="w-4 h-4 text-[#536DFE] shrink-0" />
                    <span dir="ltr">{profile.email}</span>
                  </a>
                )}
                {profile.phone && (
                  <a href={`tel:${profile.phone}`} className="flex items-center gap-3 text-[var(--text-secondary)] hover:text-[var(--brand-primary)]">
                    <Phone className="w-4 h-4 text-[#536DFE] shrink-0" />
                    <span dir="ltr">{profile.phone}</span>
                  </a>
                )}
                {profile.website_url && (
                  <a href={getSafeHref(profile.website_url)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-[var(--text-secondary)] hover:text-[var(--brand-primary)]">
                    <Globe className="w-4 h-4 text-[#536DFE] shrink-0" />
                    <span dir="ltr" className="truncate">{profile.website_url}</span>
                  </a>
                )}
              </div>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">
                {t('لم تتم إضافة وسائل اتصال مباشرة بعد. يمكن إضافتها من إدارة الملف الشخصي.', 'No direct contact channels added yet.')}
              </p>
            )}
          </div>

          {socialLinks.length > 0 && (
            <div className={`${cardCls} rounded-2xl p-6 space-y-4`}>
              <h2 className="text-base font-bold text-[var(--text-primary)]">{t('الحسابات الاجتماعية', 'Social Links')}</h2>
              <div className="flex flex-wrap gap-2">
                {socialLinks.map((s) => (
                  <a
                    key={s.id}
                    href={getSafeHref(s.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                  >
                    {renderPlatformIcon(s.icon_key, 'w-4 h-4')}
                    <span>{s.label}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          {settings.contact_enabled ? (
            <form onSubmit={handleSubmit} className={`${cardCls} rounded-2xl p-6 sm:p-8 space-y-4`}>
              <input
                type="text"
                tabIndex={-1}
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    {t('الاسم الكامل', 'Full Name')} *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    {t('البريد الإلكتروني', 'Email Address')} *
                  </label>
                  <input
                    type="email"
                    required
                    dir="ltr"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  {t('الموضوع', 'Subject')} *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  {t('الرسالة', 'Message')} *
                </label>
                <textarea
                  required
                  rows={5}
                  minLength={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm resize-y"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="btn-shape inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                <Send className="w-4 h-4" />
                <span>{sending ? t('جاري الإرسال...', 'Sending...') : t('إرسال الرسالة', 'Send Message')}</span>
              </button>
              {feedback && (
                <p className={`text-sm font-medium ${feedback.type === 'ok' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {feedback.text}
                </p>
              )}
            </form>
          ) : (
            <EmptyState
              icon={<Mail className="w-6 h-6" />}
              title={t('نموذج المراسلة متوقف مؤقتاً', 'Contact form is paused')}
              description={t('يمكن إعادة تفعيله من الإعدادات العامة في لوحة التحكم.', 'You can re-enable it from General Settings in Admin.')}
              showAdminLink={false}
            />
          )}
        </div>
      </div>
    </div>
  );
}
