#!/bin/bash
# қалған бөліктерді рендерлеп, дыбыспен біріктіру
set -e
cd "$(dirname "$0")/.."
node scripts/render.mjs 3 200-509
until [ $(ls public/sc/book2/*.png | wc -l) -ge 36 ] && [ $(ls public/sc/forest/*.png | wc -l) -ge 60 ]; do sleep 3; done
sleep 5
ffmpeg -v error -y -framerate 9.2 -i public/sc/forest/%03d.png -vf "minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,scale=1920:1080:flags=lanczos,unsharp=5:5:.6" -q:v 2 -start_number 0 public/sc/fly/%03d.jpg
python3 scripts/assets.py > /dev/null
echo "fly $(ls public/sc/fly | wc -l)"
node scripts/render.mjs 4 0-199 7305-7589
(for p in 0000 0200 0510 1500 2685 3015 3475 3642 4770 6190 7305; do echo "file 'p_$p.mp4'"; done) > out/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -i public/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart out/film.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 out/film.mp4; ls -la out/film.mp4; echo FINISHED
