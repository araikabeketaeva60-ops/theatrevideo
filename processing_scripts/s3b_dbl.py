import numpy as np, soundfile as sf, parselmouth
from parselmouth.praat import call
from scipy.ndimage import uniform_filter1d
sr=48000; rng=np.random.default_rng(7)
y,_=sf.read('v2_tuned.wav')
snd=parselmouth.Sound(y,sampling_frequency=sr)
for name,cents,seed in [('dblL',8,1),('dblR',-7,2)]:
  man=call(snd,'To Manipulation',0.01,75,700); pt=call(man,'Extract pitch tier')
  n=call(pt,'Get number of points')
  T=np.array([call(pt,'Get time from index',i+1) for i in range(n)]); F=np.array([call(pt,'Get value at index',i+1) for i in range(n)])
  r=np.random.default_rng(seed); wob=uniform_filter1d(r.standard_normal(n),40)*40  # slow +-~6c wobble
  sh=(cents+wob)/100
  call(pt,'Remove points between',0,snd.duration)
  for t,f,s in zip(T,F,sh): call(pt,'Add point',t,f*2**(s/12))
  call([pt,man],'Replace pitch tier')
  d=call(man,'Get resynthesis (overlap-add)').values[0]
  sf.write(f'bv_{name}.wav',d.astype(np.float32),sr,subtype='FLOAT'); print(name,'ok',len(d)==len(y))
