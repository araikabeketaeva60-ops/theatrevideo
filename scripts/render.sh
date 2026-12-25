#!/usr/bin/env bash
# Видео кодируется ровно один раз (H.264 High, CRF 16); звук мастерится отдельно и добавляется через -c:v copy.
set -euo pipefail; cd "$(dirname "$0")/.."; mkdir -p out
CH="${CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}"; B=()
[ -x "$CH" ] && B=(--browser-executable="$CH")
OUT=out/AI_QATE_02_PREMIUM_REELS.mp4
npx remotion render src/index.ts AIQate02 out/mix.wav --codec=wav --log=error "${B[@]}"
npx remotion render src/index.ts AIQate02 out/video.mp4 --muted --codec=h264 --crf=16 --x264-preset=slow --concurrency=4 --log=error "${B[@]}"
# двухпроходная нормализация под Reels: -14 LUFS, TP -1.5
M=$(ffmpeg -hide_banner -i out/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$M" | grep "\"$1\"" | cut -d'"' -f4; }
ffmpeg -v error -y -i out/video.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 320k -ar 48000 -ac 2 -movflags +faststart -metadata title="ЖИ-ге қате жазып келіппін. 2-бөлім" "$OUT"
rm out/video.mp4; echo "OK $OUT"
