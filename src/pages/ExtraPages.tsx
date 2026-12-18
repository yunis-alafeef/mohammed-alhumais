import React, { useEffect, useState } from 'react';
import { ArrowUpLeft, Compass, Globe, Mail, MessageCircle, Milestone, Phone, Send } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatDate, getSafeHref } from '../lib/media';
import { useSite } from '../context/SiteContext';
import { renderInterestIcon, renderPlatformIcon } from '../components/IconPicker';
import { EmptyState, ImageWithFallback, MotionReveal, SectionHeader } from '../components/ui/Primitives';
import type { GuestbookMessage } from '../types/site';

export function JourneyPage() {
  const { site, t } = useSite();
  if (!site) return null;
  const { journey } = site;

  return (
    <section className="relative py-16 md:py-24 overflow-hidden min-h-screen">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 start-1/3 w-[34rem] h-[22rem] rounded-full opacity-20 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #4F6DCE 0%, #287F91 55%, transparent 80%)' }}
      />
      <div className="relative max-w-4xl mx-auto px-5 sm:px-8 space-y-12">
        <MotionReveal>
          <SectionHeader
            eyebrow="TIMELINE"
            title={t('الرحلة والإنجازات', 'Journey & Milestones')}
            subtitle={t(
              'المحطات والمراحل الشخصية الموثقة زمنياً.',
              'Documented personal milestones and timeline chapters.'
            )}
          />
        </MotionReveal>

        {journey.length === 0 ? (
          <EmptyState
            icon={<Milestone className="w-6 h-6" />}
            title={t('لم تُضف محطات أو إنجازات بعد', 'No journey items yet')}
            description={t(
              'يمكن لصاحب الموقع إضافة المراحل والإنجازات الحقيقية مع التواريخ والصور من لوحة التحكم.',
              'The owner can add real milestones, dates, and optional photos from Admin.'
            )}
          />
        ) : (
          <div className="relative ps-8 sm:ps-10 border-s border-[#263249] space-y-12">
            {journey.map((item, idx) => (
              <MotionReveal key={item.id} delay={Math.min(idx * 0.05, 0.25)} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -start-[2.375rem] sm:-start-[2.875rem] top-1.5 w-3 h-3 rounded-full bg-[#638BFF] ring-4 ring-[#080B12] shadow-[0_0_16px_rgba(99,139,255,0.65)]"
                />
                <div className="space-y-3 pb-10 border-b border-[var(--border-subtle)] last:border-b-0">
                  <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#638BFF]">
                    {item.date_label}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h2>
                  {item.description && (
                    <p className="text-base leading-[1.85] text-[var(--text-secondary)] whitespace-pre-wrap">
                      {item.description}
                    </p>
                  )}
                  {item.media_url && (
                    <div className="rounded-2xl overflow-hidden border border-[#263249] bg-[#0D1220] max-w-xl mt-4">
                      <ImageWithFallback
                        src={item.media_url}
                        alt={item.title}
                        className="w-full h-auto object-cover"
                      />
                    </div>
                  )}
                </div>
              </MotionReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function InterestsPage() {
  const { site, t } = useSite();
  if (!site) return null;

  return (
    <section className="relative py-16 md:py-24 overflow-hidden min-h-screen">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 end-1/4 w-[36rem] h-[22rem] rounded-full opacity-20 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #287F91 0%, #4F6DCE 55%, transparent 80%)' }}
      />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 space-y-12">
        <MotionReveal>
          <SectionHeader
            eyebrow="FOCUS"
            title={t('الاهتمامات والهوايات', 'Interests & Focus')}
            subtitle={t(
              'المجالات والأنشطة التي أتابعها باستمرار.',
              'Fields, hobbies, and topics I actively explore.'
            )}
          />
        </MotionReveal>

        {site.interests.length === 0 ? (
          <EmptyState
            icon={<Compass className="w-6 h-6" />}
            title={t('لم تُضف اهتمامات بعد', 'No interests added yet')}
            description={t(
              'أضف اهتماماتك وهواياتك ومجالات شغفك من استوديو المحتوى في لوحة التحكم.',
              'Add your hobbies and interests from Content Studio in Admin.'
            )}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
            {site.interests.map((item, idx) => (
              <MotionReveal
                key={item.id}
                delay={Math.min(idx * 0.04, 0.24)}
                className="group pb-8 border-b border-[var(--border-subtle)] space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl border border-[#263249] bg-[#151D2D] text-[#638BFF] flex items-center justify-center group-hover:border-[#638BFF]/60 transition-colors">
                    {renderInterestIcon(item.icon_key)}
                  </div>
                  <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <div className="space-y-2">
                  <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h2>
                  {item.description && (
                    <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                      {item.description}
                    </p>
                  )}
                </div>
              </MotionReveal>
            ))}
          </div>
        )}
      </div>
    </section>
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

  return (
    <section className="relative py-16 md:py-24 overflow-hidden min-h-screen">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 start-1/3 w-[36rem] h-[22rem] rounded-full opacity-20 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #4F6DCE 0%, #287F91 55%, transparent 80%)' }}
      />
      <div className="relative max-w-4xl mx-auto px-5 sm:px-8 space-y-12">
        <MotionReveal>
          <SectionHeader
            eyebrow="GUESTBOOK"
            title={t('سجل الزوار', 'Guestbook')}
            subtitle={t(
              'اترك كلمة أو رسالة طيبة. تُراجع الرسائل قبل عرضها للزوار.',
              'Leave a thoughtful note. Entries are reviewed before appearing publicly.'
            )}
          />
        </MotionReveal>

        {site?.settings.guestbook_enabled !== false && (
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-[#263249] bg-[#0D1220] dark:bg-[#0D1220] p-6 sm:p-8 space-y-5"
          >
            <input
              type="text"
              tabIndex={-1}
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                {t('اسم الزائر', 'Your Name')} *
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('اكتب اسمك', 'Enter your name')}
                className="studio-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                {t('رسالتك', 'Message')} *
              </label>
              <textarea
                required
                rows={3}
                minLength={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('اكتب رسالتك هنا...', 'Write your message here...')}
                className="studio-input resize-y"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <span className="text-xs text-[var(--text-muted)]">
                {t('لن تُنشر أي رسالة قبل الموافقة عليها من لوحة التحكم.', 'Messages require approval before appearing.')}
              </span>
              <button
                type="submit"
                disabled={sending}
                className="btn-shape inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#F3F5FA] bg-[#4F6DCE] hover:bg-[#638BFF] transition-colors disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{sending ? t('جاري الإرسال...', 'Sending...') : t('إرسال الرسالة', 'Send Message')}</span>
              </button>
            </div>
            {feedback && (
              <p className={`text-sm font-medium ${feedback.type === 'ok' ? 'text-emerald-400' : 'text-rose-400'}`}>
                {feedback.text}
              </p>
            )}
          </form>
        )}

        {loading ? (
          <div className="space-y-4">
            <div className="h-28 skeleton-pulse rounded-2xl" />
            <div className="h-28 skeleton-pulse rounded-2xl" />
          </div>
        ) : messages.length === 0 ? (
          <EmptyState
            icon={<MessageCircle className="w-6 h-6" />}
            title={t('لا توجد رسائل معتمدة حتى الآن', 'No approved messages yet')}
            description={t('كن أول من يترك رسالة في سجل الزوار.', 'Be the first to leave a message in the guestbook.')}
            showAdminLink={false}
          />
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {messages.map((m) => (
              <blockquote key={m.id} className="py-8 space-y-4">
                <p className="text-lg leading-[1.85] text-[var(--text-primary)]/92 font-light whitespace-pre-wrap">
                  “{m.message}”
                </p>
                <footer className="flex items-center justify-between gap-4 text-xs">
                  <span className="font-semibold text-[#638BFF]">{m.visitor_name}</span>
                  <span className="font-mono-tabular text-[var(--text-muted)]">{formatDate(m.created_at, lang)}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        )}
      </div>
    </section>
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
    <section className="relative py-16 md:py-24 overflow-hidden min-h-screen">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 end-1/4 w-[38rem] h-[24rem] rounded-full opacity-22 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #4F6DCE 0%, #287F91 55%, transparent 80%)' }}
      />
      <div className="relative max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 space-y-12">
        <MotionReveal>
          <SectionHeader
            eyebrow="INQUIRIES"
            title={t('تواصل معي', 'Get in Touch')}
            subtitle={t(
              'قنوات التواصل المباشرة ونموذج المراسلة الآمن.',
              'Direct contact channels and a secure private inquiry form.'
            )}
          />
        </MotionReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-10">
            <div className="space-y-4">
              <p className="font-mono-tabular text-xs tracking-wider text-[#638BFF]">
                {t('قنوات الاتصال المباشرة', 'DIRECT CHANNELS')}
              </p>
              {profile.email || profile.phone || profile.website_url ? (
                <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-sm">
                  {profile.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="py-4 flex items-center justify-between gap-4 group hover:text-[#638BFF] transition-colors"
                    >
                      <span className="inline-flex items-center gap-3 text-[var(--text-muted)]">
                        <Mail className="w-4 h-4 text-[#638BFF]" />
                        <span>{t('البريد', 'Email')}</span>
                      </span>
                      <span dir="ltr" className="truncate text-[var(--text-primary)] group-hover:text-[#638BFF] transition-colors">
                        {profile.email}
                      </span>
                    </a>
                  )}
                  {profile.phone && (
                    <a
                      href={`tel:${profile.phone}`}
                      className="py-4 flex items-center justify-between gap-4 group hover:text-[#638BFF] transition-colors"
                    >
                      <span className="inline-flex items-center gap-3 text-[var(--text-muted)]">
                        <Phone className="w-4 h-4 text-[#638BFF]" />
                        <span>{t('الهاتف', 'Phone')}</span>
                      </span>
                      <span dir="ltr" className="font-mono-tabular text-[var(--text-primary)] group-hover:text-[#638BFF] transition-colors">
                        {profile.phone}
                      </span>
                    </a>
                  )}
                  {profile.website_url && (
                    <a
                      href={getSafeHref(profile.website_url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-4 flex items-center justify-between gap-4 group hover:text-[#638BFF] transition-colors"
                    >
                      <span className="inline-flex items-center gap-3 text-[var(--text-muted)]">
                        <Globe className="w-4 h-4 text-[#638BFF]" />
                        <span>{t('الموقع', 'Website')}</span>
                      </span>
                      <span dir="ltr" className="truncate text-[var(--text-primary)] group-hover:text-[#638BFF] transition-colors">
                        {profile.website_url.replace(/^https?:\/\//, '')}
                      </span>
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-[var(--text-muted)] border-y border-[var(--border-subtle)] py-5">
                  {t(
                    'لم تتم إضافة وسائل اتصال مباشرة بعد. يمكنك استخدام النموذج المقابل أو إضافتها من إدارة الملف الشخصي.',
                    'No direct contact channels added yet. Use the form alongside or configure them in Admin.'
                  )}
                </p>
              )}
            </div>

            {socialLinks.length > 0 && (
              <div className="space-y-4">
                <p className="font-mono-tabular text-xs tracking-wider text-[#638BFF]">
                  {t('الحسابات الاجتماعية', 'SOCIAL PRESENCE')}
                </p>
                <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                  {socialLinks.map((s) => (
                    <a
                      key={s.id}
                      href={getSafeHref(s.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3.5 flex items-center justify-between gap-4 group text-sm text-[var(--text-secondary)] hover:text-[#F3F5FA] transition-colors"
                    >
                      <span className="inline-flex items-center gap-3">
                        <span className="text-[#638BFF]">{renderPlatformIcon(s.icon_key, 'w-4 h-4')}</span>
                        <span className="font-medium">{s.label}</span>
                      </span>
                      <ArrowUpLeft className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[#638BFF] transition-colors" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            {settings.contact_enabled ? (
              <form
                onSubmit={handleSubmit}
                className="rounded-3xl border border-[#263249] bg-[#0D1220] dark:bg-[#0D1220] p-6 sm:p-10 space-y-5 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.75)]"
              >
                <input
                  type="text"
                  tabIndex={-1}
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                      {t('الاسم الكامل', 'Full Name')} *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      className="studio-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                      {t('البريد الإلكتروني', 'Email Address')} *
                    </label>
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      className="studio-input"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                    {t('الموضوع', 'Subject')} *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="studio-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                    {t('الرسالة', 'Message')} *
                  </label>
                  <textarea
                    required
                    rows={5}
                    minLength={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="studio-input resize-y"
                  />
                </div>
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={sending}
                    className="btn-shape inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-[#F3F5FA] bg-[#4F6DCE] hover:bg-[#638BFF] transition-colors disabled:opacity-60 shadow-[0_14px_34px_-12px_rgba(79,109,206,0.55)]"
                  >
                    <Send className="w-4 h-4" />
                    <span>{sending ? t('جاري الإرسال...', 'Sending...') : t('إرسال الرسالة', 'Send Message')}</span>
                  </button>
                </div>
                {feedback && (
                  <p className={`text-sm font-medium ${feedback.type === 'ok' ? 'text-emerald-400' : 'text-rose-400'}`}>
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
    </section>
  );
}
