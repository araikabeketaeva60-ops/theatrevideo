#!/usr/bin/env bash
# Render the master, then set loudness to -14 LUFS / -1.5 dBTP. Upload file is capped at 16 Mbps.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out
npx remotion render src/index.tsx ThreePromises out/master.mkv --codec=h264 --crf=15 --pixel-format=yuv420p \
  --color-space=bt709 --image-format=jpeg --jpeg-quality=96 --audio-codec=pcm-16 --log=error "$@"
m=$(ffmpeg -hide_banner -i out/master.mkv -vn -af loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$m" | sed -n "s/.*\"$1\" : \"\(.*\)\".*/\1/p"; }
ffmpeg -v error -y -i out/master.mkv -c:v libx264 -preset medium -crf 19 -maxrate 16M -bufsize 32M -profile:v high -pix_fmt yuv420p \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -af "loudnorm=I=-14:TP=-1.5:LRA=9:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset),aresample=48000" \
  -c:a aac -b:a 320k -movflags +faststart out/2027-ush-uade.mp4
