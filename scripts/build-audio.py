"""Дауысты кесіп-өңдейді, авторлық музыка мен SFX синтездейді, SRT жазады.
Қолданылуы: python3 scripts/build-audio.py IMG_1042.mp4"""
import json, subprocess, sys, tempfile, os
import numpy as np, scipy.io.wavfile as W
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; FPS=30; OUT='public/audio/'
edit=json.load(open('src/data/edit.json')); caps=json.load(open('src/data/captions.json'))
fr=lambda t:int(t*FPS+.5)
rng=np.random.default_rng(2027)
def save(n,x,peak=None):
    if peak: x=x/np.abs(x).max()*peak
    W.write(OUT+n,SR,(np.clip(x,-1,1)*32767).astype(np.int16))
def filt(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo,'high',fs=SR,output='sos'),x,axis=0)
    if hi: x=sosfilt(butter(o,hi,'low',fs=SR,output='sos'),x,axis=0)
    return x
# --- Дауыс
with tempfile.TemporaryDirectory() as d:
    raw,cut=d+'/r.wav',d+'/c.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-i',sys.argv[1],'-vn','-ac','1','-ar',str(SR),'-c:a','pcm_f32le',raw],check=True)
    a=W.read(raw)[1].astype(float); parts=[]; f=int(.012*SR); r=.5-.5*np.cos(np.linspace(0,np.pi,f))
    for s in edit['segments']:
        n=(fr(s['out'])-fr(s['in']))*SR//FPS; b=fr(s['in'])*SR//FPS
        p=a[b:b+n].copy(); p[:f]*=r; p[-f:]*=r[::-1]; parts.append(p)
    v=np.concatenate(parts); W.write(cut,SR,v.astype(np.float32))
    chain=('highpass=f=80,afftdn=nr=10:nf=-60:tn=1,equalizer=f=280:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1:g=2.5,'
           'volume=12dB,deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-21dB:ratio=2.6:attack=8:release=140:makeup=2,'
           'loudnorm=I=-16:TP=-2:LRA=7')
    subprocess.run(['ffmpeg','-v','error','-y','-i',cut,'-af',chain,'-ar',str(SR),'-c:a','pcm_s16le',OUT+'voice.wav'],check=True)
DUR=len(v)/SR; N=len(v)
def tl(src):
    t=0
    for s in edit['segments']:
        if src<=s['out']: return t+max(0,fr(src)-fr(s['in']))/FPS
        t+=(fr(s['out'])-fr(s['in']))/FPS
    return t
# --- Музыка: түпнұсқа, 75 bpm, ambient pad + жұмсақ фортепиано
beat=.8; hz=lambda m:440*2**((m-69)/12)
def room(sec,seed):
    g=np.random.default_rng(seed); n=int(sec*SR); t=np.arange(n)/SR
    return filt(g.standard_normal((n,2))*np.exp(-t*4.5/sec)[:,None],180,4500)
M=np.zeros((N+SR*4,2)); P=np.zeros_like(M)
def pad(m,t0,d,g):
    n=int((d+1.6)*SR); t=np.arange(n)/SR; e=np.minimum(1,t/1.2)*np.minimum(1,(d+1.6-t)/1.6)
    i=int(t0*SR)
    for ch,dt in ((0,-.04),(1,.04)):
        x=sum(np.sin(2*np.pi*hz(m+k)*t*h+k*9)/h**2.2 for h in (1,2,3) for k in (dt,-dt*.6))
        x=x*e*g*(1+.12*np.sin(2*np.pi*.17*t+ch)); q=min(n,len(M)-i); M[i:i+q,ch]+=x[:q]
def key(m,t0,g,pan=0):
    n=int(2.8*SR); t=np.arange(n)/SR; f=hz(m)
    x=sum(np.sin(2*np.pi*f*h*(1+.0003*h*h)*t)*np.exp(-t*(1.3+.75*h))/h**1.7 for h in range(1,7))
    x*=np.minimum(1,t/.009); i=int(t0*SR); q=min(n,len(P)-i)
    if q>0: P[i:i+q]+=x[:q,None]*g*np.array([1-pan,1+pan])
warm=tl(25.57)   # эмоциялық бөлімде музыка жылырақ реңкке ауысады
A=[[47,59,62,66],[43,55,59,62],[50,57,62,66],[45,57,61,64]]
B=[[50,57,62,66],[43,55,59,66],[45,57,61,64],[43,55,62,66]]
def section(ch,t0,t1,full):
    k=0; t=t0
    while t<t1-.1:
        c=ch[k%4]; d=min(4*beat,t1-t)
        for m in c: pad(m,t,d,.05 if m>50 else .075)
        pat=[(0,c[2]+12),(1,c[3]+12),(2.5,c[1]+12)]+([(1.5,c[2]+12),(3,c[3]+12),(3.5,c[2]+24)] if full else [])
        for b,m in pat:
            if b*beat<d: key(m,t+b*beat+rng.uniform(0,.012),rng.uniform(.10,.13),rng.uniform(-.25,.25))
        t+=4*beat; k+=1
# такт торы warm нүктесіне дәл келеді
start=warm-np.ceil(warm/(4*beat))*4*beat
off=int(-start*SR); M=np.zeros((N+off+SR*4,2)); P=np.zeros_like(M)
section(A,0,off/SR+warm,False); section(B,off/SR+warm,off/SR+DUR,True)
key(74,off/SR+DUR-1.1,.1)
P=filt(P,None,2600); dry=M*.8+P; ir=room(2.4,5)
wet=np.stack([fftconvolve(dry[:,c],ir[:,c])[:len(dry)] for c in (0,1)],1); wet*=.35*np.sqrt((dry**2).mean()/(wet**2).mean())*2
mus=filt(dry+wet,45,7000)[off:off+N]; n=int(.12*SR); mus[:n]*=np.linspace(0,1,n)[:,None]; n=int(1.3*SR); mus[-n:]*=(np.cos(np.linspace(0,np.pi/2,n))**1.5)[:,None]
save('music.wav',mus,.7)
# --- SFX
def env(d,a,k): t=np.arange(int(d*SR))/SR; return t,np.minimum(1,t/a)*np.exp(-t*k)
t,e=env(1.6,.006,3.2); save('impact.wav',filt(np.sin(2*np.pi*(46*t+14*(1-np.exp(-t*9))/9*2))*e+.12*rng.standard_normal(len(t))*np.exp(-t*14),30,900),.8)
def noise(d): return rng.standard_normal(int(d*SR))
d=.6; t=np.arange(int(d*SR))/SR; h=np.sin(np.pi*(t/d)**.7)**2; x=noise(d)
save('whoosh.wav',filt(x,250,1000)*h*(1-t/d*.5)+.4*filt(x,1000,3200)*h**2,.6)
t,e=env(.09,.001,70); save('click.wav',(np.sin(2*np.pi*1150*t)*.6+np.sin(2*np.pi*640*t))*e,.5)
d=.42; t=np.arange(int(d*SR))/SR; g=np.interp(t,np.linspace(0,d,15),np.r_[0,rng.uniform(.15,1,13),0]); save('paper.wav',filt(noise(d),1400,6500)*g,.5)
d=2.2; x=np.zeros(int(d*SR)); p=.05
while p<d-.1:
    i=int(p*SR); t,e=env(.045,.0008,130); k=filt(rng.standard_normal(len(t)),900,4200)*e; x[i:i+len(k)]+=k*rng.uniform(.5,1); p+=rng.uniform(.075,.16)
save('typing.wav',x,.5)
# --- SRT
ts=lambda s:'%02d:%02d:%02d,%03d'%(s//3600,s//60%60,s%60,round(s%1*1000)%1000)
with open('out/subtitles-kk.srt','w') as f:
    for i,c in enumerate(caps,1): f.write(f"{i}\n{ts(tl(c['start']))} --> {ts(tl(c['end']))}\n"+'\n'.join(c['lines'])+'\n\n')
print('duration',DUR,'warm',warm)
