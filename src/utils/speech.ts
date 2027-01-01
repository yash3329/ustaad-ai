import { Language } from '../types';
import { SPEECH_LANG } from '../data/i18n';

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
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
  recognition.onresult = (event) => {
    let transcript = '';
    for (let i = 0; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }
    onTranscript(transcript.trim());
  };
  recognition.onerror = () => onError();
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
