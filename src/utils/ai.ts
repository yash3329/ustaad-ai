import { FieldWorkflow, Language, LocalizedText, SafetyGate, Trade } from '../types';
import { SAFETY_INFO } from '../data/workflows';

/**
 * Optional "online AI" mode.
 *
 * The site still works with zero keys and zero network for every field answer.
 * If the owner pastes an OpenAI-compatible key in the voice panel, Ustaad can
 * also answer free-form questions like an online assistant — but the answer is
 * forced through the same four-part field protocol and the isolation gate, and
 * anything that fails validation falls back to the on-device rules.
 *
 * The key lives in this browser's localStorage only. It is never bundled into
 * the site and never sent anywhere except the endpoint the user chooses.
 */

export interface AiConfig {
  enabled: boolean;
  apiKey: string;
  model: string;
  baseUrl: string;
}

const STORAGE_KEY = 'ustaad_ai_config_v1';

export const AI_DEFAULT: AiConfig = {
  enabled: false,
  apiKey: '',
  model: 'gpt-4o-mini',
  baseUrl: 'https://api.openai.com/v1',
};

export const AI_PRESETS: { label: string; baseUrl: string; model: string }[] = [
  { label: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  { label: 'Groq', baseUrl: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile' },
  { label: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', model: 'openai/gpt-4o-mini' },
];

export function loadAiConfig(): AiConfig {
  if (typeof localStorage === 'undefined') return { ...AI_DEFAULT };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...AI_DEFAULT };
    const parsed = JSON.parse(raw) as Partial<AiConfig>;
    return {
      enabled: Boolean(parsed.enabled),
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      model: typeof parsed.model === 'string' && parsed.model ? parsed.model : AI_DEFAULT.model,
      baseUrl: typeof parsed.baseUrl === 'string' && parsed.baseUrl ? parsed.baseUrl : AI_DEFAULT.baseUrl,
    };
  } catch {
    return { ...AI_DEFAULT };
  }
}

export function saveAiConfig(config: AiConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    /* storage can be disabled; the session keeps working in memory */
  }
}

export function isAiReady(config: AiConfig): boolean {
  return config.enabled && config.apiKey.trim().length > 8 && /^https?:\/\//.test(config.baseUrl);
}

/* ------------------------------------------------------------------ */
/* Parsing and validation                                              */
/* ------------------------------------------------------------------ */

type Unknown = Record<string, unknown>;

const isObject = (value: unknown): value is Unknown =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Accepts a plain string or a {en, hi, te} object; fills gaps with English. */
function asText(value: unknown): LocalizedText | null {
  if (typeof value === 'string' && value.trim()) {
    const text = value.trim();
    return { en: text, hi: text, te: text };
  }
  if (!isObject(value)) return null;
  const en = typeof value.en === 'string' ? value.en.trim() : '';
  const hi = typeof value.hi === 'string' ? value.hi.trim() : '';
  const te = typeof value.te === 'string' ? value.te.trim() : '';
  if (!en && !hi && !te) return null;
  const base = en || hi || te;
  return { en: en || base, hi: hi || base, te: te || base };
}

function asList(value: unknown): Record<Language, string[]> | null {
  if (!isObject(value)) {
    if (Array.isArray(value)) {
      const list = value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
      if (!list.length) return null;
      return { en: list, hi: list, te: list };
    }
    return null;
  }
  const pick = (lang: Language) => {
    const raw = value[lang];
    if (!Array.isArray(raw)) return [];
    return raw.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).map((s) => s.trim());
  };
  const en = pick('en');
  const hi = pick('hi');
  const te = pick('te');
  if (!en.length && !hi.length && !te.length) return null;
  const base = en.length ? en : hi.length ? hi : te;
  return { en: en.length ? en : base, hi: hi.length ? hi : base, te: te.length ? te : base };
}

function asGate(value: unknown): SafetyGate {
  const fallback = SAFETY_INFO.fallback.gate;
  if (!isObject(value)) return fallback;
  return {
    title: asText(value.title) ?? fallback.title,
    body: asText(value.body) ?? fallback.body,
    confirm: asText(value.confirm) ?? fallback.confirm,
  };
}

const UNSAFE = /bypass|short the|skip the breaker|work live|no need to (turn|switch) off|live wire is (ok|fine)|remove (the )?earth|disable (the )?rccb/i;

export interface AiAnswer {
  workflow: FieldWorkflow;
  answer: LocalizedText;
}

/**
 * Converts whatever the model returned into the same workflow object the
 * on-device engine produces, so the UI, gate and safety rules are identical.
 */
export function parseAiPayload(raw: string, question: string): AiAnswer {
  const cleaned = raw
    .replace(/^\s*```(?:json)?/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('AI response was not JSON');
  const payload = JSON.parse(cleaned.slice(start, end + 1)) as Unknown;

  const answer = asText(payload.answer) ?? asText(payload.text) ?? null;
  const what = asText(payload.what);
  const where = asText(payload.where);
  const how = asText(payload.how);
  const fix = asList(payload.fix);
  if (!answer && !what) throw new Error('AI response had no answer');

  const spoken = asText(payload.spoken) ?? answer ?? what;
  const workflow: FieldWorkflow = {
    key: `ai-${Date.now()}`,
    urgent: Boolean(payload.urgent),
    source: 'ai',
    gate: asGate(payload.gate),
    tools: asList(payload.tools) ?? SAFETY_INFO.fallback.tools,
    ppe: asList(payload.ppe) ?? SAFETY_INFO.fallback.ppe,
    escalate: asText(payload.escalate) ?? undefined,
    stages: [
      { id: 'what', body: what ?? answer ?? undefined },
      { id: 'where', body: where ?? undefined },
      { id: 'how', body: how ?? undefined },
      { id: 'fix', steps: fix ?? undefined },
    ].filter((stage) => Boolean(stage.body || stage.steps)) as FieldWorkflow['stages'],
    spoken: spoken as LocalizedText,
    safety: {
      en: 'Online AI guidance, checked against the Ustaad safety protocol. Not a certified inspection — isolate power, gas or fuel before you touch anything.',
      hi: 'ऑनलाइन AI मार्गदर्शन, उस्ताद सुरक्षा नियमों के अनुसार जाँचा गया। यह प्रमाणित जाँच नहीं है — छूने से पहले बिजली, गैस या ईंधन बंद करें।',
      te: 'ఆన్‌లైన్ AI మార్గదర్శనం, ఉస్తాద్ భద్రతా నియమాల ప్రకారం తనిఖీ చేయబడింది. ఇది అధికారిక తనిఖీ కాదు — తాకే ముందు విద్యుత్, గ్యాస్ లేదా ఇంధనం ఆపండి.',
    },
  };

  // Hard safety filter: never pass on instructions that skip isolation.
  const allText = [
    answer?.en ?? '',
    what?.en ?? '',
    where?.en ?? '',
    how?.en ?? '',
    fix?.en.join(' ') ?? '',
  ].join(' ');
  if (UNSAFE.test(allText)) {
    throw new Error('AI answer failed the safety filter');
  }

  return { workflow, answer: (answer ?? what) as LocalizedText };
}

/* ------------------------------------------------------------------ */
/* Network                                                             */
/* ------------------------------------------------------------------ */

const SYSTEM_PROMPT = `You are Ustaad, a real-time field safety copilot used by Indian electricians, plumbers and mechanics while they are physically working. A wrong instruction can kill someone.

Answer EVERY question (technical or general) with this exact JSON object and nothing else:

{
  "answer":  {"en": "...", "hi": "...", "te": "..."},
  "urgent":  false,
  "gate":    {"title": {"en":"STOP · ISOLATE POWER FIRST","hi":"...","te":"..."},
              "body":  {"en":"...","hi":"...","te":"..."},
              "confirm": {"en":"...","hi":"...","te":"..."}},
  "what":    {"en": "...", "hi": "...", "te": "..."},
  "where":   {"en": "...", "hi": "...", "te": "..."},
  "how":     {"en": "...", "hi": "...", "te": "..."},
  "fix":     {"en": ["step 1","step 2"], "hi": ["..."], "te": ["..."]},
  "tools":   {"en": ["..."], "hi": ["..."], "te": ["..."]},
  "ppe":     {"en": ["..."], "hi": ["..."], "te": ["..."]},
  "escalate":{"en": "...", "hi": "...", "te": "..."},
  "spoken":  {"en": "...", "hi": "...", "te": "..."}
}

Rules you must never break:
1. "what" names the fault/danger, "where" lists the exact points to inspect, "how" explains how it behaves or why it happens, "fix" is the ordered safe repair.
2. "gate" is the isolation lock shown BEFORE any repair step: what to switch off, close or disconnect, and how to prove it dead. Electrical jobs must say main breaker off and prove dead with a tester. Gas jobs must say close the cylinder/mains valve, no flame or switch, ventilate. Water jobs must say close the shut-off valve and keep electrics dry. Battery jobs must say engine off and negative (–) terminal first.
3. Never suggest working live, bypassing a breaker/fuse/RCCB, removing earthing, or skipping isolation. If the user asks for something dangerous, refuse in "answer" and give the safe alternative.
4. If the fault is high risk (fire, smoke, shock, strong gas smell, burning smell, exposed live parts), set "urgent": true and make "escalate" say exactly when to call 112, the gas emergency line, or a licensed electrician / auto electrician / plumber / mechanic.
5. Answer in simple everyday language, like a senior workman explaining to a junior. English, Hindi and Telugu must all be complete, natural and say the same thing. Telugu must be plain spoken Telugu, not translationese.
6. "spoken" is the short sentence to read aloud (one or two sentences maximum).
7. If the question is not about field work or safety (general knowledge, chit-chat), still return the JSON: give a short, correct answer in "answer" and "spoken", set "urgent": false, keep "what"/"where"/"how" short, put one or two safe next steps in "fix" that relate the question back to the trades, and never invent facts you are unsure of.
8. No markdown, no code fences, no extra keys.`;

export interface AskAiOptions {
  question: string;
  trade: Trade;
  language: Language;
  history?: { role: 'user' | 'assistant'; content: string }[];
  config: AiConfig;
  signal?: AbortSignal;
}

export async function askOnlineAi(options: AskAiOptions): Promise<AiAnswer> {
  const { question, trade, language, history = [], config } = options;
  const base = config.baseUrl.replace(/\/+$/, '');
  const url = `${base}/chat/completions`;

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.slice(-6),
    {
      role: 'user',
      content: `Trade: ${trade}. Reply language priority: ${language.toUpperCase()} (return all three languages anyway).\nQuestion: ${question}`,
    },
  ];

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 30000);
  if (options.signal) {
    options.signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  const send = async (withJsonMode: boolean) => {
    const body: Record<string, unknown> = {
      model: config.model,
      messages,
      temperature: 0.2,
      max_tokens: 1400,
    };
    if (withJsonMode) body.response_format = { type: 'json_object' };
    return fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey.trim()}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  };

  try {
    let response = await send(true);
    if (response.status === 400) response = await send(false);
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(`AI request failed (${response.status}) ${detail.slice(0, 120)}`);
    }
    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error('AI returned an empty answer');
    return parseAiPayload(content, question);
  } finally {
    window.clearTimeout(timeout);
  }
}
