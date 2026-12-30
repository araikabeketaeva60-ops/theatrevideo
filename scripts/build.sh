#!/bin/bash
# Full build: scripts/build.sh SOURCE.mp4 rvm_mobilenetv3_fp32.onnx
# Model: github.com/PeterL1n/RobustVideoMatting, release v1.0.0. Python: numpy scipy opencv-python-headless onnxruntime
set -e
cd "$(dirname "$0")/.."; T=$(mktemp -d); mkdir -p out
if [ -z "$RENDER_ONLY" ]; then
  bash scripts/voice.sh "$1" public/voice.wav
  python3 scripts/sound.py
  # chunk borders sit inside discarded pauses
  pids=(); for c in "0 420" "420 381" "801 439" "1240 424"; do set -- "$1" "$2" $c; python3 scripts/grade.py "$1" "$2" $T/g$3 $3 $4 & pids+=($!); done
  for p in "${pids[@]}"; do wait $p; done
  for k in open tense; do
    for f in 0 420 801 1240; do echo "file '$T/g${f}_$k.mp4'"; done > $T/l.txt
    ffmpeg -v error -y -f concat -safe 0 -i $T/l.txt -c copy -movflags +faststart public/$k.mp4
  done
fi
npx remotion render src/index.ts Reel $T/raw.mp4 --concurrency=4 --log=warn ${BROWSER_EXE:+--browser-executable=$BROWSER_EXE} --audio-codec=aac --audio-bitrate=320k
# final master: two-pass loudness to -14 LUFS / -1.5 dBTP, picture untouched
J=$(ffmpeg -hide_banner -nostats -i $T/raw.mp4 -vn -af loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i $T/raw.mp4 -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=9:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" -c:a aac -b:a 256k -movflags +faststart out/reel.mp4
rm -rf $T; ls -la out/reel.mp4
