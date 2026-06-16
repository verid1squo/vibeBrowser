import { getSkeletonForUrl, normalizeHost, SKELETONS } from "../skeletons";

describe("normalizeHost", () => {
  it("strips protocol and www", () => {
    expect(normalizeHost("https://www.github.com/foo")).toBe("github.com");
  });
});

describe("getSkeletonForUrl", () => {
  it("returns search skeleton for google.com", () => {
    expect(getSkeletonForUrl("https://google.com")).toBe(SKELETONS.search);
  });

  it("returns search skeleton for baidu.com", () => {
    expect(getSkeletonForUrl("baidu.com")).toBe(SKELETONS.search);
  });

  it("returns github skeleton", () => {
    expect(getSkeletonForUrl("https://github.com/facebook/react")).toBe(SKELETONS.github);
  });

  it("returns wikipedia skeleton for subdomains", () => {
    expect(getSkeletonForUrl("https://en.wikipedia.org/wiki/React")).toBe(
      SKELETONS.wikipedia
    );
  });

  it("returns youtube skeleton", () => {
    expect(getSkeletonForUrl("youtube.com/watch?v=1")).toBe(SKELETONS.youtube);
  });

  it("returns twitter skeleton for x.com", () => {
    expect(getSkeletonForUrl("https://x.com/home")).toBe(SKELETONS.twitter);
  });

  it("returns reddit skeleton for subdomains", () => {
    expect(getSkeletonForUrl("https://old.reddit.com/r/webdev")).toBe(SKELETONS.reddit);
  });

  it("always returns fallback for unknown domains", () => {
    expect(getSkeletonForUrl("https://example-unknown.test")).toBe(SKELETONS.generic);
  });

  it("returns valid HTML fragments for all skeletons", () => {
    for (const html of Object.values(SKELETONS)) {
      expect(html.startsWith("<")).toBe(true);
      expect(html.includes("vb-sk")).toBe(true);
      expect(html.length).toBeLessThan(4000);
    }
  });
});
