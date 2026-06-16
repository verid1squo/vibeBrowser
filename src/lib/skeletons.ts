const sk = (h: number, w = "100%", extra = "") =>
  `<div class="vb-sk" style="height:${h}px;width:${w};${extra}"></div>`;

const SKELETON_SEARCH = `<div style="padding:24px;max-width:640px;margin:64px auto 0">${sk(40, "100%", "border-radius:9999px;margin-bottom:32px")}${Array(6)
  .fill(
    `<div style="margin-bottom:16px">${sk(16, "75%", "margin-bottom:8px")}${sk(12)}${sk(12, "83%")}</div>`
  )
  .join("")}</div>`;

const SKELETON_GITHUB = `<div style="display:flex;min-height:100vh"><div style="width:192px;padding:16px;flex-shrink:0">${sk(12, "75%", "margin-bottom:12px")}${sk(12, "100%", "margin-bottom:12px")}${sk(12, "66%")}</div><div style="flex:1;padding:24px">${sk(32, "33%", "margin-bottom:24px")}${sk(96, "100%", "margin-bottom:16px")}${sk(96, "100%", "margin-bottom:16px")}${sk(96)}</div></div>`;

const SKELETON_WIKIPEDIA = `<div style="display:flex;gap:24px;padding:24px"><div style="width:160px;flex-shrink:0">${sk(12, "100%", "margin-bottom:8px")}${sk(12, "83%", "margin-bottom:8px")}${sk(12, "66%")}</div><div style="flex:1">${sk(32, "66%", "margin-bottom:16px")}${sk(12, "100%", "margin-bottom:8px")}${sk(12, "100%", "margin-bottom:8px")}${sk(12, "83%")}</div></div>`;

const SKELETON_YOUTUBE = `<div style="padding:16px">${sk(32, "128px", "margin-bottom:24px")}<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">${Array(9)
  .fill(`<div>${sk(120, "100%", "aspect-ratio:16/9;margin-bottom:8px")}${sk(12, "75%")}</div>`)
  .join("")}</div></div>`;

const SKELETON_TWITTER = `<div style="display:flex;max-width:960px;margin:0 auto"><div style="width:64px;padding:8px;flex-shrink:0">${sk(32, "32px", "border-radius:9999px;margin-bottom:16px")}${sk(32, "32px", "border-radius:9999px")}</div><div style="flex:1;border-left:1px solid #f3f4f6;border-right:1px solid #f3f4f6;padding:16px">${sk(80, "100%", "margin-bottom:16px")}${sk(80, "100%", "margin-bottom:16px")}${sk(80)}</div><div style="width:192px;padding:16px;flex-shrink:0">${sk(96)}</div></div>`;

const SKELETON_REDDIT = `<div style="padding:16px;max-width:768px;margin:0 auto">${sk(32, "100%", "margin-bottom:24px")}${Array(3)
  .fill(
    `<div style="display:flex;gap:12px;margin-bottom:16px;padding:12px;border:1px solid #f3f4f6;border-radius:8px">${sk(64, "24px")}<div style="flex:1">${sk(16, "75%", "margin-bottom:8px")}${sk(12)}</div></div>`
  )
  .join("")}</div>`;

const SKELETON_GENERIC = `<div style="min-height:100vh;display:flex;flex-direction:column">${sk(48)}<div style="margin:16px">${sk(128, "100%", "border-radius:8px")}</div><div style="display:flex;gap:16px;padding:0 16px;flex:1">${sk(160, "50%")}${sk(160, "50%")}</div>${sk(32, "100%", "margin-top:16px")}</div>`;

type SkeletonMatcher = {
  test: (host: string) => boolean;
  html: string;
};

const SKELETON_MATCHERS: SkeletonMatcher[] = [
  {
    test: (h) => ["google.com", "baidu.com", "bing.com"].includes(h),
    html: SKELETON_SEARCH,
  },
  {
    test: (h) => h === "github.com",
    html: SKELETON_GITHUB,
  },
  {
    test: (h) => h.endsWith(".wikipedia.org") || h === "wikipedia.org",
    html: SKELETON_WIKIPEDIA,
  },
  {
    test: (h) => h === "youtube.com" || h === "youtu.be",
    html: SKELETON_YOUTUBE,
  },
  {
    test: (h) => h === "twitter.com" || h === "x.com",
    html: SKELETON_TWITTER,
  },
  {
    test: (h) => h.endsWith(".reddit.com") || h === "reddit.com",
    html: SKELETON_REDDIT,
  },
];

export function normalizeHost(url: string): string {
  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
    return parsed.hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    const stripped = url.replace(/^https?:\/\//, "").split("/")[0];
    return stripped.replace(/^www\./i, "").toLowerCase();
  }
}

export function getSkeletonForUrl(url: string): string {
  const host = normalizeHost(url);

  if (!host) return SKELETON_GENERIC;

  for (const { test, html } of SKELETON_MATCHERS) {
    if (test(host)) return html;
  }

  return SKELETON_GENERIC;
}

export const SKELETONS = {
  search: SKELETON_SEARCH,
  github: SKELETON_GITHUB,
  wikipedia: SKELETON_WIKIPEDIA,
  youtube: SKELETON_YOUTUBE,
  twitter: SKELETON_TWITTER,
  reddit: SKELETON_REDDIT,
  generic: SKELETON_GENERIC,
} as const;
