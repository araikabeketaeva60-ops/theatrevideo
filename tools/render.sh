#!/bin/bash
# Бөліктерді қатар рендерлеп, біріктіреді. B нұсқасында тек сұрақ мәтіні бөлек.
set -e;  cd "$(dirname "$0")/.."; mkdir -p out/p
LAST=$(node -p 'require("./src/edl.json").total-1')
[ -n "$CHROME" ] && X="--browser-executable=$CHROME"
r(){ npx remotion render "$BUNDLE" Reel out/p/$1.mp4 --frames=$2 --muted --concurrency=2 --log=error $X "${@:3}"; }
BUNDLE=out/bundle; npx remotion bundle src/index.ts --out-dir out/bundle --log=error
r 1 0-399 & r 3 700-1039 & wait
r 2 400-699 & r 5 1130-$LAST & wait
r 4 1040-1129 & r 4b 1040-1129 --props='{"question":"Шаршаған жоқсың ба?"}' & wait
join(){ printf "file '%s.mp4'\n" 1 2 3 $1 5 > out/p/$1.txt
 ffmpeg -v error -y -f concat -safe 0 -i out/p/$1.txt -i public/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart "$2"; }
join 4 out/reel_A.mp4; join 4b out/reel_B.mp4; ls -la out/*.mp4
