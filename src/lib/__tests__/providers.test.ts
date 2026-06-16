import {
  getProviderConfig,
  getProviderLabel,
  resolveBaseUrl,
  getFastModel,
  resolveModel,
} from "../providers";

describe("providers", () => {
  it("returns MiniMax as OpenAI-compatible with domestic default URL", () => {
    const config = getProviderConfig("minimax");
    expect(config.apiFormat).toBe("openai");
    expect(config.defaultBaseUrl).toBe("https://api.minimaxi.com/v1");
    expect(config.defaultModel).toBe("MiniMax-M3");
  });

  it("resolves custom base URL override", () => {
    expect(resolveBaseUrl("minimax", "https://api.minimax.io/v1")).toBe(
      "https://api.minimax.io/v1"
    );
  });

  it("falls back to preset default base URL", () => {
    expect(resolveBaseUrl("deepseek")).toBe("https://api.deepseek.com/v1");
  });

  it("returns readable provider labels", () => {
    expect(getProviderLabel("minimax")).toBe("MiniMax");
    expect(getProviderLabel("custom")).toBe("自定义 (OpenAI 格式)");
  });
});

describe("getFastModel", () => {
  it("downgrades gpt-4o to gpt-4o-mini", () => {
    expect(getFastModel("openai", "gpt-4o")).toBe("gpt-4o-mini");
  });

  it("downgrades gpt-4.1 to gpt-4.1-mini", () => {
    expect(getFastModel("openai", "gpt-4.1")).toBe("gpt-4.1-mini");
  });

  it("downgrades claude sonnet to haiku", () => {
    expect(getFastModel("anthropic", "claude-sonnet-4-20250514")).toBe(
      "claude-haiku-4-5-20251001"
    );
  });

  it("downgrades gemini-2.5-pro to flash", () => {
    expect(getFastModel("gemini", "gemini-2.5-pro")).toBe("gemini-2.5-flash");
  });

  it("keeps gemini-2.0-flash unchanged", () => {
    expect(getFastModel("gemini", "gemini-2.0-flash")).toBe("gemini-2.0-flash");
  });

  it("returns same model when no fast mapping exists", () => {
    expect(getFastModel("minimax", "MiniMax-M3")).toBe("MiniMax-M3");
  });
});

describe("resolveModel", () => {
  it("uses fast model when flag is set", () => {
    expect(resolveModel("openai", "gpt-4o", true)).toBe("gpt-4o-mini");
  });

  it("keeps configured model when fast mode is off", () => {
    expect(resolveModel("openai", "gpt-4o", false)).toBe("gpt-4o");
  });
});
