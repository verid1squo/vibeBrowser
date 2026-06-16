const TITLE_TAG_REGEX = /<title[^>]*>([\s\S]*?)<\/title>/i;
const H1_TAG_REGEX = /<h1[^>]*>([\s\S]*?)<\/h1>/i;
const HTML_TAG_REGEX = /<[^>]+>/g;
const WHITESPACE_REGEX = /\s+/g;

const MAX_SUMMARY_LENGTH = 200;

function stripTags(html: string): string {
  return html.replace(HTML_TAG_REGEX, "").replace(WHITESPACE_REGEX, " ").trim();
}

export function extractTitle(html: string): string {
  const titleMatch = html.match(TITLE_TAG_REGEX);
  if (titleMatch) return stripTags(titleMatch[1]);

  const h1Match = html.match(H1_TAG_REGEX);
  if (h1Match) return stripTags(h1Match[1]);

  return "";
}

export function extractSummary(html: string): string {
  if (!html) return "";

  const textContent = stripTags(html);
  if (textContent.length <= MAX_SUMMARY_LENGTH) return textContent;
  return textContent.slice(0, MAX_SUMMARY_LENGTH);
}
