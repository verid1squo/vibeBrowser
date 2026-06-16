import {
  extractRenderableFragment,
  isStreamDisplayReady,
  shouldAcceptStreamUpdate,
} from "../stream-html";

describe("extractRenderableFragment", () => {
  it("returns empty while document shell has no body yet", () => {
    const raw = "<!DOCTYPE html><html><head><title>Test</title>";
    expect(extractRenderableFragment(raw)).toBe("");
  });

  it("extracts body inner content when body is open", () => {
    const raw = "<!DOCTYPE html><html><body><h1>Hello</h1>";
    expect(extractRenderableFragment(raw)).toContain("<h1>Hello</h1>");
    expect(extractRenderableFragment(raw)).not.toContain("<body");
  });

  it("returns fragment output without document wrapper", () => {
    const raw = "<div><p>" + "content ".repeat(20) + "</p></div>";
    expect(extractRenderableFragment(raw)).toContain("<div>");
  });
});

describe("isStreamDisplayReady", () => {
  it("is false for incomplete shell", () => {
    expect(isStreamDisplayReady("<!DOCTYPE html><html><head>")).toBe(false);
  });

  it("is true once body content exists", () => {
    expect(isStreamDisplayReady("<html><body><p>hi</p>")).toBe(true);
  });
});

describe("shouldAcceptStreamUpdate", () => {
  it("rejects shorter snapshots", () => {
    const prev = "<div>" + "x".repeat(200) + "</div>";
    const next = "<div>short</div>";
    expect(shouldAcceptStreamUpdate(prev, next)).toBe(false);
  });

  it("accepts growing snapshots", () => {
    const prev = "<div>hello</div>";
    const next = "<div>hello world</div>";
    expect(shouldAcceptStreamUpdate(prev, next)).toBe(true);
  });
});

describe("sanitizeLlmHtml integration", () => {
  it("strips preamble before extracting body", () => {
    const raw = "Sure!\n```html\n<html><body><p>ok</p></body></html>\n```";
    expect(extractRenderableFragment(raw)).toContain("<p>ok</p>");
  });
});
