import React from 'react';
import { ArrowRight } from 'lucide-react';
import { t, pick } from '../data/i18n';
import { DEMO_PRESETS } from '../data/presets';
import { Language } from '../types';

interface Props {
  language: Language;
  onRunPreset: (id: string) => void;
}

export const DemoGrid: React.FC<Props> = ({ language, onRunPreset }) => (
  <section className="section" id="demos">
    <div className="container">
      <div className="grid-heading reveal-rule" data-reveal>
        <div>
          <h2 className="h-lg">{t('demosTitle', language)}</h2>
          <p className="body" style={{ marginTop: 10 }}>{t('demosSubtitle', language)}</p>
        </div>
        <span className="eyebrow">01 — 03</span>
      </div>
      <div className="tile-grid three">
        {DEMO_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="card-tile"
            data-reveal
            onClick={() => onRunPreset(preset.id)}
          >
            <div className="tile-media">
              <img src={preset.image} alt={pick(preset.title, language)} />
              <span className="tile-badge">{pick(preset.tag, language)}</span>
            </div>
            <div className="tile-foot">
              <span>
                {pick(preset.title, language)}
                <small>{pick(preset.subtitle, language)}</small>
              </span>
              <ArrowRight size={18} strokeWidth={1.4} />
            </div>
          </button>
        ))}
      </div>
    </div>
  </section>
);
