import numpy as np, soundfile as sf, parselmouth, json, pedalboard
from parselmouth.praat import call
from scipy.ndimage import uniform_filter1d
sr=48000; OFF=11.88; TUNE=0.06
y,_=sf.read('v2_tuned.wav')
chords=json.load(open('chords.json')); ct=np.array([c[0] for c in chords]); cl=[c[1] for c in chords]
names='C C# D D# E F F# G G# A A# B'.split()
def scale_at(t):
  k=max(np.searchsorted(ct,t+OFF)-1,0); lab=cl[k]; sc=[0,2,3,5,7,8,10]
  if lab=='G': sc[6]=11
  if lab=='F': sc[5]=9
  if lab=='C': sc[2]=4
  return sc
def third_above(k,t):
  sc=scale_at(t); pc=k%12
  if pc not in sc:  # chromatic note: nearest scale degree
    pc=min(sc,key=lambda s:min((s-pc)%12,(pc-s)%12))
  i=sc.index(pc); h=sc[(i+2)%7]; iv=(h-pc)%12
  return iv
snd=parselmouth.Sound(y,sampling_frequency=sr)
man=call(snd,'To Manipulation',0.01,75,700); pt=call(man,'Extract pitch tier')
n=call(pt,'Get number of points')
T=np.array([call(pt,'Get time from index',i+1) for i in range(n)]); F=np.array([call(pt,'Get value at index',i+1) for i in range(n)])
M=69+12*np.log2(F/440)
sh=np.full(n,np.nan)
regions=np.split(np.arange(n),np.where(np.diff(T)>0.03)[0]+1)
for R in regions:
  if len(R)<5: continue
  m=M[R]; ms=uniform_filter1d(m,13,mode='nearest'); lab=np.round(ms-TUNE).astype(int)
  cut=np.r_[0,np.where(np.diff(lab)!=0)[0]+1,len(m)]
  xs=[];vs=[]
  for a,b in zip(cut[:-1],cut[1:]):
    if b-a<6: continue
    iv=third_above(lab[a],T[R][a]); xs+=[a,b-1]; vs+=[iv,iv]
  if xs: sh[R]=uniform_filter1d(np.interp(np.arange(len(R)),xs,vs),5)
sh=np.nan_to_num(sh,nan=3.5)
call(pt,'Remove points between',0,snd.duration)
for t,f,s in zip(T,F,sh): call(pt,'Add point',t,f*2**(s/12))
call([pt,man],'Replace pitch tier')
h=call(man,'Get resynthesis (overlap-add)').values[0]
sf.write('bv_harm.wav',h.astype(np.float32),sr,subtype='FLOAT')
print('harmony done; interval distribution', np.unique(np.round(sh),return_counts=True))
# doubles: tiny pitch offsets via Rubber Band (pedalboard)
for name,cents in [('dblL',+8),('dblR',-7)]:
  d=pedalboard.time_stretch(y[None,:].astype(np.float32),sr,stretch_factor=1.0,pitch_shift_in_semitones=cents/100,high_quality=True)[0]
  d=d[:len(y)] if len(d)>=len(y) else np.pad(d,(0,len(y)-len(d)))
  sf.write(f'bv_{name}.wav',d.astype(np.float32),sr,subtype='FLOAT')
  c=np.correlate(y[48000*50:48000*51],d[48000*50-2000:48000*51+2000],'valid'); print(name,'latency samples',np.argmax(c)-2000)
