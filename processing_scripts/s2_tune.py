import numpy as np, soundfile as sf, parselmouth, json
from parselmouth.praat import call
from scipy.ndimage import uniform_filter1d
sr=48000; OFF=11.88; TUNE=0.06; STR=0.75
y,_=sf.read('v1_clean.wav')
snd=parselmouth.Sound(y,sampling_frequency=sr)
man=call(snd,'To Manipulation',0.01,75,700)
pt=call(man,'Extract pitch tier')
n=call(pt,'Get number of points')
T=np.array([call(pt,'Get time from index',i+1) for i in range(n)])
F=np.array([call(pt,'Get value at index',i+1) for i in range(n)])
M=69+12*np.log2(F/440)
chords=json.load(open('chords.json'))
ct=np.array([c[0] for c in chords]); cl=[c[1] for c in chords]
names='C C# D D# E F F# G G# A A# B'.split()
SCALE={0,2,3,5,7,8,10,11}
def allowed(t):
  k=np.searchsorted(ct,t+OFF)-1; lab=cl[max(k,0)]
  r=names.index(lab.rstrip('m')); third=3 if lab.endswith('m') else 4
  return SCALE|{r,(r+third)%12,(r+7)%12}
# regions of contiguous points
breaks=np.where(np.diff(T)>0.03)[0]+1
regions=np.split(np.arange(n),breaks)
shift=np.zeros(n); devs_before=[]; ncorr=0; nnote=0; nkey=0
for R in regions:
  if len(R)<5: continue
  m=M[R]; ms=uniform_filter1d(m,13,mode='nearest'); lab=np.round(ms-TUNE)
  d=np.diff(lab); cut=np.r_[0,np.where(d!=0)[0]+1,len(m)]
  anchors=[]
  for a,b in zip(cut[:-1],cut[1:]):
    if b-a<10: continue
    q=max(1,(b-a)//5)
    c=np.median(m[a+q:b-q]); nnote+=1
    tgt=np.round(c-TUNE)+TUNE
    al=allowed(T[R][a])
    if int(np.round(c-TUNE))%12 not in al:
      lo=np.floor(c-TUNE)+TUNE; hi=np.ceil(c-TUNE)+TUNE
      cands=[x for x in (lo,hi) if int(round(x-TUNE))%12 in al]
      if cands:
        alt=min(cands,key=lambda x:abs(x-c))
        if abs(alt-c)<0.72: tgt=alt; nkey+=1
    dev=tgt-c; devs_before.append(abs(c-(np.round(c-TUNE)+TUNE)))
    s=0.0
    if 0.10<abs(dev)<0.75: s=STR*dev; ncorr+=1
    anchors.append((a,b,s))
  # build curve: constant on plateau, linear between plateaus
  if not anchors: continue
  sh=np.zeros(len(R)); xs=[];vs=[]
  for a,b,s in anchors: sh[a:b]=s; xs+= [a,b-1]; vs+=[s,s]
  idx=np.arange(len(R)); inter=np.interp(idx,xs,vs)
  mask=np.ones(len(R),bool)
  for a,b,s in anchors: mask[a:b]=False
  sh[mask]=inter[mask]
  shift[R]=uniform_filter1d(sh,3)
print('notes',nnote,'corrected',ncorr,'key-nudged',nkey,'mean |shift| cents',np.mean(np.abs(shift[shift!=0]))*100)
print('before: median abs dev cents',np.median(devs_before)*100)
call(pt,'Remove points between',0,snd.duration)
for t,f,s in zip(T,F,shift): call(pt,'Add point',t,f*2**(s/12))
call([pt,man],'Replace pitch tier')
out=call(man,'Get resynthesis (overlap-add)')
z=out.values[0]
sf.write('v2_tuned.wav',z.astype(np.float32),sr,subtype='FLOAT')
np.savez('tune_data.npz',T=T,F=F,shift=shift)
