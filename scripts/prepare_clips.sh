#!/usr/bin/env bash
# Usage: scripts/prepare_clips.sh /path/to/folder/with/IMG_06xx.(mp4|mov)
# Converts the phone footage to upright 1080x1920 / 30 fps proxies in public/clips.
set -euo pipefail
SRC="${1:?source folder}"
mkdir -p public/clips
for f in "$SRC"/*IMG_*.{mp4,mov,MP4,MOV}; do
  [ -e "$f" ] || continue
  n=$(basename "$f" | sed -E 's/.*(IMG_[0-9]+).*/\1/')
  ffmpeg -v error -y -i "$f" -map 0:v:0 -map 0:a:0 \
    -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30" \
    -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 \
    -movflags +faststart "public/clips/$n.mp4"
  echo "ok $n"
done
