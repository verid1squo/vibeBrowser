import { sanitizeLlmHtml } from "./image-replacer";

const MIN_STREAM_CHARS = 80;

/**
 * Extract the part of streamed HTML that is safe to render inside #vb-root.
 * Returns empty string while the document shell is still incomplete.
 */
export function extractRenderableFragment(raw: string): string {
  const html = sanitizeLlmHtml(raw);
  if (!html) return "";

  const hasHtmlShell = /<html[\s>]/i.test(html) || /<!doctype/i.test(html);
  const bodyOpen = html.match(/<body[^>]*>/i);
  const bodyClose = /<\/body>/i.test(html);

  if (bodyOpen) {
    const start = bodyOpen.index! + bodyOpen[0].length;
    const end = bodyClose ? html.search(/<\/body>/i) : html.length;
    return html.slice(start, end).trim();
  }

  // Full document still buffering head — keep skeleton visible
  if (hasHtmlShell) return "";

  // Fragment-style output (no html/head/body wrapper)
  if (html.length >= MIN_STREAM_CHARS || /<\/(div|p|section|main|article|ul|table)>/i.test(html)) {
    return html;
  }

  return "";
}

export function isStreamDisplayReady(raw: string): boolean {
  return extractRenderableFragment(raw).length > 0;
}

export function shouldAcceptStreamUpdate(prev: string, next: string): boolean {
  if (!next) return false;
  if (!prev) return true;
  // Never regress to a shorter snapshot — prevents version ping-pong
  return next.length >= prev.length;
}
