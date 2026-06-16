"use client";

import { useBrowserStore } from "@/stores/browser";
import { useSettingsStore } from "@/stores/settings";
import { getProviderLabel } from "@/lib/providers";

export default function StatusBar() {
  const { isLoading, tokenCount, latencyMs, activeModel, usedFastModel } = useBrowserStore();
  const { model, providerPreset } = useSettingsStore();

  const displayModel = activeModel || model;
  const modelLabel = usedFastModel ? `${displayModel} (auto)` : displayModel;

  return (
    <div className="flex items-center px-3 py-1 bg-[var(--bg-secondary)] text-[11px] text-[var(--text-muted)] gap-4 border-t border-[var(--border)]">
      <span>
        ✨ {getProviderLabel(providerPreset)} · {modelLabel}
      </span>
      <span className="flex-1" />
      {isLoading && <span className="text-[var(--accent)]">Generating...</span>}
      {tokenCount > 0 && <span>Chars: {tokenCount.toLocaleString()}</span>}
      {latencyMs > 0 && <span>Latency: {(latencyMs / 1000).toFixed(1)}s</span>}
    </div>
  );
}
