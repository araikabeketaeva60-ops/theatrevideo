#!/usr/bin/env bash
# Two-pass loudness normalization of the Remotion render → −14 LUFS / −1 dBTP, AAC 48 kHz; video stream copied.
set -euo pipefail
IN="${1:-output/raw_render.mp4}"; OUT="${2:-output/Independence_35_Cinematic_Reels.mp4}"
J=$(ffmpeg -hide_banner -i "$IN" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$IN" -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 320k -t 90 -ar 48000 -movflags +faststart "$OUT"
echo "Wrote $OUT"
