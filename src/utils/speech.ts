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

/* ------------------------------------------------------------------
   Voice quality
   Browsers ship many voices per language, and they are not equal.
   A device can expose a robotic "eSpeak" and a natural "Google తెలుగు"
   side by side, so we always choose the best one and speak in short
   proven sentences instead of one long block.
   ------------------------------------------------------------------ */

let voiceCache: SpeechSynthesisVoice[] = [];

const QUALITY_HINTS = /google|natural|neural|online|premium|enhanced|wavenet|studio/i;
const WEAK_HINTS = /espeak|compact|pico|festival|robot/i;
const NAMED_VOICES: Record<Language, RegExp> = {
  en: /aditi|ravi|heera|neerja|priya|google us english|samantha|daniel/i,
  hi: /swara|kalpana|hemant|madhur|google हिन्दी|lekha|google hindi/i,
  te: /shruti|shrutika|mohan|lekha|kalpana|google తెలుగు|telugu/i,
};

function readVoices(): SpeechSynthesisVoice[] {
  if (!canSpeak()) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length) voiceCache = list;
  return voiceCache;
}

/** Call once at start-up so voices are ready before the first tap. */
export function primeVoices(): void {
  if (!canSpeak()) return;
  readVoices();
  try {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      voiceCache = window.speechSynthesis.getVoices();
    });
  } catch {
    /* older browsers only fire onvoiceschanged; the cache fills on first read */
  }
}

function scoreVoice(voice: SpeechSynthesisVoice, language: Language): number {
  const lang = (voice.lang || '').toLowerCase();
  const code = SPEECH_LANG[language].toLowerCase();
  const base = code.split('-')[0];
  let score = 0;
  if (lang === code) score += 40;
  else if (lang.startsWith(base)) score += 22;
  else return -1;
  if (voice.localService) score += 4;
  if (QUALITY_HINTS.test(voice.name)) score += 26;
  if (NAMED_VOICES[language].test(voice.name)) score += 10;
  if (WEAK_HINTS.test(voice.name)) score -= 20;
  if (voice.default) score += 2;
  return score;
}

export function bestVoice(language: Language): SpeechSynthesisVoice | null {
  const voices = readVoices();
  if (!voices.length) return null;
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -Infinity;
  for (const voice of voices) {
    const score = scoreVoice(voice, language);
    if (score > bestScore) {
      bestScore = score;
      best = voice;
    }
  }
  return bestScore > 0 ? best : null;
}

export interface VoiceReport {
  language: Language;
  available: boolean;
  voiceName: string | null;
  natural: boolean;
  totalVoices: number;
}

/** Used by the panel to tell the worker which voice is actually speaking. */
export function voiceReport(language: Language): VoiceReport {
  const voices = readVoices();
  const voice = bestVoice(language);
  return {
    language,
    available: Boolean(voice),
    voiceName: voice?.name ?? null,
    natural: voice ? QUALITY_HINTS.test(voice.name) : false,
    totalVoices: voices.length,
  };
}

/** Split long text into short spoken chunks — long blocks get cut off. */
export function chunkForSpeech(text: string, max = 150): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const sentences = clean.split(/(?<=[.!?।॥])\s+/);
  const chunks: string[] = [];
  let buffer = '';
  const push = (value: string) => {
    const trimmed = value.trim();
    if (trimmed) chunks.push(trimmed);
  };
  const hardSplit = (value: string) => {
    let rest = value.trim();
    while (rest.length > max) {
      const cut = rest.lastIndexOf(' ', max);
      const at = cut > 40 ? cut : max;
      push(rest.slice(0, at));
      rest = rest.slice(at).trim();
    }
    push(rest);
  };
  for (const sentence of sentences) {
    if (!sentence) continue;
    if (sentence.length > max) {
      if (buffer) {
        push(buffer);
        buffer = '';
      }
      hardSplit(sentence);
      continue;
    }
    if ((buffer ? buffer + ' ' + sentence : sentence).length <= max) {
      buffer = buffer ? `${buffer} ${sentence}` : sentence;
    } else {
      push(buffer);
      buffer = sentence;
    }
  }
  push(buffer);
  return chunks;
}

/**
 * Speak text clearly: best voice for the language, calm rate, short chunks.
 * Telugu and Hindi get a slower, higher-pitched delivery because that is
 * what speakers of those languages find clearest on phone speakers.
 */
export function speak(text: string, lang: Language): boolean {
  if (!canSpeak()) return false;
  const chunks = chunkForSpeech(text);
  if (!chunks.length) return false;
  const voices = readVoices();
  const voice = bestVoice(lang);
  // Never read Telugu/Hindi with an English voice: it comes out garbled.
  // If the phone has voices but none for this language, stay silent and let
  // the UI explain how to install one.
  if (!voice && voices.length > 0) return false;
  try {
    window.speechSynthesis.cancel();
    const rate = lang === 'te' ? 0.82 : lang === 'hi' ? 0.86 : 0.94;
    const pitch = lang === 'te' ? 1.02 : 1;
    for (const chunk of chunks) {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = SPEECH_LANG[lang];
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = 1;
      if (voice) utterance.voice = voice;
      window.speechSynthesis.speak(utterance);
    }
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
