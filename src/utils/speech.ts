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

export type ListenError = 'unsupported' | 'denied' | 'no-speech' | 'network' | 'language' | 'unknown';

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
    case 'language-not-supported':
      return 'language';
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

const VOICE_PREF_KEY = 'ustaad_voice_pref_v1';

/** A voice the worker picked by hand in the settings sheet, if any. */
export function loadVoicePref(language: Language): string | null {
  try {
    const raw = localStorage.getItem(VOICE_PREF_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, string>;
    return typeof map?.[language] === 'string' ? map[language] : null;
  } catch {
    return null;
  }
}

export function saveVoicePref(language: Language, name: string | null): void {
  try {
    const raw = localStorage.getItem(VOICE_PREF_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    if (name) map[language] = name;
    else delete map[language];
    localStorage.setItem(VOICE_PREF_KEY, JSON.stringify(map));
  } catch {
    /* storage can be off; the session simply keeps the automatic choice */
  }
}

/** Every voice that can speak this language, best first — used by the picker. */
export function listVoices(language: Language): { name: string; lang: string; natural: boolean }[] {
  return readVoices()
    .map((voice) => ({ voice, score: scoreVoice(voice, language) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ voice }) => ({
      name: voice.name,
      lang: voice.lang,
      natural: QUALITY_HINTS.test(voice.name),
    }));
}

export function bestVoice(language: Language): SpeechSynthesisVoice | null {
  const voices = readVoices();
  if (!voices.length) return null;
  const pref = loadVoicePref(language);
  if (pref) {
    const chosen = voices.find((voice) => voice.name === pref);
    if (chosen && scoreVoice(chosen, language) > 0) return chosen;
  }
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
  pref: string | null;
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
    pref: loadVoicePref(language),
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

export interface SpeakOptions {
  /** Same sentence in English, read when this phone cannot speak the language. */
  fallbackText?: string;
  /** Fired when the phone has no voice for this language. */
  onNoVoice?: (language: Language) => void;
}

/** The only place utterances are created, so every path speaks the same way. */
function enqueue(
  language: Language,
  text: string,
  voice: SpeechSynthesisVoice | null,
  onFirstStart: () => void
): void {
  const synth = window.speechSynthesis;
  const rate = language === 'te' ? 0.82 : language === 'hi' ? 0.86 : 0.94;
  const pitch = language === 'te' ? 1.02 : 1;
  chunkForSpeech(text).forEach((chunk, index) => {
    const utterance = new SpeechSynthesisUtterance(chunk);
    utterance.lang = SPEECH_LANG[language];
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = 1;
    if (voice) utterance.voice = voice;
    if (index === 0) utterance.onstart = onFirstStart;
    try {
      synth.speak(utterance);
    } catch {
      /* the start-guard in speak() takes over */
    }
  });
}

let speakToken = 0;

/**
 * Speak text clearly: best voice for the language, calm rate, short chunks.
 *
 * The phone is not treated as a fixed thing. If it has no Telugu voice at all
 * (very common on Android without the language pack), Ustaad does NOT go quiet
 * and does NOT read Telugu through an English voice — it says the same line in
 * English and tells the panel, so the worker always hears an answer.
 */
export function speak(text: string, language: Language, options: SpeakOptions = {}): boolean {
  if (!canSpeak()) return false;
  if (!chunkForSpeech(text).length) return false;
  const synth = window.speechSynthesis;
  const token = (speakToken += 1);
  try {
    synth.cancel();
  } catch {
    /* ignore */
  }

  const englishFallback = () => {
    if (token !== speakToken) return;
    const fallback = (options.fallbackText ?? '').trim();
    if (!fallback || language === 'en') return;
    try {
      synth.cancel();
    } catch {
      /* ignore */
    }
    enqueue('en', fallback, bestVoice('en'), () => undefined);
  };

  const speakNow = () => {
    if (token !== speakToken) return;
    const voices = readVoices();
    const voice = bestVoice(language);

    if (voices.length && !voice) {
      // Voices exist, but none for this language. Reading Telugu with an English
      // voice is exactly the garbled noise people complain about — speak English.
      options.onNoVoice?.(language);
      englishFallback();
      return;
    }

    let started = false;
    const guard = window.setTimeout(() => {
      if (started || token !== speakToken) return;
      // The engine accepted the job but never made a sound (broken TTS service).
      options.onNoVoice?.(language);
      englishFallback();
    }, 2600);

    enqueue(language, text, voice, () => {
      started = true;
      window.clearTimeout(guard);
    });
  };

  if (!readVoices().length) {
    // Chrome fills the voice list asynchronously; wait one beat, then speak.
    window.setTimeout(speakNow, 700);
  } else {
    speakNow();
  }
  return true;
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
