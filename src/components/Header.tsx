import React, { useState } from 'react';
import { Camera, Menu, Mic, X } from 'lucide-react';
import { LANGUAGE_NAME, LANGUAGE_SHORT, t } from '../data/i18n';
import { Language } from '../types';

interface Props {
  language: Language;
  onLanguage: (lang: Language) => void;
  onOpenCamera: () => void;
  onOpenAssistant: () => void;
}

const NAV = [
  { key: 'navScanner', target: 'scanner' },
  { key: 'navDemos', target: 'demos' },
  { key: 'navTrades', target: 'trades' },
  { key: 'navAssistant', target: 'assistant' },
  { key: 'navSafety', target: 'safety' },
];

export const Header: React.FC<Props> = ({
  language,
  onLanguage,
  onOpenCamera,
  onOpenAssistant,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const goTo = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="site-header" id="top">
      <div className="container header-inner">
        <a className="wordmark" href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          Ustaad <span>( AI )</span>
          <sup>®</sup>
        </a>

        <nav className="nav-links" aria-label="Main navigation">
          {NAV.map((item) => (
            <button key={item.key} type="button" onClick={() => goTo(item.target)}>
              {t(item.key, language)}
            </button>
          ))}
        </nav>

        <div className="header-tools">
          <div className="lang-switch" role="group" aria-label="Language">
            {(['en', 'hi', 'te'] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                className="lang-btn"
                aria-pressed={language === lang}
                aria-label={`Switch to ${LANGUAGE_NAME[lang]}`}
                onClick={() => onLanguage(lang)}
              >
                <span className="lang-wide">{LANGUAGE_NAME[lang]}</span>
                <span className="lang-narrow" aria-hidden="true">
                  {LANGUAGE_SHORT[lang]}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="icon-btn hide-xs"
            onClick={onOpenCamera}
            aria-label={t('openCamera', language)}
            title={t('openCamera', language)}
          >
            <Camera size={16} strokeWidth={1.6} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenAssistant}
            aria-label={t('navAssistant', language)}
            title={t('navAssistant', language)}
          >
            <Mic size={16} strokeWidth={1.6} />
          </button>
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? t('menuClose', language) : t('menuOpen', language)}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={17} strokeWidth={1.6} /> : <Menu size={17} strokeWidth={1.6} />}
          </button>
        </div>
      </div>

      <div className="mobile-drawer" hidden={!menuOpen}>
        {NAV.map((item) => (
          <button key={item.key} type="button" onClick={() => goTo(item.target)}>
            {t(item.key, language)}
          </button>
        ))}
        <button type="button" onClick={() => { setMenuOpen(false); onOpenCamera(); }}>
          {t('openCamera', language)}
        </button>
      </div>
    </header>
  );
};
