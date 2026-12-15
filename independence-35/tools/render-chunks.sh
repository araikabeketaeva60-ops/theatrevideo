#!/usr/bin/env bash
# Resumable render: 6 muted video chunks (450 frames) + full audio WAV, then lossless concat + mux.
set -uo pipefail
B="${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell}"
C="${CONCURRENCY:-3}"
mkdir -p output/chunks
for i in 0 1 2 3 4 5; do
  a=$((i*450)); b=$((a+449)); f=output/chunks/part$i.mp4
  [ -s "$f.done" ] && continue
  npx remotion render src/index.ts Independence35 "$f" --frames=$a-$b --muted --codec=h264 --crf=16 --pixel-format=yuv420p \
    --browser-executable="$B" --concurrency=$C --log=error 2>&1 | grep -viE "memory|docker|cgroup|meminfo"
  [ -s "$f" ] && echo ok > "$f.done" && echo "chunk $i done"
done
if [ ! -s output/chunks/audio.wav.done ]; then
  npx remotion render src/index.ts Independence35 output/chunks/audio.wav --codec=wav --browser-executable="$B" --log=error 2>&1 | grep -viE "memory|docker|cgroup|meminfo"
  [ -s output/chunks/audio.wav ] && echo ok > output/chunks/audio.wav.done && echo "audio done"
fi
