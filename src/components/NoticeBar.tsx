import React from 'react';
import { LANGUAGE_NAME, t } from '../data/i18n';
import { Language } from '../types';

interface Props {
  language: Language;
  onDismiss: () => void;
}

export const NoticeBar: React.FC<Props> = ({ language, onDismiss }) => (
  <div className="notice-bar" role="region" aria-label="Privacy notice">
    <div className="notice-inner">
      <p className="notice-text">
        <strong>{t('noticeText', language)}</strong>
      </p>
      <div className="notice-actions">
        <button type="button" className="btn-primary" onClick={onDismiss}>
          {t('noticeAccept', language)}
        </button>
      </div>
      <span className="mono-chip" aria-hidden="true">
        {LANGUAGE_NAME[language]} · 0 KEYS
      </span>
    </div>
  </div>
);
