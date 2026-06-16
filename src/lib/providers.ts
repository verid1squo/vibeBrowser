import type { ApiFormat, ProviderPreset } from "@/types";

export interface ProviderPresetConfig {
  label: string;
  apiFormat: ApiFormat;
  defaultBaseUrl?: string;
  defaultModel: string;
  models: string[];
  apiKeyPlaceholder?: string;
  baseUrlHint?: string;
}

export const PROVIDER_PRESETS: Record<ProviderPreset, ProviderPresetConfig> = {
  openai: {
    label: "OpenAI",
    apiFormat: "openai",
    defaultBaseUrl: "https://api.openai.com/v1",
    defaultModel: "gpt-4o",
    models: ["gpt-4o", "gpt-4o-mini", "gpt-4.1", "gpt-4.1-mini"],
    apiKeyPlaceholder: "sk-...",
  },
  minimax: {
    label: "MiniMax",
    apiFormat: "openai",
    defaultBaseUrl: "https://api.minimaxi.com/v1",
    defaultModel: "MiniMax-M3",
    models: [
      "MiniMax-M3",
      "MiniMax-M2.7",
      "MiniMax-M2.7-highspeed",
      "MiniMax-M2.5",
      "MiniMax-M2.5-highspeed",
    ],
    apiKeyPlaceholder: "sk-cp-...",
    baseUrlHint: "国内: api.minimaxi.com/v1 · 国际: api.minimax.io/v1",
  },
  deepseek: {
    label: "DeepSeek",
    apiFormat: "openai",
    defaultBaseUrl: "https://api.deepseek.com/v1",
    defaultModel: "deepseek-chat",
    models: ["deepseek-chat", "deepseek-reasoner"],
    apiKeyPlaceholder: "sk-...",
  },
  gemini: {
    label: "Google Gemini",
    apiFormat: "openai",
    defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/",
    defaultModel: "gemini-2.0-flash",
    models: ["gemini-2.0-flash", "gemini-2.5-pro", "gemini-2.5-flash"],
    apiKeyPlaceholder: "AIza...",
  },
  moonshot: {
    label: "Moonshot (Kimi)",
    apiFormat: "openai",
    defaultBaseUrl: "https://api.moonshot.cn/v1",
    defaultModel: "moonshot-v1-8k",
    models: ["moonshot-v1-8k", "moonshot-v1-32k", "moonshot-v1-128k", "kimi-k2"],
    apiKeyPlaceholder: "sk-...",
  },
  groq: {
    label: "Groq",
    apiFormat: "openai",
    defaultBaseUrl: "https://api.groq.com/openai/v1",
    defaultModel: "llama-3.3-70b-versatile",
    models: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"],
    apiKeyPlaceholder: "gsk_...",
  },
  ollama: {
    label: "Ollama (本地)",
    apiFormat: "openai",
    defaultBaseUrl: "http://localhost:11434/v1",
    defaultModel: "llama3.2",
    models: ["llama3.2", "qwen2.5", "mistral"],
    apiKeyPlaceholder: "ollama (可留空)",
    baseUrlHint: "本地 Ollama 默认 http://localhost:11434/v1",
  },
  anthropic: {
    label: "Anthropic",
    apiFormat: "anthropic",
    defaultModel: "claude-sonnet-4-20250514",
    models: ["claude-sonnet-4-20250514", "claude-haiku-4-5-20251001"],
    apiKeyPlaceholder: "sk-ant-...",
  },
  custom: {
    label: "自定义 (OpenAI 格式)",
    apiFormat: "openai",
    defaultBaseUrl: "",
    defaultModel: "",
    models: [],
    apiKeyPlaceholder: "your-api-key",
    baseUrlHint: "填写任意 OpenAI 兼容接口地址，如 https://api.example.com/v1",
  },
};

export const PROVIDER_PRESET_ORDER: ProviderPreset[] = [
  "openai",
  "minimax",
  "deepseek",
  "gemini",
  "moonshot",
  "groq",
  "ollama",
  "anthropic",
  "custom",
];

export function getProviderConfig(preset: ProviderPreset): ProviderPresetConfig {
  return PROVIDER_PRESETS[preset] ?? PROVIDER_PRESETS.custom;
}

export function getProviderLabel(preset: ProviderPreset): string {
  return getProviderConfig(preset).label;
}

export function resolveBaseUrl(preset: ProviderPreset, baseUrl?: string): string | undefined {
  const trimmed = baseUrl?.trim();
  if (trimmed) return trimmed;
  return getProviderConfig(preset).defaultBaseUrl || undefined;
}

const FAST_MODEL_MAP: Record<string, string> = {
  "gpt-4o": "gpt-4o-mini",
  "gpt-4.1": "gpt-4.1-mini",
  "gemini-2.5-pro": "gemini-2.5-flash",
  "gemini-2.0-flash": "gemini-2.0-flash",
};

const ANTHROPIC_FAST_MODEL = "claude-haiku-4-5-20251001";

export function getFastModel(_preset: ProviderPreset, currentModel: string): string {
  if (FAST_MODEL_MAP[currentModel]) {
    return FAST_MODEL_MAP[currentModel];
  }

  if (currentModel.startsWith("claude-sonnet-4")) {
    return ANTHROPIC_FAST_MODEL;
  }

  return currentModel;
}

export function resolveModel(
  preset: ProviderPreset,
  currentModel: string,
  useFastModel: boolean
): string {
  if (!useFastModel) return currentModel;
  return getFastModel(preset, currentModel);
}
