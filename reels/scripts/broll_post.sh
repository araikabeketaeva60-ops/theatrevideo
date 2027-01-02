#!/bin/bash
# broll_post.sh <cycles_out_dir> <public_dir> — grade B-roll to match, encode the 60 fps pen shot
set -e; W=$1; O=$2
G="eq=contrast=1.05:brightness=0.035:saturation=1.16,colorbalance=rm=0.02:gm=-0.008:bm=-0.008:rh=0.01:gh=-0.005"
for s in list pen; do ffmpeg -nostdin -v error -y -i $W/$s.png -vf "format=gbrp,$G" $O/$s.png; done
ffmpeg -nostdin -v error -y -framerate 60 -start_number 4 -i $W/h%04d.png \
  -vf "format=yuv444p,$G,scale=1080:1920:flags=lanczos:out_color_matrix=bt709,tpad=stop_mode=clone:stop_duration=2,noise=alls=3:allf=t,format=yuv420p" \
  -r 60 -c:v libx264 -preset veryfast -crf 10 -g 30 -colorspace bt709 -color_primaries bt709 -color_trc bt709 $O/write.mp4
