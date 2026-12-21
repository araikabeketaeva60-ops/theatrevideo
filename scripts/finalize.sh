#!/bin/bash
# FFmpeg mastering: two-pass loudness normalisation to Instagram's -14 LUFS / -1 dBTP,
# video stream copied untouched (H.264, 1080x1920, 30 fps).
set -e
IN=${1:-out/render_raw.mp4}
OUT=${2:-out/ABAI_QYS_VEO_REELS_FINAL.mp4}
J=$(ffmpeg -hide_banner -i "$IN" -af loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
get() { echo "$J" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
ffmpeg -v error -y -i "$IN" -c:v copy \
  -af "loudnorm=I=-14:TP=-1.0:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$OUT"
echo "wrote $OUT"
