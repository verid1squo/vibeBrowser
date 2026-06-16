# vibeBrowser

<p align="center">
  <img src="public/banner.png" alt="vibeBrowser banner" width="720">
</p>

A hallucination browser — every page is AI-generated.

Enter any URL and watch the AI generate a fake but realistic version of that website. Click links to explore deeper. Search for anything. Nothing is real, but everything feels like it could be.

> LLM hallucination is the feature, not the bug.

## Features

- **Any URL** — type a URL, get a realistic AI-generated fake page that mimics the real site's style and layout
- **Search** — search for anything and get AI-generated search results
- **Infinite browsing** — click links to navigate an endless web of hallucinated pages with context continuity
- **Real-time streaming** — watch pages generate token by token with skeleton loading states
- **Multi-provider** — bring your own API key: OpenAI, Anthropic, Google Gemini, DeepSeek, Groq, Ollama, or any OpenAI-compatible endpoint
- **Smart model switching** — automatically uses a faster/cheaper model for same-site navigation
- **No backend** — API keys stay in your browser's localStorage, never sent to any server

## Quick Start

```bash
git clone https://github.com/verid1squo/vibeBrowser.git
cd vibeBrowser
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), click the gear icon to configure your API key, and start browsing.

## Supported Providers

| Provider | Default Model | Notes |
|----------|---------------|-------|
| OpenAI | gpt-4o | |
| Anthropic | claude-sonnet-4-20250514 | |
| Google Gemini | gemini-2.5-flash | Requires base URL |
| DeepSeek | deepseek-chat | |
| MiniMax | MiniMax-M3 | |
| Moonshot (Kimi) | moonshot-v1-auto | |
| Groq | llama-3.3-70b-versatile | |
| Ollama | llama3.1 | Local models, no API key needed |
| Custom | — | Any OpenAI-compatible API |

For providers other than OpenAI and Anthropic, set the **Base URL** in settings.

## How It Works

1. You enter a URL or search query in the address bar
2. The app sends the URL + context to your chosen LLM via API
3. The LLM generates realistic HTML (using Tailwind CSS classes) that mimics what the real page would look like
4. HTML streams into a sandboxed iframe, rendered incrementally with [morphdom](https://github.com/patrick-steele-idem/morphdom) for flicker-free updates
5. When you click a link, the current page's title and summary are passed as context to the next generation, maintaining continuity

## Tech Stack

- [Next.js](https://nextjs.org/) — App Router, API routes
- [Vercel AI SDK](https://sdk.vercel.ai/) — Unified streaming interface for multiple LLM providers
- [Zustand](https://zustand.docs.pmnd.rs/) — State management
- [morphdom](https://github.com/patrick-steele-idem/morphdom) — DOM diffing for flicker-free streaming updates
- [Tailwind CSS](https://tailwindcss.com/) — Styling

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/verid1squo/vibeBrowser)

No environment variables needed — all configuration happens in the browser.

## Development

```bash
npm run dev       # Start dev server
npm run build     # Production build
npm run lint      # ESLint
npm test          # Run tests
```

## Contributing

Contributions are welcome! Please open an issue first to discuss what you'd like to change.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/my-feature`)
3. Commit your changes (`git commit -m 'Add my feature'`)
4. Push to the branch (`git push origin feature/my-feature`)
5. Open a Pull Request

## License

[MIT](LICENSE)
