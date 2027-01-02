import React from 'react';
import { ArrowRight, Droplets, Wrench, Zap } from 'lucide-react';
import { TRADE_LABEL, TRADE_PLURAL, pick, t } from '../data/i18n';
import { DEMO_PRESETS } from '../data/presets';
import { Language, Trade } from '../types';
import heroImage from '../assets/images/hero-ustaad.jpg';

interface Props {
  language: Language;
  trade: Trade;
  onTrade: (trade: Trade) => void;
  onOpenScanner: () => void;
  onOpenDemos: () => void;
  onRunPreset: (id: string) => void;
}

type FieldTrade = Exclude<Trade, 'all'>;

const TRADES: { id: FieldTrade; Icon: typeof Zap }[] = [
  { id: 'electrician', Icon: Zap },
  { id: 'plumber', Icon: Droplets },
  { id: 'mechanic', Icon: Wrench },
];

/**
 * The first thing after the briefing. It greets the visitor by the trade they
 * chose, lets them change it in one tap, and puts their own real case on the
 * first screen so the product answers before anyone scrolls.
 */
export const Hero: React.FC<Props> = ({
  language,
  trade,
  onTrade,
  onOpenScanner,
  onOpenDemos,
  onRunPreset,
}) => {
  const fieldTrade: FieldTrade = trade === 'all' ? 'electrician' : trade;
  const preset = DEMO_PRESETS.find((item) => item.trade === fieldTrade) ?? DEMO_PRESETS[0];

  return (
    <section className="hero" aria-label={t('heroTitle', language)}>
      <img className="hero-media" src={heroImage} alt="" />
      <div className="hero-content" data-reveal>
        <div className="hero-label">
          <span className="amber-dot" />
          {t('heroFor', language)} {TRADE_PLURAL[fieldTrade][language]}
        </div>
        <h1>{t('heroTitle', language)}</h1>
        <p className="hero-sub">{t('heroSub', language)}</p>

        <div className="hero-trades" role="group" aria-label={t('heroImA', language)}>
          <span className="hero-trades-label">{t('heroImA', language)}</span>
          {TRADES.map(({ id, Icon }) => (
            <button
              key={id}
              type="button"
              className="hero-trade"
              aria-pressed={fieldTrade === id}
              onClick={() => onTrade(id)}
            >
              <Icon size={14} strokeWidth={1.6} />
              <span>{TRADE_LABEL[id][language]}</span>
            </button>
          ))}
        </div>

        <div className="hero-actions">
          <button type="button" className="btn-outline" onClick={() => onRunPreset(preset.id)}>
            {t('heroStartMyDemo', language)} <ArrowRight size={15} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            className="btn-outline hero-ghost"
            onClick={onOpenScanner}
          >
            {t('heroDiscover', language)}
          </button>
        </div>

        <button type="button" className="hero-case" onClick={() => onRunPreset(preset.id)}>
          <img src={preset.image} alt="" loading="lazy" />
          <span className="hero-case-text">
            <span className="hero-case-label">{t('heroCaseLabel', language)}</span>
            <strong>{pick(preset.title, language)}</strong>
            <span className="hero-case-link">
              {t('heroSeeAnswers', language)} <ArrowRight size={12} strokeWidth={2} />
            </span>
          </span>
        </button>
      </div>

      <button type="button" className="hero-scroll" onClick={onOpenDemos}>
        {t('heroDemos', language)} <ArrowRight size={13} strokeWidth={2} />
      </button>
    </section>
  );
};
