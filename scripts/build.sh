#!/usr/bin/env bash
# Full pipeline: clips -> score -> Remotion render -> Reels-ready MP4.
# usage: scripts/build.sh <folder with the rehearsal videos>
set -euo pipefail
SRC="${1:?folder with source videos}"
cd "$(dirname "$0")/.."
python3 scripts/prep_clips.py "$SRC"
python3 scripts/make_audio.py "$SRC"
npx remotion render src/index.ts Trailer out/master_remotion.mp4 \
  --crf=12 --x264-preset=slow --audio-codec=aac --audio-bitrate=320k
ffmpeg -v error -y -i out/master_remotion.mp4 \
  -c:v libx264 -preset slow -crf 16 -maxrate 20M -bufsize 40M \
  -profile:v high -level 4.2 -pix_fmt yuv420p -r 30 -g 60 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart \
  out/QARSAQBAEV_THEATRE_BACKSTAGE_EP01.mp4
echo "done: out/QARSAQBAEV_THEATRE_BACKSTAGE_EP01.mp4"
