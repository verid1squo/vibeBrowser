import { buildImageFallbackHtml } from "./image-replacer";

/** Attach one-shot error handlers for vibeBrowser generated images. */
export function wireImageFallbacks(root: ParentNode, doc: Document): void {
  const images = root.querySelectorAll("img[data-vb-kw]:not([data-vb-wired])");

  images.forEach((node) => {
    const img = node as HTMLImageElement;
    img.setAttribute("data-vb-wired", "1");

    img.addEventListener(
      "error",
      () => {
        const keyword = img.getAttribute("data-vb-kw") || img.alt || "image";
        const w = Number(img.getAttribute("data-vb-w")) || img.width || 400;
        const h = Number(img.getAttribute("data-vb-h")) || img.height || 300;

        const template = doc.createElement("template");
        template.innerHTML = buildImageFallbackHtml(keyword, w, h);
        const fallback = template.content.firstElementChild;
        if (fallback) img.replaceWith(fallback);
      },
      { once: true }
    );
  });
}
