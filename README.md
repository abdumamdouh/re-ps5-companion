# Resident Evil — PS5 Playthrough Companion

A personal, research-backed companion for playing the Resident Evil series on PS5 as a newcomer.
Built with React + Vite. No backend: your progress is saved in your browser (localStorage) with JSON export/import.

## Sections
Dashboard · My Journey (4 modes) · All Games · Story Timeline · Watchlist · Mission Tracker ·
PlayStation Plus · Prices & Deals · Buying Planner · Characters · Game Comparison · Settings (EN / AR-RTL).

## Data (edit without touching code)
All research lives in `src/data/*.json` — schema in `src/data/SCHEMA.md`.

| File | What |
| --- | --- |
| `games-modern.json`, `games-classic.json` | Game DB: versions, PS5 tech, difficulty, HLTB, chapters |
| `psplus.json` | PS Plus catalog per region, PS Store prices, bundles |
| `stores.json` | Egyptian store offers (EGP) + shared-account guide |
| `videos.json` | Verified YouTube recaps / guides (Arabic + English) |
| `characters.json` | Characters, arcs (spoiler-gated), orgs / viruses / places |
| `journeys.js` | The 4 journey modes |

Research snapshot: **2026-12-08**. Prices and PS Plus catalogs are **not live** — every entry carries its verification date and source.

## Run
```bash
npm install
npm run dev
```

## Build loop
`GOAL.md` is the backlog. It is drained with `/loop` (pattern from the agents repo `implement-feature-loop` blueprint):
pick next item → build → verify in browser → update GOAL.md → commit → push → `vercel --prod`.

Fan-made. Not affiliated with Capcom or Sony Interactive Entertainment. Game art © Capcom.
