import React from 'react';
import { LANGUAGE_NAME, t, TRADE_LABEL } from '../data/i18n';
import { Language, Trade } from '../types';

interface Props {
  language: Language;
  onLanguage: (lang: Language) => void;
  onTrade: (trade: Trade) => void;
  onOpenCamera: () => void;
  onOpenDemos: () => void;
  onOpenAssistant: () => void;
  onOpenModal: (modal: 'privacy' | 'terms' | 'safety' | 'about') => void;
  onReplayIntro: () => void;
}

export const Footer: React.FC<Props> = ({
  language,
  onLanguage,
  onTrade,
  onOpenCamera,
  onOpenDemos,
  onOpenAssistant,
  onOpenModal,
  onReplayIntro,
}) => {
  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-cols">
          <div className="footer-col" data-reveal>
            <h4>{t('footerProduct', language)}</h4>
            <ul>
              <li><button type="button" onClick={onOpenCamera}>{t('navScanner', language)}</button></li>
              <li><button type="button" onClick={onOpenDemos}>{t('navDemos', language)}</button></li>
              <li><button type="button" onClick={onOpenAssistant}>{t('navAssistant', language)}</button></li>
              <li><button type="button" onClick={() => go('trades')}>{t('tradesTitle', language)}</button></li>
              <li><button type="button" onClick={() => onOpenModal('about')}>{t('navAbout', language)}</button></li>
            </ul>
          </div>
          <div className="footer-col" data-reveal>
            <h4>{t('footerTrades', language)}</h4>
            <ul>
              {(['electrician', 'plumber', 'mechanic', 'all'] as Trade[]).map((tr) => (
                <li key={tr}>
                  <button type="button" onClick={() => { onTrade(tr); go('scanner'); }}>
                    {TRADE_LABEL[tr][language]}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer-col" data-reveal>
            <h4>{t('footerLanguage', language)}</h4>
            <ul>
              {(['en', 'hi', 'te'] as Language[]).map((lang) => (
                <li key={lang}>
                  <button type="button" aria-pressed={language === lang} onClick={() => onLanguage(lang)}>
                    {LANGUAGE_NAME[lang]}{language === lang ? ' · ✓' : ''}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer-col" data-reveal>
            <h4>{t('footerSupport', language)}</h4>
            <ul>
              <li><button type="button" onClick={() => onOpenModal('safety')}>{t('footerSafetyRules', language)}</button></li>
              <li><button type="button" onClick={() => onOpenModal('privacy')}>{t('privacy', language)}</button></li>
              <li><button type="button" onClick={() => onOpenModal('terms')}>{t('terms', language)}</button></li>
              <li><button type="button" onClick={() => go('safety')}>{t('mailingTitle', language)}</button></li>
            </ul>
          </div>
        </div>

        <div className="footer-meta">
          <div className="footer-social">
            <button type="button" onClick={() => go('demos')}>3 Demos</button>
            <button type="button" onClick={() => go('scanner')}>Vision</button>
            <button type="button" onClick={() => go('assistant')}>Voice</button>
            <button type="button" onClick={() => onOpenModal('about')}>About</button>
            <button type="button" onClick={onReplayIntro}>{t('introReplay', language)}</button>
          </div>
          <span className="eyebrow">STORE: INDIA · LANGUAGE: {LANGUAGE_NAME[language]} · NO API KEYS</span>
        </div>

        <p className="footer-wordmark" aria-hidden="true">Ustaad ( AI )</p>

        <div className="footer-credit">
          <span>
            {t('footerCredit', language)} (<a href="http://somba.dev" target="_blank" rel="noopener noreferrer">somba.dev</a>)
          </span>
          <span>{t('footerMadeFor', language)}</span>
        </div>
      </div>
    </footer>
  );
};
