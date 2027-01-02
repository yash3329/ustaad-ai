import React from 'react';
import { TRADE_LABEL, t } from '../data/i18n';
import { Language } from '../types';

interface Props {
  language: Language;
}

/**
 * "Technical specs" in the same spirit as a product page: plain mono labels on
 * the left, plain answers on the right, one hairline between rows. No cards,
 * no icons — the facts are the design.
 */
export const SpecTable: React.FC<Props> = ({ language }) => {
  const rows: { label: string; value: string }[] = [
    { label: t('specTrades', language), value: (['electrician', 'plumber', 'mechanic'] as const).map((item) => TRADE_LABEL[item][language]).join(' · ') },
    { label: t('specLanguages', language), value: 'English · हिंदी · తెలుగు' },
    { label: t('specKeys', language), value: '00' },
    { label: t('specOffline', language), value: t('specOfflineValue', language) },
    { label: t('specVoice', language), value: t('specVoiceValue', language) },
    { label: t('specProtocol', language), value: t('specProtocolValue', language) },
    { label: t('specTopics', language), value: t('specTopicsValue', language) },
    { label: t('specSize', language), value: '≈ 152 kB gzip · 0 trackers' },
    { label: t('specPrivacy', language), value: t('specPrivacyValue', language) },
  ];

  return (
    <section className="specs" id="specs" aria-label={t('specsTitle', language)}>
      <div className="container">
        <span className="eyebrow" data-reveal>
          {t('specsEyebrow', language)}
        </span>
        <h2 className="specs-title" data-reveal>
          {t('specsTitle', language)}
        </h2>
        <dl className="spec-rows">
          {rows.map((row) => (
            <div className="spec-row" key={row.label} data-reveal>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
