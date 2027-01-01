#!/usr/bin/env bash
# ./prepare.sh SOURCE.mp4  -> builds every asset in public/ that is not in git
set -euo pipefail
SRC=$(realpath "$1"); cd "$(dirname "$0")"; W=$(mktemp -d); P=public
E="-an -c:v libx264 -crf 14 -preset veryfast -g 15 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709"
G="colorchannelmixer=rr=1.14:gg=0.965:bb=0.80,eq=saturation=0.68:brightness=0.035:contrast=1.05"
for i in 42653 4938; do [ -f "${BROLL:-$W}/$i-2160.mp4" ] || curl -sSf -A 'Mozilla/5.0' -o "${BROLL:-$W}/$i-2160.mp4" "https://assets.mixkit.co/videos/$i/$i-2160.mp4"; done
B=${BROLL:-$W}
ffmpeg -v error -y -ss 5.55 -t 2.0 -i $B/42653-2160.mp4 -vf "crop=1215:2160:1060:0,scale=1080:1920,reverse,fps=30,$G" $E $P/open.mp4
ffmpeg -v error -y -ss 5.85 -i $B/42653-2160.mp4 -vf "crop=1215:2160:1060:0,scale=1080:1920,hflip,fps=30,tpad=stop_mode=clone:stop_duration=2,$G" $E $P/close.mp4
[ -f $P/typing.mp4 ] || ffmpeg -v error -y -ss 1 -t 5 -i $B/4938-2160.mp4 -vf "crop=1215:2160:900:0,scale=1080:1920,setpts=N/30/TB,fps=30,eq=brightness=0.04:saturation=0.85:contrast=1.03,colorbalance=rm=0.01:bm=0.005" $E $P/typing.mp4
[ -f $P/author.mp4 ] || python3 prepare_author.py "$SRC" 0 43.5 $P/author.mp4
python3 audio/mix.py "$SRC" "$W"
