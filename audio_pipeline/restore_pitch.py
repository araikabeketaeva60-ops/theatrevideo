import numpy as np, soundfile as sf, librosa, parselmouth, scipy.signal as ss, json, sys
from parselmouth.praat import call
from scipy.ndimage import gaussian_filter1d as gf, uniform_filter1d as uf0, median_filter, maximum_filter1d as mx
sr=48000; rep={}
def uf(a,n): return np.maximum(uf0(a,n),0)
v,_=sf.read('v.wav',dtype='float64'); i,_=sf.read('i.wav',dtype='float32')
x=v.mean(1)
# ---- restoration
x=ss.sosfiltfilt(ss.butter(2,85,'high',fs=sr,output='sos'),x)          # rumble (f0 never below ~200 Hz)
# click detection: HF residual spikes far above local level, short
d=np.diff(x,3,prepend=[0]*3); loc=np.sqrt(uf(d**2,2400))+1e-7; c=np.where(abs(d)>14*loc)[0]
grp=np.split(c,np.where(np.diff(c)>240)[0]+1) if len(c) else []
grp=[g for g in grp if not (19.3<g[0]/sr<52.75 or 68.8<g[0]/sr<135.2)]  # in-song hits are stop consonants: keep
rep['clicks']=[round(g[0]/sr,3) for g in grp]
for g in grp:
    a,b=max(g[0]-24,0),min(g[-1]+24,len(x)-1)
    if b-a<240: 
        base=np.linspace(x[a],x[b],b-a+1); w=np.hanning(b-a+1); x[a:b+1]=x[a:b+1]*(1-.9*w)+base*.9*w
# plosive bursts: <150 Hz energy ducked when it dominates
lo=ss.sosfiltfilt(ss.butter(4,160,'low',fs=sr,output='sos'),x); el=np.sqrt(uf(lo**2,960)); ef=np.sqrt(uf(x**2,960))+1e-7
r=np.clip((el/ef-.25)/.35,0,1); x=x-lo*gf(r,240)*.85; rep['plosive_pct']=float((r[ef>.01]>.3).mean()*100)
# spectral noise reduction, gentle Wiener, max 8 dB, learned from pre-song silence
f,tt,Z=ss.stft(x,sr,nperseg=2048,noverlap=1536); k=(tt>8)&(tt<16)
N=np.median(abs(Z[:,k])**2,1)[:,None]*1.6; P=gf(abs(Z)**2,1.2,axis=1); G=np.maximum(P-N,0)/(P+1e-20); G=np.maximum(gf(G,1,axis=0),10**(-8/20))
_,x2=ss.istft(Z*G,sr,nperseg=2048,noverlap=1536); x=x2[:len(x)]
# adaptive expander + long-pause mutes (music covers these)
e=np.sqrt(uf(x**2,1440)); db=20*np.log10(e+1e-9); act=mx((db>-46).astype(float),int(.36*sr)); 
long=np.zeros(len(x)); 
for a,b in((19.3,52.75),(68.8,135.2)): long[int(a*sr):int(b*sr)]=1
exp=10**(np.clip((db+50)*.7,-14,0)/20); g=np.where(act>0,np.maximum(exp,.45),exp)*long; g=gf(g,int(.012*sr)); x*=g
sf.write('restored.wav',x,sr,subtype='FLOAT')
# ---- f0
snd=parselmouth.Sound(x,sr); 
T,f0=np.load('f0.npy').T; m=np.where(f0>0,69+12*np.log2(np.maximum(f0,1)/440),np.nan)
hf=ss.sosfiltfilt(ss.butter(4,3000,'high',fs=sr,output='sos'),x); hr=np.sqrt(uf(hf**2,480))/(np.sqrt(uf(x**2,480))+1e-7)
ix=np.minimum((T*sr).astype(int),len(x)-1); lev=20*np.log10(np.sqrt(uf(x**2,960))+1e-9)[ix]
med=np.array([np.nanmedian(m[max(0,j-150):j+150]) if np.isfinite(m[max(0,j-150):j+150]).any() else np.nan for j in range(len(m))])
ok=np.isfinite(m)&(abs(m-med)<6)&(m>56)&(m<70.5)&(lev>-45)&(hr[ix]<.6)
# ---- target melody
OFF=.102
y=librosa.effects.harmonic(librosa.resample(i.mean(1),orig_sr=sr,target_sr=22050),margin=2)
C=librosa.feature.chroma_cqt(y=y,sr=22050,hop_length=512,fmin=librosa.note_to_hz('C3'),n_octaves=4); C=gf(C,18,axis=1); C/=C.max(0)+1e-9
ct=np.arange(C.shape[1])*512/22050
notes=np.arange(57,70)[np.isin(np.arange(57,70)%12,[0,2,3,5,7,8,10,11])]
ch=np.array([np.interp(T-OFF,ct,C[n%12]) for n in notes]).T
ch-=0; bw=(ch[:,list(notes).index(58)]>ch[:,list(notes).index(59)])   # Bb vs B natural
pen=1.0*(1-ch); 
for a,b_ in((58,True),(59,False)): pen[:,list(notes).index(a)]+=np.where(bw==b_,0,1.5)
# segments of continuous voice
idx=np.where(ok)[0]; segs=[s for s in np.split(idx,np.where(np.diff(idx)>4)[0]+1) if len(s)>=8]
def fill(s): 
    q=np.arange(s[0],s[-1]+1); return q,np.interp(q,s,m[s])
segs=[fill(s) for s in segs]
def solve(off=0,cap=1.6):
    tgt=np.full(len(T),np.nan); cost=0; prev=None
    for q,p in segs:
        ps=gf(p,5,mode='nearest')+off; sl=abs(np.gradient(gf(p,3,mode='nearest')))/.005   # st/s
        w=1/(1+(sl/9)**2)
        E=(np.minimum((ps[:,None]-notes)**2/.45,14)+.9*pen[q])*w[:,None]*.05
        # transition: ~ min-length notes
        Tr=np.where(np.eye(len(notes))>0,0,.95+.12*abs(notes[:,None]-notes)); D=E[0].copy(); B=[]
        for e_ in E[1:]:
            a=D[:,None]+Tr; k=a.argmin(0); B.append(k); D=a.min(0)+e_
        k=D.argmin(); cost+=D.min(); path=[k]
        for b in B[::-1]: k=b[k]; path.append(k)
        tgt[q]=notes[np.array(path[::-1])]
    return tgt,cost
0 and print('global detune scan (cost):',{o:round(solve(o)[1],1) for o in np.arange(0).round(2)})
tgt,_=solve(0)
# deviation stats
A=np.isfinite(tgt); dev=(np.where(A,np.nan_to_num(m),0)-np.nan_to_num(tgt))[A&np.isfinite(m)]
def stat(d): return dict(median_abs_cents=float(np.median(abs(d))*100),within25=float((abs(d)<.25).mean()*100),within50=float((abs(d)<.5).mean()*100))
rep['before']=stat(dev)
def correct(st,drift):
    """st: strength on note centre, drift: strength on slow in-note drift; vibrato/transients (>~4 Hz) untouched"""
    sh=np.zeros(len(T)); log=[]
    for q,p in segs:
        t=tgt[q]; cut=np.r_[0,np.where(np.diff(t))[0]+1,len(q)]
        raw=np.zeros(len(q)); slow=gf(p,9,mode='nearest')
        for a,b in zip(cut[:-1],cut[1:]):
            cen=np.median(slow[a+(b-a)//6:max(b-(b-a)//6,a+1)]); dc=t[a]-cen; dur=(b-a)*.005
            s=st*np.clip(dur/.16,.35,1)                      # short passing notes: lighter
            # already in tune -> leave alone
            s*=np.clip((abs(dc)-.05)/.2,0,1)
            raw[a:b]=np.clip(s*dc,-1.7,1.7)+np.clip(drift*np.clip((dur-.12)/.25,0,1)*(cen-slow[a:b]),-1,1)
            log.append((q[a]*.005+T[0],dur,cen,t[a],float(s*dc)))
        raw=gf(raw,6,mode='nearest'); sh[q]=raw
    return sh,log
def synth(sh,name):
    # PSOLA with Praat; pitch tier = measured f0 * ratio
    man=call(snd,'To Manipulation',.005,110,700); tier=call(man,'Extract pitch tier'); n=call(tier,'Get number of points')
    ts=np.array([call(tier,'Get time from index',k+1) for k in range(n)]); vs=np.array([call(tier,'Get value at index',k+1) for k in range(n)])
    # hold the shift smoothly across tiny gaps
    has=np.zeros(len(T),bool); 
    for q,_ in segs: has[q]=True
    s2=np.interp(T,T[has],sh[has]); dist=np.minimum.reduce([abs(T-np.interp(T,T[has],T[has]))]); s2=np.where(has,s2,0); s2=gf(s2,2)
    nt=call('Create PitchTier','p',0,snd.duration)
    for a,b in zip(ts,vs*2**(np.interp(ts,T,s2)/12)): call(nt,'Add point',float(a),float(b))
    call([man,nt],'Replace pitch tier'); o=call(man,'Get resynthesis (overlap-add)').values[0]; o=o[:len(x)]; o=np.pad(o,(0,len(x)-len(o)))
    # untouched original wherever no shift is applied
    w=gf((abs(np.interp(np.arange(len(x))/sr,T,s2))>.02).astype(float),240); o=o*w+x*(1-w); sf.write(name,o,sr,subtype='FLOAT'); return o
def run(a):
    nm,st,dr=a
    sh,log=correct(st,dr); o=synth(sh,f'tuned_{nm}.wav')
    p=parselmouth.Sound(o,sr).to_pitch_ac(time_step=.005,pitch_floor=110,pitch_ceiling=700,very_accurate=True,octave_jump_cost=.6); f2=np.interp(T,p.xs(),p.selected_array['frequency'])
    m2=np.where(f2>150,69+12*np.log2(np.maximum(f2,1)/440),np.nan); g=A&np.isfinite(m2)&(abs(m2-np.nan_to_num(m))<3)
    r=stat((m2-tgt)[g]); r['max_shift_st']=float(abs(sh).max()); r['mean_abs_shift_cents']=float(abs(sh[A]).mean()*100); np.save(f'm_{nm}.npy',m2); return nm,r,log
import multiprocessing as mp
with mp.get_context('fork').Pool(3) as P_:
    for nm,r,log in P_.map(run,(('A',.62,.30),('B',.90,.60),('C',.85,.50))): rep[nm]=r; print(nm,r)
print('before',rep['before'],'clicks',rep['clicks'],'plosive%',rep['plosive_pct']); print('notes',len(log),'note names',{librosa.midi_to_note(int(n)):round(sum(l[1] for l in log if l[3]==n),1) for n in notes})
np.save('tgt.npy',tgt); np.save('mraw.npy',m); json.dump(rep,open('rep_pitch.json','w'))
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
fig,ax=plt.subplots(3,1,figsize=(22,17))
for a,(p,q) in zip(ax,((19,36),(69,86),(101,119))):
    a.plot(T,tgt,'k-',lw=5,alpha=.25); a.plot(T,m,'r.',ms=3); a.plot(T,np.load('m_B.npy'),'b.',ms=3); a.set_xlim(p,q); a.set_ylim(57,70); a.set_yticks(range(57,70)); a.set_yticklabels([librosa.midi_to_note(n) for n in range(57,70)]); a.grid(alpha=.4)
plt.tight_layout(); plt.savefig('tune.png',dpi=60)
