import { streamText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { buildPrompt } from "@/lib/prompt";
import { getProviderConfig, resolveBaseUrl, resolveModel } from "@/lib/providers";
import { parseInput, isSameSite } from "@/lib/url-parser";
import { isAllowedBaseUrl } from "@/lib/validate-url";
import type { GenerateRequest } from "@/types";

/** Higher temperature = more creative / varied hallucinated pages */
const GENERATION_TEMPERATURE = 0.9;

export async function POST(req: Request) {
  const body = (await req.json()) as GenerateRequest & { prompt?: string };
  const url = body.url || body.prompt || "";
  const { context, settings, useFastModel = false } = body;

  const preset = settings?.providerPreset ?? "openai";
  const config = getProviderConfig(preset);

  if (preset !== "ollama" && !settings?.apiKey) {
    return new Response("API key is required", { status: 401 });
  }

  if (!settings?.model?.trim()) {
    return new Response("Model is required", { status: 400 });
  }

  if (!url) {
    return new Response("URL is required", { status: 400 });
  }

  if (!isAllowedBaseUrl(settings.baseUrl)) {
    return new Response("Base URL is not allowed", { status: 403 });
  }

  const parsed = parseInput(url);

  const sameSite =
    parsed.type === "url" && context?.sourceUrl
      ? isSameSite(parsed.url, context.sourceUrl)
      : false;

  const shouldUseFastModel = useFastModel || sameSite;
  const modelName = resolveModel(preset, settings.model, shouldUseFastModel);

  const promptInput =
    parsed.type === "url"
      ? { ...parsed, context, isSameSite: sameSite }
      : { ...parsed, context };

  const { system, user, maxOutputTokens } = buildPrompt(promptInput);

  let model;
  if (config.apiFormat === "anthropic") {
    const anthropic = createAnthropic({
      apiKey: settings.apiKey,
    });
    model = anthropic(modelName);
  } else {
    const openai = createOpenAI({
      apiKey: settings.apiKey || "ollama",
      baseURL: resolveBaseUrl(preset, settings.baseUrl),
    });
    model = openai(modelName);
  }

  const result = streamText({
    model,
    system,
    messages: [{ role: "user", content: user }],
    maxOutputTokens,
    temperature: GENERATION_TEMPERATURE,
  });

  return result.toTextStreamResponse({
    headers: {
      "X-VibeBrowser-Model": modelName,
      "X-VibeBrowser-Fast-Model": shouldUseFastModel ? "1" : "0",
      "X-VibeBrowser-Max-Tokens": String(maxOutputTokens),
    },
  });
}
