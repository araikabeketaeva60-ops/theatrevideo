import numpy as np, soundfile as sf, librosa
inst,sr=sf.read('inst.wav'); vox,_=sf.read('vox_raw.wav'); im=inst.mean(1); vm=vox.mean(1)
OFF=11.885
yi=librosa.resample(im,orig_sr=sr,target_sr=22050)
print('inst tuning (semitone frac):',librosa.estimate_tuning(y=yi,sr=22050))
f0=np.load('f0.npy'); t=np.arange(len(f0))*0.01
C=librosa.feature.chroma_cqt(y=yi,sr=22050,hop_length=220); C=C/(C.max(0,keepdims=True)+1e-9)
v=~np.isnan(f0); pc=(np.round(librosa.hz_to_midi(f0[v]))%12).astype(int); tv=t[v]
for w0 in range(0,210,30):
  m=(tv>=w0)&(tv<w0+30); best=[]
  for off in np.arange(11.0,12.8,0.02):
    fr=np.round((tv[m]+off)/(220/22050)).astype(int); best.append((C[pc[m],fr].mean(),off))
  best.sort(); print('win',w0,'best off',round(best[-1][1],2), 'n',m.sum())
midi=librosa.hz_to_midi(f0)
dev=(midi-np.round(midi))*100
print('vocal tuning offset (median cents dev):',np.nanmedian(dev))
# note segmentation: stable segments
from itertools import groupby
seg=[];i=0;n=len(midi)
while i<n:
  if np.isnan(midi[i]): i+=1; continue
  j=i
  while j+1<n and not np.isnan(midi[j+1]) and abs(midi[j+1]-midi[j])<0.35: j+=1
  if j-i>=8: seg.append((i,j,np.median(midi[i:j+1])))
  i=j+1
d=np.array([(s[2]-round(s[2]))*100 for s in seg]); L=np.array([s[1]-s[0] for s in seg])
print('notes',len(seg),'abs dev cents median',np.median(abs(d)),'p75',np.percentile(abs(d),75),'>30c',(abs(d)>30).mean())
names=librosa.midi_to_note
from collections import Counter
print(Counter([int(round(s[2]))%12 for s in seg]).most_common())
# phrase map in inst time
voiced=(~np.isnan(f0)).astype(float); 
rms=librosa.feature.rms(y=librosa.resample(vm,orig_sr=sr,target_sr=16000),frame_length=1024,hop_length=160)[0][:len(f0)]
act=(rms>np.percentile(rms,40))
# group phrases: gaps>0.6s
idx=np.where(act)[0]; ph=[];s=idx[0];p=idx[0]
for k in idx[1:]:
  if k-p>60: ph.append((s,p)); s=k
  p=k
ph.append((s,p))
for a,b in ph:
  if b-a<30: continue
  mm=midi[a:b]; print(f'{a*0.01+OFF:7.2f}-{b*0.01+OFF:7.2f}  len {(b-a)*0.01:5.2f} pitch {np.nanmedian(mm):5.1f} max {np.nanpercentile(mm,95):5.1f} lvl {20*np.log10(rms[a:b].mean()):5.1f}')
