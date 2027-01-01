export type Language = 'en' | 'hi' | 'te';

export type Trade = 'electrician' | 'plumber' | 'mechanic' | 'all';

export type Severity = 'high' | 'medium' | 'low';

export type LocalizedText = Record<Language, string>;

export interface HazardFinding {
  id: string;
  severity: Severity;
  title: LocalizedText;
  detail: LocalizedText;
  steps: Record<Language, string[]>;
  /** Bounding box in percentage of the image (0-100) */
  box: { x: number; y: number; w: number; h: number };
}

export interface ScanResult {
  id: string;
  source: 'demo' | 'camera' | 'upload';
  trade: Trade;
  findings: HazardFinding[];
  firstStep: LocalizedText;
  disclaimer: LocalizedText;
  /** Short text used for voice read-out */
  voiceSummary: LocalizedText;
}

export interface DemoPreset {
  id: string;
  trade: Exclude<Trade, 'all'>;
  image: string;
  tag: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  result: ScanResult;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  text?: string;
  localized?: LocalizedText;
  steps?: Record<Language, string[]>;
  urgent?: boolean;
}

export interface AssistantReply {
  key: string;
  text: LocalizedText;
  steps?: Record<Language, string[]>;
  urgent?: boolean;
}
