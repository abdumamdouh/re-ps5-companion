# Burn large, readable captions from Dolly's voice timings. Usage: burn_caps.py decisions.yaml beats.yaml in.mp4 out.mp4 fontsize
import sys, subprocess, yaml, re, os
dec, beats, src, out, fs = sys.argv[1:6]
v = yaml.safe_load(open(dec))['voice']; says = [b['say'] for b in yaml.safe_load(open(beats))['beats']]
ts = lambda s: f"{int(s//3600)}:{int(s%3600//60):02d}:{s%60:05.2f}"
ev = []
for st, du, say in zip(v['starts'], v['durs'], says):
    t0 = v['warmup'] + st
    parts = [p.strip() for p in re.split(r'(?<=[.?—,])\s+', say) if p.strip()]  # one phrase per caption
    w = [len(p) for p in parts]; t = t0
    for p, n in zip(parts, w):
        d = du * n / sum(w); ev.append(f"Dialogue: 0,{ts(t)},{ts(t+d)},C,,0,0,0,,{p}"); t += d
W, H = map(int, subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0', src]).decode().split(','))
ass = out + '.ass'
open(ass, 'w').write(f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: C,Helvetica Neue,{fs},&H00FFFFFF,&H00FFFFFF,&H00000000,&H40000000,-1,0,0,0,100,100,0,0,3,14,0,2,120,120,{int(H*0.06)},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "\n".join(ev) + "\n")
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',src,'-vf',f"ass={ass}" + (",scale=1920:1080:flags=lanczos" if W == 1440 else ''),'-c:v','libx264','-crf','17','-preset','slow','-pix_fmt','yuv420p','-c:a','copy',out], check=True)
os.remove(ass); print('ok', out)
