import React from 'react';
import { ArrowRight, Mic } from 'lucide-react';
import { t } from '../data/i18n';
import { Language } from '../types';
import campaignImage from '../assets/images/voice-campaign.jpg';

interface Props {
  language: Language;
  onOpenAssistant: () => void;
}

export const Campaign: React.FC<Props> = ({ language, onOpenAssistant }) => (
  <section className="full-banner" aria-label="Voice assistant campaign" data-reveal>
    <button
      type="button"
      className="campaign-phone-btn"
      data-testid="campaign-phone"
      onClick={onOpenAssistant}
      aria-label={`${t('vaOpen', language)} — ${t('vaTapPhoneHint', language)}`}
      title={t('vaTapPhoneHint', language)}
    >
      <img src={campaignImage} alt="Technician holding a phone with a dot-matrix voice waveform" />
      <span className="campaign-phone-hint">
        <Mic size={12} strokeWidth={2} /> {t('vaTapPhoneHint', language)}
      </span>
    </button>
    <div className="full-banner-content">
      <div className="eyebrow" style={{ color: '#e2e2e2' }}>{t('campaignEyebrow', language)}</div>
      <h2>{t('campaignTitle', language)}</h2>
      <button type="button" className="btn-outline" onClick={onOpenAssistant}>
        {t('campaignButton', language)} <ArrowRight size={15} strokeWidth={1.5} />
      </button>
    </div>
  </section>
);
