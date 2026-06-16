import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProviderConfig } from "@/lib/providers";
import type { ProviderPreset, Settings } from "@/types";

interface SettingsState extends Settings {
  setProviderPreset: (preset: ProviderPreset) => void;
  setApiKey: (apiKey: string) => void;
  setModel: (model: string) => void;
  setBaseUrl: (baseUrl: string) => void;
  isConfigured: () => boolean;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      providerPreset: "openai",
      apiKey: "",
      model: "gpt-4o",
      baseUrl: undefined,

      setProviderPreset: (providerPreset) => {
        const config = getProviderConfig(providerPreset);
        set({
          providerPreset,
          model: config.defaultModel,
          baseUrl: config.defaultBaseUrl || undefined,
        });
      },
      setApiKey: (apiKey) => set({ apiKey }),
      setModel: (model) => set({ model }),
      setBaseUrl: (baseUrl) => set({ baseUrl: baseUrl || undefined }),
      isConfigured: () => {
        const { providerPreset, apiKey } = get();
        if (providerPreset === "ollama") return true;
        return apiKey.length > 0;
      },
    }),
    {
      name: "vibebrowser-settings",
      version: 2,
      migrate: (persisted) => {
        const state = persisted as Record<string, unknown>;
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { provider: legacyProvider, ...rest } = state;
        if (state.providerPreset) {
          // Already migrated — clean up any leftover legacy key
          return rest as unknown as SettingsState;
        }

        return {
          ...rest,
          providerPreset:
            (legacyProvider as string) === "anthropic" ? "anthropic" : "openai",
        };
      },
    }
  )
);
