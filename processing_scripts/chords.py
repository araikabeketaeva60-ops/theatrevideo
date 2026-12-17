import numpy as np, soundfile as sf, librosa, json
inst,sr=sf.read('inst.wav'); im=inst.mean(1); vox,_=sf.read('vox_raw.wav')
print('L/R lag samples', np.argmax(np.correlate(vox[48000*20:48000*21,0],vox[48000*20-200:48000*21+200,1],'valid'))-200)
yi=librosa.resample(im,orig_sr=sr,target_sr=22050)
yh=librosa.effects.harmonic(yi,margin=3)
C=librosa.feature.chroma_cqt(y=yh,sr=22050,hop_length=512,bins_per_octave=36)
bt=np.load('beats.npy'); ft=librosa.frames_to_time(np.arange(C.shape[1]),sr=22050,hop_length=512)
names='C C# D D# E F F# G G# A A# B'.split()
T=[];L=[]
for r in range(12):
  for q,iv in [('',[0,4,7]),('m',[0,3,7])]:
    v=np.zeros(12); v[[(r+i)%12 for i in iv]]=[1,.8,.9]; T.append(v/np.linalg.norm(v)); L.append(names[r]+q)
T=np.array(T)
# half-bar segments (2 beats)
out=[]
for k in range(0,len(bt)-2,2):
  m=(ft>=bt[k])&(ft<bt[k+2]); c=C[:,m].mean(1); c=c/ (np.linalg.norm(c)+1e-9)
  s=T@c; j=np.argsort(s)[::-1]
  out.append((round(bt[k],2),L[j[0]],round(s[j[0]],2),L[j[1]],round(s[j[1]],2)))
json.dump(out,open('chords.json','w'))
line=''
for i,o in enumerate(out):
  line+=f'{o[0]:6.1f} {o[1]:4s}{o[2]:.2f} | '
  if i%4==3: print(line); line=''
