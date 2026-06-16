import { extractTitle, extractSummary } from "../context";

describe("extractTitle", () => {
  it("extracts title from <title> tag", () => {
    const html = "<html><head><title>GitHub - Where the world builds</title></head></html>";
    expect(extractTitle(html)).toBe("GitHub - Where the world builds");
  });

  it("extracts title from first <h1>", () => {
    const html = "<html><body><h1>Welcome to React</h1></body></html>";
    expect(extractTitle(html)).toBe("Welcome to React");
  });

  it("returns empty string when no title found", () => {
    const html = "<html><body><p>Just a paragraph</p></body></html>";
    expect(extractTitle(html)).toBe("");
  });

  it("extracts title from <h1> with nested elements", () => {
    const html = '<h1><span class="text-blue-600">GitHub</span> - Code Hosting</h1>';
    expect(extractTitle(html)).toBe("GitHub - Code Hosting");
  });

  it("extracts title from <title> with nested elements", () => {
    const html = "<html><head><title><span>My Site</span> | Home</title></head></html>";
    expect(extractTitle(html)).toBe("My Site | Home");
  });
});

describe("extractSummary", () => {
  it("extracts text content up to 200 chars", () => {
    const html = "<html><body><p>Hello world this is a test.</p><p>More content here.</p></body></html>";
    const summary = extractSummary(html);
    expect(summary.length).toBeLessThanOrEqual(200);
    expect(summary).toContain("Hello world");
  });

  it("strips HTML tags", () => {
    const html = "<p><strong>Bold</strong> and <em>italic</em></p>";
    const summary = extractSummary(html);
    expect(summary).not.toContain("<");
    expect(summary).toContain("Bold");
    expect(summary).toContain("italic");
  });

  it("returns empty string for empty HTML", () => {
    expect(extractSummary("")).toBe("");
  });
});
