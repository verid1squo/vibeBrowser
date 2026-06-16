const PRIVATE_IP_PATTERNS = [
  /^10\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\.0\.0\.0/,
  /^127\./,
];

const BLOCKED_HOSTNAMES = [
  "metadata.google.internal",
  "metadata.internal",
];

export function isAllowedBaseUrl(url: string | undefined): boolean {
  if (!url || !url.trim()) return true;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return false;
  }

  const hostname = parsed.hostname.toLowerCase();

  const isLocalhost = hostname === "localhost" || hostname === "127.0.0.1";
  if (parsed.protocol === "http:" && !isLocalhost) {
    return false;
  }

  if (BLOCKED_HOSTNAMES.includes(hostname)) {
    return false;
  }

  if (/^\d+\.\d+\.\d+\.\d+$/.test(hostname) && !isLocalhost) {
    if (PRIVATE_IP_PATTERNS.some((pattern) => pattern.test(hostname))) {
      return false;
    }
  }

  return true;
}
