const PLACEHOLDER_REGEX = /\{\{img:([^:}]+)(?::(\d+x\d+))?\}\}/g;
const IMG_WITH_PLACEHOLDER_SRC_RE =
  /<img\b([^>]*?)\bsrc\s*=\s*["']\{\{img:([^:}]+)(?::(\d+x\d+))?\}\}["']([^>]*?)>/gi;
const DEFAULT_DIMENSIONS = "800x600";
const SMALL_ICON_MAX = 48;

/**
 * Strip markdown code fences and any non-HTML preamble that LLMs sometimes output.
 */
export function sanitizeLlmHtml(raw: string): string {
  let s = raw;

  // Strip markdown code fences
  s = s.replace(/```html?\s*/gi, "").replace(/```\s*/g, "");

  // Strip preamble text before first HTML tag
  const firstTag = s.indexOf("<");
  if (firstTag > 0) {
    s = s.slice(firstTag);
  }

  // Strip <script> tags and content
  s = s.replace(/<script\b[\s\S]*?<\/script\s*>/gi, "");

  // Strip <link> tags (external stylesheets)
  s = s.replace(/<link\b[^>]*>/gi, "");

  // Strip <meta http-equiv="refresh"> tags
  s = s.replace(/<meta\b[^>]*http-equiv\s*=\s*["']?refresh["']?[^>]*>/gi, "");

  // Strip <style> tags that contain url() (potential data exfiltration)
  // but keep safe <style> tags
  s = s.replace(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi, (_match, content: string) => {
    if (/url\s*\(/i.test(content)) {
      return "";
    }
    return `<style>${content}</style>`;
  });

  // Strip event handler attributes (on*)
  s = s.replace(/\s+on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");

  return s;
}

function parseDimensions(dim: string): { w: number; h: number } {
  const [w, h] = dim.split("x").map(Number);
  return { w: w || 800, h: h || 600 };
}

/** Simple string hash for deterministic hues */
export function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export function keywordHues(keyword: string): { hue: number; hue2: number } {
  const h = hashCode(keyword);
  return { hue: h % 360, hue2: (h * 7) % 360 };
}

const MAX_KEYWORD_LENGTH = 200;

function encodeFlickrKeyword(keyword: string): string {
  return keyword
    .trim()
    .slice(0, MAX_KEYWORD_LENGTH)
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => encodeURIComponent(word))
    .join(",");
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getAttr(attrs: string, name: string): string | null {
  // Match double-quoted, single-quoted, or unquoted attribute values
  const re = new RegExp(
    `\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|(\\S+))`,
    "i"
  );
  const m = attrs.match(re);
  if (!m) return null;
  return m[1] ?? m[2] ?? m[3] ?? null;
}

function isSmallIcon(w: number, h: number): boolean {
  return w <= SMALL_ICON_MAX && h <= SMALL_ICON_MAX;
}

function roundedStyle(className?: string): string {
  return className?.includes("rounded-full") ? "border-radius:50%;" : "border-radius:8px;";
}

export function buildImageFallbackHtml(keyword: string, w: number, h: number): string {
  const kw = keyword || "image";
  const { hue, hue2 } = keywordHues(kw);
  const label = escapeHtml(kw.trim());
  return `<div style="width:${w}px;max-width:100%;aspect-ratio:${w}/${h};background:linear-gradient(135deg,hsl(${hue},70%,60%),hsl(${hue2},70%,40%));${roundedStyle()}display:flex;align-items:center;justify-content:center;color:white;font-size:14px;padding:8px;text-align:center">${label}</div>`;
}

function buildStreamPlaceholder(
  keyword: string,
  w: number,
  h: number,
  className?: string
): string {
  const cls = className ? ` class="${escapeHtml(className)}"` : "";
  return `<div${cls} style="width:${w}px;height:${h}px;max-width:100%;aspect-ratio:${w}/${h};background:#e2e8f0;${roundedStyle(className)}flex-shrink:0;"></div>`;
}

function buildSmallAvatar(keyword: string, w: number, h: number, className?: string, alt?: string): string {
  const kw = keyword.trim();
  const { hue, hue2 } = keywordHues(kw);
  const letter = escapeHtml(kw.charAt(0).toUpperCase() || "?");
  const altText = escapeHtml(alt || kw);
  const cls = className ? ` class="${escapeHtml(className)}"` : "";
  const fontSize = Math.max(10, Math.round(Math.min(w, h) * 0.45));
  return `<div${cls} style="width:${w}px;height:${h}px;${roundedStyle(className)}background:linear-gradient(135deg,hsl(${hue},70%,55%),hsl(${hue2},70%,40%));display:flex;align-items:center;justify-content:center;color:white;font-size:${fontSize}px;font-weight:600;flex-shrink:0;" aria-label="${altText}">${letter}</div>`;
}

function buildRealImage(
  keyword: string,
  w: number,
  h: number,
  className?: string,
  alt?: string
): string {
  const kw = keyword.trim();
  if (isSmallIcon(w, h)) {
    return buildSmallAvatar(kw, w, h, className, alt);
  }

  const encodedKeyword = encodeFlickrKeyword(kw);
  const src = `https://loremflickr.com/${w}/${h}/${encodedKeyword}`;
  const altText = escapeHtml(alt || kw);
  const cls = className ? ` class="${escapeHtml(className)}"` : "";
  return `<img src="${src}" width="${w}" height="${h}" alt="${altText}" loading="lazy" data-vb-kw="${escapeHtml(kw)}" data-vb-w="${w}" data-vb-h="${h}"${cls} style="max-width:100%;height:auto;border-radius:8px;">`;
}

function buildStandalonePlaceholder(keyword: string, w: number, h: number): string {
  if (isSmallIcon(w, h)) {
    return buildStreamPlaceholder(keyword, w, h);
  }
  return `<div style="width:100%;max-width:${w}px;aspect-ratio:${w}/${h};background:#e2e8f0;border-radius:8px;"></div>`;
}

/** Replace <img src="{{img:...}}"> before bare placeholders — avoids breaking src quotes. */
function replaceImgTagsWithPlaceholderSrc(
  html: string,
  build: (keyword: string, w: number, h: number, className?: string, alt?: string) => string
): string {
  return html.replace(
    IMG_WITH_PLACEHOLDER_SRC_RE,
    (_match, beforeSrc: string, keyword: string, dimensions: string | undefined, afterSrc: string) => {
      const allAttrs = `${beforeSrc} ${afterSrc}`;
      const { w, h } = parseDimensions(dimensions || DEFAULT_DIMENSIONS);
      const className = getAttr(allAttrs, "class") ?? undefined;
      const alt = getAttr(allAttrs, "alt") ?? undefined;
      return build(keyword, w, h, className, alt);
    }
  );
}

/**
 * During streaming: replace {{img:...}} with lightweight gray placeholder divs.
 */
export function replaceImageWithPlaceholders(html: string): string {
  let result = replaceImgTagsWithPlaceholderSrc(html, (keyword, w, h, className) =>
    buildStreamPlaceholder(keyword, w, h, className)
  );
  result = result.replace(PLACEHOLDER_REGEX, (_match, keyword: string, dimensions?: string) => {
    const { w, h } = parseDimensions(dimensions || DEFAULT_DIMENSIONS);
    return buildStandalonePlaceholder(keyword, w, h);
  });
  return result;
}

/**
 * Final render: keyword-aware images via loremflickr with CSS gradient fallback.
 */
export function replaceImageWithReal(html: string): string {
  let result = replaceImgTagsWithPlaceholderSrc(html, (keyword, w, h, className, alt) =>
    buildRealImage(keyword, w, h, className, alt)
  );
  result = result.replace(PLACEHOLDER_REGEX, (_match, keyword: string, dimensions?: string) => {
    const { w, h } = parseDimensions(dimensions || DEFAULT_DIMENSIONS);
    return buildRealImage(keyword, w, h);
  });
  return result;
}
