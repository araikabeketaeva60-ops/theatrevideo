#!/bin/bash
# Final grade (warm filmic look, bloom, vignette, grain) + mux score -> MP4 for Reels.
set -e
R=${FILM_OUT:-/tmp/claude-0/s/156357019374/scratchpad/render}
OUT=${1:-/home/user/theatrevideo/output/family_film_2026.mp4}
mkdir -p "$(dirname "$OUT")"
ffmpeg -v error -stats -y -i "$R/video_raw.mp4" -i "$R/score.wav" -filter_complex "
[0:v]format=gbrp,split=2[a][b];
[b]scale=270:480,gblur=sigma=10,scale=1080:1920,curves=all='0/0 0.55/0.15 1/1'[bl];
[a][bl]blend=all_mode=screen:all_opacity=0.22[bloom];
[bloom]colorbalance=rs=0.02:bs=-0.035:rm=0.025:gm=0.008:bm=-0.025:rh=0.015:bh=-0.03,
curves=all='0/0.015 0.25/0.225 0.5/0.5 0.78/0.795 1/0.975',eq=saturation=1.04,
vignette=angle=0.5,format=yuv420p,noise=c0s=5:c0f=t+u,format=yuv420p[v]" \
 -map "[v]" -map 1:a -c:v libx264 -preset slow -crf 21 -maxrate 14M -bufsize 28M -profile:v high -r 30 -g 60 \
 -c:a aac -b:a 256k -ar 48000 -movflags +faststart -shortest "$OUT"
echo "$OUT"
