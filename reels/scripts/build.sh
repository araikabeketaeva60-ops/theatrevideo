#!/bin/bash
# build.sh <source.mp4> <workdir>
set -e; SRC=$(realpath "$1"); mkdir -p "$2"; W=$(realpath "$2"); cd "$(dirname "$0")/.."; mkdir -p public out
OUT=out/ARAI_MANASQYZY_02JAN_PREMIUM_REELS_FINAL.mp4
python3 scripts/check_font.py
python3 audio/mix.py "$SRC" node_modules/@audio-samples/piano-velocity4 "$W" & bash scripts/footage.sh "$SRC" public & wait %1; wait %2
cp "$W/mix.wav" public/
npx remotion render src/index.ts Reel "$W/video.mp4" --muted --codec=h264 --video-bitrate=20M --x264-preset=medium \
  --image-format=jpeg --jpeg-quality=97 --color-space=bt709 --concurrency=4 ${CHROME:+--browser-executable=$CHROME}
ffmpeg -v error -y -i "$W/video.mp4" -i "$W/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart $OUT
