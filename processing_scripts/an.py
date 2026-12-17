import numpy as np, soundfile as sf, librosa
inst,sr=sf.read('inst.wav'); vox,_=sf.read('vox_raw.wav')
im=inst.mean(1); vm=vox.mean(1)
print('vox L/R corr', np.corrcoef(vox[:,0],vox[:,1])[0,1], 'L rms',np.sqrt((vox[:,0]**2).mean()),'R rms',np.sqrt((vox[:,1]**2).mean()))
y=librosa.resample(im,orig_sr=sr,target_sr=22050)
tempo,beats=librosa.beat.beat_track(y=y,sr=22050); print('tempo',tempo)
bt=librosa.frames_to_time(beats,sr=22050); print('first beats',bt[:8], 'n',len(bt))
ch=librosa.feature.chroma_cqt(y=y,sr=22050).mean(1)
maj=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]);mn=np.array([6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17])
names='C C# D D# E F F# G G# A A# B'.split()
sc=[(np.corrcoef(np.roll(maj,k),ch)[0,1],names[k]+' major') for k in range(12)]+[(np.corrcoef(np.roll(mn,k),ch)[0,1],names[k]+' minor') for k in range(12)]
print(sorted(sc)[-4:])
# energy envelope per 2s
def env(x,h): 
  n=len(x)//h; return 20*np.log10(np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))+1e-9)
print('inst env 4s:',np.round(env(im,sr*4)).astype(int).tolist())
print('vox env 2s:',np.round(env(vm,sr*2)).astype(int).tolist())
# cross-correlation for alignment (bleed?)
yv=librosa.resample(vm,orig_sr=sr,target_sr=4000); yi=librosa.resample(im,orig_sr=sr,target_sr=4000)
from scipy.signal import correlate
c=correlate(yi,yv,mode='full',method='fft'); lag=np.argmax(np.abs(c))-(len(yv)-1)
c=np.abs(c); print('xcorr lag s',lag/4000,'peak/median',c.max()/np.median(c))
# onset env correlation
oi=librosa.onset.onset_strength(y=yi,sr=4000,hop_length=40); ov=librosa.onset.onset_strength(y=yv,sr=4000,hop_length=40)
c2=correlate(oi-oi.mean(),ov-ov.mean(),mode='full'); l2=np.argmax(c2)-(len(ov)-1); print('onset lag s',l2*40/4000, c2.max()/np.std(c2))
