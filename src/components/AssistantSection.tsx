import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ArrowRight, Mic, Send, Volume2, VolumeX } from 'lucide-react';
import { canListen, canSpeak, startListening, stopSpeaking } from '../utils/speech';
import { getAssistantReply } from '../utils/assistant';
import { pick, t, tList, TRADE_LABEL } from '../data/i18n';
import { ChatMessage, Language, Trade } from '../types';

export interface AssistantHandle {
  scrollToAssistant: () => void;
  focusInput: () => void;
}

interface Props {
  language: Language;
  trade: Trade;
  onTradeChange: (trade: Trade) => void;
  onReadAloud: (text: string, englishText?: string) => void;
  speaking: boolean;
  onOpenVoice: () => void;
}

export const AssistantSection = forwardRef<AssistantHandle, Props>(
  ({ language, trade, onTradeChange, onReadAloud, speaking, onOpenVoice }, ref) => {
    const [input, setInput] = useState('');
    const [listening, setListening] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
      { id: 'welcome', role: 'bot', localized: {
        en: 'Anna, tell me what you are working on. I will give you one safe step at a time.',
        hi: 'भैया, बताइए आप क्या काम कर रहे हैं। मैं एक-एक सुरक्षित कदम बताऊँगा।',
        te: 'అన్నా, మీరు ఏ పని చేస్తున్నారో చెప్పండి. నేను ఒక్కో సురక్షిత అడుగు చెబుతాను.',
      } },
    ]);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const logRef = useRef<HTMLDivElement | null>(null);
    const stopListenRef = useRef<(() => void) | null>(null);

    useEffect(() => {
      if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
    }, [messages]);

    useEffect(() => () => {
      stopListenRef.current?.();
      stopSpeaking();
    }, []);

    const ask = (question: string, viaVoice = false) => {
      const text = question.trim();
      if (!text) return;
      const reply = getAssistantReply(text, trade, language);
      const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text };
      const botMsg: ChatMessage = {
        id: `b-${Date.now() + 1}`,
        role: 'bot',
        localized: reply.text,
        steps: reply.steps,
        urgent: reply.urgent,
      };
      setMessages((prev) => [...prev, userMsg, botMsg]);
      setInput('');
      if (viaVoice && canSpeak()) onReadAloud(pick(reply.text, language), pick(reply.text, 'en'));
    };

    const toggleMic = () => {
      if (listening) {
        stopListenRef.current?.();
        stopListenRef.current = null;
        setListening(false);
        return;
      }
      const stop = startListening(
        language,
        (transcript) => {
          setListening(false);
          stopListenRef.current = null;
          if (transcript) ask(transcript, true);
        },
        () => {
          setListening(false);
          stopListenRef.current = null;
        },
        () => {
          setListening(false);
          stopListenRef.current = null;
          if (canSpeak()) onReadAloud(t('micUnsupported', language), t('micUnsupported', 'en'));
        }
      );
      if (stop) {
        stopListenRef.current = stop;
        setListening(true);
      } else {
        setListening(false);
      }
    };

    const scrollToAssistant = () => {
      document.getElementById('assistant')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    useImperativeHandle(ref, () => ({
      scrollToAssistant,
      focusInput: () => {
        scrollToAssistant();
        window.setTimeout(() => inputRef.current?.focus(), 350);
      },
    }));

    return (
      <>
        <section className="full-banner speaker-banner" aria-label="Voice copilot">
          <div className="full-banner-content">
            <div className="hero-label"><span className="amber-dot" />{t('speakerLabel', language)}</div>
            <h2>{t('speakerTitle', language)}</h2>
            <button type="button" className="btn-primary" style={{ background: '#fff', color: '#040404' }} onClick={onOpenVoice}>
              {t('speakerCta', language)} <ArrowRight size={15} strokeWidth={1.5} />
            </button>
          </div>
        </section>

        <section className="section-tight" id="assistant">
          <div className="container">
            <div style={{ marginBottom: 24 }} data-reveal>
              <div className="eyebrow">{t('assistantStatus', language)}</div>
              <h2 className="h-lg" style={{ marginTop: 10 }}>{t('assistantTitle', language)}</h2>
            </div>

            <div className="assistant-wrap" data-reveal>
              <div className="chat-panel">
                <div className="chat-head">
                  <h3>Ustaad <span style={{ color: 'var(--slate)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>/ {TRADE_LABEL[trade][language]}</span></h3>
                  <div className="chat-head-tools">
                    <button type="button" className="btn-outline btn-sm" onClick={onOpenVoice}>
                      <Mic size={13} strokeWidth={1.6} /> {t('vaOpen', language)}
                    </button>
                    <span className="mono-chip">{language.toUpperCase()}</span>
                  </div>
                </div>

                <div className="chat-log" ref={logRef} aria-live="polite">
                  {messages.map((msg) => (
                    <div key={msg.id} className={`msg ${msg.role}${msg.urgent ? ' alert' : ''}`}>
                      {msg.role === 'bot' && (
                        <div className="msg-meta">
                          <span className="amber-dot" /> USTAAD {msg.urgent ? '· STOP' : ''}
                        </div>
                      )}
                      <div>{msg.role === 'user' ? msg.text : msg.localized ? pick(msg.localized, language) : ''}</div>
                      {msg.steps && (
                        <ol>
                          {msg.steps[language].map((step, i) => <li key={i}>{step}</li>)}
                        </ol>
                      )}
                      {msg.role === 'bot' && msg.id !== 'welcome' && (
                        <div className="msg-actions">
                          <button
                            type="button"
                            className="btn-outline btn-sm"
                            onClick={() =>
                              onReadAloud(
                                msg.localized ? pick(msg.localized, language) : '',
                                msg.localized ? pick(msg.localized, 'en') : undefined
                              )
                            }
                          >
                            {speaking ? <VolumeX size={13} /> : <Volume2 size={13} />}
                            {t('readAloud', language)}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="chips">
                  {tList('quickQuestions', language).map((label, i) => (
                    <button key={i} type="button" className="chip" onClick={() => ask(label)}>
                      {label}
                    </button>
                  ))}
                </div>

                <form
                  className="composer"
                  onSubmit={(e) => { e.preventDefault(); ask(input); }}
                >
                  <input
                    ref={inputRef}
                    className="text-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={t('chatPlaceholder', language)}
                    aria-label={t('assistantTitle', language)}
                  />
                  <button
                    type="button"
                    className={`icon-btn${listening ? ' listening' : ''}`}
                    onClick={toggleMic}
                    aria-label={listening ? t('listening', language) : t('mic', language)}
                    title={listening ? t('listening', language) : t('mic', language)}
                  >
                    <Mic size={17} strokeWidth={1.6} />
                  </button>
                  <button type="submit" className="btn-primary btn-sm" aria-label={t('send', language)}>
                    <Send size={15} strokeWidth={1.6} />
                  </button>
                </form>
                {listening && <p className="inline-note">{t('listening', language)}</p>}
                {!canListen() && <p className="inline-note">{t('micUnsupported', language)}</p>}
              </div>

              <div className="chat-side">
                <div>
                  <span className="mono-chip">01 / {t('activeTrade', language)}</span>
                  <h4 style={{ marginTop: 14 }}>{t('activeTrade', language)}</h4>
                  <div className="trade-pills" style={{ marginTop: 12 }}>
                    {(['electrician', 'plumber', 'mechanic', 'all'] as Trade[]).map((tr) => (
                      <button
                        key={tr}
                        type="button"
                        className="trade-pill"
                        aria-pressed={trade === tr}
                        onClick={() => onTradeChange(tr)}
                      >
                        {TRADE_LABEL[tr][language]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mono-chip">02 / {t('sideHowTitle', language)}</span>
                  <h4 style={{ marginTop: 14 }}>{t('sideHowTitle', language)}</h4>
                  <ul className="side-list" style={{ marginTop: 12 }}>
                    {tList('sideHow', language).map((line, i) => (
                      <li key={i}><span className="amber-dot" style={{ marginTop: 5 }} />{line}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <span className="mono-chip">03 / {t('vaWorkflow', language)}</span>
                  <h4 style={{ marginTop: 14 }}>{t('vaWorkflow', language)}</h4>
                  <ul className="side-list" style={{ marginTop: 12 }}>
                    <li><span className="amber-dot" style={{ marginTop: 5 }} />{t('wfWhat', language)}</li>
                    <li><span className="amber-dot" style={{ marginTop: 5 }} />{t('wfWhere', language)}</li>
                    <li><span className="amber-dot" style={{ marginTop: 5 }} />{t('wfHow', language)}</li>
                    <li><span className="amber-dot" style={{ marginTop: 5 }} />{t('wfFix', language)}</li>
                  </ul>
                  <button type="button" className="btn-outline btn-sm" style={{ marginTop: 14 }} onClick={onOpenVoice}>
                    <Mic size={13} strokeWidth={1.6} /> {t('vaOpen', language)}
                  </button>
                </div>

                <div>
                  <span className="mono-chip">04 / {t('sideLangTitle', language)}</span>
                  <h4 style={{ marginTop: 14 }}>{t('sideLangTitle', language)}</h4>
                  <p className="body" style={{ fontSize: 13, marginTop: 8 }}>{t('sideLangBody', language)}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }
);

AssistantSection.displayName = 'AssistantSection';
