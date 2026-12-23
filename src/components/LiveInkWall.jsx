import React, { useState } from 'react';
import { MagneticPill } from './MagneticPill';
import { useFieldErrors } from './useFieldErrors';

export function LiveInkWall({ copy, motion, stats, notes, connected, onSubmitNote }) {
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const form = useFieldErrors(copy.formErrors);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!form.check({ wallAuthor: [author], wallMsg: [message] })) return;
    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      await onSubmitNote({ author, role, message });
      setAuthor('');
      setRole('');
      setMessage('');
      setFeedback({ type: 'ok', text: copy.wall.success });
    } catch (err) {
      setFeedback({ type: 'err', text: copy.wall.error });
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (iso) => {
    try {
      return new Intl.DateTimeFormat(document.documentElement.lang || 'pt-BR', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  return (
    <section className="wall-sec" id="pulse" aria-labelledby="wallTitle">
      <div className="wrap">
        <div className="wall-head">
          <div>
            <p className="label">{copy.wall.label}</p>
            <h2 className="sec-title" id="wallTitle">
              {copy.wall.heading}
            </h2>
            <p className="sec-lead">{copy.wall.lead}</p>
          </div>

          <div className="pulse-card">
            <div className="pulse-row">
              <span className={`pulse-dot ${connected ? 'live' : ''}`.trim()} aria-hidden="true" />
              <strong>{stats?.online || 1}</strong>
              <span>
                {(stats?.online || 1) === 1 ? copy.wall.onlineSingular : copy.wall.onlinePlural}
              </span>
            </div>
            <div className="pulse-meta">
              <span>
                {stats?.totalVisits > 0 ? `${stats.totalVisits} ${copy.wall.visitsLabel}` : copy.wall.offlineLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="wall-grid">
          <form className="wall-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="wallAuthor">{copy.wall.formAuthor}</label>
              <input
                id="wallAuthor"
                type="text"
                {...form.field('wallAuthor')}
                maxLength={42}
                value={author}
                onChange={(e) => {
                  setAuthor(e.target.value);
                  form.clear('wallAuthor');
                }}
                placeholder={copy.wall.formAuthorPh}
              />
              {form.hint('wallAuthor')}
            </div>

            <div className="field">
              <label htmlFor="wallRole">{copy.wall.formRole}</label>
              <input
                id="wallRole"
                type="text"
                maxLength={56}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder={copy.wall.formRolePh}
              />
            </div>

            <div className="field">
              <label htmlFor="wallMsg">{copy.wall.formMessage}</label>
              <textarea
                id="wallMsg"
                {...form.field('wallMsg')}
                rows={3}
                maxLength={220}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  form.clear('wallMsg');
                }}
                placeholder={copy.wall.formMessagePh}
              />
              {form.hint('wallMsg')}
            </div>

            <div className="wall-actions">
              <MagneticPill type="submit" motion={motion} disabled={submitting}>
                {submitting ? copy.wall.sending : copy.wall.submit} <i aria-hidden="true">→</i>
              </MagneticPill>
              {feedback.text && (
                <p className={`form-status ${feedback.type}`} role="status">
                  {feedback.text}
                </p>
              )}
            </div>
          </form>

          <div className="wall-notes">
            {notes.length === 0 ? (
              <p className="wall-empty">{copy.wall.empty}</p>
            ) : (
              notes.map((n) => (
                <article key={n.id} className="note-row">
                  <div className="note-top">
                    <strong>{n.author}</strong>
                    {n.role && <span className="note-role">{n.role}</span>}
                    <time className="meta">{formatTime(n.created_at)}</time>
                  </div>
                  <p className="note-msg">{n.author === 'Raul Falluh' && n.message.startsWith('Que bom ter você aqui') ? copy.wall.welcome : n.message}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
