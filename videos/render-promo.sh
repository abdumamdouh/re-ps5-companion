#!/bin/bash
# Promo v2: edge neural voice, UI SFX, generated horror bed, RE brand kit, larger UI (1440 capture → 1080p).
set -e
D=~/Desktop/abdulrahmans-agents-mcps-skills-workflows/dolly; V=~/Desktop/re-ps5-companion/videos; O=~/Desktop/re-ps5-companion-videos
URL="https://re-ps5-companion.vercel.app/#/dashboard"
BED=$D/models/music/gregorian-chant.mp3
VOICE="--voice male --voice-engine edge --voice-name en-US-AndrewNeural --tone announcer --no-casting"
cd "$D"
# 16:9 YouTube
./.venv/bin/python dolly.py "$URL" --beats $V/promo.beats.yaml $VOICE --sound on --zoom subtle --music off --captions off --res 1440x810 --brand $V/re.brandkit.yaml --no-open --out $O/promo2-master.mp4
./.venv/bin/python dolly.py post $O/promo2-master.mp4 --beats $V/promo.beats.yaml --plan $V/promo.editplan.yaml --music-track $BED --brand $V/re.brandkit.yaml --captions burned-karaoke --no-open --out $O/promo2-produced.mp4
ffmpeg -loglevel error -y -i $O/promo2-produced.mp4 -vf "scale=1920:1080:flags=lanczos" -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a copy $O/promo-youtube-16x9.mp4
# 1:1 LinkedIn
./.venv/bin/python dolly.py "$URL" --beats $V/promo.beats.yaml $VOICE --sound on --zoom subtle --music off --captions off --res 1080x1080 --brand $V/re.brandkit.yaml --no-open --out $O/promo2-square-master.mp4
./.venv/bin/python dolly.py post $O/promo2-square-master.mp4 --beats $V/promo.beats.yaml --plan $V/promo.editplan.yaml --music-track $BED --brand $V/re.brandkit.yaml --captions burned-karaoke --no-open --out $O/promo-linkedin-1x1.mp4
echo PROMO_DONE
