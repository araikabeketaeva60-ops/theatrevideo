import numpy as np, soundfile as sf, librosa, parselmouth, scipy.signal as ss
v,sr=sf.read('v.wav',dtype='float32'); i,_=sf.read('i.wav',dtype='float32')
vm=v.mean(1); im=i.mean(1)
# bleed xcorr with PHAT
def bp(x,a,b): return ss.sosfiltfilt(ss.butter(4,[a,b],'band',fs=sr,output='sos'),x)
for band in [(700,1600),(400,3000),(2000,8000)]:
  for a,b in [(3,16),(4,10),(10,16),(57,62),(62,68),(56.5,68)]:
    q=bp(vm,*band)[int(a*sr):int(b*sr)]; r=bp(im,*band); p=2*sr
    s0=int(a*sr)-p; r2=r[max(s0,0):int(b*sr)+p]
    n=2**int(np.ceil(np.log2(len(r2)+len(q))))
    # clip transients
    q=np.clip(q,-4*np.median(abs(q)),4*np.median(abs(q)))
    X=np.fft.rfft(r2,n)*np.conj(np.fft.rfft(q,n)); 
    for nm,Y in (('cc',X),('phat',X/(abs(X)**.7+1e-9))):
      c=np.fft.irfft(Y,n)[:len(r2)-len(q)]; k=np.argmax(abs(c)); 
      print(band,a,b,nm,'inst_time-voc_time=%.4f'%((k+max(s0,0))/sr-a),'z=%.1f'%(abs(c[k])/c.std()))
# stereo mic delay
c=ss.correlate(v[30*sr:40*sr,0],v[30*sr:40*sr,1],'same',method='fft');print('LR lag',np.argmax(c)-len(c)//2, 'rms L,R',v.std(0))
# tempo/key
y=librosa.resample(im,orig_sr=sr,target_sr=22050)
on=librosa.onset.onset_strength(y=y,sr=22050,hop_length=256)
t,b=librosa.beat.beat_track(onset_envelope=on,sr=22050,hop_length=256);bt=librosa.frames_to_time(b,sr=22050,hop_length=256)
print('tempo',t,'median',60/np.median(np.diff(bt)),'regress',60/np.polyfit(np.arange(len(bt)),bt,1)[0],bt[:6],'jit',np.std(np.diff(bt)))
print('tuning cents',librosa.estimate_tuning(y=y,sr=22050)*100)
ch=librosa.feature.chroma_cqt(y=librosa.effects.harmonic(y),sr=22050).mean(1)
N='C C# D D# E F F# G G# A A# B'.split()
print({n:round(float(x),2) for n,x in zip(N,ch)})
maj=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88];mi=[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]
pc=lambda h:sorted([(round(np.corrcoef(np.roll(p,k),h)[0,1],2),N[k]+m) for k in range(12) for p,m in((maj,' maj'),(mi,' min'))])[::-1][:4]
print('inst key',pc(ch))
f=parselmouth.Sound(vm.astype(float),sr).to_pitch_ac(time_step=.005,pitch_floor=110,pitch_ceiling=700,very_accurate=True,octave_jump_cost=.6)
f0=f.selected_array['frequency'];T=f.xs(); np.save('f0.npy',np.c_[T,f0])
g=f0>0; m=69+12*np.log2(f0[g]/440); rm=np.interp(T[g],T,20*np.log10(np.convolve(vm**2,np.ones(960)/960,'same')[(T*sr).astype(int)]**.5+1e-9))
m=m[rm>-40]
h=np.histogram(m%12,bins=120,range=(0,12))[0]; hh=np.array([np.histogram((m+.5)%12,bins=12,range=(0,12))[0][k] for k in range(12)])
print('voice pc',dict(zip(N,(hh/hh.sum()).round(3))),pc(hh.astype(float)),'range',np.percentile(m,[1,50,99]))
fine=np.histogram(m,bins=np.arange(52,76,.25));print([(round(e,2),int(c)) for c,e in zip(*fine) if c>60])
# silence vs voice long-term spectrum L/R
for nm,seg in(('voice',v[70*sr:130*sr]),('sil',v[8*sr:15*sr])):
  F,P=ss.welch(seg.T,sr,nperseg=4096)
  print(nm); 
  for a,b in[(20,80),(80,160),(160,250),(250,400),(400,630),(630,1000),(1000,1600),(1600,2500),(2500,4000),(4000,5000),(5000,6300),(6300,8000),(8000,10000),(10000,12500),(12500,16000),(16000,20000)]:
    z=(F>=a)&(F<b);print('  %d-%d'%(a,b),(10*np.log10(P[:,z].mean(1)+1e-16)).round(1),end='')
  print()
for hz in(50,100,150,200):
  F,P=ss.welch(vm[5*sr:16*sr],sr,nperseg=48000);print('hum',hz,round(10*np.log10(P[hz-1:hz+2].max()/np.median(P[hz-15:hz+15])),1),end=' ')
