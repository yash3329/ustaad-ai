import React from 'react';
import { ArrowUpRight, Droplets, ShieldCheck, Wrench, Zap } from 'lucide-react';
import { t, TRADE_LABEL } from '../data/i18n';
import { Language, Trade } from '../types';

interface Props {
  language: Language;
  trade: Trade;
  onSelect: (trade: Trade) => void;
}

const ITEMS: { id: Trade; index: string; Icon: typeof Zap; noteKey: string }[] = [
  { id: 'electrician', index: '01', Icon: Zap, noteKey: 'tradeElectricianNote' },
  { id: 'plumber', index: '02', Icon: Droplets, noteKey: 'tradePlumberNote' },
  { id: 'mechanic', index: '03', Icon: Wrench, noteKey: 'tradeMechanicNote' },
  { id: 'all', index: '04', Icon: ShieldCheck, noteKey: 'tradeAllNote' },
];

export const TradeGrid: React.FC<Props> = ({ language, trade, onSelect }) => (
  <section className="section-tight" id="trades">
    <div className="container">
      <div className="grid-heading reveal-rule" data-reveal>
        <h2 className="h-lg">{t('tradesTitle', language)}</h2>
        <span className="eyebrow">{t('tradesNote', language)}</span>
      </div>
      <div className="tile-grid">
        {ITEMS.map(({ id, index, Icon, noteKey }) => (
          <button
            key={id}
            type="button"
            className="card-tile"
            data-reveal
            aria-pressed={trade === id}
            onClick={() => onSelect(id)}
          >
            <div className="tile-media graphic">
              <span className="tile-index">{index}</span>
              {trade === id && <span className="tile-badge">ACTIVE</span>}
              <Icon size={72} strokeWidth={1.1} />
            </div>
            <div className="tile-foot">
              <span>
                {TRADE_LABEL[id][language]}
                <small>{t(noteKey, language)}</small>
              </span>
              <ArrowUpRight size={18} strokeWidth={1.4} />
            </div>
          </button>
        ))}
      </div>
    </div>
  </section>
);
