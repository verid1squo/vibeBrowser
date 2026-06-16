import {
  replaceImageWithPlaceholders,
  replaceImageWithReal,
  sanitizeLlmHtml,
  buildImageFallbackHtml,
  keywordHues,
} from "../image-replacer";

describe("replaceImageWithPlaceholders", () => {
  it("replaces placeholder with a div", () => {
    const html = "{{img:mountain:800x600}}";
    const result = replaceImageWithPlaceholders(html);
    expect(result).toContain("aspect-ratio:800/600");
    expect(result).toContain("max-width:800px");
    expect(result).toContain("<div");
  });

  it("leaves HTML without placeholders unchanged", () => {
    const html = "<p>Hello world</p>";
    expect(replaceImageWithPlaceholders(html)).toBe(html);
  });

  it("replaces img src placeholder without breaking attributes", () => {
    const html =
      '<img src="{{img:microsoft:32x32}}" class="w-8 h-8 rounded-full" alt="Microsoft"> activity';
    const result = replaceImageWithPlaceholders(html);
    expect(result).not.toContain("{{img:");
    expect(result).not.toContain('" class="');
    expect(result).toContain('class="w-8 h-8 rounded-full"');
    expect(result).toContain("activity");
  });
});

describe("replaceImageWithReal", () => {
  it("replaces placeholder with loremflickr img and data attributes", () => {
    const html = "{{img:mountain:800x600}}";
    const result = replaceImageWithReal(html);
    expect(result).toContain("loremflickr.com/800/600/mountain");
    expect(result).toContain('width="800"');
    expect(result).toContain('height="600"');
    expect(result).toContain('loading="lazy"');
    expect(result).toContain('data-vb-kw="mountain"');
    expect(result).not.toContain("onerror=");
  });

  it("encodes multi-word keywords for loremflickr", () => {
    const html = "{{img:red sports car:600x400}}";
    const result = replaceImageWithReal(html);
    expect(result).toContain("loremflickr.com/600/400/");
    expect(result).toContain("red");
    expect(result).toContain("sports");
    expect(result).toContain("car");
  });

  it("produces well-formed img tags for hyphenated keywords", () => {
    const html = "{{img:cat-logo:400x300}}";
    const result = replaceImageWithReal(html);
    expect(result).toMatch(
      /^<img src="https:\/\/loremflickr\.com\/400\/300\/cat-logo" width="400" height="300" alt="cat-logo" loading="lazy" data-vb-kw="cat-logo" data-vb-w="400" data-vb-h="300" style="max-width:100%;height:auto;border-radius:8px;">$/
    );
    expect(result).not.toContain("onerror");
  });

  it("escapes apostrophes in keyword attributes", () => {
    const html = "{{img:McDonald's:400x300}}";
    const result = replaceImageWithReal(html);
    expect(result).toContain("data-vb-kw=\"McDonald&#39;s\"");
    expect(result).not.toContain("onerror='");
  });

  it("uses default dimensions when not specified", () => {
    const html = "{{img:sunset}}";
    const result = replaceImageWithReal(html);
    expect(result).toContain('width="800"');
    expect(result).toContain('height="600"');
  });

  it("leaves HTML without placeholders unchanged", () => {
    const html = "<p>Hello world</p>";
    expect(replaceImageWithReal(html)).toBe(html);
  });

  it("replaces img src placeholder with avatar letter for small icons", () => {
    const html =
      '<img src="{{img:microsoft:32x32}}" class="w-8 h-8 rounded-full" alt="Microsoft"> released vscode';
    const result = replaceImageWithReal(html);
    expect(result).not.toContain("{{img:");
    expect(result).not.toContain('" class="');
    expect(result).toContain('class="w-8 h-8 rounded-full"');
    expect(result).toContain(">M</div>");
    expect(result).toContain("released vscode");
    expect(result).not.toContain("loremflickr");
  });
});

describe("buildImageFallbackHtml", () => {
  it("renders deterministic gradient hues per keyword", () => {
    const hues1 = keywordHues("cat");
    const hues2 = keywordHues("cat");
    expect(hues1).toEqual(hues2);

    const html = buildImageFallbackHtml("cat", 400, 300);
    expect(html).toContain(`hsl(${hues1.hue},70%,60%)`);
    expect(html).toContain("cat");
  });
});

describe("sanitizeLlmHtml", () => {
  it("strips code fences", () => {
    const raw = "```html\n<div>hello</div>\n```";
    expect(sanitizeLlmHtml(raw)).toContain("<div>hello</div>");
  });

  it("strips preamble text before first tag", () => {
    const raw = "Here is the HTML:\n<div>content</div>";
    expect(sanitizeLlmHtml(raw)).toBe("<div>content</div>");
  });

  it("strips <script> tags", () => {
    const raw = '<div>hello</div><script>alert("xss")</script><p>world</p>';
    const result = sanitizeLlmHtml(raw);
    expect(result).not.toContain("<script");
    expect(result).toContain("<div>hello</div>");
    expect(result).toContain("<p>world</p>");
  });

  it("strips <meta http-equiv=refresh> tags", () => {
    const raw = '<meta http-equiv="refresh" content="0;url=http://evil.com"><div>ok</div>';
    const result = sanitizeLlmHtml(raw);
    expect(result).not.toContain("meta");
    expect(result).toContain("<div>ok</div>");
  });

  it("strips <link> tags", () => {
    const raw = '<link rel="stylesheet" href="http://evil.com/spy.css"><div>ok</div>';
    const result = sanitizeLlmHtml(raw);
    expect(result).not.toContain("<link");
    expect(result).toContain("<div>ok</div>");
  });

  it("strips event handler attributes", () => {
    const raw = '<img src="x" onerror="alert(1)"><div onclick="alert(2)">click</div>';
    const result = sanitizeLlmHtml(raw);
    expect(result).not.toContain("onerror");
    expect(result).not.toContain("onclick");
    expect(result).toContain("<div");
    expect(result).toContain("click</div>");
  });

  it("strips style tags with url() expressions", () => {
    const raw = '<style>body { background: url("http://evil.com/track") }</style><div>ok</div>';
    const result = sanitizeLlmHtml(raw);
    expect(result).not.toContain("evil.com");
    expect(result).toContain("<div>ok</div>");
  });

  it("preserves safe style tags", () => {
    const raw = "<style>body { color: red; margin: 0; }</style><div>ok</div>";
    const result = sanitizeLlmHtml(raw);
    expect(result).toContain("<style>");
    expect(result).toContain("color: red");
  });
});
