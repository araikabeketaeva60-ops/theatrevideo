import numpy as np, soundfile as sf, scipy.signal as ss, pyloudnorm as pyln, json, sys
from scipy.ndimage import gaussian_filter1d as gf, uniform_filter1d as uf, minimum_filter1d as mn, maximum_filter1d as mx
from pedalboard import Pedalboard, Compressor, Reverb, HighpassFilter, LowpassFilter, PeakFilter, HighShelfFilter, LowShelfFilter
_g=gf
def gf(x,s,axis=-1):
    # long kernels: 4x cascaded box (O(n)) ~= gaussian of same sigma
    if s<40 or np.ndim(x)>1: return _g(x,s,axis=axis)
    w=int(round((12*s*s/4+1)**.5))|1
    for _ in range(4): x=uf(x,w,mode='nearest')
    return x
sr=48000; OFF=.102; E8=60/116.6/2
db=lambda x:20*np.log10(np.maximum(x,1e-9)); un=lambda d:10**(np.asarray(d)/20)
met=pyln.Meter(sr)
def sos(k,o,f): return ss.butter(o,f,k,fs=sr,output='sos')
def flt(x,k,o,f): return ss.sosfilt(sos(k,o,f),x,axis=0)
def lp_split(x,f): l=ss.sosfiltfilt(sos('low',2,f),x,axis=0); return l,x-l
def pb(x,*p): 
    y=x.T if x.ndim>1 else x[None]; r=Pedalboard(list(p))(y.astype(np.float32),sr).astype(float); return r.T if x.ndim>1 else r[0]
def env(x,ms): return np.sqrt(np.maximum(uf(x**2,int(ms*48)),0))
def tp(x): 
    return db(max(abs(ss.resample_poly(x[a:a+sr*20+2000],4,1,axis=0)).max() for a in range(0,len(x),sr*20)))
PR=dict(
 A=dict(tune='A',pres=2.2,air=.5,exc=.12,sat=.10,par=.12,c1=(-24,1.8),c2=(-16,2.5),ride=.45,plate=-19,room=-20,dly=-30,slap=-99,dbl=-99,bal=-.6,dip=2.0,low=0,lufs=-13.0,glue=1.4),
 B=dict(tune='B',pres=3.2,air=1.4,exc=.20,sat=.16,par=.24,c1=(-26,2.2),c2=(-17,3.5),ride=.65,plate=-17.5,room=-19,dly=-23,slap=-28,dbl=-17,bal=-.3,dip=2.8,low=0,lufs=-11.0,glue=1.7),
 C=dict(tune='C',pres=3.4,air=.8,exc=.15,sat=.16,par=.28,c1=(-26,2.4),c2=(-17,3.5),ride=.75,plate=-23,room=-24,dly=-29,slap=-99,dbl=-99,bal=.9,dip=3.2,low=-2.0,lufs=-13.0,glue=1.6))
inst,_=sf.read('i.wav',dtype='float64'); n=len(inst); t=np.arange(n)/sr
def place(x): x=x[int(OFF*sr):]; return np.pad(x,(0,max(0,n-len(x))))[:n]
# section curves (inst time): 0 verse, 1 lift (second half of each vocal section), breakdown
def sec(rs): 
    c=np.zeros(n)
    for a,b in rs: c[int(a*sr):int(b*sr)]=1
    return gf(c,int(.12*sr))
lift=sec([(35.45,52.6),(84.9,101.4),(117.8,135.2)]); brk=sec([(101.4,117.8)])
def go(nm):
    p=PR[nm]; R={}; x=place(sf.read(f"tuned_{p['tune']}.wav",dtype='float64')[0])
    x*=un(-20-met.integrated_loudness(x)); act=env(x,60)>un(-42); actS=mx(act.astype(float),int(.15*sr))>0
    # 1 phrase rider: slow level toward median
    sl=np.sqrt(np.maximum(gf(np.where(act,x**2,0),int(.35*sr)),0)/(np.maximum(gf(act.astype(float),int(.35*sr)),0)+1e-4)); ref=np.median(db(sl[act]))
    ride=np.clip((ref-db(sl))*p['ride'],-6,6); ride=gf(np.where(actS,ride,0),int(.05*sr)); x=x*un(ride); R['ride_range_db']=[float(ride[act].min()),float(ride[act].max())]
    # 2 corrective EQ
    x=pb(x,HighpassFilter(110),HighpassFilter(110),PeakFilter(330,-1.5,.9),PeakFilter(820,-2.0,1.1))
    # 3 resonance suppression + dynamic EQ (STFT)
    f,tt,Z=ss.stft(x,sr,nperseg=1024,noverlap=768); M=db(abs(Z)); aw=abs(Z).sum(0)>np.percentile(abs(Z).sum(0),55)
    L=M[:,aw].mean(1); lf=np.log2(np.maximum(f,20)); sm=np.array([np.average(L,weights=np.exp(-.5*((lf-c)/.45)**2)) for c in lf])
    ex=np.clip((L-sm)-2,0,5)*((f>1400)&(f<11000)); static=ex*.8
    bnd=lambda a,b:db(np.sqrt((abs(Z[(f>=a)&(f<b)])**2).sum(0)))
    def dyn(a,b,ratio,off,cap):
        e=bnd(a,b)-bnd(200,12000); th=np.median(e[aw])+off; g=gf(np.clip((e-th)*ratio,0,cap),1.2); w=np.exp(-.5*((lf-np.log2((a*b)**.5))/(np.log2(b/a)/2.2))**2); return g*aw,w
    G=static[:,None]*np.ones(Z.shape[1]); 
    for q in((250,450,.4,3,3),(600,1150,.5,2.5,4),(1500,3200,.5,4,4)): g,w=dyn(*q); G+=w[:,None]*g; R[f'dyneq_{q[0]}_{q[1]}_max']=float(g.max())
    _,x=ss.istft(Z*un(-G),sr,nperseg=1024,noverlap=768); x=np.pad(x,(0,max(0,n-len(x))))[:n]; R['resonances_hz']=[int(f[k]) for k in np.argsort(-static)[:3] if static[k]>.3]
    # 4 serial compression
    x*=un(-18-db(np.sqrt((x[act]**2).mean()))); a=x
    x=pb(x,Compressor(p['c1'][0],p['c1'][1],18,180)); x*=np.sqrt((a[act]**2).mean()/(x[act]**2).mean())
    x=pb(x,Compressor(p['c2'][0],p['c2'][1],4,70)); x*=np.sqrt((a[act]**2).mean()/(x[act]**2).mean())
    par=pb(x,Compressor(-34,8,1.5,90)); par*=np.sqrt((x[act]**2).mean()/(par[act]**2).mean()); x=x*(1-p['par'])+par*p['par']
    # 5 tone: presence/air, exciter from the singer's own 2.5-6.5k band
    x=pb(x,PeakFilter(3400,p['pres'],.6),HighShelfFilter(5200,p['air'],.7),PeakFilter(220,1.0,.8))
    up=ss.resample_poly(x,2,1); b=ss.sosfilt(ss.butter(4,[2500,6500],'band',fs=2*sr,output='sos'),up); be=np.sqrt(np.maximum(uf(b**2,960),0))+1e-4; h=np.tanh(2.2*b/be)*be; h=h+.5*abs(b); h=ss.sosfilt(ss.butter(4,[6800,15000],'band',fs=2*sr,output='sos'),h); x=x+p['exc']*ss.resample_poly(h,1,2)[:n]
    # 6 tape-style saturation (even+odd), oversampled
    up=ss.resample_poly(x,4,1); d=1.8; sat=np.tanh(d*up+.12)-np.tanh(.12); sat=ss.resample_poly(sat,1,4)[:n]/d; sat=flt(sat,'high',2,60); x=x*(1-p['sat'])+sat*p['sat']
    # 7 de-esser: relative, split band
    lo,hi=lp_split(x,5000); r=db(env(hi,6))-db(env(x,25)+1e-5); th=np.percentile(r[act],50)+6; th=min(max(th,-18),-8); g=-np.clip((r-th)*.65,0,7)*(env(hi,6)>un(-48)); g=gf(mn(g,240),100); x=lo+hi*un(g); R['deess']=dict(thresh_db=float(th),max_db=float(-g.min()),active_pct=float((g[act]<-1).mean()*100))
    x*=un(.5*lift*(nm!='A')+.4*lift*(nm=='A')-.2*brk)
    dry=x
    # 8 FX
    pre=lambda s,ms:np.pad(s,(int(ms*48),0))[:n]
    snd=pb(dry,HighpassFilter(260),LowpassFilter(9000)); st=lambda s:np.c_[s,s]
    norm=lambda w:w*np.sqrt((dry[act]**2).mean()/((w[act]**2).mean()/1))
    W=np.zeros((n,2)); duck=1-.35*np.clip(gf(act.astype(float),int(.05*sr)),0,1)
    w=pb(st(pre(snd,42)),Reverb(room_size=.62,damping=.45,wet_level=1,dry_level=0,width=1)); W+=norm(pb(w,HighpassFilter(280),LowpassFilter(8500)))*un(p['plate']+2.0*lift-1.5*brk)[:,None]
    w=pb(st(pre(snd,9)),Reverb(room_size=.12,damping=.6,wet_level=1,dry_level=0,width=.8)); W+=norm(w)*un(p['room'])
    d=np.zeros((n,2)); s=pb(dry,HighpassFilter(350),LowpassFilter(5200))
    for k in range(1,6): q=int(round(E8*sr*(2*k-1 if False else k)*(1.5 if False else 1)))*2; d[q:,k%2]+=s[:n-q]*.5**(k-1); d[q:,(k+1)%2]+=s[:n-q]*.5**(k-1)*.35
    # throws: delay opens at phrase ends
    fut=np.pad(gf(act.astype(float),int(.05*sr))[int(.5*sr):],(0,int(.5*sr))); throw=gf((fut<.05).astype(float)*act,int(.08*sr))
    dd=np.zeros((n,2)); s2=s*(.45+1.1*np.clip(throw*2,0,1))
    for k in range(1,6): q=int(round(2*E8*sr*k)); dd[q:,k%2]+=s2[:n-q]*.5**(k-1); dd[q:,(k+1)%2]+=s2[:n-q]*.5**(k-1)*.35
    W+=dd*(un(p['dly']+2*lift)*duck)[:,None]*1.6
    if p['slap']>-90: q=int(.098*sr); W[q:]+=np.c_[s,s][:n-q]*un(p['slap'])
    if p['dbl']>-90:                                    # own-voice doubles: slow modulated micro-delay (+-~7 cents)
        for c,(ms,rate,ph) in enumerate(((17,.31,0),(24,.27,1.9))):
            depth=.0021; tau=ms/1e3+depth*np.sin(2*np.pi*rate*t+ph); y=np.interp(t-tau,t,pb(dry,HighpassFilter(300),HighShelfFilter(6000,-3,.7))); W[:,c]+=y*un(p['dbl']+3.5*lift-4*(1-lift))
    voc=st(dry)+W
    # 9 instrumental: EQ + keyed dynamic EQ on mid channel
    I=inst*un(-17-met.integrated_loudness(inst)); base=pb(I,HighpassFilter(28),LowShelfFilter(75,-1.0+p['low'],.7),PeakFilter(260,-1.0,.8),HighShelfFilter(8000,1.0,.7))
    if nm=='C': m=base.mean(1); s_=(base[:,0]-base[:,1])/2; s_=ss.sosfilt(sos('high',2,130),s_)*.92; base=np.c_[m+s_,m-s_]
    m=base.mean(1); s_=(base[:,0]-base[:,1])/2; key=np.clip(gf(np.clip(env(dry,40)/un(-20),0,1),int(.045*sr)),0,1)
    f,tt,Zm=ss.stft(m,sr,nperseg=2048,noverlap=1536); k_=np.interp(tt,t,key); lf=np.log2(np.maximum(f,20))
    c=p['dip']*(np.exp(-.5*((lf-np.log2(2600))/.75)**2)+.65*np.exp(-.5*((lf-np.log2(650))/.7)**2)); _,m=ss.istft(Zm*un(-c[:,None]*k_),sr,nperseg=2048,noverlap=1536); m=np.pad(m,(0,max(0,n-len(m))))[:n]; dk=np.c_[m+s_,m-s_]
    # 10 balance over sung passages
    A=actS; lu=lambda z:met.integrated_loudness(z[A]); g=lu(dk)+p['bal']-lu(voc); voc*=un(g); dry=dry*un(g); 
    R['vocal_minus_inst_LU']=float(lu(voc)-lu(dk)); bp=lambda z:db(np.sqrt((ss.sosfilt(sos('band',2,[1000,4000]),z.mean(1))[A]**2).mean())); R['vocal_minus_inst_1_4k_db']=float(bp(voc)-bp(dk))
    mix=dk+voc
    # 11 master
    def master(z,key=None):
        z=pb(z,PeakFilter(300,-.6,.8),HighShelfFilter(10000,.8,.7)); return z
    mix=master(mix); mix*=un(-16-met.integrated_loudness(mix))
    e=db(env(flt(mix.mean(1),'high',2,120),30)); gr=-np.clip((e+19)*(1-1/p['glue']),0,3); gr=gf(gr,int(.04*sr)); mix*=un(gr)[:,None]; R['glue_gr_max']=float(-gr.min())
    ceil=-1.25; PK=np.zeros(n)
    for a in range(0,n,sr*20):
        a0=max(a-1000,0); b0=min(a+sr*20+1000,n); u=abs(ss.resample_poly(mix[a0:b0],4,1,axis=0)).max(1).reshape(-1,4).max(1); PK[a:min(a+sr*20,n)]=u[a-a0:a-a0+min(sr*20,n-a)]
    def limit(z,g):
        z=z*un(g); pk=PK*un(g)
        need=np.minimum(1,un(ceil)/np.maximum(pk,1e-9)); L=int(.004*sr); h=mn(need,2*L+1); rel=int(.09*sr)
        # program-dependent release: smooth in dB with short+long stage, never above required gain
        h1=gf(h,L/3); h2=mn(h,rel); h2=gf(h2,rel/2.5); G=np.minimum(h1,.5*h1+.5*h2); return z*G[:,None],G
    g=0
    for _ in range(4): z,G=limit(mix,g+(p['lufs']+16 if _==0 else 0)); g=(g+(p['lufs']+16) if _==0 else g); g+=p['lufs']-met.integrated_loudness(z)
    z,G=limit(mix,g); t_=tp(z); z*=un(min(0,-1.05-t_)); R['lim_max']=float(-db(G.min())); R['lim_pct_gt1']=float((G<un(-1)).mean()*100); R['lim_pct_gt3']=float((G<un(-3)).mean()*100)
    fade=np.ones(n); fade[-int(.05*sr):]=np.linspace(1,0,int(.05*sr)); z*=fade[:,None]
    R['lufs']=float(met.integrated_loudness(z)); R['tp']=float(tp(z)); lr=z.sum(1)/2; R['mono_loss_LU']=float(met.integrated_loudness(z)-met.integrated_loudness(np.c_[lr,lr])); R['corr']=float(np.corrcoef(z.T)[0,1])
    bal=un(met.integrated_loudness(z)-met.integrated_loudness(dk+voc))
    for k,y in dict(mix=z,dry=dry*bal,voc=voc*bal,inst=base*bal).items(): sf.write(f'{k}_{nm}.wav',y,sr,subtype='FLOAT')
    F,Q=ss.welch(dry[act],sr,nperseg=2048); b=[(200,400),(400,1000),(1000,2500),(2500,5000),(5000,8000),(8000,12000),(12000,16000)]; R['dry_bands']=[round(float(10*np.log10(Q[(F>=u)&(F<w)].sum())),1) for u,w in b]
    assert all(np.isfinite(y).all() for y in (z,dry,voc,base)); json.dump(R,open(f'rep_{nm}.json','w'),indent=1); return nm,R
if __name__=='__main__':
    print(json.dumps(go(sys.argv[1])))
