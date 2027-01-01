import React, { useState } from 'react';
import { t } from '../data/i18n';
import { Language } from '../types';

interface Props {
  language: Language;
  onOpenModal: (modal: 'privacy' | 'terms') => void;
}

export const MailingList: React.FC<Props> = ({ language, onOpenModal }) => {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(true);
  const [status, setStatus] = useState<'idle' | 'success' | 'invalid'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('invalid');
      return;
    }
    if (!consent) {
      setStatus('invalid');
      return;
    }
    try {
      const list = JSON.parse(localStorage.getItem('ustaad_subscribers') || '[]');
      if (!list.includes(email.trim())) list.push(email.trim());
      localStorage.setItem('ustaad_subscribers', JSON.stringify(list));
    } catch {
      /* storage may be disabled; still confirm locally */
    }
    setStatus('success');
    setEmail('');
  };

  return (
    <section className="mailing" id="safety">
      <div className="container mailing-inner" data-reveal>
        <h2 className="h-lg">{t('mailingTitle', language)}</h2>
        <p>{t('mailingBody', language)}</p>
        <form className="mailing-form" onSubmit={handleSubmit} noValidate>
          <input
            type="email"
            className="text-input"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setStatus('idle'); }}
            placeholder={t('emailPlaceholder', language)}
            aria-label={t('emailPlaceholder', language)}
          />
          <button type="submit" className="btn-primary">{t('signUp', language)}</button>
        </form>
        <label className="mailing-consent">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>
            {t('mailingConsent', language)}{' '}
            <button type="button" className="btn-ghost" style={{ fontSize: 12, textDecoration: 'underline' }} onClick={() => onOpenModal('privacy')}>
              {t('privacy', language)}
            </button>{' '}
            {t('and', language)}{' '}
            <button type="button" className="btn-ghost" style={{ fontSize: 12, textDecoration: 'underline' }} onClick={() => onOpenModal('terms')}>
              {t('terms', language)}
            </button>
          </span>
        </label>
        {status === 'success' && (
          <>
            <div className="mailing-success" role="status">{t('signUpSuccess', language)}</div>
            <p className="inline-note" style={{ marginTop: 8, fontSize: 12 }}>{t('savedLocally', language)}</p>
          </>
        )}
        {status === 'invalid' && <p className="inline-note error" role="alert" style={{ marginTop: 12 }}>{t('emailInvalid', language)}</p>}
      </div>
    </section>
  );
};
