# Makis Papadimitriou portfolio

The site is generated from three bilingual catalogues and served by GitHub Pages. No JavaScript packages or runtime framework are needed to build it.

## Build and preview

Install Node.js 22 or later, FFmpeg and the WebP command-line tools (Homebrew packages `ffmpeg webp` or Ubuntu packages `ffmpeg webp`). On a fresh clone run:

```sh
node site/build.mjs
```

This creates `dist/`, including optimized stills, a content-hashed stylesheet, the sitemap, redirects and the 404 page. The build fails if an internal HTML or CSS link, image, redirect, canonical, hreflang pair or JSON-LD document is invalid. For a local preview run `python3 -m http.server 8000 --directory dist` and open `http://localhost:8000/`.

## Editing and deployment

- Edit works in `film-data.js`, `theatre-data.js` or `television-data.js`. The order in each catalogue determines the order in the listings and the previous/next links. The film listing groups entries by format.
- Edit the home, bio and contact source material under `site/content/`. Shared labels, navigation and metadata live in `site/layout.mjs`.
- Push to `main` to build and deploy to the `github-pages` environment. The repository's Pages source is **GitHub Actions** and the custom domain remains `makispapadimitriou.com`. The deployment publishes only `dist/`.

## URLs

| Previous URL | Generated URL |
| --- | --- |
| `/`, `/index.html`, `/index-en.html` | `/en/` |
| `/index-el.html` | `/el/` |
| `/cinema.html`, `/theatre.html`, `/television.html`, `/bio.html`, `/contact.html` | The matching page under `/el/` |
| `/cinema-en.html`, `/theatre-en.html`, `/television-en.html`, `/bio-en.html`, `/contact-en.html` | The matching page under `/en/` |
| `/film.html?title=SLUG&lang=en` | `/en/cinema/SLUG/` |
| `/play.html?title=SLUG&lang=en` | `/en/theatre/SLUG/` |
| `/play.html?category=television&title=SLUG&lang=en` | `/en/television/SLUG/` |

Existing detail links without `lang=en` still lead to the Greek counterpart. This preserves the meaning of previously shared links. English is the canonical entry point for the domain and the hreflang `x-default`. Legacy top-level pages have meta-refresh fallbacks. Query redirects require JavaScript, with bilingual category links on the fallback page.

The form keeps the production Apps Script endpoint and field names. `contact-mail/Code.gs` is its source, with JSON support kept separate from the normal HTML response. Changes to this file need a new version on the **existing deployment**, preserving its URL. The page checks for the JSON protocol before intercepting a submission. Submit tests should route to a mock endpoint, never to production.
