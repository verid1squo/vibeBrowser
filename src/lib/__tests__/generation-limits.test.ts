import { resolveMaxOutputTokens, MAX_TOKENS_COMPACT, MAX_TOKENS_FULL } from "../generation-limits";

describe("resolveMaxOutputTokens", () => {
  it("uses compact limit for template fill", () => {
    expect(
      resolveMaxOutputTokens({ useTemplate: true, sameSite: false, isSearch: false })
    ).toBe(MAX_TOKENS_COMPACT);
  });

  it("uses compact limit for same-site navigation", () => {
    expect(
      resolveMaxOutputTokens({ useTemplate: false, sameSite: true, isSearch: false })
    ).toBe(MAX_TOKENS_COMPACT);
  });

  it("uses compact limit for search", () => {
    expect(
      resolveMaxOutputTokens({ useTemplate: false, sameSite: false, isSearch: true })
    ).toBe(MAX_TOKENS_COMPACT);
  });

  it("uses full limit for first visit to unknown domains", () => {
    expect(
      resolveMaxOutputTokens({ useTemplate: false, sameSite: false, isSearch: false })
    ).toBe(MAX_TOKENS_FULL);
  });
});
