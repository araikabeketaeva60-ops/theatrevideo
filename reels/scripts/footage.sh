#!/bin/bash
# footage.sh <source.mp4> <public_dir>  — cut, reframe and grade the talking-head segments (near-lossless intermediates)
set -e; SRC=$1; OUT=$2; HERE=$(cd "$(dirname "$0")/.." && pwd)
GRADE="hqdn3d=1.2:1.0:3:3,colorbalance=bm=-0.015:rh=0.01,huesaturation=hue=4:saturation=-0.42:intensity=-0.14:colors=c+b:strength=1,curves=master='0/0 0.12/0.095 0.5/0.495 0.82/0.80 1/0.965'"
python3 - "$HERE/src/edl.json" <<'P' | while read id in dur crop; do
import json,sys
for s in json.load(open(sys.argv[1]))["segments"]:
    if s["id"] in ("broll1","broll2","yet"): continue   # covered by B-roll
    print(s["id"],s["in"],round((s["out"]-s["in"])*60),{"MED":"551:980:24:300","CLOSE":"495:880:52:400"}[s["crop"]])
P
  echo "ffmpeg -nostdin -v error -y -ss $in -i '$SRC' -an -frames:v $((dur+3)) -vf \"fps=60,crop=$crop,$GRADE,scale=1080:1920:flags=lanczos:out_color_matrix=bt709,unsharp=5:5:0.45:3:3:0,setsar=1,format=yuv420p\" -c:v libx264 -preset veryfast -crf 10 -g 30 -colorspace bt709 -color_primaries bt709 -color_trc bt709 '$OUT/$id.mp4'"
done | xargs -P 2 -I{} bash -c "{}"
