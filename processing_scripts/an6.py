import numpy as np, soundfile as sf, librosa
inst,sr=sf.read('inst.wav'); vox,_=sf.read('vox_raw.wav'); im=inst.mean(1); vm=vox.mean(1)
hop=240; tf=hop/sr
def spec(x):
  S=np.abs(librosa.stft(x,n_fft=2048,hop_length=hop)); return S
Si=spec(im); Sv=spec(vm)
f=librosa.fft_frequencies(sr=sr,n_fft=2048); band=(f>60)&(f<4000)
def flux(S):
  L=np.log(S[band]+1e-7); d=np.maximum(0,np.diff(L,axis=1)).sum(0); return d
fi=flux(Si); fv=flux(Sv)
lv=20*np.log10(np.sqrt((Sv**2).mean(0))+1e-9)[1:]
quiet=lv<np.percentile(lv,22)
print('quiet frac',quiet.mean())
fi=(fi-fi.mean())/fi.std()
for w0 in [0,30,60,90,120,150,180]:
  a=int(w0/tf); b=int(min(w0+40,213)/tf)
  m=quiet[a:b]; x=fv[a:b].copy(); x=(x-x[m].mean())/(x[m].std()+1e-9); x[~m]=0
  sc=[]
  offs=np.arange(10.5,14.0,tf)
  for off in offs:
    s=a+int(round(off/tf)); sc.append((fi[s:s+len(x)]*x).sum()/np.sqrt(m.sum()))
  sc=np.array(sc); z=(sc-sc.mean())/sc.std(); k=np.argmax(z)
  print(w0,'quiet n',m.sum(),'best off',round(offs[k],3),'z',round(z[k],1))
