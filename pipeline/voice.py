"""Тазаланған дауысты монтаж тізімімен жинау."""
import sys,subprocess,numpy as np,soundfile as sf
from cuts import *
S=sys.argv[1]; R=48000
raw,_=sf.read(S+'/an/a48.wav'); raw=raw.mean(1) if raw.ndim>1 else raw
cl,_=sf.read(S+'/an/dfn1.wav'); v=cl*.965+raw*.035   # табиғи реңк үшін сәл түпнұсқа
T=timeline(); out=np.zeros(T[-1]['end']*R//FPS)
for s in T:
    sf.write(S+'/an/t.wav',v[int(s['src_in']*R):int(s['src_out']*R)],R)
    subprocess.run(['ffmpeg','-v','error','-y','-i',S+'/an/t.wav','-af',f'atempo={SPEED}',S+'/an/t2.wav'],check=True)
    x,_=sf.read(S+'/an/t2.wav'); f=int(.012*R); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    p=s['start']*R//FPS; x=x[:len(out)-p]; out[p:p+len(x)]+=x
sf.write(S+'/an/cut_raw.wav',out,R)
af=("highpass=f=85,lowpass=f=14500,equalizer=f=240:t=q:w=1.1:g=-2.5,equalizer=f=450:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1:g=3,"
 "treble=f=9000:g=2.5,deesser=i=0.35,acompressor=threshold=-30dB:ratio=3:attack=6:release=120:makeup=8dB,"
 "acompressor=threshold=-16dB:ratio=2.5:attack=2:release=60:makeup=3dB,loudnorm=I=-16:TP=-2:LRA=6,aresample=48000")
subprocess.run(['ffmpeg','-v','error','-y','-i',S+'/an/cut_raw.wav','-af',af,'-ac','1',S+'/an/voice.wav'],check=True)
