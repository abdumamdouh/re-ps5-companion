#!/bin/bash
# Tutorial v2: same fixes as the promo (edge voice, SFX, true colours, larger UI, brand titles, readable captions).
set -e
D=~/Desktop/abdulrahmans-agents-mcps-skills-workflows/dolly; V=~/Desktop/re-ps5-companion/videos; O=~/Desktop/re-ps5-companion-videos
URL="https://re-ps5-companion.vercel.app/#/dashboard"; PY=$D/.venv/bin/python
cd "$D"
$PY dolly.py "$URL" --beats $V/tutorial.beats.yaml --voice female --voice-engine edge --voice-name en-US-AvaNeural --tone teacher --no-casting --sound on --zoom subtle --music off --captions off --res 1440x810 --brand $V/re.brandkit.yaml --no-open --out $O/tutorial2-master.mp4
$PY dolly.py post $O/tutorial2-master.mp4 --beats $V/tutorial.beats.yaml --plan $V/tutorial.editplan.yaml --music-track $D/models/music/blue-feather.mp3 --brand $V/re.brandkit.yaml --captions off --no-open --out $O/tutorial2-nocap.mp4
$PY $V/burn_caps.py $O/tutorial2-nocap.mp4.decisions.yaml $V/tutorial.beats.yaml $O/tutorial2-nocap.mp4 $O/tutorial-guide-16x9.mp4 40
echo TUT_DONE
