import numpy as np, soundfile as sf, pyloudnorm as pyln, subprocess, sys, os
sr=48000; O=sys.argv[1]; os.makedirs(O,exist_ok=True); rng=np.random.default_rng(1); met=pyln.Meter(sr)
def rd(p): return sf.read(p,dtype='float64')[0]
def wr(n,x): x=x+(rng.random(x.shape)-rng.random(x.shape))/2**23; assert abs(x).max()<1; sf.write(f'{O}/{n}',x,sr,subtype='PCM_24')
v=rd('v.wav'); i=rd('i.wav'); B=rd('mix_B.wav')
sf.write(f'{O}/01_Original_Vocal.wav',v,sr,subtype='PCM_24')
wr('02_Restored_Vocal.wav',rd('restored.wav')); wr('03_Pitch_Corrected_Vocal.wav',rd('tuned_B.wav'))
st=[rd('voc_B.wav'),rd('inst_B.wav'),rd('dry_B.wav')]; g=min(1,10**(-1.5/20)/max(abs(s).max() for s in st)); print('stem gain dB',20*np.log10(g))
wr('04_Processed_Studio_Vocal.wav',st[2]*g); wr('09_Processed_Vocal_Only.wav',st[0]*g); wr('10_Instrumental_Only.wav',st[1]*g)
wr('05_Natural_Premium.wav',rd('mix_A.wav')); wr('06_Commercial_Pop_Studio.wav',B); wr('07_Concert_Stage.wav',rd('mix_C.wav'))
n=len(i); r=np.pad(v,((0,max(0,n-len(v))),(0,0)))[:n]; A=np.r_[int(19.5*sr):int(52*sr),int(69.5*sr):int(134*sr)]
r2=r*10**((met.integrated_loudness(i[A])-met.integrated_loudness(r[A]))/20); bef=r2+i
def seg(x,a,b,L=-16):
    y=x[int(a*sr):int(b*sr)].copy(); y*=10**((L-met.integrated_loudness(y))/20); f=int(.03*sr); w=np.ones(len(y)); w[:f]=np.linspace(0,1,f); w[-f:]=w[:f][::-1]; return np.r_[y*w[:,None],np.zeros((int(.8*sr),2))]
S_=[(bef,B,35.4,52.2),(bef,B,117.8,134.9),(r,st[0],69,85)]; out=[]; t=0
for a,b,p,q in S_:
    for nm,x in(('BEFORE',a),('AFTER',b)): s=seg(x,p,q); print(nm,f'{t:.1f}s'); t+=len(s)/sr; out.append(s)
c=np.concatenate(out); c*=min(1,10**(-1.5/20)/abs(c).max()); wr('11_Before_After_Comparison.wav',c)
for g in (0,-.3,-.6,-.9,-1.2):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{O}/06_Commercial_Pop_Studio.wav','-af',f'volume={g}dB','-c:a','libmp3lame','-b:a','320k','-compression_level','0','-metadata','title=Final Phonogram',f'{O}/08_Final_Phonogram.mp3'],check=True)
    e=subprocess.run(['ffmpeg','-hide_banner','-i',f'{O}/08_Final_Phonogram.mp3','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; tp=float(e.rsplit('Peak:',1)[1].split()[0]); print('mp3 gain',g,'TP',tp)
    if tp<=-1: break
sf.write('before_mix.wav',bef*10**(-3/20),sr,subtype='FLOAT')
