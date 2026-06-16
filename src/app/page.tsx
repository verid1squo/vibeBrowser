"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useCompletion } from "@ai-sdk/react";
import { useShallow } from "zustand/react/shallow";
import Toolbar from "@/components/browser/Toolbar";
import ContentFrame from "@/components/browser/ContentFrame";

import SettingsModal from "@/components/settings/SettingsModal";
import { useBrowserStore } from "@/stores/browser";
import { useSettingsStore } from "@/stores/settings";
import { parseInput, isSameSite } from "@/lib/url-parser";
import { getSkeletonForUrl } from "@/lib/skeletons";
import { resolveModel } from "@/lib/providers";
import {
  replaceImageWithPlaceholders,
  replaceImageWithReal,
  sanitizeLlmHtml,
} from "@/lib/image-replacer";
import {
  extractRenderableFragment,
  isStreamDisplayReady,
  shouldAcceptStreamUpdate,
} from "@/lib/stream-html";
import { extractTitle } from "@/lib/context";

function processStreamHtml(raw: string): string {
  const fragment = extractRenderableFragment(raw);
  if (!fragment) return "";
  return replaceImageWithPlaceholders(fragment);
}

export default function Home() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [displayHtml, setDisplayHtml] = useState("");
  const startTimeRef = useRef<number>(0);
  const prevGenRef = useRef(0);
  const finishedGenRef = useRef(0);
  const streamSnapshotRef = useRef("");
  const streamLockedRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const activeGenRef = useRef(0);
  const prevGeneratingRef = useRef(false);

  const {
    currentUrl,
    pageContext,
    isLoading,
    currentHtml,
    navGeneration,
    setLoading,
    setCurrentHtml,
    pushHistory,
    setStats,
    setGenerationMeta,
  } = useBrowserStore();

  const settings = useSettingsStore(
    useShallow((s) => ({
      providerPreset: s.providerPreset,
      apiKey: s.apiKey,
      model: s.model,
      baseUrl: s.baseUrl,
    }))
  );

  const { completion, complete, stop, isLoading: isGenerating } = useCompletion({
    api: "/api/generate",
    streamProtocol: "text",
    fetch: (input, init) =>
      globalThis.fetch(input, {
        ...init,
        signal: abortRef.current?.signal ?? init?.signal,
      }),
  });

  // Reset stream state on each navigation
  useEffect(() => {
    streamSnapshotRef.current = "";
    streamLockedRef.current = false;
  }, [navGeneration]);

  // Abort previous generation when navigation changes
  // Only abort our controller — don't call stop() here as it can
  // interfere with the complete() call that follows in the same render cycle
  useEffect(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, [navGeneration]);

  const triggerGenerate = useCallback(async () => {
    if (!currentUrl) return;
    activeGenRef.current = navGeneration;
    if (!settings.apiKey && settings.providerPreset !== "ollama") {
      setSettingsOpen(true);
      setLoading(false);
      return;
    }

    const parsed = parseInput(currentUrl);
    const url = parsed.type === "url" ? parsed.url : currentUrl;
    const skeleton =
      parsed.type === "search" ? getSkeletonForUrl("google.com") : getSkeletonForUrl(url);

    setCurrentHtml(skeleton);

    const useFastModel =
      parsed.type === "url" &&
      !!pageContext?.sourceUrl &&
      isSameSite(url, pageContext.sourceUrl);

    const activeModel = resolveModel(settings.providerPreset, settings.model, useFastModel);
    setGenerationMeta(activeModel, useFastModel && activeModel !== settings.model);

    startTimeRef.current = Date.now();

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await complete(url, {
        body: { url, context: pageContext, settings, useFastModel },
      });
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      setLoading(false);
    }
  }, [
    currentUrl,
    navGeneration,
    pageContext,
    settings,
    complete,
    setLoading,
    setCurrentHtml,
    setGenerationMeta,
  ]);

  useEffect(() => {
    if (!isLoading || !currentUrl) return;
    if (navGeneration === prevGenRef.current) return;
    prevGenRef.current = navGeneration;
    triggerGenerate().catch(() => setLoading(false));
  }, [isLoading, currentUrl, navGeneration, triggerGenerate, setLoading]);

  // Lock onto stream once we have renderable body content — never fall back to skeleton
  // Only trust completion if activeGenRef matches (prevents stale completion from previous gen)
  useEffect(() => {
    const isActiveGen = activeGenRef.current === navGeneration;
    if (!isLoading || !completion || !isActiveGen) return;
    if (isStreamDisplayReady(completion)) {
      streamLockedRef.current = true;
    }
  }, [isLoading, completion, navGeneration]);

  useEffect(() => {
    const isActiveGen = activeGenRef.current === navGeneration;
    if (isLoading) {
      if (isActiveGen && completion && (streamLockedRef.current || isStreamDisplayReady(completion))) {
        const next = processStreamHtml(completion);
        if (next && shouldAcceptStreamUpdate(streamSnapshotRef.current, next)) {
          streamSnapshotRef.current = next;
        }
        if (streamSnapshotRef.current) {
          setDisplayHtml(streamSnapshotRef.current);
          return;
        }
      }
      setDisplayHtml(currentHtml);
      return;
    }

    if (!currentHtml) {
      setDisplayHtml("");
      return;
    }
    setDisplayHtml(replaceImageWithReal(currentHtml));
  }, [isLoading, navGeneration, completion, currentHtml]);

  useEffect(() => {
    // Only finalize when isGenerating transitions from true → false
    // This prevents stale completion from the previous generation being
    // mistaken as the result of a new navigation that hasn't started yet
    const justFinished = prevGeneratingRef.current && !isGenerating;
    prevGeneratingRef.current = isGenerating;

    if (!justFinished || !completion || !isLoading || navGeneration === finishedGenRef.current) return;

    finishedGenRef.current = navGeneration;

    const processed = replaceImageWithReal(sanitizeLlmHtml(completion));
    const latency = Date.now() - startTimeRef.current;
    const title = extractTitle(processed);

    streamSnapshotRef.current = processed;
    setCurrentHtml(processed);
    pushHistory({
      url: currentUrl,
      html: processed,
      title,
      timestamp: Date.now(),
      context: pageContext,
    });

    setLoading(false);
    setStats(completion.length, latency);
  }, [
    isGenerating,
    completion,
    isLoading,
    navGeneration,
    currentUrl,
    pageContext,
    setCurrentHtml,
    pushHistory,
    setLoading,
    setStats,
  ]);

  const handleCancel = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    stop();
    setLoading(false);
  }, [stop, setLoading]);

  return (
    <div className="flex flex-col h-screen bg-[var(--bg-primary)]">
      <Toolbar onSettingsClick={() => setSettingsOpen(true)} onCancel={handleCancel} />
      <ContentFrame
        html={displayHtml}
        isStreaming={isGenerating}
        navGeneration={navGeneration}
      />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
