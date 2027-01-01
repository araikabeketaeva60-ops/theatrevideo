"""Builds public/mix.wav: cleaned voice cut to src/edl.json + original piano score + synthesized foley.
usage: mix.py SOURCE_VIDEO WORKDIR"""
import json,subprocess,sys,wave,os
import numpy as np, mido
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000
src,wd=sys.argv[1:3]; here=os.path.dirname(os.path.abspath(__file__)); root=os.path.dirname(here)
edl=json.load(open(root+'/src/edl.json'));fps=edl['fps']
q=lambda s:round(s*fps)/fps
def run(*a): subprocess.run(a,check=True)
def rd(p):
  w=wave.open(p);a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
  return a.reshape(-1,w.getnchannels())
def wr(p,a):
  w=wave.open(p,'wb');w.setnchannels(a.shape[1]);w.setsampwidth(2);w.setframerate(SR)
  w.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes());w.close()
def filt(a,lo=None,hi=None):
  if lo:a=sosfilt(butter(2,lo,'high',fs=SR,output='sos'),a,axis=0)
  if hi:a=sosfilt(butter(2,hi,'low',fs=SR,output='sos'),a,axis=0)
  return a
run('ffmpeg','-v','error','-y','-i',src,'-vn','-ac','1','-ar',str(SR),'-af',
 'highpass=f=80,afftdn=nr=10:nf=-60,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=2,highshelf=f=9000:g=1.5,deesser=i=0.35,'
 'volume=10dB,acompressor=threshold=-22dB:ratio=2.8:attack=12:release=160:makeup=2,alimiter=limit=0.8:level=0',wd+'/v.wav')
v=rd(wd+'/v.wav')[:,0]
pos={};t=0;parts=[]
for c in edl['cuts']:
  d=q(c['out']-c['in']);h=q(c.get('hold',0));pos[c['id']]=t
  s=v[round(c['in']*SR):round(c['in']*SR)+round(d*SR)].copy()
  f=int(.018*SR);s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f)
  parts+=[s,np.zeros(round(h*SR))];t+=d+h
T=t+edl['endCard'];N=round(T*SR)
voice=np.concatenate(parts);voice=np.pad(voice,(0,N-len(voice)))
at=lambda id,s:pos[id]+s-next(c['in'] for c in edl['cuts'] if c['id']==id)
drop,turn,lift,end=at('hook2',5.75),pos['turn'],pos['time'],t
# ---- score: original, 72 bpm, D major
mid=mido.MidiFile(ticks_per_beat=480);B=60/72
ev=[]
def n(ch,p,s,d,vel): ev.append((s,1,ch,p,int(vel)));ev.append((s+d,0,ch,p,0))
def chord(s,bass,notes,vel,bars=1,pad=True):
  L=4*B*bars; n(0,bass,s,L,vel); n(0,bass+12,s+.01,L*.9,vel*.7)
  for i,(b,p) in enumerate(zip([.5,1,1.5,2.5,3],notes)): n(0,p,s+b*B+(i%2)*.012,1.8*B,vel*(.72 if i%2 else .86))
  if pad:
    for p in notes[:3]: n(1,p,s,L*1.02,58);n(2,p-12,s,L*1.02,44)
Bm,G_,D,A=(35,[62,66,69,74,73]),(31,[62,66,71,74,69]),(38,[61,66,69,73,76]),(33,[61,64,69,73,71])
# hook: lone low notes, then silence
n(0,35,0,drop,50);n(0,47,0.02,drop,38);n(0,66,B*2,2,34);n(0,62,B*4,1.2,30)
s=turn;i=0
while s+4*B<lift-.1:
  c=[G_,D,A,Bm][i%4];chord(s,*c,50+min(i,4)*2);s+=4*B;i+=1
# ritard gap is bridged by the held pad; lift lands exactly on the payoff line
if lift-s>.3: n(0,33,s,lift-s,46);n(0,69,s+.02,lift-s,38)
s=lift;i=0
while s<end-.5:
  c=[(31,[62,66,71,74,78]),(33,[61,64,69,73,76]),D,Bm][i%4];chord(s,*c,66-min(i,3)*3);s+=4*B;i+=1
s=max(s,end);n(0,38,s,4,54);[n(0,p,s+.12*k,4,44) for k,p in enumerate([57,62,66,69,74])];[n(1,p,s-.2,3.5,50) for p in(50,57,62,66)]
tr=mido.MidiTrack();mid.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(72)))
for ch,pr in((0,0),(1,89),(2,48)): tr.append(mido.Message('program_change',channel=ch,program=pr))
last=0;ev.sort(key=lambda e:(e[0],e[1]))
for s,on,ch,p,vel in ev:
  k=round(s/B*480);tr.append(mido.Message('note_on' if on else 'note_off',channel=ch,note=p,velocity=vel,time=max(0,k-last)));last=max(k,last)
mid.save(wd+'/s.mid')
run('fluidsynth','-ni','-q','-g','0.7','-r',str(SR),'-F',wd+'/m.wav','-o','synth.reverb.active=0','/usr/share/sounds/sf2/FluidR3_GM.sf2',wd+'/s.mid')
m=rd(wd+'/m.wav');m=np.pad(m,((0,max(0,N-len(m))),(0,0)))[:N]
rng=np.random.default_rng(7);L=int(2.6*SR)
ir=rng.normal(size=(L,2))*np.exp(-np.arange(L)/SR*2.6)[:,None];ir=filt(ir,250,4200);ir/=np.sqrt((ir**2).sum(0))
m=filt(m,45,6500);m=m+.35*np.stack([fftconvolve(m[:,k],ir[:,k])[:N] for k in(0,1)],1)
tt=np.arange(N)/SR
def auto(pts): return np.interp(tt,*zip(*pts))
g=auto([(0,0),(.15,.9),(drop-.15,.9),(drop+.1,.12),(turn-.1,.12),(turn+.25,1),(lift-.3,1),(lift+.5,1.35),(end-.3,1.1),(end+.3,1.5),(T-1.3,1.4),(T,0)])
env=np.sqrt(filt(voice**2,hi=5).clip(0));duck=1-.5*np.clip(env/.06,0,1);duck=filt(duck,hi=3)
m*=(g*duck)[:,None]
m*=10**(-29.5/20)/np.sqrt((m**2).mean())
# ---- foley (all synthesized)
fx=np.zeros((N,2))
def add(t0,a,db):
  a=np.asarray(a);a=a/np.abs(a).max()*10**(db/20);k=round(t0*SR);e=min(N,k+len(a));fx[k:e]+=a[:e-k,None]
def x(d): return np.arange(int(d*SR))/SR
def thump(f=52,d=1.1): z=x(d);return np.sin(2*np.pi*(f*z+6*(1-np.exp(-z*18))/18*3))*np.exp(-z*4.5)*np.minimum(1,z/.008)
def hinge(d=.8): z=x(d);return filt(rng.normal(size=len(z)),500,2200)*np.sin(np.pi*z/d)**2
def click(d=.12): z=x(d);return filt(rng.normal(size=len(z)),300,2600)*np.exp(-z*70)+.8*np.sin(2*np.pi*150*z)*np.exp(-z*45)
def sheet(d=.35): z=x(d);e=np.sin(np.pi*z/d)**1.5*(1+.6*np.sin(2*np.pi*17*z));return filt(rng.normal(size=len(z)),1800,7500)*e
add(drop+.05,thump(),-17)
add(pos['day']+.35,click(.09),-33);add(pos['day']+.45,hinge(),-37)
for k in range(4): add(at('ai',16.1)+k*.55,sheet(),-35)
add(lift+1.05,click(),-25);add(lift,thump(46,1.6),-19)
mix=voice[:,None]*1.0+m+fx
wr(wd+'/premix.wav',mix);wr(wd+'/music_only.wav',m*3)
import re
f=lambda extra:f'loudnorm=I=-14:TP=-1.5:LRA=11{extra}'
o=subprocess.run(['ffmpeg','-hide_banner','-i',wd+'/premix.wav','-af',f(':print_format=json'),'-f','null','-'],capture_output=True,text=True).stderr
j=json.loads(o[o.rindex('{'):o.rindex('}')+1]);gain=-14-float(j['input_i'])
# static gain + true-peak limiter (oversampled) keeps the natural dynamics
for _ in range(3):
  run('ffmpeg','-v','error','-y','-i',wd+'/premix.wav','-af',f'volume={gain}dB,aresample=192000,alimiter=limit=0.84:attack=4:release=60:level=0,aresample={SR}','-ar',str(SR),root+'/public/mix.wav')
  o=subprocess.run(['ffmpeg','-hide_banner','-i',root+'/public/mix.wav','-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr
  I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',o)[-1]);tp=re.findall(r'Peak:\s+(-?[\d.]+)',o)[-1];gain+=-14-I
  print('LUFS',I,'TP',tp)
sp=env>.02;print('voice-music during speech dB',20*np.log10(np.sqrt((voice[sp]**2).mean())/np.sqrt((m[sp]**2).mean())))
print('total',T,{k:round(a,2) for k,a in pos.items()},'end',t)
