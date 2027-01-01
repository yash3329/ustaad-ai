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

/** The four questions every field workflow answers. */
export type WorkflowStageId = 'what' | 'where' | 'how' | 'fix';

export interface WorkflowStage {
  id: WorkflowStageId;
  /** Short answer shown in the panel. */
  body?: LocalizedText;
  /** Ordered actions, used for the "how we do it" stage. */
  steps?: Record<Language, string[]>;
}

export interface SafetyGate {
  /** Big STOP line shown before anything else. */
  title: LocalizedText;
  /** Exactly what must be isolated and how to prove it. */
  body: LocalizedText;
  /** Tick label the worker must confirm to unlock the repair steps. */
  confirm: LocalizedText;
}

export interface FieldWorkflow {
  key: string;
  urgent: boolean;
  /** Where the workflow came from: spoken question, photo scan or online AI. */
  source: 'voice' | 'scan' | 'ai';
  stages: WorkflowStage[];
  /** Short text read aloud by the voice agent. */
  spoken: LocalizedText;
  /** Safety line, always shown at the bottom of the workflow. */
  safety?: LocalizedText;
  /** Mandatory isolation lock. Repair steps stay locked until confirmed. */
  gate: SafetyGate;
  /** Tools needed for the job. */
  tools: Record<Language, string[]>;
  /** PPE that must be worn. */
  ppe: Record<Language, string[]>;
  /** When to stop and call a licensed professional. */
  escalate?: LocalizedText;
}

export interface AgentTurn {
  id: string;
  role: 'you' | 'ustaad';
  text: LocalizedText;
  workflow?: FieldWorkflow;
  image?: string;
}
