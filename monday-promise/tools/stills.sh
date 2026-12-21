#!/bin/bash
# Берілген кадрлардан preview контакт-парағын жасайды: tools/stills.sh name f1 f2 ...
cd "$(dirname "$0")/.."
name=$1; shift
files=()
for fr in "$@"; do
  npx remotion still MondayPromise out/p_$fr.png --frame=$fr --scale=0.35 --log=error >/dev/null 2>&1 || echo "fail $fr"
  files+=(out/p_$fr.png)
done
n=${#files[@]}
ins=(); for x in "${files[@]}"; do ins+=(-i "$x"); done
ffmpeg -v error -y "${ins[@]}" -filter_complex "$(for i in $(seq 0 $((n-1))); do printf "[%d:v]drawtext=text='%s':x=10:y=10:fontsize=28:fontcolor=red:box=1[v%d];" $i "${@:$((i+1)):1}" $i; done)$(for i in $(seq 0 $((n-1))); do printf "[v%d]" $i; done)hstack=inputs=$n" out/sheet_$name.jpg
