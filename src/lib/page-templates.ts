import { normalizeHost } from "./skeletons";

export interface PageTemplate {
  id: string;
  slots: string[];
  html: string;
}

const GITHUB_TEMPLATE = `<header class="bg-gray-900 text-white px-4 py-3 flex items-center gap-6 text-sm">
<a href="/" class="font-bold text-white">GitHub</a>
<nav class="hidden md:flex gap-4 text-gray-300"><a href="/pulls">Pull requests</a><a href="/issues">Issues</a></nav>
</header>
<div class="max-w-6xl mx-auto flex">
<aside class="w-52 p-4 hidden md:block text-sm text-gray-600 border-r">
<a href="/" class="block py-1">Home</a><a href="/explore" class="block py-1">Explore</a>
</aside>
<main class="flex-1 p-6">
{{SLOT:hero}}
{{SLOT:content}}
</main>
</div>
<footer class="border-t py-6 text-center text-xs text-gray-500">{{SLOT:footer}}</footer>`;

const SEARCH_TEMPLATE = `<div class="p-6 max-w-2xl mx-auto mt-12">
<form action="/search" method="get" class="flex border rounded-full px-4 py-2 shadow-sm mb-8"><input name="q" type="search" class="flex-1 outline-none" placeholder="Search" /></form>
{{SLOT:results}}
</div>
<footer class="text-center text-xs text-gray-400 py-4">{{SLOT:footer}}</footer>`;

const WIKIPEDIA_TEMPLATE = `<header class="border-b px-4 py-2 flex items-center gap-3 bg-white">
<span class="font-serif text-lg font-bold">Wikipedia</span>
<form action="/wiki/Special:Search" method="get" class="flex flex-1 max-w-md"><input name="search" type="search" class="border px-2 py-1 text-sm flex-1" placeholder="Search Wikipedia" /></form>
</header>
<div class="max-w-5xl mx-auto flex gap-6 p-4">
<aside class="w-40 text-sm text-blue-700 hidden md:block">{{SLOT:toc}}</aside>
<article class="flex-1">
{{SLOT:hero}}
{{SLOT:content}}
</article>
</div>
<footer class="border-t text-xs text-gray-500 p-4 text-center">{{SLOT:footer}}</footer>`;

const YOUTUBE_TEMPLATE = `<header class="bg-white border-b px-4 py-2 flex items-center gap-4">
<span class="font-bold text-red-600">YouTube</span>
<form action="/results" method="get" class="flex flex-1 max-w-xl"><input name="search_query" type="search" class="flex-1 border rounded-full px-4 py-1 text-sm" placeholder="Search" /></form>
</header>
<main class="p-4">
{{SLOT:hero}}
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{{SLOT:videos}}</div>
</main>
<footer class="text-xs text-gray-500 p-4 text-center">{{SLOT:footer}}</footer>`;

const TWITTER_TEMPLATE = `<div class="max-w-5xl mx-auto flex min-h-screen border-x">
<aside class="w-16 p-2 hidden sm:block"></aside>
<main class="flex-1 border-x">
{{SLOT:compose}}
{{SLOT:feed}}
</main>
<aside class="w-64 p-4 hidden lg:block">{{SLOT:sidebar}}</aside>
</div>
<footer class="text-xs text-gray-400 p-4 text-center">{{SLOT:footer}}</footer>`;

const REDDIT_TEMPLATE = `<header class="bg-white border-b px-4 py-2 flex items-center gap-3">
<span class="font-bold text-orange-600">reddit</span>
<form action="/search" method="get" class="flex flex-1 max-w-md"><input name="q" type="search" class="flex-1 border bg-gray-100 rounded px-3 py-1 text-sm" placeholder="Search Reddit" /></form>
</header>
<main class="max-w-2xl mx-auto p-4">
{{SLOT:hero}}
{{SLOT:posts}}
</main>
<footer class="text-xs text-gray-500 p-4 text-center">{{SLOT:footer}}</footer>`;

type TemplateMatcher = { test: (host: string) => boolean; template: PageTemplate };

const TEMPLATE_MATCHERS: TemplateMatcher[] = [
  {
    test: (h) => ["google.com", "baidu.com", "bing.com"].includes(h),
    template: {
      id: "search",
      slots: ["results", "footer"],
      html: SEARCH_TEMPLATE,
    },
  },
  {
    test: (h) => h === "github.com",
    template: { id: "github", slots: ["hero", "content", "footer"], html: GITHUB_TEMPLATE },
  },
  {
    test: (h) => h.endsWith(".wikipedia.org") || h === "wikipedia.org",
    template: {
      id: "wikipedia",
      slots: ["toc", "hero", "content", "footer"],
      html: WIKIPEDIA_TEMPLATE,
    },
  },
  {
    test: (h) => h === "youtube.com" || h === "youtu.be",
    template: {
      id: "youtube",
      slots: ["hero", "videos", "footer"],
      html: YOUTUBE_TEMPLATE,
    },
  },
  {
    test: (h) => h === "twitter.com" || h === "x.com",
    template: {
      id: "twitter",
      slots: ["compose", "feed", "sidebar", "footer"],
      html: TWITTER_TEMPLATE,
    },
  },
  {
    test: (h) => h.endsWith(".reddit.com") || h === "reddit.com",
    template: { id: "reddit", slots: ["hero", "posts", "footer"], html: REDDIT_TEMPLATE },
  },
];

export function getPageTemplate(urlOrHost: string): PageTemplate | null {
  const host = normalizeHost(urlOrHost);
  if (!host) return null;

  for (const { test, template } of TEMPLATE_MATCHERS) {
    if (test(host)) return template;
  }
  return null;
}

export const PAGE_TEMPLATES = {
  search: TEMPLATE_MATCHERS[0].template,
  github: TEMPLATE_MATCHERS[1].template,
} as const;
