import { resolveInPageSearch, resolvePageBaseUrl } from "./url-parser";
import type { PageContext } from "@/types";

export { resolveInPageSearch } from "./url-parser";

const SEARCH_INPUT_SELECTOR =
  'input[type="search"], input[type="text"], input:not([type]), textarea';

/** Remove readonly/disabled so generated search bars are usable. */
export function enableInteractiveInputs(root: ParentNode): void {
  root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(SEARCH_INPUT_SELECTOR).forEach(
    (el) => {
      if (el.tagName === "INPUT") {
        const type = (el as HTMLInputElement).type?.toLowerCase() || "text";
        if (!["text", "search", ""].includes(type)) return;
      }
      el.removeAttribute("readonly");
      el.removeAttribute("disabled");
    }
  );
}

function extractSearchQuery(form: HTMLFormElement): string {
  const named =
    form.querySelector<HTMLInputElement>('input[name="q"]') ||
    form.querySelector<HTMLInputElement>('input[name="query"]') ||
    form.querySelector<HTMLInputElement>('input[name="search"]') ||
    form.querySelector<HTMLInputElement>('input[name="search_query"]');
  if (named?.value.trim()) return named.value.trim();

  const input = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(SEARCH_INPUT_SELECTOR);
  return input?.value.trim() || "";
}

function isSearchLikeInput(el: HTMLElement): el is HTMLInputElement | HTMLTextAreaElement {
  if (el.tagName === "TEXTAREA") return true;
  if (el.tagName !== "INPUT") return false;
  const type = (el as HTMLInputElement).type?.toLowerCase() || "text";
  return type === "text" || type === "search" || type === "";
}

export interface PageInteractionOptions {
  getCurrentUrl: () => string;
  onNavigate: (url: string, context: PageContext | null) => void;
  getPageContext: (clickedText: string) => PageContext;
}

export function attachPageInteractionHandlers(
  doc: Document,
  options: PageInteractionOptions
): void {
  const navigateFromSearch = (query: string, sourceLabel: string) => {
    const ctx = options.getPageContext(sourceLabel);
    const target = resolveInPageSearch(options.getCurrentUrl(), query, ctx.sourceUrl);
    if (!target) return;

    options.onNavigate(target, ctx);
  };

  doc.addEventListener("click", (e: MouseEvent) => {
    const anchor = (e.target as HTMLElement).closest("a");
    if (!anchor) return;

    e.preventDefault();
    const href = anchor.getAttribute("href");
    if (!href) return;

    const url = options.getCurrentUrl();
    const ctx = options.getPageContext(anchor.textContent?.trim() || href);
    let targetUrl: string;
    try {
      const base = resolvePageBaseUrl(url, ctx.sourceUrl);
      targetUrl = new URL(href, base).href;
    } catch {
      targetUrl = href;
    }

    options.onNavigate(targetUrl, ctx);
  });

  doc.addEventListener("submit", (e: Event) => {
    const form = e.target as HTMLFormElement;
    if (form.tagName !== "FORM") return;

    e.preventDefault();
    const query = extractSearchQuery(form);
    if (!query) return;

    navigateFromSearch(query, `Search: ${query}`);
  });

  doc.addEventListener("keydown", (e: KeyboardEvent) => {
    if (e.key !== "Enter") return;
    const target = e.target as HTMLElement;
    if (!isSearchLikeInput(target)) return;
    if (target.closest("form")) return;

    e.preventDefault();
    const query = target.value.trim();
    if (!query) return;

    navigateFromSearch(query, `Search: ${query}`);
  });
}
