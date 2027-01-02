#!/bin/bash
# build.sh <source.mp4> <workdir>   (workdir/tex must hold the ambientCG textures Wood051 and Paper001, 2K-JPG, unzipped)
set -e; cd "$(dirname "$0")/.."; SRC=$(realpath "$1"); W=$(realpath "$2"); mkdir -p $W/w $W/au public out
OUT=out/ARAI_MANASQYZY_02JAN_PREMIUM_REELS_FINAL.mp4
python3 scripts/check_font.py
if [ ! -f $W/w/w0126.png ]; then
  python3 broll/pages.py $W/tex node_modules/@fontsource/caveat/files
  for s in list pen; do python3 broll/scene.py $s $W/tex $W/w/$s.png 1200 56 1; done
  python3 broll/scene.py write $W/tex $W/w 720 8 2-126
fi
python3 broll/scene.py write $W/tex $W/strokes.json 100 1 1
python3 audio/mix.py "$SRC" node_modules/@audio-samples/piano-velocity4 $W/strokes.json $W/au; cp $W/au/mix.wav public/
bash scripts/footage.sh "$SRC" public; bash scripts/broll_post.sh $W/w public
npx remotion render src/index.ts Reel $W/video.mp4 --muted --codec=h264 --video-bitrate=20M --x264-preset=medium \
  --image-format=jpeg --jpeg-quality=97 --color-space=bt709 --concurrency=4 ${CHROME:+--browser-executable=$CHROME}
ffmpeg -v error -y -i $W/video.mp4 -i $W/au/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart $OUT
