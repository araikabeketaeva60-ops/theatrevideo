#!/usr/bin/env bash
# Рендер + соңғы экспорт: H.264 ~17 Mbps, AAC 48 kHz, −14 LUFS, true peak ≤ −1 dBTP
set -euo pipefail
mkdir -p out
npx remotion render LifeStrategy2027 out/master.mov --codec=h264 --crf=8 --audio-codec=pcm-16 --concurrency="${CONCURRENCY:-4}" ${BROWSER:+--browser-executable=$BROWSER}
CH="alimiter=limit=0.8:attack=4:release=80:level=false"
J=$(ffmpeg -hide_banner -i out/master.mov -vn -af "$CH,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
GAIN=$(python3 -c "print(round(-14-($(g input_i)),2))")
ffmpeg -v error -y -i out/master.mov -map 0:v -map 0:a -r 30 \
 -af "$CH,volume=${GAIN}dB,aresample=192000,alimiter=limit=0.80:attack=3:release=60:level=false,aresample=48000" \
 -c:v libx264 -preset medium -profile:v high -level 4.2 -pix_fmt yuv420p -b:v 17M -minrate 15M -maxrate 20M -bufsize 20M -x264-params nal-hrd=vbr -g 60 \
 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -movflags +faststart out/2027-life-strategy-reels.mp4
