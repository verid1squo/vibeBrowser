export type ParsedInput =
  | { type: "url"; url: string; domain: string; path: string }
  | { type: "search"; query: string };

const DOMAIN_PATTERN = /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z]{2,})+/;
const HAS_PROTOCOL = /^https?:\/\//;
const DEFAULT_SEARCH_ORIGIN = "https://google.com";

/** Check if two URLs share the same hostname */
export function isSameSite(url1: string, url2: string): boolean {
  try {
    const a = new URL(url1.startsWith("http") ? url1 : `https://${url1}`);
    const b = new URL(url2.startsWith("http") ? url2 : `https://${url2}`);
    return a.hostname === b.hostname;
  } catch {
    return false;
  }
}

/** Known search engine URL patterns → query param name */
const SEARCH_ENGINE_PATTERNS: { test: (host: string, path: string) => boolean; param: string }[] = [
  { test: (h, p) => h === "google.com" && p === "/search", param: "q" },
  { test: (h, p) => h === "bing.com" && p === "/search", param: "q" },
  { test: (h, p) => h === "baidu.com" && p === "/s", param: "wd" },
];

/** If the URL is a search engine results page, extract the query. */
function extractSearchQuery(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    for (const { test, param } of SEARCH_ENGINE_PATTERNS) {
      if (test(host, parsed.pathname)) {
        return parsed.searchParams.get(param) || null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function parseInput(input: string): ParsedInput {
  const trimmed = input.trim();

  if (HAS_PROTOCOL.test(trimmed)) {
    const query = extractSearchQuery(trimmed);
    if (query) return { type: "search", query };
    return parseAsUrl(trimmed);
  }

  if (DOMAIN_PATTERN.test(trimmed) || trimmed.startsWith("localhost")) {
    return parseAsUrl(`https://${trimmed}`);
  }

  return { type: "search", query: trimmed };
}

/** Resolve a page origin from the address bar or navigation context. */
export function resolvePageBaseUrl(currentUrl: string, fallbackUrl?: string | null): URL {
  for (const candidate of [currentUrl, fallbackUrl ?? ""]) {
    if (!candidate) continue;
    const parsed = parseInput(candidate);
    if (parsed.type === "url") {
      try {
        return new URL(parsed.url);
      } catch {
        continue;
      }
    }
  }
  return new URL(DEFAULT_SEARCH_ORIGIN);
}

/** Build a same-site search URL for the given origin and query. */
export function buildSiteSearchUrl(base: URL, query: string): string {
  const trimmed = query.trim();
  if (!trimmed) return "";

  const host = base.hostname.replace(/^www\./i, "").toLowerCase();
  if (host === "baidu.com") {
    return new URL(`/s?wd=${encodeURIComponent(trimmed)}`, base).href;
  }
  return new URL(`/search?q=${encodeURIComponent(trimmed)}`, base).href;
}

/** Map toolbar / in-page search text to a navigable URL. */
export function resolveInPageSearch(
  currentUrl: string,
  query: string,
  fallbackBaseUrl?: string | null
): string {
  const trimmed = query.trim();
  if (!trimmed) return "";

  const parsed = parseInput(trimmed);
  if (parsed.type === "url") {
    return parsed.url;
  }

  const base = resolvePageBaseUrl(currentUrl, fallbackBaseUrl);
  return buildSiteSearchUrl(base, trimmed);
}

/** Normalize toolbar input to a full URL (search queries → google.com/search?q=...). */
export function normalizeNavigationTarget(input: string): string {
  const parsed = parseInput(input.trim());
  if (parsed.type === "url") return parsed.url;
  return buildSiteSearchUrl(new URL(DEFAULT_SEARCH_ORIGIN), parsed.query);
}

function parseAsUrl(urlString: string): ParsedInput & { type: "url" } {
  try {
    const parsed = new URL(urlString);
    const domain = parsed.port
      ? `${parsed.hostname}:${parsed.port}`
      : parsed.hostname;
    return {
      type: "url",
      url: urlString,
      domain,
      path: parsed.pathname || "/",
    };
  } catch {
    return {
      type: "url",
      url: urlString,
      domain: urlString.replace(/^https?:\/\//, "").split("/")[0],
      path: "/",
    };
  }
}
