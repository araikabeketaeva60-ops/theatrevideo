#!/bin/bash
# Voice chain: rumble cut -> gentle FFT denoise -> EQ (mud -, presence +) -> light de-ess -> soft compression -> level
set -e
ffmpeg -v error -y -i "$1" -vn -af "aresample=48000,highpass=f=75,afftdn=nr=8:nf=-58:tn=1,\
equalizer=f=260:t=q:w=1.0:g=-1.8,equalizer=f=3400:t=q:w=1.1:g=1.8,treble=g=1.2:f=9500,deesser=i=0.25:m=0.4:f=0.5,\
acompressor=threshold=-26dB:ratio=2.4:attack=12:release=160:makeup=3:knee=6,\
loudnorm=I=-16:TP=-2:LRA=7,aresample=48000" -ac 2 -c:a pcm_s16le "$2"
