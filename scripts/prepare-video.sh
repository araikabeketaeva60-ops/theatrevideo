#!/usr/bin/env bash
# Бастапқы бейне → 1080×1920, 30 fps, айнадан түзетілген, жеңіл түс түзетуі бар аралық файл.
# Қолданылуы: scripts/prepare-video.sh IMG_1042.mp4
set -euo pipefail
ffmpeg -v error -y -i "$1" -an -map_metadata -1 -vf "fps=30,hflip,hqdn3d=1.2:1.0:3:3,scale=1080:1920:flags=lanczos,unsharp=5:5:0.35:5:5:0,\
colorbalance=rm=0.006:bm=-0.003,curves=all='0/0 0.12/0.125 0.5/0.545 0.8/0.845 1/1',eq=saturation=0.97,format=yuv420p" \
 -c:v libx264 -preset fast -crf 14 -g 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv public/video/author.mp4
