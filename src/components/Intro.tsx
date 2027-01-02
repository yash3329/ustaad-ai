import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Download, Lock, Mic, ShieldCheck } from 'lucide-react';
import { LANGUAGE_NAME, t } from '../data/i18n';
import { Language } from '../types';
import { Glyph } from './Glyph';

interface Props {
  language: Language;
  onLanguage: (language: Language) => void;
  onDone: () => void;
  onOpenPhone: () => void;
  canInstall: boolean;
  onInstall: () => void;
}

const STEPS = 5;
const STAGE_KEYS = ['wfWhat', 'wfWhere', 'wfHow', 'wfFix'];

/**
 * First-run briefing.
 *
 * A guided five-screen introduction in the same language as the site: what
 * Ustaad is, how it listens, the four-question protocol, the isolation lock
 * (practised by holding the button), and the finish. Skippable at any point,
 * replayable from the footer, and never shown twice.
 */
export const Intro: React.FC<Props> = ({
  language,
  onLanguage,
  onDone,
  onOpenPhone,
  canInstall,
  onInstall,
}) => {
  const [step, setStep] = useState(0);
  const [heard, setHeard] = useState(false);
  const [held, setHeld] = useState(false);
  const [holding, setHolding] = useState(false);
  const holdTimer = useRef<number | null>(null);

  const next = useCallback(() => setStep((value) => Math.min(value + 1, STEPS - 1)), []);
  const back = useCallback(() => setStep((value) => Math.max(value - 1, 0)), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDone();
      if (event.key === 'ArrowRight') next();
      if (event.key === 'ArrowLeft') back();
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [back, next, onDone]);

  useEffect(() => {
    if (step !== 1) setHeard(false);
  }, [step]);

  const startHold = () => {
    if (held) return;
    setHolding(true);
    holdTimer.current = window.setTimeout(() => {
      setHeld(true);
      setHolding(false);
    }, 850);
  };

  const stopHold = () => {
    setHolding(false);
    if (holdTimer.current) {
      window.clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
  };

  useEffect(() => () => stopHold(), []);

  return (
    <div className="intro" role="dialog" aria-modal="true" aria-label={t('introS1Title', language)}>
      <div className="intro-top">
        <span className="intro-brand">USTAAD ( AI )</span>
        <div className="intro-top-right">
          <span className="intro-counter">
            {String(step + 1).padStart(2, '0')} / {String(STEPS).padStart(2, '0')}
          </span>
          <button type="button" className="intro-skip" onClick={onDone}>
            {t('introSkip', language)}
          </button>
        </div>
      </div>

      <div className={`intro-body${step === 0 ? ' intro-body-wide' : ''}`} key={step}>
        {step === 0 && (
          <div className="intro-step intro-hello">
            <Glyph pattern="u" size={10} gap={10} label="Ustaad" />
            <h2 className="intro-title">{t('introS1Title', language)}</h2>
            <p className="intro-sub">{t('introS1Sub', language)}</p>
            <div className="intro-langs" role="group" aria-label="Language">
              {(['en', 'hi', 'te'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  className="intro-lang"
                  aria-pressed={language === lang}
                  onClick={() => onLanguage(lang)}
                >
                  {lang === 'en' ? 'EN' : LANGUAGE_NAME[lang]}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="intro-step">
            <span className="intro-kicker">{t('introS2Kicker', language)}</span>
            <h2 className="intro-title">{t('introS2Title', language)}</h2>
            <p className="intro-sub">{t('introS2Sub', language)}</p>

            <button
              type="button"
              className={`intro-mic${heard ? ' is-heard' : ''}`}
              onClick={() => setHeard(true)}
              aria-label={t('introS2Tap', language)}
            >
              <Mic size={26} strokeWidth={1.6} />
              <span className="intro-mic-ring" aria-hidden="true" />
              <span className="intro-mic-ring is-second" aria-hidden="true" />
            </button>
            {!heard && <p className="intro-mic-label">{t('introS2Tap', language)}</p>}
            <div className={`intro-heard-line${heard ? ' is-in' : ''}`}>
              <span className="intro-heard-you">YOU</span>
              <p>{t('introS2Heard', language)}</p>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="intro-step">
            <span className="intro-kicker">{t('introS3Kicker', language)}</span>
            <h2 className="intro-title">{t('introS3Title', language)}</h2>
            <p className="intro-sub">{t('introS3Sub', language)}</p>
            <ol className="intro-stages">
              {STAGE_KEYS.map((key, index) => (
                <li key={key} style={{ ['--i' as string]: `${index}` }}>
                  <span className={`intro-stage-bar${index === 3 ? ' is-locked' : ''}`} aria-hidden="true" />
                  <span className="intro-stage-label">{t(key, language)}</span>
                  {index === 3 && <Lock size={12} strokeWidth={2} className="intro-stage-lock" />}
                </li>
              ))}
            </ol>
          </div>
        )}

        {step === 3 && (
          <div className="intro-step">
            <span className="intro-kicker">{t('introS4Kicker', language)}</span>
            <h2 className="intro-title">{t('introS4Title', language)}</h2>
            <p className="intro-sub">{t('introS4Sub', language)}</p>

            <button
              type="button"
              className={`intro-lock${holding ? ' is-holding' : ''}${held ? ' is-held' : ''}`}
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              onKeyDown={(event) => {
                if (event.key === ' ' || event.key === 'Enter') startHold();
              }}
              onKeyUp={stopHold}
              aria-pressed={held}
            >
              <span className="intro-lock-fill" aria-hidden="true" />
              {held ? <ShieldCheck size={16} strokeWidth={2} /> : <Lock size={16} strokeWidth={2} />}
              <span>{held ? t('introS4Held', language) : t('introS4Hold', language)}</span>
            </button>

            <div className={`intro-unlocked${held ? ' is-in' : ''}`}>
              <span className="intro-stage-bar" aria-hidden="true" />
              <span className="intro-stage-label">{t('wfFix', language)}</span>
              <Check size={13} strokeWidth={2.4} />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="intro-step">
            <span className="intro-kicker">{t('introS5Kicker', language)}</span>
            <h2 className="intro-title">{t('introS5Title', language)}</h2>
            <p className="intro-sub">{t('introS5Sub', language)}</p>
            <div className="intro-chips">
              <span>{t('introChipKeys', language)}</span>
              <span>{t('introChipOffline', language)}</span>
              <span>{t('introChipLang', language)}</span>
            </div>
            <div className="intro-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  onDone();
                  onOpenPhone();
                }}
              >
                {t('introOpenPhone', language)} <ArrowRight size={15} strokeWidth={2} />
              </button>
              {canInstall && (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    onInstall();
                    onDone();
                  }}
                >
                  <Download size={14} strokeWidth={1.8} /> {t('pwaInstall', language)}
                </button>
              )}
            </div>
            <button type="button" className="intro-explore" onClick={onDone}>
              {t('introExplore', language)} <ArrowRight size={13} strokeWidth={2} />
            </button>
          </div>
        )}
      </div>

      <div className="intro-foot">
        <div className="intro-progress" aria-hidden="true">
          {Array.from({ length: STEPS }).map((_, index) => (
            <span key={index} className={index <= step ? 'is-on' : ''} />
          ))}
        </div>
        {step < STEPS - 1 && (
          <button type="button" className="intro-next" onClick={next}>
            {t('introNext', language)} <ArrowRight size={14} strokeWidth={2} />
          </button>
        )}
      </div>
    </div>
  );
};
