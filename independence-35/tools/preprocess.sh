#!/usr/bin/env bash
# Preprocess raw event footage: stabilize (vidstab), upscale (lanczos), denoise, sharpen, normalize to 30fps CFR.
# Usage: tools/preprocess.sh <source_dir> <dest_dir>
set -euo pipefail
SRC="$1"; DST="$2"; mkdir -p "$DST"
TMP=$(mktemp -d)
for f in "$SRC"/*IMG_*.mp4; do
  n=$(basename "$f" | sed -E 's/.*(IMG_[0-9]+)\.mp4/\1/')
  ffmpeg -v error -y -i "$f" -vf vidstabdetect=shakiness=5:accuracy=15:result="$TMP/$n.trf" -f null -
  ffmpeg -v error -y -i "$f" -vf "vidstabtransform=input=$TMP/$n.trf:smoothing=18:optzoom=1:interpol=bicubic,\
hqdn3d=1.5:1.5:4:4,scale=1080:-2:flags=lanczos,unsharp=5:5:0.6:3:3:0.0,fps=30,format=yuv420p" \
    -c:v libx264 -preset slow -crf 14 -g 15 -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$DST/$n.mp4"
  echo "done $n"
done
rm -rf "$TMP"
