import React from 'react';
import { ArrowRight } from 'lucide-react';
import { t } from '../data/i18n';
import { Language } from '../types';
import campaignImage from '../assets/images/voice-campaign.jpg';

interface Props {
  language: Language;
  onOpenAssistant: () => void;
}

export const Campaign: React.FC<Props> = ({ language, onOpenAssistant }) => (
  <section className="full-banner" aria-label="Voice assistant campaign">
    <img src={campaignImage} alt="Technician holding a phone with a dot-matrix voice waveform" />
    <div className="full-banner-content">
      <div className="eyebrow" style={{ color: '#e2e2e2' }}>{t('campaignEyebrow', language)}</div>
      <h2>{t('campaignTitle', language)}</h2>
      <button type="button" className="btn-outline" onClick={onOpenAssistant}>
        {t('campaignButton', language)} <ArrowRight size={15} strokeWidth={1.5} />
      </button>
    </div>
  </section>
);
