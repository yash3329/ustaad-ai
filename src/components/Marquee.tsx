import React from 'react';
import { t } from '../data/i18n';
import { Language } from '../types';

interface Props {
  language: Language;
}

/**
 * The Nothing-style ticker: one long mono line, running edge to edge.
 * Used as a divider between sections so the page has a rhythm of light, dark
 * and moving bands instead of evenly stacked blocks.
 */
export const Marquee: React.FC<Props> = ({ language }) => {
  const line = [
    t('mqSafety', language),
    t('wfWhat', language),
    t('wfWhere', language),
    t('wfHow', language),
    t('wfFix', language),
  ];

  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div className="marquee-set" key={copy}>
            {line.map((item, index) => (
              <span className="marquee-item" key={`${copy}-${index}`}>
                <span className="marquee-dot" />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
