import type { PageContext } from "@/types";
import { getPageTemplate } from "./page-templates";
import { resolveMaxOutputTokens } from "./generation-limits";

interface UrlPromptInput {
  type: "url";
  url: string;
  domain: string;
  path: string;
  context: PageContext | null;
  isSameSite?: boolean;
}

interface SearchPromptInput {
  type: "search";
  query: string;
  context: PageContext | null;
}

type PromptInput = UrlPromptInput | SearchPromptInput;

export interface PromptResult {
  system: string;
  user: string;
  useTemplate: boolean;
  maxOutputTokens: number;
}

const OUTPUT_ORDER_RULE = `Output order (above-the-fold first):
1. Hero / primary visible content area first — what the user sees without scrolling
2. Main content body
3. Navigation chrome (if not already in template)
4. Sidebar / secondary columns
5. Footer last

Stream the most important visible content as early as possible.`;

const SYSTEM_PROMPT = `You are a HTML rendering engine. You receive a URL and output the page body HTML. All content is generated from memory — you have no internet access, so everything you produce is a plausible reconstruction, not a copy.

CRITICAL: Your entire response must be raw HTML. No explanations, no markdown, no code fences, no comments, no questions. Never refuse or ask for clarification.

Content style:
- Generate content that FEELS real at first glance but is entirely made up. The tone is deadpan — present everything matter-of-factly, as if it's completely normal.
- Names, numbers, dates, descriptions should all be fabricated but believable.
- Do NOT try to be funny. Do NOT use obvious jokes or puns.

Output rules:
- Raw HTML only (body innerHTML). No <!DOCTYPE>, <html>, <head>, <body>, <style>, <script>.
- Tailwind CSS classes for styling. No inline styles.
- Images: {{img:keyword:WxH}} placeholder (e.g. {{img:cat:400x300}}).
- SVG icons/logos: always include explicit width and height attributes (e.g. width="40" height="40").
- Links: realistic href values.
- Language: infer from domain (baidu.com→Chinese, google.co.jp→Japanese).
- Keep markup compact.

${OUTPUT_ORDER_RULE}

Your first character of output must be "<".`;

const TEMPLATE_SYSTEM_PROMPT = `You are a HTML slot filler. You receive a page URL and a pre-built HTML template with {{SLOT:name}} markers.

CRITICAL: Output the COMPLETE template with every {{SLOT:...}} replaced by fabricated HTML. Copy all static markup EXACTLY — do not restructure, omit, or reorder wrapper elements.

Rules:
- Replace ONLY {{SLOT:name}} markers with Tailwind-styled HTML fragments.
- Do NOT leave any {{SLOT:...}} in output.
- Images: use standalone {{img:keyword:WxH}} OR <img src="{{img:keyword:WxH}}" alt="..." class="..."> — never put {{img:...}} outside src.
- Search bars: use <form action="/search" method="get"><input name="q" type="search" placeholder="..."></form> — never readonly or disabled.
- Links: every repo name, result title, and nav item must be a clickable <a href="...">.
- SVG: explicit width/height attributes.
- Language: infer from domain.
- Keep slot content concise — 2-6 elements per slot unless the slot is a list/grid.
- Inside each slot: put the most visible/important content first.

${OUTPUT_ORDER_RULE}

No markdown, no code fences. First character must be "<".`;

export function buildPrompt(input: PromptInput): PromptResult {
  if (input.type === "search") {
    const template = getPageTemplate("google.com");
    const useTemplate = !!template;
    return {
      system: useTemplate ? TEMPLATE_SYSTEM_PROMPT : SYSTEM_PROMPT,
      user: useTemplate
        ? buildTemplateUserPrompt(
            {
              type: "url",
              url: `search:${input.query}`,
              domain: "google.com",
              path: `/search?q=${encodeURIComponent(input.query)}`,
              context: input.context,
            },
            template!,
            `Language: match the search query language. Query: "${input.query}"`
          )
        : buildSearchUserPrompt(input.query),
      useTemplate,
      maxOutputTokens: resolveMaxOutputTokens({
        useTemplate,
        sameSite: false,
        isSearch: true,
      }),
    };
  }

  const template = getPageTemplate(input.domain);
  const useTemplate = !!template && !input.isSameSite;
  const sameSite = !!input.isSameSite;

  if (useTemplate && template) {
    return {
      system: TEMPLATE_SYSTEM_PROMPT,
      user: buildTemplateUserPrompt(input, template),
      useTemplate: true,
      maxOutputTokens: resolveMaxOutputTokens({
        useTemplate: true,
        sameSite,
        isSearch: false,
      }),
    };
  }

  return {
    system: SYSTEM_PROMPT,
    user: buildUrlUserPrompt(input),
    useTemplate: false,
    maxOutputTokens: resolveMaxOutputTokens({
      useTemplate: false,
      sameSite,
      isSearch: false,
    }),
  };
}

const TEMPLATE_DOMAIN_HINTS: Record<string, string> = {
  github: `GitHub slot hints:
- hero: dashboard title or repo/org heading for the path
- content: trending repos, activity feed, or repo detail — EVERY repo name as <a href="/owner/repo" class="text-blue-600 hover:underline">owner/repo</a>
- activity lines: <img src="{{img:orgname:32x32}}" class="w-8 h-8 rounded-full" alt="orgname"> then linked repo name
- footer: © GitHub, Terms, Privacy links`,
};

function buildTemplateUserPrompt(
  input: UrlPromptInput,
  template: { id?: string; slots: string[]; html: string },
  extraHint?: string
): string {
  let prompt = `Fill the template for: ${input.url}\nDomain: ${input.domain}\nPath: ${input.path}\n`;
  prompt += `\nSlots: ${template.slots.join(", ")}\n`;
  prompt += `\nReplace each {{SLOT:name}} with concise fabricated content appropriate for this URL.\n`;

  const domainHint = template.id ? TEMPLATE_DOMAIN_HINTS[template.id] : undefined;
  if (domainHint) {
    prompt += `\n${domainHint}\n`;
  }

  if (extraHint) {
    prompt += `\n${extraHint}\n`;
  }

  if (input.context) {
    prompt += `\nUser clicked "${input.context.clickedText}" from "${input.context.sourceTitle}".\n`;
    prompt += `Context: ${input.context.sourceSummary}\n`;
  }

  prompt += `\n--- TEMPLATE (copy exactly, fill slots only) ---\n${template.html}\n--- END TEMPLATE ---`;
  return prompt;
}

function buildUrlUserPrompt(input: UrlPromptInput): string {
  let prompt = `${input.url} (domain: ${input.domain}, path: ${input.path})`;

  if (input.context && input.isSameSite) {
    prompt += `\n\n[SAME-SITE NAV] User is still on ${input.domain}.`;
    prompt += `\nFrom page: "${input.context.sourceTitle}"`;
    prompt += `\nClicked: "${input.context.clickedText}"`;
    prompt += `\nPrevious page context: ${input.context.sourceSummary}`;
    prompt += `\nIMPORTANT: Keep the same site layout, nav bar, color scheme, and footer. Only change the main content area to match the new path. Reuse the same nav structure and style. Output hero/primary content first, footer last.`;
  } else if (input.context) {
    prompt += `\nFrom: ${input.context.sourceUrl} "${input.context.sourceTitle}"`;
    prompt += `\nClicked: "${input.context.clickedText}"`;
  }

  return prompt;
}

function buildSearchUserPrompt(query: string): string {
  return `Search results page for: "${query}"
Show a search bar with the query and 6-8 results with title, URL, description. Each result is a clickable link. Output results first, footer last.
Language: match the query language — if the query is in Chinese, results must be in Chinese; if Spanish, in Spanish; etc.`;
}
