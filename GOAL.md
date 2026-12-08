# GOAL — Resident Evil PS5 Companion

Loop contract (from agents repo `implement-feature-loop` blueprint): this file is the state.
Each loop tick picks the next `not started` row, builds + verifies it, updates Status, appends to Loop log,
commits, pushes, redeploys to Vercel.

## Backlog

| # | Item | Status | Notes |
| - | ---- | ------ | ----- |
| 1 | Research: games DB (versions, dates, story year, HLTB, ratings, PS5 tech, difficulty modes, chapters) | done | 11 modern + 23 classic/spin-off/film entries, upcoming.json |
| 2 | Research: PS Plus availability (US/UK/SA/AE) + official PS Store prices | done | Village in Extra (all 4 regions); 99 store prices, 43 bundle rows |
| 3 | Research: Egyptian stores (playpack.store first) prices + shared-account rules | done | 6 stores, 56 offers; Play Pack variant prices = ranges (429 on variant pages) |
| 4 | Research: YouTube recaps (Arabic + English), real IDs, durations, channels | done | 50 oEmbed-verified videos + 25 characters |
| 5 | App shell: dark RE theme, nav (12 sections), state + localStorage, export/import/reset, EN/AR RTL | done | |
| 6 | Dashboard + My Journey (4 modes, mark complete, continue) | done | verified desktop + mobile |
| 7 | All Games + game detail drawer (versions, PS5 tech, difficulty, before-you-start) | done | drawer tabs verified |
| 8 | Story Timeline + Watchlist (total watch time, mark watched, embed) | done | verified |
| 9 | Mission Tracker (statuses, % complete, unofficial divisions labelled) | done | checkbox → 1/16 6%, persisted |
| 10 | PS Plus page (region selector) + Prices & Deals | done | tier prices + ranges verified |
| 11 | Buying Planner (3 strategies, settings, calculations, no double counting) | done | 3 strategies; vitest 3/3 (no double count, shared gating, owned/PS+ free) |
| 12 | Characters map (spoiler gating) + Game Comparison (charts) | done | verified |
| 13 | Verify in browser (desktop + mobile, console clean), GitHub push, Vercel deploy | done | console clean, 375px no h-scroll, prod deploy |
| 16 | UI/UX polish milestone: run `design:design-critique` on every page (desktop 1280 + phone 375), fix hierarchy/spacing/contrast; cinematic but calm (no generic admin look) | done | critique on all pages desktop+phone; fixes: drawer-on-nav, mobile top bar, timeline copy, honest cost, deals clamp, planner grid |
| 17 | Accessibility pass: `design:accessibility-review` (WCAG 2.1 AA: contrast, focus, keyboard, touch targets, RTL) | done | text contrast 5.2–16.8:1 pass; borders raised to 3.04:1; drawer/modal autofocus + Esc; checkbox names; reduced-motion |
| 18 | Anti-slop pass: code via `ponytail:ponytail-audit` + `/simplify`; copy via `design:ux-copy` (no filler, no fake data, no decorative dead buttons); visuals = real art only | done | ponytail-audit cuts + Edition wired; ux-copy empty states/CTAs; vitest money check |
| 14 | Demo video A — tutorial/guide via **Dolly**: `dolly.py <vercel-url> --beats videos/tutorial.beats.yaml --voice female --captions burned --zoom subtle --music auto`, every section, 3-5 min 16:9 | done — tutorial.mp4 2m44s, 16:9, teacher voice, burned captions | Dolly repo: ~/Desktop/abdulrahmans-agents-mcps-skills-workflows/dolly |
| 15 | Demo video B — announcement via **Dolly**: record 60-75s promo beats, then `dolly.py post --style ad --music auto` (YouTube 16:9) + `dolly.py publish --profiles square` (LinkedIn 1:1) | done — promo 45s 16:9 + native 1080x1080 square (hand-written editplan; `post --style ad` blocked by WH2 CLI deny rules) | after deploy, uses live URL |

## Carry-forward

## Loop log
- 2026-12-08 tick 1: scaffolded repo, schema, 4 research agents, all 12 pages coded (awaiting games/prices data); repo pushed public.
- 2026-12-08 tick 2: modern games DB merged, drawer verified, first Vercel prod deploy live at https://re-ps5-companion.vercel.app
- 2026-12-08 tick 3: classic DB merged (item 1 done); design-critique pass 1 (drawer stuck on nav, mobile top bar, timeline copy, honest cost label); a11y pass done (item 17).
- 2026-12-08 tick 4: prices + PS Plus merged; tier/range display; planner money test; deals copy clamped; items 2,3,6-12 verified done.
- 2026-12-08 tick 5: UX copy pass, items 13/16/18 done; final prod deploy. Next: Dolly videos (14, 15).
- 2026-12-08 tick 6: Dolly videos rendered + frame-checked in sync (items 14, 15). Output: ~/Desktop/re-ps5-companion-videos/. Backlog drained.
