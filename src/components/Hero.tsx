import React from 'react';
import { ArrowRight } from 'lucide-react';
import { t } from '../data/i18n';
import { Language } from '../types';
import heroImage from '../assets/images/hero-ustaad.jpg';

interface Props {
  language: Language;
  onOpenScanner: () => void;
  onOpenDemos: () => void;
}

export const Hero: React.FC<Props> = ({ language, onOpenScanner, onOpenDemos }) => (
  <section className="hero" aria-label="Ustaad AI hero">
    <img className="hero-media" src={heroImage} alt="Ustaad AI pocket safety scanner" />
    <div className="hero-content" data-reveal>
      <div className="hero-label">
        <span className="amber-dot" />
        {t('heroLabel', language)}
      </div>
      <h1>{t('heroTitle', language)}</h1>
      <p className="hero-sub">{t('heroSub', language)}</p>
      <div className="hero-actions">
        <button type="button" className="btn-outline" onClick={onOpenScanner}>
          {t('heroDiscover', language)} <ArrowRight size={15} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          className="btn-outline"
          style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,.45)' }}
          onClick={onOpenDemos}
        >
          {t('heroDemos', language)}
        </button>
      </div>
    </div>
  </section>
);
