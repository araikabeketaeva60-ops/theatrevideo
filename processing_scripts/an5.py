import numpy as np, soundfile as sf, librosa
inst,sr=sf.read('inst.wav'); vox,_=sf.read('vox_raw.wav'); im=inst.mean(1); vm=vox.mean(1)
OFF=11.885
yi=librosa.resample(im,orig_sr=sr,target_sr=22050)
oe=librosa.onset.onset_strength(y=yi,sr=22050,hop_length=110)
tempo,beats=librosa.beat.beat_track(onset_envelope=oe,sr=22050,hop_length=110,start_bpm=117.5,tightness=400)
bt=librosa.frames_to_time(beats,sr=22050,hop_length=110)
print('tempo',tempo,'beat interval median',np.median(np.diff(bt)),'std',np.std(np.diff(bt)))
np.save('beats.npy',bt)
# vocal onsets
yv=librosa.resample(vm,orig_sr=sr,target_sr=22050)
on=librosa.onset.onset_detect(y=yv,sr=22050,hop_length=110,units='time',backtrack=False)+OFF
P=np.median(np.diff(bt))/2  # eighth
for w0 in range(15,230,25):
  o=on[(on>=w0)&(on<w0+25)]
  # phase relative to nearest beat
  ph=[]
  for x in o:
    k=np.searchsorted(bt,x); 
    if k==0 or k>=len(bt): continue
    b0=bt[k-1]; ph.append(((x-b0)%P)/P*2*np.pi)
  ph=np.array(ph); m=np.angle(np.exp(1j*ph).mean()); R=abs(np.exp(1j*ph).mean())
  print(w0, 'n',len(ph),'mean offset ms',round(m/(2*np.pi)*P*1000,1),'R',round(R,2))
