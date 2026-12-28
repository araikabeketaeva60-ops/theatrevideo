#!/usr/bin/env bash
# Подготовка исходника: ./scripts/prepare_media.sh /path/to/IMG_0878.mp4
set -euo pipefail
SRC="$1"; cd "$(dirname "$0")/.."; mkdir -p public/video public/audio .cache out
ffmpeg -v error -y -i "$SRC" -an -vf "fps=30,scale=1080:1920:flags=lanczos,unsharp=5:5:0.35:3:3:0,eq=contrast=1.03:saturation=0.98" \
  -c:v libx264 -preset veryfast -crf 14 -g 5 -bf 0 -pix_fmt yuv420p public/video/talk.mp4 &
ffmpeg -v error -y -ss 4.4 -i "$SRC" -frames:v 1 -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.4" public/video/cover_frame.png &
# Голос: шум -> EQ -> де-эссер -> мягкая компрессия. Тембр и высота не меняются.
ffmpeg -v error -y -i "$SRC" -vn -ac 1 -ar 48000 -af "highpass=f=75,afftdn=nr=9:nf=-52:tn=1,equalizer=f=260:t=q:w=1.1:g=-1.8,equalizer=f=3400:t=q:w=1:g=1.8,deesser=i=0.25:m=0.4:f=0.5,acompressor=threshold=-22dB:ratio=2.4:attack=12:release=140:makeup=1.5,volume=3dB" -c:a pcm_f32le .cache/voice_full.wav &
wait
npx esbuild scripts/export-timeline.ts --bundle --platform=node --log-level=error | node > .cache/timeline.json
python3 scripts/build_audio.py
