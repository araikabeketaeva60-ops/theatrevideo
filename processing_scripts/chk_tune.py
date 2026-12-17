import numpy as np, soundfile as sf, librosa, sys
from scipy.ndimage import uniform_filter1d
TUNE=0.06
for fn in ['v1_clean.wav','v2_tuned.wav']:
  y,sr=sf.read(fn); print(fn,'len s',len(y)/sr)
  f0,_,_=librosa.pyin(librosa.resample(y,orig_sr=sr,target_sr=16000),fmin=80,fmax=1000,sr=16000,frame_length=1024,hop_length=160)
  m=librosa.hz_to_midi(f0); devs=[]
  v=~np.isnan(m); idx=np.where(v)[0]; br=np.where(np.diff(idx)>3)[0]+1
  for R in np.split(idx,br):
    if len(R)<15: continue
    mm=m[R]; ms=uniform_filter1d(mm,13,mode='nearest'); lab=np.round(ms-TUNE)
    cut=np.r_[0,np.where(np.diff(lab)!=0)[0]+1,len(mm)]
    for a,b in zip(cut[:-1],cut[1:]):
      if b-a<10: continue
      q=max(1,(b-a)//5); c=np.median(mm[a+q:b-q]); devs.append(abs(c-np.round(c-TUNE)-TUNE)*100)
  devs=np.array(devs); print('  notes',len(devs),'median dev c',round(np.median(devs),1),'p75',round(np.percentile(devs,75),1),'>30c %',round((devs>30).mean()*100,1))
