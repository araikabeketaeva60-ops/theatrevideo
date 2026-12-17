import numpy as np, soundfile as sf, librosa
from scipy.signal import correlate
inst,sr=sf.read('inst.wav'); vox,_=sf.read('vox_raw.wav')
im=inst.mean(1); vm=vox.mean(1)
# gap content spectrum
g=vm[int(105*sr):int(125*sr)]
S=np.abs(librosa.stft(g,n_fft=4096)).mean(1); f=librosa.fft_frequencies(sr=sr,n_fft=4096)
for lo,hi in [(20,80),(80,250),(250,1000),(1000,4000),(4000,12000),(12000,24000)]:
  m=(f>=lo)&(f<hi); print(lo,hi, round(20*np.log10(S[m].mean()+1e-12),1))
# band-limited xcorr on gap segment vs instrument using spectral flux, 
hop=480
def flux(x):
  S=np.abs(librosa.stft(x,n_fft=2048,hop_length=hop)); S=np.log1p(100*S/S.max()); d=np.maximum(0,np.diff(S,axis=1)).sum(0); return (d-d.mean())/d.std()
fi=flux(im); fg=flux(g)
c=correlate(fi,fg,mode='valid'); k=np.argmax(c); print('gap match inst time',k*hop/sr,'-> offset (inst-vox)',k*hop/sr-105,'z',(c.max()-c.mean())/c.std())
# top 5
idx=np.argsort(c)[-5:][::-1]; print([(round(i*hop/sr-105,2), round((c[i]-c.mean())/c.std(),1)) for i in idx])
# chroma self-similarity novelty for instrumental sections
y=librosa.resample(im,orig_sr=sr,target_sr=22050)
C=librosa.feature.chroma_cqt(y=y,sr=22050,hop_length=2048)
R=librosa.segment.recurrence_matrix(C,mode='affinity',sym=True)
bounds=librosa.segment.agglomerative(C,14); print('inst sections',np.round(librosa.frames_to_time(bounds,sr=22050,hop_length=2048),1))
rms=librosa.feature.rms(y=y,hop_length=2048)[0]; t=librosa.frames_to_time(np.arange(len(rms)),sr=22050,hop_length=2048)
# low-energy dips in inst
for s in range(0,236,2): print(s, round(20*np.log10(rms[(t>=s)&(t<s+2)].mean()),1), end=' | ')
