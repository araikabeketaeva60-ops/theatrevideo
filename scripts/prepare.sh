#!/usr/bin/env bash
# Исходник -> CFR 60, деликатный цвет, единственный ресэмпл Lanczos (запас 1.2x под наезд 3-5%), практически без потерь.
# Голос -> лёгкий денойз, EQ, компрессия; монтаж по cuts.json делает audio.py
set -euo pipefail
SRC="${1:?usage: prepare.sh source.mp4}"; cd "$(dirname "$0")/.."
ffmpeg -v error -y -i "$SRC" -an -map 0:v:0 -vf "fps=60,eq=contrast=1.04:gamma=1.05:saturation=1.05,scale=1296:2304:flags=lanczos+accurate_rnd,unsharp=5:5:0.35:5:5:0,setsar=1" \
  -c:v libx264 -preset veryfast -crf 6 -g 15 -bf 0 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart public/author.mp4 &
ffmpeg -v error -y -i "$SRC" -vn -map 0:a:0 -ac 1 -af "aresample=48000:resampler=swr:filter_size=64,highpass=f=75,afftdn=nr=14:nf=-48:tn=1,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3500:t=q:w=1.2:g=2,highshelf=f=9000:g=1.5,acompressor=threshold=-30dB:ratio=2.5:attack=8:release=140:makeup=2" \
  -c:a pcm_f32le public/audio/voice_full.wav &
wait
