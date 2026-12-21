#!/usr/bin/env bash
# Final master: loudness-normalise the mix to -14 LUFS / -1 dBTP (two-pass loudnorm),
# keep the H.264 picture untouched, AAC 320k, faststart for Instagram.
set -euo pipefail
cd "$(dirname "$0")/.."
IN=${1:-out/render.mp4}
OUT=${2:-../AI_PROMPT_VIRAL_REELS_FINAL.mp4}
stats=$(ffmpeg -hide_banner -i "$IN" -af loudnorm=I=-14:TP=-1:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$stats" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$IN" -c:v copy \
  -af "loudnorm=I=-14:TP=-1:LRA=9:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$OUT"
echo "written $OUT"
