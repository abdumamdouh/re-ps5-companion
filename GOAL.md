# GOAL — Resident Evil PS5 Companion

Loop contract (from agents repo `implement-feature-loop` blueprint): this file is the state.
Each loop tick picks the next `not started` row, builds + verifies it, updates Status, appends to Loop log,
commits, pushes, redeploys to Vercel.

## Backlog

| # | Item | Status | Notes |
| - | ---- | ------ | ----- |
| 1 | Research: games DB (versions, dates, story year, HLTB, ratings, PS5 tech, difficulty modes, chapters) | done | 11 modern + 23 classic/spin-off/film entries, upcoming.json |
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
| 16 | UI/UX polish milestone: run `design:design-critique` on every page (desktop 1280 + phone 375), fix hierarchy/spacing/contrast; cinematic but calm (no generic admin look) | in progress | skills: design:design-critique, design:ux-copy |
| 17 | Accessibility pass: `design:accessibility-review` (WCAG 2.1 AA: contrast, focus, keyboard, touch targets, RTL) | done | text contrast 5.2–16.8:1 pass; borders raised to 3.04:1; drawer/modal autofocus + Esc; checkbox names; reduced-motion |
| 18 | Anti-slop pass: code via `ponytail:ponytail-audit` + `/simplify`; copy via `design:ux-copy` (no filler, no fake data, no decorative dead buttons); visuals = real art only | not started | gate before final deploy + videos |
| 14 | Demo video A — tutorial/guide via **Dolly**: `dolly.py <vercel-url> --beats videos/tutorial.beats.yaml --voice female --captions burned --zoom subtle --music auto`, every section, 3-5 min 16:9 | not started | Dolly repo: ~/Desktop/abdulrahmans-agents-mcps-skills-workflows/dolly |
| 15 | Demo video B — announcement via **Dolly**: record 60-75s promo beats, then `dolly.py post --style ad --music auto` (YouTube 16:9) + `dolly.py publish --profiles square` (LinkedIn 1:1) | not started | after deploy, uses live URL |

## Carry-forward

## Loop log
- 2026-12-08 tick 1: scaffolded repo, schema, 4 research agents, all 12 pages coded (awaiting games/prices data); repo pushed public.
- 2026-12-08 tick 2: modern games DB merged, drawer verified, first Vercel prod deploy live at https://re-ps5-companion.vercel.app
- 2026-12-08 tick 3: classic DB merged (item 1 done); design-critique pass 1 (drawer stuck on nav, mobile top bar, timeline copy, honest cost label); a11y pass done (item 17).
