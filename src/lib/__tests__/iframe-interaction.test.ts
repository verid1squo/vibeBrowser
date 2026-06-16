import {
  normalizeNavigationTarget,
  resolveInPageSearch,
  resolvePageBaseUrl,
  buildSiteSearchUrl,
} from "../url-parser";

describe("resolveInPageSearch", () => {
  it("builds full search URL on search engine sites", () => {
    expect(resolveInPageSearch("https://google.com", "react hooks")).toBe(
      "https://google.com/search?q=react%20hooks"
    );
    expect(resolveInPageSearch("https://baidu.com", "人工智能")).toBe(
      "https://baidu.com/s?wd=%E4%BA%BA%E5%B7%A5%E6%99%BA%E8%83%BD"
    );
  });

  it("builds same-site search URL on other domains", () => {
    expect(resolveInPageSearch("https://github.com", "vscode")).toBe(
      "https://github.com/search?q=vscode"
    );
    expect(resolveInPageSearch("github.com", "vscode")).toBe(
      "https://github.com/search?q=vscode"
    );
  });

  it("uses fallback origin when address bar holds a search query", () => {
    expect(
      resolveInPageSearch("react hooks", "vscode", "https://github.com")
    ).toBe("https://github.com/search?q=vscode");
  });

  it("passes through URL-like input", () => {
    expect(resolveInPageSearch("https://google.com", "github.com")).toBe(
      "https://github.com"
    );
  });

  it("returns empty for blank query", () => {
    expect(resolveInPageSearch("https://google.com", "   ")).toBe("");
  });
});

describe("normalizeNavigationTarget", () => {
  it("wraps toolbar search queries in google search URL", () => {
    expect(normalizeNavigationTarget("react hooks")).toBe(
      "https://google.com/search?q=react%20hooks"
    );
  });

  it("passes through URLs", () => {
    expect(normalizeNavigationTarget("github.com")).toBe("https://github.com");
  });
});

describe("resolvePageBaseUrl", () => {
  it("falls back to context source URL", () => {
    const base = resolvePageBaseUrl("some random query", "https://github.com");
    expect(base.hostname).toBe("github.com");
  });
});

describe("buildSiteSearchUrl", () => {
  it("encodes query parameters", () => {
    expect(buildSiteSearchUrl(new URL("https://github.com"), "a+b")).toBe(
      "https://github.com/search?q=a%2Bb"
    );
  });
});
