/**
 * Inline base styles for the content iframe.
 * Must work before Tailwind CDN loads — LLM pages use utility classes on SVGs/icons.
 */
export const IFRAME_BASE_CSS = `
  body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.5; margin: 0; padding: 0; }
  #vb-root { overflow-x: hidden; min-height: 100%; }
  * { box-sizing: border-box; }
  img { max-width: 100%; height: auto; display: block; }
  img:not([width]):not([height]) { max-height: 80vh; }

  /* Default: cap bare SVGs (logos/icons) before Tailwind loads */
  svg {
    display: inline-block;
    vertical-align: middle;
    max-width: 100%;
    flex-shrink: 0;
  }
  svg:not([width]):not([height]) {
    width: 2.5rem;
    height: 2.5rem;
  }

  /* Mirror common Tailwind size utilities for SVG without width/height attrs */
  svg[class*="w-full"], svg[class*="w-screen"] { width: 100% !important; height: auto !important; max-width: 100% !important; }
  svg[class*="w-64"]:not([width]) { width: 16rem; height: auto; max-width: 100%; }
  svg[class*="w-48"]:not([width]) { width: 12rem; height: auto; max-width: 100%; }
  svg[class*="w-32"]:not([width]) { width: 8rem; height: auto; max-width: 100%; }
  svg[class*="w-24"]:not([width]) { width: 6rem; height: auto; max-width: 100%; }
  svg[class*="w-16"]:not([width]) { width: 4rem; height: auto; max-width: 100%; }
  svg[class*="w-12"]:not([width]) { width: 3rem; height: auto; max-width: 100%; }
  svg[class*="w-10"]:not([width]) { width: 2.5rem; height: 2.5rem; }
  svg[class*="w-8"]:not([width]) { width: 2rem; height: 2rem; }
  svg[class*="h-16"]:not([height]) { height: 4rem; width: auto; }
  svg[class*="h-12"]:not([height]) { height: 3rem; width: auto; }
  svg[class*="h-10"]:not([height]) { height: 2.5rem; width: auto; }
  svg[class*="h-8"]:not([height]) { height: 2rem; width: auto; }

  /* Skeleton blocks — no Tailwind dependency */
  @keyframes vb-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
  .vb-sk {
    background: #e2e8f0;
    border-radius: 6px;
    animation: vb-pulse 1.5s ease-in-out infinite;
  }
`;

export const IFRAME_TEMPLATE = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${IFRAME_BASE_CSS}</style>
<link href="/tailwind.min.css" rel="stylesheet"
      onerror="this.href='https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css'">
</head>
<body><div id="vb-root"></div></body>
</html>`;
