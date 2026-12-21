#!/bin/bash
# usage: stills.sh CompId out_name frame1 frame2 ...
cd /home/user/theatrevideo
S=/tmp/claude-0/s/835384929424/scratchpad
comp=$1; name=$2; shift 2
files=()
for fr in "$@"; do
  npx remotion still src/index.ts $comp $S/${name}_$fr.png --frame=$fr --gl=swangle --scale=0.4 --log=error >/dev/null 2>&1 || echo "fail $fr"
  files+=(-i $S/${name}_$fr.png)
done
ffmpeg -v error -y "${files[@]}" -filter_complex hstack=$# $S/$name.jpg
