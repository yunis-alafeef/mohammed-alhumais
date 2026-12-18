import React, { useEffect, useState } from 'react';
import { MessageSquare, Reply, Send } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatDate } from '../lib/media';
import { useSite } from '../context/SiteContext';
import type { CommentItem } from '../types/site';

export function CommentSection({
  targetType,
  targetId,
}: {
  targetType: 'post' | 'video';
  targetId: number;
}) {
  const { site, lang, t } = useSite();
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [body, setBody] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyName, setReplyName] = useState('');
  const [replyBody, setReplyBody] = useState('');

  const loadComments = async () => {
    try {
      const res = await apiRequest<{ items: CommentItem[] }>(
        `/api/public/comments?target_type=${targetType}&target_id=${targetId}`
      );
      setComments(res.items);
    } catch {
      // Ignore quietly
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, [targetType, targetId]);

  if (site && !site.settings.comments_enabled) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string; moderated: boolean }>('/api/public/comments', {
        method: 'POST',
        body: JSON.stringify({
          target_type: targetType,
          target_id: targetId,
          author_name: authorName,
          author_email: authorEmail,
          body,
          website_honeypot: honeypot,
        }),
      });
      setAuthorName('');
      setAuthorEmail('');
      setBody('');
      setFeedback({ type: 'ok', text: res.message });
      if (!res.moderated) await loadComments();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : t('تعذر إرسال التعليق.', 'Failed to post comment.'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent, commentId: number) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await apiRequest<{ message: string; moderated: boolean }>('/api/public/comments/reply', {
        method: 'POST',
        body: JSON.stringify({
          comment_id: commentId,
          author_name: replyName,
          body: replyBody,
          website_honeypot: honeypot,
        }),
      });
      setReplyingTo(null);
      setReplyName('');
      setReplyBody('');
      setFeedback({ type: 'ok', text: res.message });
      if (!res.moderated) await loadComments();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : t('تعذر إرسال الرد.', 'Failed to send reply.'),
      });
    }
  };

  return (
    <section className="space-y-6 pt-8 border-t border-[#2A251D]">
      <div className="flex items-center gap-2.5">
        <MessageSquare className="w-5 h-5 text-[#D8B878]" />
        <h3 className="font-display text-lg font-bold text-[#F5F1E8]">
          {t('التعليقات', 'Comments')}
          <span className="font-mono-tabular text-sm font-normal text-[#A69C8A] ms-2">
            ({comments.length})
          </span>
        </h3>
      </div>

      {/* Add Comment Form */}
      <form onSubmit={handleSubmit} className="rounded-2xl border border-[#2A251D] bg-[#12100D] p-5 sm:p-6 space-y-4">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#CFC5B3] mb-1.5">
              {t('الاسم', 'Name')} *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder={t('اكتب اسمك', 'Your name')}
              className="studio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#CFC5B3] mb-1.5">
              {t('البريد الإلكتروني (اختياري)', 'Email (optional)')}
            </label>
            <input
              type="email"
              value={authorEmail}
              onChange={(e) => setAuthorEmail(e.target.value)}
              placeholder="name@example.com"
              dir="ltr"
              className="studio-input"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#CFC5B3] mb-1.5">
            {t('التعليق', 'Comment')} *
          </label>
          <textarea
            required
            rows={3}
            minLength={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={t('شارك رأيك أو سؤالك...', 'Share your thoughts...')}
            className="studio-input resize-y"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#A69C8A]">
            {site?.settings.require_comment_moderation
              ? t('تظهر التعليقات بعد مراجعتها واعتمادها.', 'Comments appear after moderation.')
              : t('يتم نشر التعليقات مباشرة.', 'Comments are published immediately.')}
          </span>
          <button
            type="submit"
            disabled={submitting}
            className="btn-shape inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#14110B] btn-gold disabled:opacity-60 transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? t('جاري الإرسال...', 'Sending...') : t('إرسال التعليق', 'Post Comment')}</span>
          </button>
        </div>
        {feedback && (
          <p className={`text-sm font-medium ${feedback.type === 'ok' ? 'text-emerald-400' : 'text-rose-400'}`}>
            {feedback.text}
          </p>
        )}
      </form>

      {/* Comment List */}
      {loading ? (
        <div className="space-y-3">
          <div className="h-20 skeleton-pulse rounded-xl" />
          <div className="h-20 skeleton-pulse rounded-xl" />
        </div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-[#A69C8A] py-2">
          {t('لا توجد تعليقات معتمدة حتى الآن. كن أول من يشارك.', 'No approved comments yet.')}
        </p>
      ) : (
        <div className="divide-y divide-[#2A251D] border-y border-[#2A251D]">
          {comments.map((c) => (
            <div key={c.id} className="py-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-semibold text-[#F5F1E8]">{c.author_name}</span>
                  <span aria-hidden="true" className="text-[#A69C8A]">·</span>
                  <span className="text-xs font-mono-tabular text-[#A69C8A]">
                    {formatDate(c.created_at, lang)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyingTo(replyingTo === c.id ? null : c.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#D8B878] hover:text-[#F5F1E8] transition-colors"
                >
                  <Reply className="w-3.5 h-3.5" />
                  <span>{t('رد', 'Reply')}</span>
                </button>
              </div>
              <p className="text-sm leading-relaxed text-[#CFC5B3] whitespace-pre-wrap">{c.body}</p>

              {/* Nested Replies */}
              {c.replies.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[#2A251D]/70 space-y-3 ps-4 border-s-2 border-s-[#C9A45C]/45">
                  {c.replies.map((r) => (
                    <div key={r.id} className="space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-semibold text-[#F5F1E8]">{r.author_name}</span>
                        {r.is_admin && (
                          <span className="text-[#D8B878] font-medium">
                            {t('صاحب الموقع', 'Owner')}
                          </span>
                        )}
                        <span aria-hidden="true" className="text-[#A69C8A]">·</span>
                        <span className="font-mono-tabular text-[#A69C8A]">
                          {formatDate(r.created_at, lang)}
                        </span>
                      </div>
                      <p className="text-sm text-[#CFC5B3] whitespace-pre-wrap">{r.body}</p>
                    </div>
                  ))}
                </div>
              )}

              {replyingTo === c.id && (
                <form
                  onSubmit={(e) => handleReplySubmit(e, c.id)}
                  className="pt-3 border-t border-[#2A251D]/70 space-y-3"
                >
                  <input
                    type="text"
                    required
                    value={replyName}
                    onChange={(e) => setReplyName(e.target.value)}
                    placeholder={t('اسمك', 'Your name')}
                    className="studio-input sm:w-64 py-2"
                  />
                  <textarea
                    required
                    rows={2}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder={t('اكتب ردك...', 'Write a reply...')}
                    className="studio-input py-2"
                  />
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="btn-shape px-4 py-1.5 text-xs font-semibold text-[#14110B] btn-gold transition-colors"
                    >
                      {t('إرسال الرد', 'Send Reply')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReplyingTo(null)}
                      className="px-3 py-1.5 text-xs text-[#A69C8A] hover:text-[#F5F1E8] transition-colors"
                    >
                      {t('إلغاء', 'Cancel')}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
