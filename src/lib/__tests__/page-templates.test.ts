import { getPageTemplate } from "../page-templates";

describe("getPageTemplate", () => {
  it("returns github template", () => {
    const t = getPageTemplate("https://github.com/facebook/react");
    expect(t?.id).toBe("github");
    expect(t?.slots).toContain("hero");
    expect(t?.html).toContain("{{SLOT:content}}");
  });

  it("returns search template for google", () => {
    const t = getPageTemplate("google.com");
    expect(t?.id).toBe("search");
    expect(t?.html).toContain("{{SLOT:results}}");
  });

  it("returns wikipedia template for subdomains", () => {
    const t = getPageTemplate("https://en.wikipedia.org/wiki/React");
    expect(t?.id).toBe("wikipedia");
  });

  it("returns null for unknown domains", () => {
    expect(getPageTemplate("https://example-unknown.test")).toBeNull();
  });

  it("templates contain only valid slot markers", () => {
    for (const host of ["github.com", "google.com", "reddit.com", "youtube.com", "x.com"]) {
      const t = getPageTemplate(host);
      expect(t).not.toBeNull();
      for (const slot of t!.slots) {
        expect(t!.html).toContain(`{{SLOT:${slot}}}`);
      }
    }
  });
});
