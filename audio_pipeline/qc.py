import numpy as np, soundfile as sf, scipy.signal as ss, librosa, parselmouth
sr=48000; B=[(200,400),(400,1000),(1000,2500),(2500,5000),(5000,8000),(8000,12000),(12000,16000)]
raw=sf.read('v.wav')[0].mean(1); res=sf.read('restored.wav')[0]
def st(x,a,b): 
    y=x[int(a*sr):int(b*sr)].astype(float); s=parselmouth.Sound(y,sr); h=s.to_harmonicity_cc(.01,150); v=h.values[0]; 
    fm=s.to_formant_burg(.01,5,5500); T=np.arange(.1,b-a-.1,.02); F=np.array([[fm.get_value_at_time(k,t) for t in T] for k in(1,2,3)])
    return v,F
def rep(nm,x,off=0):
    y=x[int((70-off)*sr):int((100-off)*sr)]; F,Q=ss.welch(y,sr,nperseg=2048); b=np.array([10*np.log10(Q[(F>=u)&(F<w)].sum()+1e-20) for u,w in B]); 
    f,t,Z=ss.stft(y,sr,nperseg=1024); P=abs(Z)**2; hi=P[(f>5000)&(f<11000)].sum(0); al=P.sum(0); k=al>np.percentile(al,50); sib=10*np.log10(hi/al+1e-12)
    print(nm,'bands rel 1-2.5k',(b-b[2]).round(1),'| sibilance frames p95 %.1f p99 %.1f'%tuple(np.percentile(sib[k],[95,99])))
rep('raw',raw); rep('rest',res)
v0,F0=st(res,70,80); ok=v0>0
for k in 'ABC':
    x=sf.read(f'tuned_{k}.wav')[0]; v,F=st(x,70,80); g=np.isfinite(F+F0).all(0); print(k,'HNR median raw %.1f tuned %.1f'%(np.median(v0[ok]),np.median(v[ok])),'formant shift %%  median'+str((np.median(abs(F/F0-1)[:,g],1)*100).round(1)), 'signed',(np.median((F/F0-1)[:,g],1)*100).round(1))
    rep(k+' dry',sf.read(f'dry_{k}.wav')[0],.102)
