import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  Keyboard,
  Mic,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { pick, t, TRADE_LABEL } from '../data/i18n';
import { DEMO_PRESETS } from '../data/presets';
import { buildQuestionWorkflow, buildScanWorkflow, scanHeadline } from '../data/workflows';
import { analyzeFrame } from '../utils/scanner';
import { canListen, canSpeak, speak, startLiveListening, stopSpeaking, ListenError } from '../utils/speech';
import { AgentTurn, FieldWorkflow, Language, LocalizedText, ScanResult, Trade, WorkflowStageId } from '../types';

interface Props {
  open: boolean;
  language: Language;
  trade: Trade;
  onLanguage: (language: Language) => void;
  onTradeChange: (trade: Trade) => void;
  onClose: () => void;
}

type AgentStatus = 'idle' | 'listening' | 'thinking' | 'speaking';

const STAGE_KEY: Record<WorkflowStageId, string> = {
  what: 'wfWhat',
  where: 'wfWhere',
  how: 'wfHow',
  fix: 'wfFix',
};

const QUICK_KEYS = ['sparks near switch', 'gas smell near cylinder', 'mcb keeps tripping'];

const QUICK_LABELS: Record<string, LocalizedText> = {
  'sparks near switch': {
    en: 'Sparks near the switch',
    hi: 'स्विच के पास चिंगारी',
    te: 'స్విచ్ దగ్గర స్పార్కులు',
  },
  'gas smell near cylinder': {
    en: 'Gas smell near cylinder',
    hi: 'सिलेंडर के पास गैस की गंध',
    te: 'సిలిండర్ దగ్గర గ్యాస్ వాసన',
  },
  'mcb keeps tripping': {
    en: 'MCB keeps tripping',
    hi: 'MCB बार-बार ट्रिप होता है',
    te: 'MCB మళ్లీ మళ్లీ ట్రిప్ అవుతోంది',
  },
};

const NOTICE_KEY: Record<ListenError, string> = {
  unsupported: 'vaNoVoice',
  denied: 'vaMicDenied',
  'no-speech': 'vaNoSpeech',
  network: 'vaNetwork',
  unknown: 'vaNoSpeech',
};

let turnSeq = 0;
const nextTurnId = () => {
  turnSeq += 1;
  return `turn-${turnSeq}`;
};

export const VoiceAgent: React.FC<Props> = ({
  open,
  language,
  trade,
  onLanguage,
  onTradeChange,
  onClose,
}) => {
  const [turns, setTurns] = useState<AgentTurn[]>([]);
  const [status, setStatus] = useState<AgentStatus>('idle');
  const [interim, setInterim] = useState('');
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [muted, setMuted] = useState(false);
  const [doneSteps, setDoneSteps] = useState<Record<string, boolean>>({});

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastTurnRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const stopListenRef = useRef<(() => void) | null>(null);
  const timerRef = useRef<number | null>(null);
  const speakPollRef = useRef<number | null>(null);
  const speakWatchdogRef = useRef<number | null>(null);
  const listenWatchdogRef = useRef<number | null>(null);
  const mutedRef = useRef(false);

  const voiceSupported = useMemo(() => canListen(), []);
  const speechSupported = useMemo(() => canSpeak(), []);

  const latestWorkflow = useMemo(() => {
    for (let i = turns.length - 1; i >= 0; i--) {
      if (turns[i].workflow) return { workflow: turns[i].workflow as FieldWorkflow, turnId: turns[i].id };
    }
    return null;
  }, [turns]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (speakPollRef.current) {
      window.clearInterval(speakPollRef.current);
      speakPollRef.current = null;
    }
    if (speakWatchdogRef.current) {
      window.clearTimeout(speakWatchdogRef.current);
      speakWatchdogRef.current = null;
    }
    if (listenWatchdogRef.current) {
      window.clearTimeout(listenWatchdogRef.current);
      listenWatchdogRef.current = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOn(false);
  }, []);

  const clearListenWatchdog = useCallback(() => {
    if (listenWatchdogRef.current) {
      window.clearTimeout(listenWatchdogRef.current);
      listenWatchdogRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    stopListenRef.current?.();
    stopListenRef.current = null;
    clearListenWatchdog();
    setInterim('');
    setStatus((prev) => (prev === 'listening' ? 'idle' : prev));
  }, [clearListenWatchdog]);

  // Close everything when the panel closes or the app unmounts.
  useEffect(() => {
    if (open) return undefined;
    stopListening();
    stopCamera();
    stopSpeaking();
    setStatus('idle');
    setInterim('');
    setTyping(false);
    return undefined;
  }, [open, stopCamera, stopListening]);

  useEffect(
    () => () => {
      clearTimers();
      stopListenRef.current?.();
      stopSpeaking();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    },
    [clearTimers]
  );

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const container = scrollRef.current;
    const last = lastTurnRef.current;
    if (!container) return;
    // Keep the person's question in view, not just the bottom of a long answer.
    container.scrollTop = last ? Math.max(0, last.offsetTop - 8) : 0;
  }, [turns, open]);

  useEffect(() => {
    if (cameraOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => undefined);
    }
  }, [cameraOn]);

  const speakText = useCallback(
    (text: string) => {
      if (mutedRef.current || !text || !canSpeak()) return;
      stopListening();
      stopSpeaking();
      const ok = speak(text, language);
      if (!ok) return;
      setStatus('speaking');
      if (speakPollRef.current) window.clearInterval(speakPollRef.current);
      speakPollRef.current = window.setInterval(() => {
        if (!window.speechSynthesis.speaking) {
          window.clearInterval(speakPollRef.current ?? 0);
          speakPollRef.current = null;
          if (speakWatchdogRef.current) {
            window.clearTimeout(speakWatchdogRef.current);
            speakWatchdogRef.current = null;
          }
          setStatus((prev) => (prev === 'speaking' ? 'idle' : prev));
        }
      }, 350);
      // Never leave the panel stuck on "speaking" if the browser keeps quiet.
      if (speakWatchdogRef.current) window.clearTimeout(speakWatchdogRef.current);
      speakWatchdogRef.current = window.setTimeout(() => {
        setStatus((prev) => (prev === 'speaking' ? 'idle' : prev));
        speakWatchdogRef.current = null;
      }, 45000);
    },
    [language, stopListening]
  );

  const ask = useCallback(
    (raw: string, fromVoice: boolean) => {
      const question = raw.trim();
      if (!question) return;
      const userTurn: AgentTurn = {
        id: nextTurnId(),
        role: 'you',
        text: { en: question, hi: question, te: question },
      };
      setTurns((prev) => [...prev, userTurn]);
      setInput('');
      setTyping(false);
      setNotice(null);
      setStatus('thinking');

      clearTimers();
      timerRef.current = window.setTimeout(() => {
        const { reply, workflow } = buildQuestionWorkflow(question, trade);
        const botTurn: AgentTurn = {
          id: nextTurnId(),
          role: 'ustaad',
          text: reply.text,
          workflow,
        };
        setTurns((prev) => [...prev, botTurn]);
        setStatus('idle');
        if (fromVoice || !mutedRef.current) speakText(pick(workflow.spoken, language));
      }, 420);
    },
    [clearTimers, language, speakText, trade]
  );

  const toggleMic = useCallback(() => {
    if (status === 'listening') {
      stopListening();
      return;
    }
    setNotice(null);
    setTyping(false);
    stopSpeaking();
    setStatus('idle');

    const stop = startLiveListening(language, {
      onInterim: (text) => {
        clearListenWatchdog();
        setInterim(text);
      },
      onFinal: (text) => {
        stopListenRef.current = null;
        clearListenWatchdog();
        setInterim('');
        setStatus('idle');
        ask(text, true);
      },
      onEnd: () => {
        stopListenRef.current = null;
        clearListenWatchdog();
        setInterim('');
        setStatus((prev) => (prev === 'listening' ? 'idle' : prev));
      },
      onError: (reason) => {
        stopListenRef.current = null;
        clearListenWatchdog();
        setInterim('');
        setStatus('idle');
        setNotice(t(NOTICE_KEY[reason], language));
        if (reason === 'unsupported' || reason === 'denied') setTyping(true);
      },
    });

    if (stop) {
      stopListenRef.current = stop;
      setStatus('listening');
      clearListenWatchdog();
      // If the browser's recogniser stays silent (no mic, weak network, blocked
      // service) do not leave the worker staring at "Listening…" forever.
      listenWatchdogRef.current = window.setTimeout(() => {
        listenWatchdogRef.current = null;
        stopListenRef.current?.();
        stopListenRef.current = null;
        setInterim('');
        setStatus('idle');
        setNotice(t('vaNoSpeech', language));
      }, 9000);
    } else if (!canListen()) {
      setNotice(t('vaNoVoice', language));
      setTyping(true);
    }
  }, [ask, clearListenWatchdog, language, status]);

  const startCamera = useCallback(async () => {
    setNotice(null);
    setCameraError(false);
    stopListening();
    stopSpeaking();
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(true);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = stream;
      setCameraOn(true);
    } catch {
      setCameraError(true);
      setCameraOn(false);
    }
  }, [stopListening]);

  const setTradeSafe = useCallback(
    (next: Trade) => {
      if (next !== trade) onTradeChange(next);
    },
    [onTradeChange, trade]
  );

  const pushScan = useCallback(
    (result: ScanResult) => {
      const workflow = buildScanWorkflow(result);
      const turn: AgentTurn = {
        id: nextTurnId(),
        role: 'ustaad',
        text: scanHeadline(result),
        workflow,
      };
      setTurns((prev) => [...prev, turn]);
      setTradeSafe(result.trade);
      speakText(pick(workflow.spoken, language));
    },
    [language, setTradeSafe, speakText]
  );

  const capture = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) {
      setCameraError(true);
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    stopCamera();
    setScanning(true);
    setStatus('thinking');
    const result = await analyzeFrame(dataUrl, trade, '');
    const withImage: AgentTurn = {
      id: nextTurnId(),
      role: 'you',
      text: { en: t('vaScanned', 'en'), hi: t('vaScanned', 'hi'), te: t('vaScanned', 'te') },
      image: dataUrl,
    };
    setTurns((prev) => [...prev, withImage]);
    pushScan(result);
    setScanning(false);
    setStatus('idle');
  }, [pushScan, stopCamera, trade]);

  const scanSample = useCallback(() => {
    const preset = DEMO_PRESETS[0];
    setTurns((prev) => [
      ...prev,
      {
        id: nextTurnId(),
        role: 'you',
        text: { en: t('vaScanned', 'en'), hi: t('vaScanned', 'hi'), te: t('vaScanned', 'te') },
        image: preset.image,
      },
    ]);
    pushScan(preset.result);
  }, [pushScan]);

  const reset = () => {
    clearTimers();
    stopListening();
    stopCamera();
    stopSpeaking();
    setTurns([]);
    setDoneSteps({});
    setNotice(null);
    setInput('');
    setStatus('idle');
    setTyping(false);
  };

  const toggleStep = (key: string) => {
    setDoneSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (!open) return null;

  const statusLine =
    status === 'listening'
      ? t('vaListening', language)
      : status === 'thinking'
        ? t('vaThinking', language)
        : status === 'speaking'
          ? t('vaSpeaking', language)
          : t('vaIdle', language);

  const fixProgress = (() => {
    if (!latestWorkflow) return null;
    const fix = latestWorkflow.workflow.stages.find((stage) => stage.id === 'fix');
    if (!fix?.steps) return null;
    const steps = fix.steps[language] ?? fix.steps.en;
    const done = steps.filter((_, index) => doneSteps[`${latestWorkflow.workflow.key}:${index}`]).length;
    return { done, total: steps.length };
  })();

  return (
    <div className="va-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="va-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={t('vaTitle', language)}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="va-grid">
          <div className="va-phone">
            <div className="va-phone-top" aria-hidden>
              <span className="va-speaker" />
            </div>

            <div className="va-screen">
              <header className="va-head">
                <div className="va-brand">
                  Ustaad <span>( AI )</span>
                </div>
                <div className="va-head-tools">
                  <span className={`va-live${status === 'listening' ? ' on' : ''}`}>
                    <i /> {t('vaLive', language)}
                  </span>
                  <button
                    type="button"
                    className="va-icon-btn"
                    onClick={() => setMuted((value) => !value)}
                    aria-pressed={muted}
                    aria-label={muted ? t('vaReadStep', language) : t('vaSpeaking', language)}
                    title={muted ? t('vaReadStep', language) : t('vaSpeaking', language)}
                  >
                    {muted ? <VolumeX size={15} strokeWidth={1.6} /> : <Volume2 size={15} strokeWidth={1.6} />}
                  </button>
                  <button
                    type="button"
                    className="va-icon-btn"
                    onClick={onClose}
                    aria-label={t('vaClose', language)}
                    title={t('vaClose', language)}
                  >
                    <X size={16} strokeWidth={1.6} />
                  </button>
                </div>
              </header>

              <div className={`va-stage va-stage-${status}`}>
                <div className="va-wave" aria-hidden>
                  {Array.from({ length: 27 }).map((_, index) => (
                    <span key={index} style={{ ['--i']: index } as React.CSSProperties} />
                  ))}
                </div>
                <p className="va-stage-line" aria-live="polite">{statusLine}</p>
                {interim && <p className="va-interim">“{interim}”</p>}

                <div className="va-lang-row" role="group" aria-label="Language">
                  {(['en', 'hi', 'te'] as Language[]).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      className="va-lang"
                      aria-pressed={language === lang}
                      onClick={() => {
                        stopListening();
                        onLanguage(lang);
                      }}
                    >
                      {lang === 'en' ? 'EN' : lang === 'hi' ? 'हिंदी' : 'తెలుగు'}
                    </button>
                  ))}
                  <span className="va-trade">{TRADE_LABEL[trade][language]}</span>
                </div>
              </div>

              <div className="va-scroll" ref={scrollRef}>
                {turns.length === 0 && (
                  <div className="va-empty">
                    <p className="va-empty-title">{t('vaEmpty', language)}</p>
                    <p className="va-empty-sub">{t('vaSubtitle', language)}</p>
                    <div className="va-quick">
                      <span className="va-quick-label">{t('vaQuick', language)}</span>
                      {QUICK_KEYS.map((key) => (
                        <button
                          key={key}
                          type="button"
                          className="va-chip"
                          onClick={() => ask(pick(QUICK_LABELS[key], language), false)}
                        >
                          {pick(QUICK_LABELS[key], language)}
                        </button>
                      ))}
                      <button type="button" className="va-chip" onClick={scanSample}>
                        {t('vaSample', language)}
                      </button>
                    </div>
                  </div>
                )}

                {turns.map((turn, index) => (
                  <div
                    key={turn.id}
                    ref={
                      index ===
                      (turns[turns.length - 1]?.role === 'ustaad' && turns.length > 1
                        ? turns.length - 2
                        : turns.length - 1)
                        ? lastTurnRef
                        : undefined
                    }
                    className={`va-turn va-turn-${turn.role}`}
                  >
                    <div className="va-turn-label">
                      {turn.role === 'you' ? t('vaYou', language) : t('vaUstaad', language)}
                    </div>
                    {turn.image && <img className="va-turn-image" src={turn.image} alt={t('vaScanned', language)} />}
                    <p className="va-turn-text">{pick(turn.text, language)}</p>
                    {turn.workflow && (
                      <div className="va-turn-wf">
                        <WorkflowView
                          workflow={turn.workflow}
                          language={language}
                          doneSteps={doneSteps}
                          onToggleStep={toggleStep}
                          compact
                          doneLabel={t('vaStepDone', language)}
                        />
                      </div>
                    )}
                  </div>
                ))}

                {scanning && (
                  <div className="va-turn va-turn-ustaad">
                    <div className="va-turn-label">{t('vaUstaad', language)}</div>
                    <p className="va-turn-text">{t('vaThinking', language)}</p>
                  </div>
                )}
              </div>

              {notice && (
                <p className="va-notice" role="status">
                  <AlertTriangle size={13} strokeWidth={1.8} /> {notice}
                </p>
              )}
              {cameraError && !cameraOn && (
                <p className="va-notice" role="status">
                  <AlertTriangle size={13} strokeWidth={1.8} /> {t('vaCameraDenied', language)}
                </p>
              )}
              {!voiceSupported && !typing && (
                <p className="va-notice">{t('vaNoVoice', language)}</p>
              )}

              {cameraOn ? (
                <div className="va-camera">
                  <video ref={videoRef} className="va-video" playsInline muted />
                  <div className="va-camera-bar">
                    <button type="button" className="va-capture" onClick={() => void capture()}>
                      <Camera size={15} strokeWidth={1.8} /> {t('vaCapture', language)}
                    </button>
                    <button type="button" className="va-camera-cancel" onClick={stopCamera}>
                      {t('vaCameraOff', language)}
                    </button>
                  </div>
                  <p className="va-camera-hint">{t('vaCameraOn', language)}</p>
                </div>
              ) : typing ? (
                <form
                  className="va-composer"
                  onSubmit={(event) => {
                    event.preventDefault();
                    ask(input, false);
                  }}
                >
                  <input
                    ref={inputRef}
                    className="va-input"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder={t('vaPlaceholder', language)}
                    aria-label={t('vaPlaceholder', language)}
                    autoFocus
                  />
                  <button type="submit" className="va-send" aria-label={t('send', language)}>
                    <Check size={16} strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    className="va-icon-btn va-cam-btn"
                    onClick={() => void startCamera()}
                    aria-label={t('vaCamera', language)}
                    title={t('vaCamera', language)}
                  >
                    <Camera size={16} strokeWidth={1.7} />
                  </button>
                  {voiceSupported && (
                    <button
                      type="button"
                      className="va-icon-btn"
                      onClick={() => {
                        setTyping(false);
                        toggleMic();
                      }}
                      aria-label={t('vaStart', language)}
                      title={t('vaStart', language)}
                    >
                      <Mic size={16} strokeWidth={1.7} />
                    </button>
                  )}
                </form>
              ) : (
                <div className="va-dock">
                  <button
                    type="button"
                    className={`va-mic${status === 'listening' ? ' is-on' : ''}`}
                    onClick={toggleMic}
                    aria-pressed={status === 'listening'}
                    aria-label={status === 'listening' ? t('vaStop', language) : t('vaStart', language)}
                    title={status === 'listening' ? t('vaStop', language) : t('vaStart', language)}
                  >
                    {status === 'listening' ? (
                      <Square size={20} strokeWidth={2} />
                    ) : (
                      <Mic size={22} strokeWidth={1.7} />
                    )}
                  </button>
                  <button
                    type="button"
                    className="va-dock-btn"
                    onClick={() => void startCamera()}
                    aria-label={t('vaCamera', language)}
                    title={t('vaCamera', language)}
                  >
                    <Camera size={18} strokeWidth={1.7} />
                  </button>
                  <button
                    type="button"
                    className="va-dock-btn"
                    onClick={() => {
                      stopListening();
                      setTyping(true);
                    }}
                    aria-label={t('vaType', language)}
                    title={t('vaType', language)}
                  >
                    <Keyboard size={18} strokeWidth={1.7} />
                  </button>
                </div>
              )}

              <p className="va-foot">
                {t('vaHint', language)}
                {!speechSupported ? ` · ${t('vaNoVoice', language)}` : ''}
              </p>
            </div>
          </div>

          <aside className="va-side" aria-label={t('vaWorkflow', language)}>
            <div className="va-side-head">
              <span className="mono-chip">{t('vaWorkflow', language)}</span>
              <button type="button" className="va-text-btn" onClick={reset}>
                {t('vaClear', language)}
              </button>
            </div>

            {latestWorkflow ? (
              <>
                <WorkflowView
                  workflow={latestWorkflow.workflow}
                  language={language}
                  doneSteps={doneSteps}
                  onToggleStep={toggleStep}
                  doneLabel={t('vaStepDone', language)}
                  onRead={() => speakText(pick(latestWorkflow.workflow.spoken, language))}
                  readLabel={t('vaReadStep', language)}
                />
                {fixProgress && (
                  <div className="va-progress">
                    <div className="va-progress-head">
                      <span>{t('vaProgress', language)}</span>
                      <strong>
                        {fixProgress.done}/{fixProgress.total}
                      </strong>
                    </div>
                    <div className="va-progress-bar">
                      <span style={{ width: `${(fixProgress.done / fixProgress.total) * 100}%` }} />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="va-side-empty">
                <p className="va-side-title">{t('vaTitle', language)}</p>
                <p className="va-side-body">{t('vaSubtitle', language)}</p>
                <ol className="va-side-list">
                  <li>{t('wfWhat', language)}</li>
                  <li>{t('wfWhere', language)}</li>
                  <li>{t('wfHow', language)}</li>
                  <li>{t('wfFix', language)}</li>
                </ol>
                <p className="va-side-note">{t('vaHint', language)}</p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

interface WorkflowViewProps {
  workflow: FieldWorkflow;
  language: Language;
  doneSteps: Record<string, boolean>;
  onToggleStep: (key: string) => void;
  doneLabel: string;
  compact?: boolean;
  onRead?: () => void;
  readLabel?: string;
}

const WorkflowView: React.FC<WorkflowViewProps> = ({
  workflow,
  language,
  doneSteps,
  onToggleStep,
  doneLabel,
  compact = false,
  onRead,
  readLabel,
}) => (
  <div className={`va-wf${compact ? ' is-compact' : ''}`}>
    <div className="va-wf-head">
      {workflow.urgent && (
        <span className="va-stop">
          <AlertTriangle size={12} strokeWidth={2} /> {t('vaStopChip', language)}
        </span>
      )}
      <span className="va-wf-source">{t('vaWorkflow', language)}</span>
      {onRead && (
        <button type="button" className="va-read" onClick={onRead}>
          <Volume2 size={13} strokeWidth={1.8} /> {readLabel}
        </button>
      )}
    </div>

    <div className="va-wf-stages">
      {workflow.stages.map((stage) => {
        const label = t(STAGE_KEY[stage.id], language);
        const body = stage.body ? pick(stage.body, language) : '';
        const steps = stage.steps ? stage.steps[language] ?? stage.steps.en : null;
        return (
          <div key={stage.id} className={`va-stage-card va-stage-${stage.id}`}>
            <div className="va-stage-label">{label}</div>
            {body && <p className="va-stage-body">{body}</p>}
            {steps && (
              <ol className="va-stage-steps">
                {steps.map((step, index) => {
                  const key = `${workflow.key}:${index}`;
                  const done = Boolean(doneSteps[key]);
                  return (
                    <li key={key} className={done ? 'done' : ''}>
                      <button
                        type="button"
                        className="va-step"
                        aria-pressed={done}
                        aria-label={`${doneLabel}: ${step}`}
                        onClick={() => onToggleStep(key)}
                      >
                        <span className="va-step-box">{done ? <Check size={11} strokeWidth={3} /> : index + 1}</span>
                        <span className="va-step-text">{step}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        );
      })}
    </div>

    {workflow.safety && <p className="va-wf-safety">{pick(workflow.safety, language)}</p>}
  </div>
);

export default VoiceAgent;
