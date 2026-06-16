export type ApiFormat = "openai" | "anthropic";

export type ProviderPreset =
  | "openai"
  | "minimax"
  | "deepseek"
  | "gemini"
  | "moonshot"
  | "groq"
  | "ollama"
  | "anthropic"
  | "custom";

/** @deprecated Use providerPreset */
export type Provider = ApiFormat;

export interface Settings {
  providerPreset: ProviderPreset;
  apiKey: string;
  model: string;
  baseUrl?: string;
}

export interface PageContext {
  sourceUrl: string;
  sourceTitle: string;
  sourceSummary: string;
  clickedText: string;
}

export interface HistoryEntry {
  url: string;
  html: string;
  title: string;
  timestamp: number;
  context: PageContext | null;
}

export interface GenerateRequest {
  url: string;
  context: PageContext | null;
  settings: Settings;
  useFastModel?: boolean;
}

export interface GenerateStreamMeta {
  model: string;
  tokenCount: number;
  latencyMs: number;
}
