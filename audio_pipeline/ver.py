import numpy as np, soundfile as sf, librosa, json, scipy.signal as ss
from scipy.signal import find_peaks
t0,beat=np.load('grid.npy').T; per=60/116.5/2; fr=22050/110; rng=np.random.default_rng(0); R={}
def on(x):
    y=librosa.resample(x,orig_sr=48000,target_sr=22050); M=librosa.feature.melspectrogram(y=y,sr=22050,hop_length=110,n_fft=512,n_mels=40,fmin=200,fmax=8000); L=np.log(M+1e-5*M.max()); return np.r_[0,np.maximum(L[:,2:]-L[:,:-2],0).mean(0),0]
for nm,x in(('raw',sf.read('v.wav')[0].mean(1)),('final_dry',sf.read('dry_B.wav')[0])):
    e=on(x); pk,_=find_peaks(e,height=np.percentile(e,85),distance=int(.09*fr)); tt=pk/fr; k=((tt>19.4)&(tt<52))|((tt>69)&(tt<134.8)); z=e[pk][k]*np.exp(2j*np.pi*np.interp(tt[k],t0,beat)); R[nm]=float(np.angle(z.sum())/2/np.pi*per*1e3+21); print(nm,'late vs drums ms',round(R[nm]))
for k in 'ABC':
    x=sf.read(f'mix_{k}.wav')[0]; lo=ss.sosfilt(ss.butter(4,120,'low',fs=48000,output='sos'),x,axis=0); m=x.mean(1); w=48000//2; n=len(x)//w; c=[np.corrcoef(x[a*w:(a+1)*w].T)[0,1] for a in range(4,n-4)]
    print(k,'corr min/median %.2f/%.2f'%(min(c),np.median(c)),'bass corr %.3f'%np.corrcoef(lo.T)[0,1],'L-R bal dB %.2f'%(20*np.log10(x[:,0].std()/x[:,1].std())),'clip',int((abs(x)>=.999).sum()),'flat-top',int(((np.diff(x[:,0])==0)&(abs(x[1:,0])>.5)).sum()))
json.dump(R,open('timing.json','w'))
