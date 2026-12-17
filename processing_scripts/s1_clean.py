import numpy as np, soundfile as sf, librosa, noisereduce as nr
from scipy.signal import butter, sosfiltfilt, sosfilt
from scipy.ndimage import maximum_filter1d, uniform_filter1d, median_filter
sr=48000
vox,_=sf.read('vox_raw.wav'); x=vox.mean(1)
x=x-np.mean(x)
x=sosfiltfilt(butter(4,70,'hp',fs=sr,output='sos'),x)
# --- de-click: impulses in >2.5k band
hp=sosfiltfilt(butter(4,2500,'hp',fs=sr,output='sos'),x)
env=np.sqrt(uniform_filter1d(hp**2,int(0.02*sr))+1e-12)
spk=np.abs(hp)>7*env
spk=maximum_filter1d(spk.astype(np.uint8),int(0.002*sr)).astype(bool)
# group, keep short only
d=np.diff(np.r_[0,spk.astype(int),0]); st=np.where(d==1)[0]; en=np.where(d==-1)[0]
lp=sosfiltfilt(butter(4,2500,'lp',fs=sr,output='sos'),x); nclick=0
for a,b in zip(st,en):
  if b-a<int(0.006*sr):
    w=np.hanning(b-a+2)[1:-1]; x[a:b]=x[a:b]*(1-w)+lp[a:b]*w; nclick+=1
print('clicks repaired',nclick)
# --- noise profile from quiet frames
fr=int(0.02*sr); n=len(x)//fr
lv=20*np.log10(np.sqrt((x[:n*fr].reshape(n,fr)**2).mean(1))+1e-9)
q=np.where(lv<np.percentile(lv,12))[0]
noise=np.concatenate([x[i*fr:(i+1)*fr] for i in q])
print('noise floor dB',np.percentile(lv,12),'singing median dB',np.percentile(lv,70))
y=nr.reduce_noise(y=x,sr=sr,y_noise=noise,stationary=True,prop_decrease=0.75,n_fft=2048,freq_mask_smooth_hz=300,time_mask_smooth_ms=60)
# --- downward expander / gate between phrases (smooth)
fr=int(0.005*sr); n=len(y)//fr
e=np.sqrt((y[:n*fr].reshape(n,fr)**2).mean(1)); edb=20*np.log10(e+1e-9)
edb_s=maximum_filter1d(edb,int(0.12/0.005))  # hold 120ms (look-around)
thr=np.percentile(edb,30)+3
g=np.clip((edb_s-thr)/6,0,1)  # 6 dB knee
gdb=-18*(1-g)
# smooth attack fast, release slow
out=np.zeros_like(gdb); cur=-18
for i,v in enumerate(gdb):
  a=0.5 if v>cur else 0.04
  cur+= a*(v-cur); out[i]=cur
gain=np.interp(np.arange(len(y)),np.arange(n)*fr+fr/2,10**(out/20))
y=y*gain
print('gate thr dB',thr)
# --- breath attenuation: unvoiced, noisy, moderate-level segments before phrases
f0,vf,_=librosa.pyin(librosa.resample(y,orig_sr=sr,target_sr=16000),fmin=80,fmax=1000,sr=16000,frame_length=1024,hop_length=160)
np.save('f0_clean.npy',f0)
S=np.abs(librosa.stft(y,n_fft=2048,hop_length=480))[:, :len(f0)]
flat=librosa.feature.spectral_flatness(S=S)[0]
rms=20*np.log10(np.sqrt((S**2).mean(0))+1e-9)
unv=np.isnan(f0[:S.shape[1]])
cen=librosa.feature.spectral_centroid(S=S,sr=sr)[0]
cand=unv&(flat>np.percentile(flat,60))&(rms>np.percentile(rms,25))&(rms<np.percentile(rms,75))&(cen<4500)
cand=median_filter(cand.astype(np.uint8),9).astype(bool)
d=np.diff(np.r_[0,cand.astype(int),0]); st=np.where(d==1)[0]; en=np.where(d==-1)[0]
bg=np.ones(len(f0)); nb=0
for a,b in zip(st,en):
  pre=rms[max(0,a-20):a]
  if 15<=b-a<=90 and len(pre)>0 and pre.min()<np.percentile(rms,30):  # 150-900 ms, after a pause, not sibilant
    bg[a:b]=10**(-7/20); nb+=1
bg=uniform_filter1d(bg,5)
y=y*np.interp(np.arange(len(y)),np.arange(len(bg))*480,bg)
print('breaths attenuated',nb)
sf.write('v1_clean.wav',y.astype(np.float32),sr,subtype='FLOAT')
