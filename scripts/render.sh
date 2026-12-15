#!/usr/bin/env bash
# Render the trailer, master the audio to Instagram loudness, and verify it.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out

echo "▶ Rendering video (1080×1920, 30 fps, 1200 frames)…"
npx remotion render src/index.ts TheatreTrailer out/qarsaqbaev-trailer-raw.mp4 \
  --codec=h264 --crf=16 --pixel-format=yuv420p \
  --audio-codec=aac --audio-bitrate=320k "$@"

echo "▶ Mastering audio to −14 LUFS / −1.5 dBTP…"
node scripts/master-audio.mjs out/qarsaqbaev-trailer-raw.mp4 out/qarsaqbaev-trailer.mp4

echo "▶ Rendering Reels cover…"
npx remotion still src/index.ts ReelsCover out/qarsaqbaev-reels-cover.png
npx remotion still src/index.ts ReelsCover out/qarsaqbaev-reels-cover.jpg --image-format=jpeg --jpeg-quality=95

echo "▶ Checking the final file…"
node scripts/check-video.mjs out/qarsaqbaev-trailer.mp4
rm -f out/qarsaqbaev-trailer-raw.mp4  # keep only the final file
