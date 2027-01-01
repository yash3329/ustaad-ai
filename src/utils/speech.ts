import { Language } from '../types';
import { SPEECH_LANG } from '../data/i18n';

interface SpeechAlternative {
  transcript: string;
}

interface SpeechResult {
  isFinal: boolean;
  0: SpeechAlternative;
  length: number;
}

interface SpeechResultList {
  length: number;
  [index: number]: SpeechResult;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: SpeechResultList; resultIndex: number }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type RecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function canListen(): boolean {
  return getRecognitionCtor() !== null;
}

export type ListenError = 'unsupported' | 'denied' | 'no-speech' | 'network' | 'unknown';

export interface LiveListenHandlers {
  /** Fires while the person is still speaking (grey preview text). */
  onInterim?: (text: string) => void;
  /** Fires once with the final sentence. */
  onFinal: (text: string) => void;
  /** Fires when the session closes for any reason. */
  onEnd?: () => void;
  onError?: (reason: ListenError) => void;
}

function normaliseError(code?: string): ListenError {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'denied';
    case 'no-speech':
      return 'no-speech';
    case 'network':
      return 'network';
    case 'audio-capture':
      return 'denied';
    default:
      return 'unknown';
  }
}

/**
 * Live voice capture with interim text, so the phone panel can show what the
 * person is saying while they speak. Everything uses the browser's own
 * recogniser — no API key and no server in between.
 */
export function startLiveListening(language: Language, handlers: LiveListenHandlers): (() => void) | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    handlers.onError?.('unsupported');
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = SPEECH_LANG[language];
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  let settled = false;

  recognition.onresult = (event) => {
    let interim = '';
    let finalText = '';
    for (let i = 0; i < event.results.length; i++) {
      const result = event.results[i];
      const text = result[0]?.transcript ?? '';
      if (result.isFinal) finalText += text;
      else interim += text;
    }
    if (interim.trim()) handlers.onInterim?.(interim.trim());
    if (finalText.trim() && !settled) {
      settled = true;
      handlers.onFinal(finalText.trim());
    }
  };

  recognition.onerror = (event) => {
    if (settled) return;
    settled = true;
    handlers.onError?.(normaliseError(event?.error));
  };

  recognition.onend = () => {
    handlers.onEnd?.();
  };

  try {
    recognition.start();
  } catch {
    handlers.onError?.('unknown');
    return null;
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      /* ignore */
    }
  };
}

/**
 * Simple one-shot listener kept for the inline chat box.
 */
export function startListening(
  lang: Language,
  onTranscript: (text: string) => void,
  onEnd: () => void,
  onError: () => void
): (() => void) | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    onError();
    return null;
  }
  const recognition = new Ctor();
  recognition.lang = SPEECH_LANG[lang];
  recognition.interimResults = false;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;
  let settled = false;
  recognition.onresult = (event) => {
    let transcript = '';
    for (let i = 0; i < event.results.length; i++) {
      transcript += event.results[i][0]?.transcript ?? '';
    }
    if (!settled) {
      settled = true;
      onTranscript(transcript.trim());
    }
  };
  recognition.onerror = () => {
    if (settled) return;
    settled = true;
    onError();
  };
  recognition.onend = () => onEnd();
  try {
    recognition.start();
  } catch {
    onError();
    return null;
  }
  return () => {
    try {
      recognition.stop();
    } catch {
      /* ignore */
    }
  };
}

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function hasVoiceFor(language: Language): boolean {
  if (!canSpeak()) return false;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return true;
  return voices.some((voice) => voice.lang.toLowerCase().startsWith(language));
}

export function speak(text: string, lang: Language): boolean {
  if (!canSpeak()) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LANG[lang];
    utterance.rate = 0.95;
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
    if (match) utterance.voice = match;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking(): void {
  if (canSpeak()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }
}
