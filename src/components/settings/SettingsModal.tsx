"use client";

import { useSettingsStore } from "@/stores/settings";
import {
  getProviderConfig,
  PROVIDER_PRESET_ORDER,
  PROVIDER_PRESETS,
} from "@/lib/providers";
import type { ProviderPreset } from "@/types";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function SettingsModal({ open, onClose }: SettingsModalProps) {
  const {
    providerPreset,
    apiKey,
    model,
    baseUrl,
    setProviderPreset,
    setApiKey,
    setModel,
    setBaseUrl,
  } = useSettingsStore();

  if (!open) return null;

  const config = getProviderConfig(providerPreset);
  const showBaseUrl = config.apiFormat === "openai";
  const modelListId = `model-options-${providerPreset}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        className="w-[520px] max-h-[90vh] overflow-y-auto rounded-xl bg-[var(--bg-primary)] border border-[var(--border)] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold mb-1">Settings</h2>
        <p className="text-xs text-[var(--text-muted)] mb-4">
          选择服务商后填写 API Key；OpenAI 兼容接口均可使用，模型名可自定义。
        </p>

        <label className="block text-sm text-[var(--text-secondary)] mb-1">服务商</label>
        <select
          value={providerPreset}
          onChange={(e) => setProviderPreset(e.target.value as ProviderPreset)}
          className="w-full rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text-primary)] mb-4 outline-none focus:border-[var(--accent)]"
        >
          {PROVIDER_PRESET_ORDER.map((preset) => (
            <option key={preset} value={preset}>
              {PROVIDER_PRESETS[preset].label}
              {PROVIDER_PRESETS[preset].apiFormat === "openai" && preset !== "openai"
                ? " · OpenAI 格式"
                : ""}
            </option>
          ))}
        </select>

        <label className="block text-sm text-[var(--text-secondary)] mb-1">API Key</label>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder={config.apiKeyPlaceholder || "your-api-key"}
          className="w-full rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text-primary)] mb-4 outline-none focus:border-[var(--accent)]"
        />
        {providerPreset === "ollama" && (
          <p className="text-xs text-[var(--text-muted)] -mt-3 mb-4">
            本地 Ollama 通常无需 API Key，可留空。
          </p>
        )}

        <label className="block text-sm text-[var(--text-secondary)] mb-1">Model</label>
        <input
          type="text"
          list={config.models.length > 0 ? modelListId : undefined}
          value={model}
          onChange={(e) => setModel(e.target.value)}
          placeholder={config.defaultModel || "model-name"}
          className="w-full rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text-primary)] mb-1 outline-none focus:border-[var(--accent)]"
        />
        {config.models.length > 0 && (
          <datalist id={modelListId}>
            {config.models.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        )}
        <p className="text-xs text-[var(--text-muted)] mb-4">
          可从列表选择，也可直接输入任意模型 ID。
        </p>

        {showBaseUrl && (
          <>
            <label className="block text-sm text-[var(--text-secondary)] mb-1">
              Base URL
            </label>
            <input
              type="text"
              value={baseUrl || ""}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder={config.defaultBaseUrl || "https://api.example.com/v1"}
              className="w-full rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--text-primary)] mb-1 outline-none focus:border-[var(--accent)]"
            />
            {config.baseUrlHint && (
              <p className="text-xs text-[var(--text-muted)] mb-4">{config.baseUrlHint}</p>
            )}
            {!config.baseUrlHint && <div className="mb-4" />}
          </>
        )}

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-sm hover:opacity-90 transition-opacity"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
