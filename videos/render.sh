#!/bin/bash
# Renders all demo videos with Dolly (repo: ~/Desktop/abdulrahmans-agents-mcps-skills-workflows/dolly).
set -e
D=~/Desktop/abdulrahmans-agents-mcps-skills-workflows/dolly; V=~/Desktop/re-ps5-companion/videos; O=~/Desktop/re-ps5-companion-videos
URL="https://re-ps5-companion.vercel.app/#/dashboard"
cd "$D"
# 1) promo 16:9 (YouTube)
./.venv/bin/python dolly.py "$URL" --beats $V/promo.beats.yaml --voice male --tone announcer --zoom punchy --music cinematic --captions off --no-open --out $O/promo-master.mp4
./.venv/bin/python dolly.py post $O/promo-master.mp4 --beats $V/promo.beats.yaml --plan $V/promo.editplan.yaml --music auto --captions burned-karaoke
# 2) promo 1:1 (LinkedIn) — native square recording, subtle zoom
./.venv/bin/python dolly.py "$URL" --beats $V/promo.beats.yaml --voice male --tone announcer --zoom subtle --music cinematic --captions off --res 1080x1080 --no-open --out $O/promo-square-master.mp4
./.venv/bin/python dolly.py post $O/promo-square-master.mp4 --beats $V/promo.beats.yaml --plan $V/promo.editplan.yaml --music auto --captions burned-karaoke
# 3) tutorial 16:9
./.venv/bin/python dolly.py "$URL" --beats $V/tutorial.beats.yaml --voice female --tone teacher --zoom subtle --music calm --captions burned --title-card "How to use the RE PS5 Companion" --card-subtitle "A 3-minute guide" --thumbnail --no-open --out $O/tutorial.mp4
echo ALL_DONE
