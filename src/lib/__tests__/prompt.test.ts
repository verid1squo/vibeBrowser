import { buildPrompt } from "../prompt";
import { MAX_TOKENS_COMPACT, MAX_TOKENS_FULL } from "../generation-limits";

describe("buildPrompt", () => {
  it("builds a template-fill prompt for github.com", () => {
    const result = buildPrompt({
      type: "url",
      url: "https://github.com",
      domain: "github.com",
      path: "/",
      context: null,
    });
    expect(result.useTemplate).toBe(true);
    expect(result.system).toContain("slot filler");
    expect(result.user).toContain("{{SLOT:hero}}");
    expect(result.user).toContain("TEMPLATE");
    expect(result.user).toContain("owner/repo");
    expect(result.maxOutputTokens).toBe(MAX_TOKENS_COMPACT);
  });

  it("uses full generation for unknown domains", () => {
    const result = buildPrompt({
      type: "url",
      url: "https://example-unknown.test",
      domain: "example-unknown.test",
      path: "/",
      context: null,
    });
    expect(result.useTemplate).toBe(false);
    expect(result.maxOutputTokens).toBe(MAX_TOKENS_FULL);
  });

  it("uses compact tokens for same-site navigation without template mode", () => {
    const result = buildPrompt({
      type: "url",
      url: "https://github.com/facebook/react",
      domain: "github.com",
      path: "/facebook/react",
      isSameSite: true,
      context: {
        sourceUrl: "https://github.com",
        sourceTitle: "GitHub",
        sourceSummary: "GitHub is where the world builds software",
        clickedText: "facebook/react",
      },
    });
    expect(result.useTemplate).toBe(false);
    expect(result.user).toContain("SAME-SITE NAV");
    expect(result.user).toContain("hero/primary content first");
    expect(result.maxOutputTokens).toBe(MAX_TOKENS_COMPACT);
  });

  it("includes above-the-fold ordering in system prompt", () => {
    const result = buildPrompt({
      type: "url",
      url: "https://example-unknown.test",
      domain: "example-unknown.test",
      path: "/",
      context: null,
    });
    expect(result.system).toContain("above-the-fold");
    expect(result.system).toContain("Footer last");
  });

  it("builds a template search prompt", () => {
    const result = buildPrompt({
      type: "search",
      query: "how to cook pasta",
      context: null,
    });
    expect(result.useTemplate).toBe(true);
    expect(result.user).toContain("how to cook pasta");
    expect(result.user).toContain("{{SLOT:results}}");
    expect(result.maxOutputTokens).toBe(MAX_TOKENS_COMPACT);
  });
});
