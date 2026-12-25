#!/bin/bash
# prep.sh <uploads> <out>: тұрақтандыру + шу азайту + түс түзету (бет-әлпет өзгертілмейді)
U=$1; O=$2; TMP=${3:-/tmp/vs}; mkdir -p $TMP
c(){ # атауы көзі ss ұзақтық жылдамдық crop(w:h:x:y) өлшем smoothing
 local n=$1 f=$(ls $U/$2*) ss=$3 d=$4 sp=$5 cr=$6 sz=$7 sm=$8 e=${9:-0}
 [ -s $O/$n.mp4 ] && return
 ffmpeg -v error -y -ss $ss -t $d -i "$f" -an -vf "vidstabdetect=shakiness=6:accuracy=9:result=$TMP/$n.trf" -f null - 
 ffmpeg -v error -y -ss $ss -t $d -i "$f" -an -vf "vidstabtransform=input=$TMP/$n.trf:smoothing=$sm:zoom=3:optzoom=0:interpol=bicubic,crop=$cr,hqdn3d=2:1.5:4:4,setpts=PTS/$sp,fps=30,scale=$sz:flags=lanczos,unsharp=5:5:0.55:5:5:0,eq=contrast=1.07:saturation=1.12:brightness=$e:gamma=1.04,colorbalance=rs=-.015:bs=.035:rh=.03:bh=-.025,format=yuv420p" -c:v libx264 -preset fast -crf 15 -g 15 -bf 0 $O/$n.mp4; echo "$n $(ffprobe -v error -show_entries stream=nb_frames,width,height -of csv=p=0 $O/$n.mp4)"; }
A(){ c march 737d6185 4.3 10.2 1 720:720:0:440 1080:1080 25 .02; c row a28d7e73 2.7 5.3 1 576:640:0:380 972:1080 20; c poem b01fc41a 0.3 39.4 1 576:760:0:90 804:1060 30
 c lant 6660aee7 0 5.9 .5 1080:900:0:770 1296:1080 40; c prin befa7196 0 5.35 .55 1080:607:0:612 1920:1080 40; c mir 29837378 5.2 3.2 1 720:860:0:70 720:860 25; }
B(){ c sing 29837378 7.0 16.5 1 720:760:0:90 1000:1056 25; c apple 5fc25527 23.5 16.5 1 720:760:0:0 1000:1056 25; c teke 9ef8185c 0 9.6 1 720:810:0:215 960:1080 25; c ayaz a28d7e73 21.0 14 1 576:640:0:384 972:1080 25
 c joy 2ba1aa6c 6.2 7.2 1 720:760:0:20 1000:1056 25; }
C(){ c scarf 355bdda4 10.8 47.5 1 1024:576:0:0 1920:1080 25; c f2027 a28d7e73 37.0 4.6 .8 576:724:0:224 860:1080 30; c fjoy 2ba1aa6c 7.0 1.9 .5 720:700:0:20 1100:1070 25; c fwave 2ba1aa6c 0.4 2.6 .6 720:700:0:20 1100:1070 25; c fscarf 355bdda4 52.5 5 .75 1024:576:0:0 1920:1080 25; c fsing 5fc25527 40 3 .55 720:700:0:0 1100:1070 25; }
A & B & C & wait
