import { isAllowedBaseUrl } from "../validate-url";

describe("isAllowedBaseUrl", () => {
  it("allows standard HTTPS API URLs", () => {
    expect(isAllowedBaseUrl("https://api.openai.com/v1")).toBe(true);
    expect(isAllowedBaseUrl("https://api.minimaxi.com/v1")).toBe(true);
    expect(isAllowedBaseUrl("https://api.deepseek.com/v1")).toBe(true);
  });

  it("allows localhost for Ollama", () => {
    expect(isAllowedBaseUrl("http://localhost:11434/v1")).toBe(true);
    expect(isAllowedBaseUrl("http://127.0.0.1:11434/v1")).toBe(true);
  });

  it("blocks cloud metadata endpoints", () => {
    expect(isAllowedBaseUrl("http://169.254.169.254/latest/meta-data/")).toBe(false);
    expect(isAllowedBaseUrl("http://metadata.google.internal/")).toBe(false);
  });

  it("blocks private IP ranges", () => {
    expect(isAllowedBaseUrl("http://10.0.0.1/v1")).toBe(false);
    expect(isAllowedBaseUrl("http://172.16.0.1/v1")).toBe(false);
    expect(isAllowedBaseUrl("http://192.168.1.1/v1")).toBe(false);
    expect(isAllowedBaseUrl("http://0.0.0.0/v1")).toBe(false);
  });

  it("blocks non-HTTP schemes", () => {
    expect(isAllowedBaseUrl("ftp://evil.com")).toBe(false);
    expect(isAllowedBaseUrl("file:///etc/passwd")).toBe(false);
  });

  it("allows HTTP for localhost only", () => {
    expect(isAllowedBaseUrl("http://api.openai.com/v1")).toBe(false);
  });

  it("returns true for empty/undefined (provider default will be used)", () => {
    expect(isAllowedBaseUrl("")).toBe(true);
    expect(isAllowedBaseUrl(undefined)).toBe(true);
  });
});
