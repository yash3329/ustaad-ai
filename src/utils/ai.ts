import { FieldWorkflow, Language, LocalizedText, SafetyGate, Trade } from '../types';
import { SAFETY_INFO } from '../data/workflows';

/**
 * "Online AI" answers — no key required.
 *
 * Two modes:
 *   free — a keyless, OpenAI-compatible public relay is asked first, so Ustaad
 *          answers any question like an online assistant straight out of the box.
 *   key  — the user's own key (OpenAI / Groq / OpenRouter) for reliability.
 *
 * Whatever the mode, the reply is forced through the same four-part field
 * protocol and the isolation gate, and anything that fails validation falls
 * back to the always-available on-device rules. A key, if given, lives in this
 * browser's localStorage only and is never bundled into the site.
 */

export type AiProvider = 'free' | 'key';

export interface AiConfig {
  enabled: boolean;
  provider: AiProvider;
  apiKey: string;
  model: string;
  baseUrl: string;
}

const STORAGE_KEY = 'ustaad_ai_config_v1';

export const AI_DEFAULT: AiConfig = {
  enabled: true,
  provider: 'free',
  apiKey: '',
  model: 'gpt-4o-mini',
  baseUrl: 'https://api.openai.com/v1',
};

/**
 * Keyless public relays, tried in order. They speak the OpenAI chat shape, so
 * the same parser handles them, and they need no account, no key and no setup.
 */
export const FREE_ENDPOINTS: { url: string; model: string; jsonMode: boolean }[] = [
  { url: 'https://text.pollinations.ai/openai', model: 'openai', jsonMode: true },
  { url: 'https://text.pollinations.ai/openai', model: 'openai', jsonMode: false },
];

/**
 * Compact instruction used for the keyless relay, which takes one prompt
 * instead of a message list. Same JSON contract, same safety rules.
 */
const FREE_PROMPT = `You are Ustaad, a field safety copilot for Indian electricians, plumbers and mechanics working live. Reply with ONE JSON object and nothing else, no markdown:
{"answer":{"en":"","hi":"","te":""},"urgent":false,"gate":{"title":{"en":"","hi":"","te":""},"body":{"en":"","hi":"","te":""},"confirm":{"en":"","hi":"","te":""}},"what":{"en":"","hi":"","te":""},"where":{"en":"","hi":"","te":""},"how":{"en":"","hi":"","te":""},"fix":{"en":[""],"hi":[""],"te":[""]},"tools":{"en":[""],"hi":[""],"te":[""]},"ppe":{"en":[""],"hi":[""],"te":[""]},"escalate":{"en":"","hi":"","te":""},"spoken":{"en":"","hi":"","te":""}}
Rules: English, Hindi and Telugu must all be complete and say the same thing; Telugu is plain spoken Telugu. gate is the isolation lock shown before any repair step - breaker off and proved dead with a tester, gas valve closed and room ventilated, water valve closed and electrics dry, engine off and negative battery terminal first. Never advise working live, bypassing a breaker or removing earthing; refuse dangerous requests and give the safe way. Fire, smoke, shock or strong gas means urgent true. Keep spoken to one or two sentences. If the question is general knowledge, answer it briefly and correctly, and still let the fix steps point back to safe field work.`;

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
    const apiKey = typeof parsed.apiKey === 'string' ? parsed.apiKey : '';
    const provider: AiProvider =
      parsed.provider === 'key' || parsed.provider === 'free'
        ? parsed.provider
        : apiKey.trim().length > 8
          ? 'key'
          : 'free';
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : AI_DEFAULT.enabled,
      provider,
      apiKey,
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
  if (!config.enabled) return false;
  // Keyless mode needs nothing from the user.
  if (config.provider === 'free') return true;
  return config.apiKey.trim().length > 8 && /^https?:\/\//.test(config.baseUrl);
}

/* ------------------------------------------------------------------ */
/* One key for everybody (site-wide)                                   */
/* ------------------------------------------------------------------ */

/**
 * A single key can be shipped with the site so every visitor gets online AI
 * answers without pasting anything. Two ways to provide it:
 *
 *   1. Build time  — VITE_USTAAD_AI_KEY / VITE_USTAAD_AI_BASE / VITE_USTAAD_AI_MODEL
 *      (put the key in a GitHub Actions secret, never in the source).
 *   2. Run time    — public/ustaad-config.json:
 *      { "apiKey": "...", "baseUrl": "https://api.openai.com/v1",
 *        "model": "gpt-4o-mini", "limitPerHour": 60 }
 *
 * Honest warning, also in the README: anything in a static site can be read by
 * anyone who opens devtools, so a shared key must be a scoped/spend-capped key,
 * and for serious use put a small proxy in front and leave apiKey empty.
 */

export interface SiteAi {
  apiKey: string;
  baseUrl: string;
  model: string;
  /** Per-browser questions per hour on the shared key (a soft abuse brake). */
  limitPerHour: number;
}

const SITE_DEFAULTS: SiteAi = {
  apiKey: '',
  baseUrl: 'https://api.openai.com/v1',
  model: 'gpt-4o-mini',
  limitPerHour: 60,
};

let siteAi: SiteAi = { ...SITE_DEFAULTS };
let siteAiStarted = false;

const trimmed = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

function envSiteAi(): Partial<SiteAi> {
  try {
    const env = ((import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {});
    return {
      apiKey: trimmed(env.VITE_USTAAD_AI_KEY),
      baseUrl: trimmed(env.VITE_USTAAD_AI_BASE) || undefined,
      model: trimmed(env.VITE_USTAAD_AI_MODEL) || undefined,
    };
  } catch {
    return {};
  }
}

/** Read the optional runtime file once. Safe to call from several places. */
export async function initSiteAi(): Promise<SiteAi> {
  if (siteAiStarted) return siteAi;
  siteAiStarted = true;
  siteAi = { ...SITE_DEFAULTS, ...envSiteAi() };
  try {
    const url = new URL('ustaad-config.json', document.baseURI).toString();
    const response = await fetch(url, { cache: 'no-store' });
    if (response.ok) {
      const data = (await response.json()) as Partial<SiteAi>;
      siteAi = {
        apiKey: trimmed(data.apiKey) || siteAi.apiKey,
        baseUrl: trimmed(data.baseUrl) || siteAi.baseUrl,
        model: trimmed(data.model) || siteAi.model,
        limitPerHour:
          typeof data.limitPerHour === 'number' && data.limitPerHour > 0
            ? data.limitPerHour
            : siteAi.limitPerHour,
      };
    }
  } catch {
    /* the file is optional */
  }
  return siteAi;
}

export function hasSiteAi(): boolean {
  return siteAi.apiKey.length > 8 && /^https?:\/\//.test(siteAi.baseUrl);
}

const QUOTA_KEY = 'ustaad_ai_quota_v1';

/** A simple per-browser brake so one visitor cannot burn a shared key. */
function quotaAllows(): boolean {
  try {
    const now = Date.now();
    const raw = localStorage.getItem(QUOTA_KEY);
    const data = raw ? (JSON.parse(raw) as { start: number; count: number }) : { start: now, count: 0 };
    const state = {
      start: typeof data.start === 'number' ? data.start : now,
      count: typeof data.count === 'number' ? data.count : 0,
    };
    if (now - state.start > 3600_000) {
      state.start = now;
      state.count = 0;
    }
    if (state.count >= siteAi.limitPerHour) {
      localStorage.setItem(QUOTA_KEY, JSON.stringify(state));
      return false;
    }
    state.count += 1;
    localStorage.setItem(QUOTA_KEY, JSON.stringify(state));
    return true;
  } catch {
    return true;
  }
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

/** Pull the JSON object out of a reply, even when a relay wraps it in prose. */
function extractJson(content: string): string {
  const trimmedText = content.trim();
  const fenced = trimmedText.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = (fenced ? fenced[1] : trimmedText).trim();
  if (body.startsWith('{') && body.endsWith('}')) return body;
  const start = body.indexOf('{');
  const end = body.lastIndexOf('}');
  if (start === -1 || end <= start) return body;
  return body.slice(start, end + 1);
}

export async function askOnlineAi(options: AskAiOptions): Promise<AiAnswer> {
  const { question, trade, language, history = [], config } = options;

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.slice(-6),
    {
      role: 'user',
      content: `Trade: ${trade}. Reply language priority: ${language.toUpperCase()} (return all three languages anyway).\nQuestion: ${question}`,
    },
  ];

  const controller = new AbortController();
  // One budget for everything, including the fallbacks: nobody waits on site.
  const timeout = window.setTimeout(() => controller.abort(), 16000);
  if (options.signal) {
    options.signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  const contentOf = async (response: Response): Promise<string> => {
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(`AI request failed (${response.status}) ${detail.slice(0, 120)}`);
    }
    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
      text?: string;
    };
    const content = data.choices?.[0]?.message?.content ?? data.text;
    if (!content) throw new Error('AI returned an empty answer');
    return content;
  };

  const chatPost = (
    url: string,
    model: string,
    headers: Record<string, string>,
    jsonMode: boolean
  ) => {
    const body: Record<string, unknown> = {
      model,
      messages,
      temperature: 0.2,
      max_tokens: 1400,
    };
    if (jsonMode) body.response_format = { type: 'json_object' };
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  };

  /** OpenAI-compatible call with a bearer key (the visitor's or the site's). */
  const askWithKey = async (baseUrl: string, model: string, key: string): Promise<AiAnswer> => {
    const url = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
    const headers = { Authorization: `Bearer ${key.trim()}` };
    let response = await chatPost(url, model, headers, true);
    // Some OpenAI-compatible providers reject response_format; retry once without.
    if (response.status === 400) response = await chatPost(url, model, headers, false);
    return parseAiPayload(extractJson(await contentOf(response)), question);
  };

  try {
    let lastError: unknown = null;

    // 1. The visitor's own key wins, if they added one.
    if (config.provider === 'key' && config.apiKey.trim().length > 8) {
      try {
        return await askWithKey(config.baseUrl, config.model, config.apiKey);
      } catch (error) {
        lastError = error;
      }
    }

    // 2. The one shared site key, if the site was built with it (rate-limited).
    if (hasSiteAi() && quotaAllows()) {
      try {
        return await askWithKey(siteAi.baseUrl, siteAi.model, siteAi.apiKey);
      } catch (error) {
        lastError = error;
      }
    }

    // 3. Keyless public relay: no account, no key, pure JSON back.
    const compact = `${FREE_PROMPT}\n\nTrade: ${trade}.\nQuestion: ${question}\nReturn only the JSON object.`;
    try {
      const response = await fetch(
        `https://text.pollinations.ai/${encodeURIComponent(compact.slice(0, 3600))}?model=openai&json=true&referrer=ustaad-ai`,
        { signal: controller.signal }
      );
      if (response.ok) {
        const text = await response.text();
        if (text.trim()) return parseAiPayload(extractJson(text), question);
        lastError = new Error('AI returned an empty answer');
      } else {
        lastError = new Error(`AI request failed (${response.status})`);
      }
    } catch (error) {
      lastError = error;
    }

    // 4. Keyless POST relays, in case long URLs are blocked on this network.
    for (const endpoint of FREE_ENDPOINTS) {
      try {
        let response = await chatPost(endpoint.url, endpoint.model, {}, endpoint.jsonMode);
        if (response.status === 400 || response.status === 404) {
          response = await chatPost(endpoint.url, endpoint.model, {}, false);
        }
        return parseAiPayload(extractJson(await contentOf(response)), question);
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError ?? new Error('AI request failed');
  } finally {
    window.clearTimeout(timeout);
  }
}
