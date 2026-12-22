"""Original score + sound design synthesised from scratch (no samples), ducked under the voice.
usage: audio.py WORKDIR  -> public/mix.wav"""
import json, sys, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
W=sys.argv[1]; T=json.load(open('src/timeline.json')); C=json.load(open('src/cues.json'))
SR=48000; N=int(T['frames']/T['fps']*SR); BT=T['beat']; rng=np.random.default_rng(7)
t_=lambda d: np.arange(int(d*SR))/SR
F=lambda f: f/T['fps']
def filt(x,f,k='low',o=2): return sosfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x)
def noise(d): return rng.standard_normal(int(d*SR))
def env(d,a=.003,r=.2):
    t=t_(d); return np.minimum(t/a,1)*np.exp(-t/r)
class Bus:
    def __init__(s): s.b=np.zeros((N+SR*4,2))
    def add(s,x,t,g=1,pan=0):
        i=int(t*SR); x=np.atleast_2d(x.T).T
        if i<0: x=x[-i:]; i=0
        x=x if x.shape[1]==2 else np.hstack([x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)])*1.0
        n=min(len(x),len(s.b)-i); s.b[i:i+n]+=x[:n]*g
hz=lambda m: 440*2**((m-69)/12)
irn=np.stack([noise(2.2),noise(2.2)],1)*np.exp(-t_(2.2)/.42)[:,None]; ir=np.stack([filt(irn[:,k],[250,7000],'band') for k in (0,1)],1); ir/=np.sqrt((ir**2).sum(0))
def reverb(b,w): return b+w*np.stack([fftconvolve(b[:,k],ir[:,k])[:len(b)] for k in (0,1)],1)

# ---------- MUSIC ----------
pads,arp,bass,drum=Bus(),Bus(),Bus(),Bus()
D={'Dm':(38,[62,65,69,72]),'Bb':(34,[62,65,70,74]),'Gm':(31,[62,67,70,74]),'C':(36,[60,64,67,74]),'A':(33,[61,64,69,73]),'F':(41,[60,65,69,72])}
prog=['Dm','Dm','Bb','Gm','Bb','C','A','F','C','Dm','Bb','C']
def saw(f,d): t=t_(d); return sum(2*((t*f*(1+c)+rng.random())%1)-1 for c in (-.006,-.0025,.002,.0055))/4
def pluck(f,d=.5,b=3.):
    t=t_(d); return np.sin(2*np.pi*f*t+b*np.exp(-t/.06)*np.sin(2*np.pi*f*2.0*t))*np.minimum(t/.002,1)*np.exp(-t/.16)
def kick(): t=t_(.42); return np.tanh(1.8*np.sin(2*np.pi*(46*t+ 5.2*(1-np.exp(-t/.032))))*np.exp(-t/.13))+.25*np.r_[noise(.006),np.zeros(len(t)-int(.006*SR))]
def clap(): 
    x=np.zeros(int(.3*SR))
    for o,g in((0,.6),(.011,.7),(.022,1)): e=noise(.25)*np.exp(-t_(.25)/.055); i=int(o*SR); x[i:i+len(e)]+=e[:len(x)-i]*g
    return filt(x,[900,7500],'band')*.7
def hat(r=.025): return filt(noise(.12)*np.exp(-t_(.12)/r),8000,'high')
K,CL=kick(),clap(); bar=4*BT
for b,name in enumerate(prog):
    root,ch=D[name]; t0=b*bar; pre=b<7; en=[.35,.45,.55,.65,.75,.85,.7,1,1,1,1,.9][b]
    pd=bar+.5; e=np.minimum(t_(pd)/.25,1)*np.clip((pd-t_(pd))/.5,0,1)
    for n in ch:
        for p in(-.7,.7): pads.add(filt(saw(hz(n-(12 if pre else 0)),pd),500+1500*en,o=2)*e,t0,.055*en+.02,p)
    for s in range(16):                      # arpeggio
        if b==6 and s>=8: break
        n=ch[[0,2,1,3,2,1,3,2][s%8]]+(12 if s%8 in(3,6) else 0)
        ac=1 if s%4==0 else .65
        if pre and b<2 and s%2: continue
        arp.add(pluck(hz(n+(0 if pre else 12)),b=1.5+2.5*en),t0+s*BT/4,.10*ac*(.5+.5*en),-.5+.14*(s%8))
    pat=[(0,1.4),(1.5,.4),(2,1.2),(3.5,.45)] if not pre else [(0,1.8),(2,1.8)]
    if b!=6:
        for p,l in pat:
            d=l*BT; t=t_(d); f=hz(root if root>=33 else root+12); x=np.tanh(1.7*np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t))*np.minimum(t/.008,1)*np.clip((d-t)/.04,0,1); bass.add(x,t0+p*BT,.2*(.6+.4*en))
    for q in range(4):                       # drums
        t=t0+q*BT
        if b>=7 or (2<=b<6 and q in(0,2)) : drum.add(K,t,.52 if b>=7 else .36)
        if q in(1,3) and (b>=7 or 3<=b<6): drum.add(CL,t,.2 if b>=7 else .11)
        if 1<=b<6 or b>=7:
            drum.add(hat(.03),t+BT/2,.10*en,.25)
            if b>=3 and b!=6:
                for z in(.25,.75): drum.add(hat(.014),t+z*BT,.05*en,-.3)
        if b==6 and q==0: drum.add(CL,t,.12)
    if b==5:
        for s in range(8): drum.add(CL,t0+(3+s/8)*BT,.03+.015*s)
# sidechain
sc=np.ones(N+SR*4)
for b in range(12):
    for q in range(4):
        if b>=7 or (2<=b<6 and q in(0,2)):
            i=int((b*4+q)*BT*SR); d=1-.55*np.exp(-t_(.35)/.11); sc[i:i+len(d)]=np.minimum(sc[i:i+len(d)],d)
music=reverb(pads.b*sc[:,None],.25)+reverb(arp.b*sc[:,None]**.5,.45)+bass.b*sc[:,None]+reverb(drum.b,.06)
tail=music[N:N+SR*3].copy(); music=music[:N]; music[:len(tail)]+=tail   # wrap tail => seamless loop

# ---------- SFX ----------
fx=Bus()
def boom(d=1.4,f=38,r=.38): t=t_(d); return np.tanh(2.2*np.sin(2*np.pi*(f*t+7*(1-np.exp(-t/.045))))*np.exp(-t/r))
def impact(): 
    x=boom()*.8; n=noise(.7); y=filt(n*np.exp(-t_(.7)/.09),2600); x[:len(y)]+=.55*y; c=filt(noise(.03),3000,'high')*np.exp(-t_(.03)/.006); x[:len(c)]+=.5*c; return x
def whoosh(d=.45,lo=400,hi=5000,rev=False):
    n=noise(d); t=t_(d)/d; X=0
    for f0 in np.geomspace(lo,hi,7):
        c=np.log(f0/lo)/np.log(hi/lo); X=X+filt(n,[f0*.75,min(f0*1.35,20000)],'band')*np.exp(-((t-(.15+.7*c))/.16)**2)
    e=np.sin(np.pi*np.clip(t,0,1))**1.3 if not rev else t**2.5; return X*e
def click(f=2400): t=t_(.03); return (np.sin(2*np.pi*f*t)+.5*filt(noise(.03),3000,'high'))*np.exp(-t/.005)
def pop(f=520): t=t_(.12); return np.sin(2*np.pi*(f*t+f*.05*(1-np.exp(-t/.02))))*np.minimum(t/.002,1)*np.exp(-t/.03)
def chime(ns,r=.5,gap=.05):
    x=np.zeros(int((r*4+gap*len(ns))*SR))
    for k,n in enumerate(ns):
        t=t_(r*4); f=hz(n); y=(np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*2.76*f*t)*np.exp(-t/.08)+.2*np.sin(4*np.pi*f*t))*np.minimum(t/.002,1)*np.exp(-t/r); i=int(k*gap*SR); x[i:i+len(y)]+=y[:len(x)-i]
    return x
def tick(hi): t=t_(.05); return (np.sin(2*np.pi*(3100 if hi else 2300)*t)+.6*filt(noise(.05),4000,'high'))*np.exp(-t/.007)
def scratch(d,rate=9,lo=1800,hi=6500):
    t=t_(d); am=np.clip(.35+.65*np.abs(np.sin(np.pi*rate*t+.8*np.sin(5*t)))+.15*filt(noise(d),30)*8,0,1.3); return filt(noise(d),[lo,hi],'band')*am*np.minimum(t/.01,1)*np.clip((d-t)/.02,0,1)
def rustle(d=.3): 
    x=filt(noise(d),[1500,9000],'band'); g=np.repeat(rng.random(int(d*90)+2)**3,SR//90)[:len(x)]; return x*filt(g,60)*np.sin(np.pi*t_(d)/d)**.5
def heart(): 
    x=np.zeros(int(.6*SR))
    for o,g in((0,1),(.2,.7)): t=t_(.25); y=np.sin(2*np.pi*(52*t+1.2*(1-np.exp(-t/.03))))*np.exp(-t/.06)*np.minimum(t/.005,1)*g; i=int(o*SR); x[i:i+len(y)]+=y
    return x
def riser(d):
    t=t_(d); p=t/d; f=180*2**(2.6*p); s=np.sin(2*np.pi*np.cumsum(f)/SR)+.5*np.sin(2*np.pi*np.cumsum(f*1.505)/SR); return (.28*s+whoosh(d,300,9000,True)*1.3)*p**2
def metal(d=1.): t=t_(d); return sum(np.sin(2*np.pi*f*t)*np.exp(-t/r) for f,r in((1180,.22),(1873,.16),(2951,.1),(4205,.07)))*.25
a=fx.add
a(impact(),0,.75); a(whoosh(.4),0,.5,-.3)
for k in range(10): a(click(1900+90*k),F(C['grid']+1+k*1.2),.09,-.6+.13*k)
a(whoosh(.35),F(C['three'])-.27,.45,.4); a(impact(),F(C['three']),.6); a(metal(),F(C['three']),.22,.4)
a(whoosh(.35),F(C['ask27'])-.27,.45,-.4); a(impact(),F(C['ask27']),.8)
a(pop(),F(C['notKnow']),.3); a(whoosh(.4,800,8000),F(C['shatter']),.35); a(rustle(.25),F(C['shatter']),.2)
for k in range(5): a(heart(),F(C['notKnow'])+k*BT*.8+.1,.5+.05*k)
t=t_(2.2); a(np.sin(2*np.pi*41*t)*(.6+.4*np.sin(2*np.pi*3.2*t))*np.sin(np.pi*t/2.2),F(C['notKnow'])+.2,.16)
a(boom(1.2,42,.3)+np.r_[filt(noise(.5)*np.exp(-t_(.5)/.1),1200)*.6,np.zeros(int(1.2*SR)-int(.5*SR))],F(C['afraid']),.6)
a(whoosh(.4),F(C['paper'])-.25,.4); a(rustle(.35),F(C['paper']),.5)
a(scratch(F(C['writeEnd']-C['paper']-3)),F(C['paper']+3),.2,-.15)
a(pop(),F(C['deliberate']),.2); a(pop(640),F(C['mistake']),.25)
a(scratch(.26,3,1200,5000),F(C['strike']),.42,.1); a(scratch(.42,4,2200,7500),F(C['circle']),.28,.15)
tt=t_(.22); a(np.sin(2*np.pi*(330-120*tt/.22)*tt)*np.exp(-tt/.07)*np.minimum(tt/.004,1),F(C['circle'])+.4,.28)
a(rustle(.35),F(C['answer'])-.05,.5); a(whoosh(.4),F(C['answer'])-.22,.35)
a(scratch(.75,8,2200,7500),F(C['write2']),.17,.2)
a(whoosh(.5,300,4000,True),F(C['flip'])-.35,.5); a(rustle(.4),F(C['flip']),.7,.1); a(whoosh(.3,600,5000),F(C['flip']),.3)
a(pop(420),F(C['lock']),.35); a(click(1500),F(C['lockShut']),.5); a(click(900),F(C['lockShut'])+.045,.5); a(metal(.5),F(C['lockShut'])+.04,.2)
a(riser(F(C['drop']-C['step3'])),F(C['step3']),.33); a(whoosh(.35),F(C['step3'])-.25,.35)
for k,q in enumerate(('d3','d2','d1')):
    a(impact(),F(C[q]),.72+.08*k); a(tick(1),F(C[q]),.35); a(tick(0),F(C[q])+BT/2,.25); a(metal(),F(C[q]),.25)
a(impact(),F(C['drop']),1.); a(chime([65,69,72,77,81],.6,.035),F(C['drop']),.10); a(boom(2.,34,.6),F(C['drop']),.35)
for k in range(6): a(rustle(.28),F(C['drop'])+.06+.07*k,.4,-.7+.28*k)
a(whoosh(.35),F(C['table'])-.25,.4)
for k,c in enumerate(C['checks']): a(pop(560+70*k),F(c),.35,-.5+.25*k); a(chime([77+[0,2,4,7,9][k]],.25),F(c),.07,-.5+.25*k)
a(impact(),F(C['five']),.65); a(metal(),F(C['five']),.2)
for k in range(5): a(tick(k%2==0),F(C['five'])+k*BT*.7+.12,.33)
a(chime([72,77,81,84],.6,.06),F(C['fiveEnd'])-.12,.10)
for k in range(14): a(chime([96+int(rng.integers(0,12))],.08),F(C['fiveEnd'])-.1+.045*k,.022,rng.random()*1.6-.8)
a(whoosh(.35),F(C['any'])-.25,.35)
for k,c in enumerate(C['cards']): a(whoosh(.25,900,7000),F(c)-.14,.25,-.5+.5*k); a(pop(480+80*k),F(c),.33,-.4+.4*k)
a(whoosh(.35),F(C['cta'])-.25,.4); a(boom(1.,45,.25),F(C['cta']),.45)
a(whoosh(.45,700,9000),F(C['share'])+.12,.4,.3); a(chime([77,81,84,89],.5,.05),F(C['share'])+.05,.09)
a(whoosh(.45,300,7000,True),29.4-.45,.45)
fxm=reverb(fx.b,.12); tl=fxm[N:N+SR*2].copy(); fxm=fxm[:N]; fxm[:len(tl)]+=tl*.6

# ---------- MIX ----------
v,_=sf.read(f'{W}/voice.wav'); v=v[:N]; act=np.abs(v)
act=filt(act,6)*1.0; duck=np.clip(act/np.percentile(act,85),0,1); duck=filt(duck,3); duck=np.clip(duck,0,1)
g=10**(-9.5*duck/20)[:,None]; gfx=10**(-3.0*duck/20)[:,None]
rms=lambda x: np.sqrt((x**2).mean())
speech=v[act>np.percentile(act,50)]; v=v/rms(speech)*.16
music=music/rms(music)*.085; print('peaks v/m/fx',np.abs(v).max(),np.abs(music).max(),np.abs(fxm).max())
vv=np.stack([v,v],1); vv=vv+.035*np.stack([fftconvolve(v,ir[:,k])[:N] for k in(0,1)],1)
mix=np.tanh((vv+music*g+fxm*.42*gfx)*1.0)
sf.write(f'{W}/pre.wav',mix,SR); sf.write(f'{W}/stem_music.wav',music*g,SR); sf.write(f'{W}/stem_fx.wav',fxm*.42*gfx,SR); sf.write(f'{W}/stem_voice.wav',vv,SR)
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{W}/pre.wav','-af','volume=0.6dB,alimiter=limit=0.84:attack=3:release=60:level=0','-ar','48000','public/mix.wav'],check=True)
r=subprocess.run(['ffmpeg','-i','public/mix.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[-1]; print(r)
for k in('voice','music','fx'):
    x,_=sf.read(f'{W}/stem_{k}.wav'); m=x.mean(1); print(k,[round(20*np.log10(rms(m[int(i*bar*SR):int((i+1)*bar*SR)])+1e-6)) for i in range(12)])
