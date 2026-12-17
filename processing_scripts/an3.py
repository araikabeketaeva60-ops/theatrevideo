import numpy as np, soundfile as sf, librosa
from scipy.signal import correlate
inst,sr=sf.read('inst.wav'); vox,_=sf.read('vox_raw.wav')
im=inst.mean(1); vm=vox.mean(1)
hop=240
def flux(x):
  S=np.abs(librosa.stft(x,n_fft=2048,hop_length=hop)); S=np.log1p(100*S/(S.max()+1e-12)); d=np.maximum(0,np.diff(S,axis=1)).sum(0); return (d-d.mean())/(d.std()+1e-9)
fi=flux(im)
for a,b in [(0,5.5),(103,127),(100.5,103.5)]:
  g=vm[int(a*sr):int(b*sr)]; fg=flux(g); c=correlate(fi,fg,mode='valid'); z=(c-c.mean())/c.std()
  idx=np.argsort(z)[-3:][::-1]; print(a,b,[(round(i*hop/sr-a,3),round(z[i],1)) for i in idx])
# harmonic test: vocal f0 -> pitch class, vs inst chroma at offset
y=librosa.resample(vm,orig_sr=sr,target_sr=16000)
f0,vf,vp=librosa.pyin(y,fmin=80,fmax=1000,sr=16000,frame_length=1024,hop_length=160)
np.save('f0.npy',f0)
t=np.arange(len(f0))*0.01
yi=librosa.resample(im,orig_sr=sr,target_sr=22050)
C=librosa.feature.chroma_cqt(y=yi,sr=22050,hop_length=220)  # ~0.00998s
C=C/(C.max(0,keepdims=True)+1e-9)
v=~np.isnan(f0); pc=(np.round(librosa.hz_to_midi(f0[v]))%12).astype(int); tv=t[v]
res=[]
for off in np.arange(-5,25,0.05):
  fr=np.round((tv+off)/ (220/22050)).astype(int); ok=(fr>=0)&(fr<C.shape[1])
  res.append((C[pc[ok],fr[ok]].mean(),off))
res.sort(); print('harm best',[(round(o,2),round(s,3)) for s,o in res[-6:]], 'median',round(np.median([s for s,o in res]),3))
med=np.nanmedian(librosa.hz_to_midi(f0)); print('vocal median midi',med, librosa.midi_to_note(med), 'range',np.nanpercentile(librosa.hz_to_midi(f0),[5,95]))
