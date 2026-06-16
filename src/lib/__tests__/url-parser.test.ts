import { parseInput, type ParsedInput } from "../url-parser";

describe("parseInput", () => {
  it("parses a full URL with protocol", () => {
    const result = parseInput("https://github.com/facebook/react");
    expect(result).toEqual<ParsedInput>({
      type: "url",
      url: "https://github.com/facebook/react",
      domain: "github.com",
      path: "/facebook/react",
    });
  });

  it("adds https:// when protocol is missing", () => {
    const result = parseInput("github.com/facebook/react");
    expect(result).toEqual<ParsedInput>({
      type: "url",
      url: "https://github.com/facebook/react",
      domain: "github.com",
      path: "/facebook/react",
    });
  });

  it("detects plain text as search query", () => {
    const result = parseInput("how to cook pasta");
    expect(result).toEqual<ParsedInput>({
      type: "search",
      query: "how to cook pasta",
    });
  });

  it("detects domain-like input without path", () => {
    const result = parseInput("google.com");
    expect(result).toEqual<ParsedInput>({
      type: "url",
      url: "https://google.com",
      domain: "google.com",
      path: "/",
    });
  });

  it("handles URL with port", () => {
    const result = parseInput("localhost:3000/test");
    expect(result).toEqual<ParsedInput>({
      type: "url",
      url: "https://localhost:3000/test",
      domain: "localhost:3000",
      path: "/test",
    });
  });

  it("extracts search query from Google search URL", () => {
    const result = parseInput("https://google.com/search?q=%E6%9B%BC%E8%81%94");
    expect(result).toEqual<ParsedInput>({
      type: "search",
      query: "曼联",
    });
  });

  it("extracts search query from Baidu search URL", () => {
    const result = parseInput("https://www.baidu.com/s?wd=天气");
    expect(result).toEqual<ParsedInput>({
      type: "search",
      query: "天气",
    });
  });

  it("extracts search query from Bing search URL", () => {
    const result = parseInput("https://bing.com/search?q=hello+world");
    expect(result).toEqual<ParsedInput>({
      type: "search",
      query: "hello world",
    });
  });

  it("treats Google homepage as URL, not search", () => {
    const result = parseInput("https://google.com");
    expect(result).toEqual<ParsedInput>({
      type: "url",
      url: "https://google.com",
      domain: "google.com",
      path: "/",
    });
  });
});
