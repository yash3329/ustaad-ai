import React from 'react';
import { ArrowRight } from 'lucide-react';
import { t } from '../data/i18n';
import { Language } from '../types';

interface Props {
  language: Language;
  onMeet: () => void;
}

export const Editorial: React.FC<Props> = ({ language, onMeet }) => (
  <section className="editorial" id="about">
    <div className="container editorial-grid">
      <div className="editorial-copy" data-reveal>
        <div className="eyebrow">{t('editorialEyebrow', language)}</div>
        <h2 className="h-lg">{t('editorialTitle', language)}</h2>
        <p className="lead">{t('editorialBody', language)}</p>
        <button type="button" className="text-link" onClick={onMeet}>
          {t('editorialLink', language)} <ArrowRight size={15} strokeWidth={1.5} />
        </button>
      </div>
      <div className="editorial-meta" data-reveal>
        <div className="editorial-stats">
          <div>
            <div className="stat-num">03</div>
            <div className="stat-label">{t('statTradesLabel', language)}</div>
          </div>
          <div>
            <div className="stat-num">03</div>
            <div className="stat-label">{t('statLangLabel', language)}</div>
          </div>
          <div>
            <div className="stat-num">00</div>
            <div className="stat-label">{t('statKeysLabel', language)}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
);
