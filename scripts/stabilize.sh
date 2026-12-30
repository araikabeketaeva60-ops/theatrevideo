#!/bin/bash
# Қолмен түсірілген архив кадрларын жұмсақ тұрақтандыру: stabilize.sh <media_dir>
cd "$1" || exit 1
for f in g372.mp4 h374.mp4 i375.mp4 j376.mov k625.mp4; do n=${f%.*}
 ( ffmpeg -v error -y -threads 1 -i $f -an -vf "vidstabdetect=shakiness=5:accuracy=9:result=$n.trf" -f null - </dev/null &&
   ffmpeg -v error -y -threads 1 -i $f -an -vf "vidstabtransform=input=$n.trf:smoothing=25:optzoom=1:interpol=bicubic" -c:v libx264 -preset ultrafast -crf 10 ${n}_st.mp4 </dev/null; echo $n ok ) &
done; wait
