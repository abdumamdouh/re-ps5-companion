#!/bin/bash
# Re-run only stage 2 (no captions), then burn big readable captions.
set -e
D=~/Desktop/abdulrahmans-agents-mcps-skills-workflows/dolly; V=~/Desktop/re-ps5-companion/videos; O=~/Desktop/re-ps5-companion-videos
BED=$D/models/music/gregorian-chant.mp3; PY=$D/.venv/bin/python
cd "$D"
for m in promo2 promo2-square; do
  $PY dolly.py post $O/$m-master.mp4 --beats $V/promo.beats.yaml --plan $V/promo.editplan.yaml --music-track $BED --brand $V/re.brandkit.yaml --captions off --no-open --out $O/$m-nocap.mp4
done
$PY $V/burn_caps.py $O/promo2-nocap.mp4.decisions.yaml $V/promo.beats.yaml $O/promo2-nocap.mp4 $O/promo-youtube-16x9.mp4 44
$PY $V/burn_caps.py $O/promo2-square-nocap.mp4.decisions.yaml $V/promo.beats.yaml $O/promo2-square-nocap.mp4 $O/promo-linkedin-1x1.mp4 46
echo POST_DONE
