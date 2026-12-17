# Kof Academy

[Português](README.md) · **English** · [Español](README.es.md)

Independent community portal and interactive study platform for the **Kof** programming language.
Visit online at **[kofacademy.github.io](https://kofacademy.github.io/)** or run locally with the real Kof compiler.

## Features

- **Structured curriculum:** 16 modules, 85 readings/exercises, and 5 hands-on projects based on [Curso Completo de Kof](https://github.com/lunalully/curso-completo-de-kof) (`@lunalully`).
- **Focused reader + split mode:** sanitized Markdown and `.kf` solution rendering, focus mode, per-lesson notes, favorites, and side-by-side Classroom + Lab mode.
- **In-browser Kof Lab:** **CodeMirror 6** editor with custom Kof syntax highlighting, isolated Web Worker execution (5s timeout), and automated stdout test verification.
- **Fundamentals track:** 9 guided challenges with instant feedback and activity tracking.
- **Progress, Notebook & Portability:** daily streak, 14-day activity chart, Markdown (`.md`) note export, and JSON (`.json`) progress backup/restore with no account required — plus automatic migration from v1 `localStorage`.
- **Internationalization & Themes:** Portuguese (PT-BR), English (EN), and Spanish (ES) with lazy-loaded reading dictionaries, plus Light, Dark, and System themes.
- **Installable PWA:** Workbox (`vite-plugin-pwa`) offline caching for visited lessons and automatic GitHub Pages deployment.

## Local development

Requirements: Node.js 20+ (`npm`).

```bash
npm install
npm run dev
```

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server |
| `npm test` | Run the unit test suite (Vitest) |
| `npm run typecheck` | Run TypeScript type checking without emitting files |
| `npm run build` | Build the production bundle + PWA Service Worker into `dist/` |
| `npm run sync:course` | Optionally mirror `.md` and `.kf` lessons locally into `public/course/` (otherwise fetched directly from GitHub) |
| `npm run kof:install` | Install the official **Kof** compiler distribution on Windows (`~/.kof`) |
| `npm run kof:local` | Start the local backend written in Kof (`server/academy.kf`) at `http://127.0.0.1:4321` with the real Kof compiler + SQLite |

## Local Kof Mode (Real Compiler + SQLite)

In addition to running statically on GitHub Pages (`kofacademy.github.io`), Kof Academy ships an optional local server written **100% in Kof** ([`server/academy.kf`](server/academy.kf)) using `web.app()`, `kof.db` (SQLite), `kof.io`, and `kof.shell`:

```powershell
# Windows: install the Kof compiler and start the platform at http://127.0.0.1:4321
npm run kof:install
npm run kof:local
```

When opened at `http://127.0.0.1:4321` (or while running alongside `npm run dev`), the frontend auto-detects `/api/health`, switches from the browser Web Worker to the **real Kof compiler**, and persists study progress in `server/data/academy.db`. See [`server/README.md`](server/README.md) for Linux/macOS instructions.

## Publishing to GitHub Pages

The workflow `.github/workflows/deploy.yml` runs tests, builds the production bundle, and publishes `dist/` automatically on every push to `main`.

In your GitHub repository, enable **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Credits & Licenses

- **Kof Academy Portal:** independent community project maintained by Enrikenobi, unaffiliated with the official KofLang team. The web portal and local server (`server/academy.kf`) source code are released under the [MIT License](LICENSE).
- **Curso Completo de Kof:** original course content by [Luna (`@lunalully`)](https://github.com/lunalully/curso-completo-de-kof) and contributors.
- **Kof Programming Language:** created by **Melissa Santos** and developed by the [KofLang / Kof4j](https://github.com/KofLang/Kof4j) team (compiler under GPLv3; original logo under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
