import React, { useEffect, useState } from 'react';
import { MagneticPill } from './MagneticPill';
import { useFieldErrors } from './useFieldErrors';
import { CONTACT } from '../data/content';

export function ContactDrawer({ open, initialSubject, copy, motion, onClose, onSubmitContact }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const form = useFieldErrors(copy.formErrors);

  useEffect(() => {
    if (open) {
      setSubject(initialSubject || '');
      setStatus({ type: '', text: '' });
      form.reset();
    }
  }, [open, initialSubject]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const t = copy.contactDrawer;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    if (!form.check({ cName: [name], cEmail: [email, 'email'], cMsg: [message] })) return;
    setSending(true);
    setStatus({ type: '', text: '' });
    try {
      await onSubmitContact({ name, email, subject, message });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setStatus({ type: 'ok', text: t.ok });
    } catch (err) {
      setStatus({ type: 'err', text: err.message || 'Erro ao enviar mensagem.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t.heading}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-panel drawer-panel-narrow" data-lenis-prevent>
        <div className="drawer-top">
          <span className="meta">{t.label}</span>
          <button type="button" className="drawer-close" onClick={onClose}>
            {copy.nav.close} ×
          </button>
        </div>

        <h2 className="drawer-title">{t.heading}</h2>
        <p className="drawer-lead">{t.lead}</p>

        <form className="contact-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="cName">{t.name}</label>
            <input
              id="cName"
              type="text"
              {...form.field('cName')}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                form.clear('cName');
              }}
              placeholder={t.namePh}
            />
            {form.hint('cName')}
          </div>

          <div className="field">
            <label htmlFor="cEmail">{t.email}</label>
            <input
              id="cEmail"
              type="email"
              {...form.field('cEmail')}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                form.clear('cEmail');
              }}
              placeholder={t.emailPh}
            />
            {form.hint('cEmail')}
          </div>

          <div className="field">
            <label htmlFor="cSubject">{t.subject}</label>
            <input
              id="cSubject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={t.subjectPh}
            />
          </div>

          <div className="field">
            <label htmlFor="cMsg">{t.message}</label>
            <textarea
              id="cMsg"
              {...form.field('cMsg')}
              rows={5}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                form.clear('cMsg');
              }}
              placeholder={t.messagePh}
            />
            {form.hint('cMsg')}
          </div>

          {status.text && (
            <p className={`form-status ${status.type}`} role="status">
              {status.text}
            </p>
          )}

          <div className="drawer-actions">
            <MagneticPill type="submit" motion={motion} disabled={sending}>
              {sending ? t.sending : t.submit} <i aria-hidden="true">→</i>
            </MagneticPill>
            <MagneticPill as="a" href={CONTACT.whatsappUrl} target="_blank" motion={motion}>
              {t.whatsappAlt}
            </MagneticPill>
          </div>
        </form>
      </div>
    </div>
  );
}
