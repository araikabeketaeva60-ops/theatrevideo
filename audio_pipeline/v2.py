import numpy as np, soundfile as sf, librosa, scipy.signal as ss
from scipy.signal import find_peaks
t0,beat=np.load('grid.npy').T; per=60/116.5/2; fr=22050/110; n=int(152*48000); rng=np.random.default_rng(0)
pl=lambda x:np.pad(x[int(.102*48000):],(0,n))[:n]
raw=pl(sf.read('v.wav')[0].mean(1)); tun=pl(sf.read('tuned_B.wav')[0]); dry=sf.read('dry_B.wav')[0][:n]
a,b=70*48000,90*48000
for nm,x,y in(('raw->tuned',raw,tun),('tuned->dry',tun,dry)):
    e=lambda z:np.diff(np.log(np.sqrt(np.convolve(z[a:b]**2,np.ones(480)/480,'same')[::48])+1e-3)); p,q=e(x),e(y); c=ss.correlate(q-q.mean(),p-p.mean(),'full',method='fft'); print(nm,'lag ms',np.argmax(c)-len(p)+1)
def on(x):
    y=librosa.resample(x,orig_sr=48000,target_sr=22050); M=librosa.feature.melspectrogram(y=y,sr=22050,hop_length=110,n_fft=512,n_mels=40,fmin=200,fmax=8000); L=np.log(M+1e-5*M.max()); return np.r_[0,np.maximum(L[:,2:]-L[:,:-2],0).mean(0),0]
for nm,x in(('raw shifted',raw),('tuned',tun),('dry',dry)):
    e=on(x)
    for q in(75,85,92):
        pk,_=find_peaks(e,height=np.percentile(e,q),distance=int(.09*fr)); tt=pk/fr; k=((tt>19.4)&(tt<52))|((tt>69)&(tt<134.8)); z=e[pk][k]*np.exp(2j*np.pi*np.interp(tt[k],t0,beat)); 
        bs=[np.angle(z[rng.integers(0,len(z),len(z))].sum()/z.sum())/2/np.pi*per*1e3 for _ in range(200)]; print(nm,q,'%.0f±%.0f ms'%(np.angle(z.sum())/2/np.pi*per*1e3+21,np.std(bs)),end=' | ')
    print()
i=sf.read('i.wav')[0]; w=24000; c=[np.corrcoef(i[k*w:(k+1)*w].T)[0,1] for k in range(4,len(i)//w-4)]; print('ORIGINAL backing corr min/median %.2f/%.2f'%(min(c),np.median(c)))
