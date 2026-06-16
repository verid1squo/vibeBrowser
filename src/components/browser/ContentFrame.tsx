"use client";

import { useEffect, useRef, useCallback } from "react";
import morphdom from "morphdom";
import { useBrowserStore } from "@/stores/browser";
import { extractTitle, extractSummary } from "@/lib/context";
import { IFRAME_TEMPLATE } from "@/lib/iframe-shell";
import {
  enableInteractiveInputs,
  attachPageInteractionHandlers,
} from "@/lib/iframe-interaction";
import { wireImageFallbacks } from "@/lib/image-fallback";

interface ContentFrameProps {
  html: string;
  isStreaming: boolean;
  navGeneration: number;
}

const STREAM_THROTTLE_MS = 200;

export default function ContentFrame({ html, isStreaming, navGeneration }: ContentFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const pendingHtmlRef = useRef("");
  const throttleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastWriteRef = useRef(0);
  const lastWrittenHtmlRef = useRef("");
  const interactionAttachedRef = useRef(false);

  const isStreamingRef = useRef(isStreaming);
  const htmlRef = useRef(html);

  useEffect(() => { isStreamingRef.current = isStreaming; }, [isStreaming]);
  useEffect(() => { htmlRef.current = html; }, [html]);

  const { currentUrl, isLoading, navigate } = useBrowserStore();
  const currentUrlRef = useRef(currentUrl);
  const navigateRef = useRef(navigate);

  useEffect(() => { currentUrlRef.current = currentUrl; }, [currentUrl]);
  useEffect(() => { navigateRef.current = navigate; }, [navigate]);

  // Initialize iframe document once on mount
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const writeTemplate = () => {
      const doc = iframe.contentDocument;
      if (!doc) return;
      doc.open();
      doc.write(IFRAME_TEMPLATE);
      doc.close();
    };

    if (iframe.contentDocument?.readyState === "complete") {
      writeTemplate();
    } else {
      iframe.addEventListener("load", writeTemplate, { once: true });
    }
  }, []);

  // Attach interaction handlers (link clicks, search, form submit)
  const attachInteraction = useCallback(() => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    if (!doc || interactionAttachedRef.current) return;

    attachPageInteractionHandlers(doc, {
      getCurrentUrl: () => currentUrlRef.current,
      onNavigate: (url, context) => navigateRef.current(url, context),
      getPageContext: (clickedText) => {
        const url = currentUrlRef.current;
        const iframeDoc = iframeRef.current?.contentDocument;
        return {
          sourceUrl: url,
          sourceTitle: iframeDoc ? extractTitle(iframeDoc.body?.innerHTML || "") : "",
          sourceSummary: iframeDoc ? extractSummary(iframeDoc.body?.innerHTML || "").slice(0, 200) : "",
          clickedText,
        };
      },
    });

    interactionAttachedRef.current = true;
  }, []);

  // Reset on navigation
  useEffect(() => {
    lastWrittenHtmlRef.current = "";
  }, [navGeneration]);

  const writeToIframe = useCallback((content: string) => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    if (!doc) return;

    const root = doc.getElementById("vb-root");
    if (!root) return;

    // Use morphdom for diffing to avoid flicker
    if (root.innerHTML) {
      const wrapper = doc.createElement("div");
      wrapper.id = "vb-root";
      wrapper.innerHTML = content;
      const BLOCKED_TAGS = new Set(["SCRIPT", "IFRAME", "OBJECT", "EMBED"]);
      morphdom(root, wrapper, {
        onBeforeNodeAdded: (node) => {
          if (node.nodeType === 1 && BLOCKED_TAGS.has((node as Element).tagName)) {
            return undefined as unknown as Node;
          }
          return node;
        },
        onBeforeElUpdated: (fromEl, toEl) => {
          // Don't update focused inputs (user might be typing)
          if (fromEl === doc.activeElement && fromEl.tagName === "INPUT") return false;
          // Don't update images that have already loaded
          if (
            fromEl.tagName === "IMG" &&
            toEl.tagName === "IMG" &&
            (fromEl as HTMLImageElement).src === (toEl as HTMLImageElement).src
          ) {
            return false;
          }
          return true;
        },
      });
    } else {
      root.innerHTML = content;
    }

    enableInteractiveInputs(root);
    wireImageFallbacks(root, doc);
    attachInteraction();

    lastWrittenHtmlRef.current = content;
    lastWriteRef.current = Date.now();
  }, [attachInteraction]);

  const scheduleWrite = useCallback((content: string) => {
    pendingHtmlRef.current = content;
    const streaming = isStreamingRef.current;

    if (!streaming) {
      if (throttleTimerRef.current) {
        clearTimeout(throttleTimerRef.current);
        throttleTimerRef.current = null;
      }
      writeToIframe(content);
      return;
    }

    // Don't regress to shorter content during streaming
    if (lastWrittenHtmlRef.current && content.length < lastWrittenHtmlRef.current.length) {
      return;
    }

    const elapsed = Date.now() - lastWriteRef.current;
    if (elapsed >= STREAM_THROTTLE_MS) {
      if (throttleTimerRef.current) {
        clearTimeout(throttleTimerRef.current);
        throttleTimerRef.current = null;
      }
      writeToIframe(content);
      return;
    }

    if (throttleTimerRef.current) return;

    throttleTimerRef.current = setTimeout(() => {
      throttleTimerRef.current = null;
      writeToIframe(pendingHtmlRef.current);
    }, STREAM_THROTTLE_MS - elapsed);
  }, [writeToIframe]);

  useEffect(() => {
    const content = htmlRef.current;
    if (!content) return;

    scheduleWrite(content);

    return () => {
      if (throttleTimerRef.current) {
        clearTimeout(throttleTimerRef.current);
        throttleTimerRef.current = null;
      }
    };
  }, [html, isStreaming, scheduleWrite]);

  const showLoadingOverlay = isLoading && !html;

  return (
    <div className="flex-1 bg-[var(--bg-tertiary)] relative overflow-hidden">
      {showLoadingOverlay && (
        <div className="absolute inset-0 flex items-center justify-center z-10 bg-[var(--bg-tertiary)]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-3 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-[var(--text-secondary)]">Generating page...</span>
          </div>
        </div>
      )}

      {!currentUrl && !isLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-[var(--accent)] mb-2">vibeBrowser</h1>
            <p className="text-[var(--text-secondary)]">
              Enter a URL to start browsing the hallucination web
            </p>
          </div>
        </div>
      )}

      <iframe
        ref={iframeRef}
        sandbox="allow-same-origin allow-scripts allow-forms"
        className="w-full h-full border-0 bg-white"
        title="Generated page"
      />
    </div>
  );
}
