# GOAL — Resident Evil PS5 Companion

Loop contract (from agents repo `implement-feature-loop` blueprint): this file is the state.
Each loop tick picks the next `not started` row, builds + verifies it, updates Status, appends to Loop log,
commits, pushes, redeploys to Vercel.

## Backlog

| # | Item | Status | Notes |
| - | ---- | ------ | ----- |
| 1 | Research: games DB (versions, dates, story year, HLTB, ratings, PS5 tech, difficulty modes, chapters) | not started | |
| 2 | Research: PS Plus availability (US/UK/SA/AE) + official PS Store prices | not started | |
| 3 | Research: Egyptian stores (playpack.store first) prices + shared-account rules | not started | |
| 4 | Research: YouTube recaps (Arabic + English), real IDs, durations, channels | done | 50 oEmbed-verified videos + 25 characters |
| 5 | App shell: dark RE theme, nav (12 sections), state + localStorage, export/import/reset, EN/AR RTL | done | |
| 6 | Dashboard + My Journey (4 modes, mark complete, continue) | not started | |
| 7 | All Games + game detail drawer (versions, PS5 tech, difficulty, before-you-start) | not started | |
| 8 | Story Timeline + Watchlist (total watch time, mark watched, embed) | not started | |
| 9 | Mission Tracker (statuses, % complete, unofficial divisions labelled) | not started | |
| 10 | PS Plus page (region selector) + Prices & Deals | not started | |
| 11 | Buying Planner (3 strategies, settings, calculations, no double counting) | not started | |
| 12 | Characters map (spoiler gating) + Game Comparison (charts) | not started | |
| 13 | Verify in browser (desktop + mobile, console clean), GitHub push, Vercel deploy | not started | |
| 14 | Demo video A — tutorial/guide: scripted walkthrough of every section, captions + voiceover, 3-5 min, 1080p | not started | Playwright recordVideo + ffmpeg + macOS `say` |
| 15 | Demo video B — announcement promo for YouTube (16:9) + LinkedIn (1:1 / 4:5 cut): 45-75s, fast cuts, title cards, music-free or royalty-free | not started | after deploy, uses live URL |

## Carry-forward

## Loop log
- 2026-12-08 tick 1: scaffolded repo, schema, 4 research agents, all 12 pages coded (awaiting games/prices data); repo pushed public.
