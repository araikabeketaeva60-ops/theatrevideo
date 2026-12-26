import numpy as np, soundfile as sf, librosa
from scipy.signal import find_peaks
i,sr=sf.read('i.wav',dtype='float32'); v,_=sf.read('v.wav',dtype='float32'); fr=22050/110
yi=librosa.resample(i.mean(1),orig_sr=sr,target_sr=22050); yv=librosa.resample(v.mean(1),orig_sr=sr,target_sr=22050)
oi=librosa.onset.onset_strength(y=librosa.effects.percussive(yi),sr=22050,hop_length=110)
# continuous eighth-note grid: smooth unwrapped phase
per=60/116.5/2; t=np.arange(len(oi))/fr; from scipy.ndimage import gaussian_filter1d as gf
def track(e,s): z=(e-e.mean())*np.exp(-2j*np.pi*t[:len(e)]/per); return gf(z.real,s*fr)+1j*gf(z.imag,s*fr)
zi=track(oi,2.5); phi=np.unwrap(np.angle(zi)); beat=t/per+phi/2/np.pi   # integer at eighth pulses
np.save('grid.npy',np.c_[t,beat])
bpm=np.gradient(beat,t)*30; print('local bpm @',[(int(c),round(float(bpm[int(c*fr)]),1)) for c in range(5,150,10)])
print('percussion onsets on grid, mean dev ms:',end=' ')
# voice: three independent onset definitions
hop=110
def bandflux(y,a,b):
    M=librosa.feature.melspectrogram(y=y,sr=22050,hop_length=hop,n_fft=512,n_mels=40,fmin=a,fmax=b); L=np.log(M+1e-5*M.max()); d=np.maximum(L[:,2:]-L[:,:-2],0).mean(0); return np.r_[0,d,0]
rng=np.random.default_rng(0)
for nm,y,rngs in (('inst',yi,[(2,148)]),('voice',yv,[(19.5,52),(69,135)])):
  for a,b in((200,8000),(250,1200),(2000,8000)):
    e=bandflux(y,a,b); pk,_=find_peaks(e,height=np.percentile(e,85),distance=int(.09*fr)); tt=t[pk]; k=np.any([(tt>p)&(tt<q) for p,q in rngs],0); tt=tt[k]; w=e[pk][k]
    u=np.interp(tt,t,beat)
    z=w*np.exp(2j*np.pi*u); est=np.angle(z.sum())/2/np.pi*per*1e3
    bs=[np.angle(z[rng.integers(0,len(z),len(z))].sum()/z.sum())/2/np.pi*per*1e3 for _ in range(500)]
    print(nm,(a,b),'n',len(tt),'offset %.0f ms ±%.0f  conc %.2f'%(est,np.std(bs),abs(z.sum())/w.sum()))
# phrase segmentation
e=np.convolve(v.mean(1)**2,np.ones(2400)/2400,'same')[::240]; db=10*np.log10(e+1e-12); s=db>-42; r=[]
k=0
while k<len(s):
    if s[k]:
        j=k
        while j<len(s) and s[j:j+26].any(): j+=1
        if (j-k)>30: r.append((k/200,j/200))
        k=j
    k+=1
ovv=bandflux(yv,200,8000);pk,_=find_peaks(ovv,height=np.percentile(ovv,85),distance=int(.09*fr))
for a,b in r:
    q=pk[(t[pk]>a-.05)&(t[pk]<b)]; z=(ovv[q]*np.exp(2j*np.pi*np.interp(t[q],t,beat))).sum()/ovv[q].sum()
    print('%.2f-%.2f n%d %.0fms c%.2f'%(a,b,len(q),np.angle(z)/2/np.pi*per*1e3,abs(z)),end=' ; ')
