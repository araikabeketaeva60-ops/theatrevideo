#!/usr/bin/env bash
# Builds graded 1080x1920 / 60fps proxy clips and processed audio stems from analysis/src_* originals.
# Originals are never modified.
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/grade_filters.sh
mkdir -p public/footage public/audio
for n in 0310 0311 0312 0313 0314 0315; do
  src=$(ls analysis/src_IMG_$n.*)
  ffmpeg -v error -y -i "$src" -map 0:v:0 -an \
    -vf "scale=1080:1920:flags=lanczos,${GRADE[$n]},format=yuv420p" \
    -r 60 -c:v libx264 -preset slow -crf 14 -g 30 -movflags +faststart public/footage/IMG_$n.mp4
  # original on-location sound (for subtle ambience only)
  ffmpeg -v error -y -i "$src" -map 0:a:0 -ac 2 -ar 48000 -af "highpass=f=60,lowpass=f=5000" public/audio/src_IMG_$n.wav
  echo "proxy IMG_$n done"
done
# Voiceover: original user voice — gentle cleanup only (no pitch/timbre/timing change)
ffmpeg -v error -y -i analysis/voiceover_kz_original.m4a -ac 1 -ar 48000 -af "\
highpass=f=75,\
afftdn=nr=8:nf=-50:tn=1,\
equalizer=f=50:t=q:w=1:g=-6,\
equalizer=f=280:t=q:w=1.2:g=-2,\
equalizer=f=3200:t=q:w=1.5:g=1.5,\
deesser=i=0.35:m=0.5:f=0.5,\
acompressor=threshold=-22dB:ratio=2.2:attack=12:release=180:makeup=1,\
loudnorm=I=-16:TP=-2:LRA=7:linear=true" public/audio/voiceover_kz.wav
# Music: user's track (AAC stream inside .mp3 name) -> 48 kHz WAV, plus a low-passed copy for the 'filter opening' intro
ffmpeg -v error -y -i analysis/music_original.mp3 -ar 48000 -ac 2 public/audio/music.wav
ffmpeg -v error -y -i analysis/music_original.mp3 -t 20 -ar 48000 -ac 2 -af "lowpass=f=600,lowpass=f=600,volume=2dB" public/audio/music_lowpass.wav
python3 scripts/make_sfx.py public/audio
echo done
