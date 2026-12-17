#!/usr/bin/env bash
# Full production export: renders with Remotion, then masters to the delivery spec with FFmpeg.
# H.264 High · 1080×1920 · 30 fps · yuv420p · ~14 Mbps (12–16) · Rec.709 · AAC 320 kbps 48 kHz · faststart
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=output
master() { # $1 raw  $2 final
  ffmpeg -v error -y -i "$1" \
    -c:v libx264 -preset slow -profile:v high -level 4.2 -pix_fmt yuv420p \
    -b:v 14M -minrate 12M -maxrate 16M -bufsize 28M -x264-params "nal-hrd=vbr" \
    -r 30 -g 60 -bf 2 \
    -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
    -c:a aac -b:a 320k -ar 48000 -ac 2 \
    -movflags +faststart "$2"
}
render() { npx remotion render src/index.ts "$1" "$OUT/_raw_$2.mov" --codec=h264 --crf=10 --audio-codec=pcm-16 --log=warn 2>&1 | grep -v -i -E "memory|cgroup|docker|lower amount" | tail -1; test -s "$OUT/_raw_$2.mov"; }
render ReelA A
master "$OUT/_raw_A.mov" "$OUT/ARAI_QMJ_FORMULA_REELS_A.mp4"
render ReelNoMusic NO_MUSIC
master "$OUT/_raw_NO_MUSIC.mov" "$OUT/ARAI_QMJ_FORMULA_NO_MUSIC.mp4"
if grep -q "voiceover: 'audio/" src/BrandTheme.ts && grep -q "hookB: {voiceover: '" src/BrandTheme.ts; then
  render ReelB B && master "$OUT/_raw_B.mov" "$OUT/ARAI_QMJ_FORMULA_REELS_B.mp4"
fi
npx remotion still src/index.ts Cover "$OUT/ARAI_QMJ_FORMULA_COVER.png" --log=warn >/dev/null 2>&1
node scripts/make_srt.mjs
rm -f "$OUT"/_raw_*
ls -la "$OUT"
