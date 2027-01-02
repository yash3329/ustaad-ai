import React from 'react';
import { ArrowRight } from 'lucide-react';
import { t, pick } from '../data/i18n';
import { DEMO_PRESETS } from '../data/presets';
import { Language, Trade } from '../types';

interface Props {
  language: Language;
  trade: Trade;
  onRunPreset: (id: string) => void;
}

/**
 * The three real cases. The visitor's own trade always sits first and carries a
 * "your trade" badge, so the demo they are most likely to trust is the one they
 * see first.
 */
export const DemoGrid: React.FC<Props> = ({ language, trade, onRunPreset }) => {
  const ordered = [...DEMO_PRESETS].sort((a, b) => {
    if (trade === 'all') return 0;
    return Number(b.trade === trade) - Number(a.trade === trade);
  });

  return (
  <section className="section" id="demos">
    <div className="container">
      <div className="grid-heading reveal-rule" data-reveal>
        <div>
          <h2 className="h-lg">{t('demosTitle', language)}</h2>
          <p className="body" style={{ marginTop: 10 }}>{t('demosSubtitle', language)}</p>
        </div>
        <span className="eyebrow">
          {trade === 'all' ? '01 — 03' : `01 — 03 · ${t('demosForTrade', language)}`}
        </span>
      </div>
      <div className="tile-grid three">
        {ordered.map((preset) => (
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
              {trade !== 'all' && preset.trade === trade && (
                <span className="tile-badge tile-badge-you">{t('demoYourTrade', language)}</span>
              )}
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
};
