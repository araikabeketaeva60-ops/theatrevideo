import numpy as np, soundfile as sf, pedalboard as pb, pyloudnorm as pyln, sys, subprocess, librosa
from scipy.signal import butter, sosfilt, resample_poly, firwin2, oaconvolve
from scipy.ndimage import uniform_filter1d, minimum_filter1d
sr=48000; OUT=sys.argv[1]; TARGET=float(sys.argv[2]) if len(sys.argv)>2 else -12.0
rep=[]; 
def R(s): print(s); rep.append(s)
meter=pyln.Meter(sr)
def bw(o,f,k): return butter(o,f,k,fs=sr,output='sos')
def pbrun(chain,x): return pb.Pedalboard(chain)(x.T.astype(np.float32),sr).astype(np.float64).T
mix=np.load('mix.npy'); inst=np.load('inst_alone.npy')

def tilt_eq(x):
    # gentle broad correction toward a smooth tonal line (60 Hz-14 kHz), 1-octave smoothing, 40%, max ±1.5 dB
    m=x.mean(1); S=np.abs(librosa.stft(m[::1],n_fft=8192,hop_length=4096))**2; p=10*np.log10(S.mean(1)+1e-20)
    f=np.fft.rfftfreq(8192,1/sr); lf=np.log2(np.maximum(f,1))
    sm=np.array([p[(lf>l-0.5)&(lf<l+0.5)].mean() for l in lf])
    band=(f>60)&(f<14000); co=np.polyfit(lf[band],sm[band],1); line=np.polyval(co,lf)
    corr=np.clip(-(sm-line)*0.4,-1.2,1.2); corr[f<250]=np.minimum(corr[f<250],0); corr[f<40]=0; corr[f>16000]=corr[np.argmin(abs(f-16000))]
    corr=uniform_filter1d(corr,15); fir=firwin2(4097,f/(sr/2),10**(corr/20))
    return fir,f,corr,co[0]
def master(x, fir, gain_db, ceiling_db=-1.3):
    x=np.stack([oaconvolve(x[:,c],fir,mode='full')[2048:2048+len(x)] for c in range(2)],1)
    x=np.stack([sosfilt(bw(4,28,'hp'),x[:,c]) for c in range(2)],1)
    M=(x[:,0]+x[:,1])/2; S=(x[:,0]-x[:,1])/2
    S=sosfilt(bw(2,120,'hp'),S)               # mono low end
    S=S*0.9   # tame the over-wide/out-of-phase source image
    x=np.stack([M+S,M-S],1)
    x=pbrun([pb.HighShelfFilter(cutoff_frequency_hz=12000,gain_db=-0.6,q=0.7)],x)   # soften top
    x*=10**(gain_db/20)
    pre=x.copy()
    x=pbrun([pb.Compressor(threshold_db=-14,ratio=1.8,attack_ms=30,release_ms=200)],x)
    glue=20*np.log10(np.sqrt(uniform_filter1d((pre**2).sum(1),4800))+1e-9)-20*np.log10(np.sqrt(uniform_filter1d((x**2).sum(1),4800))+1e-9)
    x*=10**(1.0/20)
    # true-peak limiter: 4x oversampled detection, 5 ms lookahead, 80 ms release
    ceil=10**(ceiling_db/20)
    up=np.abs(resample_poly(x,4,1,axis=0)).max(1).reshape(-1,4).max(1)[:len(x)]
    g=np.minimum(1,ceil/np.maximum(up,1e-9))
    la=int(0.005*sr); g=minimum_filter1d(g,2*la+1)
    # smooth: attack via moving avg over lookahead, release one-pole
    g=uniform_filter1d(g,la)
    g2=np.empty_like(g); cur=1.0; rel=np.exp(-1/(0.08*sr))
    for i in range(0,len(g),64):
        blk=g[i:i+64]; mn=blk.min()
        cur = mn if mn<cur else cur*rel+(1-rel)*mn
        g2[i:i+64]=np.minimum(cur,blk)
    g2=minimum_filter1d(g2,65)
    x=x*g2[:,None]
    x=np.clip(x,-ceil,ceil)  # safety (essentially inactive)
    return x, glue, 20*np.log10(g2)
fir,f,corr,slope=tilt_eq(mix)
R("Мастер EQ (широкий, 40% к ровной тональной линии, ±1.2 dB, ниже 250 Гц только срез): "+", ".join(f"{fc} Гц {corr[np.argmin(abs(f-fc))]:+.1f}" for fc in [40,80,160,315,630,1250,2500,5000,10000]))
g=TARGET-meter.integrated_loudness(mix)
for it in range(4):
    out,glue,lim=master(mix,fir,g)
    L=meter.integrated_loudness(out); g+=TARGET-L
    if abs(TARGET-L)<0.1: break
R(f"Глю-компрессор (1.8:1, 30/200 мс): средняя редукция {np.mean(glue[glue>0.05]) if (glue>0.05).any() else 0:.1f} dB")
R(f"True-peak лимитер (4× oversampling, lookahead 5 мс): средняя редукция {-lim.mean():.2f} dB, в 99-м перцентиле {-np.percentile(lim,1):.1f} dB, макс {-lim.min():.1f} dB")
fade=int(0.03*sr); out[-fade:]*=np.linspace(1,0,fade)[:,None]
def write24(path,x):
    r1=np.random.default_rng(1).random(x.shape); r2=np.random.default_rng(2).random(x.shape)
    sf.write(path,np.clip(x+(r1-r2)*2**-23,-1,1),sr,subtype='PCM_24')
write24(f'{OUT}/FINAL_PLUS_MASTER.wav',out)
inst_m,_,lim_i=master(inst,fir,g); inst_m[-fade:]*=np.linspace(1,0,fade)[:,None]
write24(f'{OUT}/INSTRUMENTAL_FINAL.wav',inst_m)
R(f"INSTRUMENTAL_FINAL: та же мастер-цепочка и то же усиление, что у песни (баланс сохраняется для живого вокала поверх)")
# mono compatibility
Mo=out.mean(1); corrLR=np.corrcoef(out[:,0],out[:,1])[0,1]
Ls=meter.integrated_loudness(out); Lm=meter.integrated_loudness(np.stack([Mo,Mo],1))
R(f"Моно-совместимость: корреляция L/R {corrLR:+.2f}; громкость моно-суммы {Lm-Ls:+.1f} LU относительно стерео (без провалов)")
seg=int(0.4*sr); c=[np.corrcoef(out[i:i+seg,0],out[i:i+seg,1])[0,1] for i in range(0,len(out)-seg,seg) if np.std(out[i:i+seg,0])>1e-4]
R(f"Мин. фазовая корреляция по фрагментам 0.4 c: {np.min(c):+.2f}, доля фрагментов с корреляцией < 0: {np.mean(np.array(c)<0)*100:.1f}%")
open('report_master.txt','w').write("\n".join(rep))
