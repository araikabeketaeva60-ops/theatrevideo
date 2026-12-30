"""Original score + SFX, synthesised from scratch (no samples, no third-party rights)."""
import json, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; rng=np.random.default_rng(7)
E=json.load(open('src/edit.json')); st={}; t=0
for c in E['clips']: st[c['id']]=(t/30,c['in']); t+=c['out']-c['in']
DUR=t/30
at=lambda cid,src: st[cid][0]+src-st[cid][1]/30        # source seconds -> timeline seconds
N=int((DUR+.5)*SR); T=lambda d: np.arange(int(d*SR))/SR
f=lambda m: 440*2**((m-69)/12)
def filt(x,kind,fc,o=2): return sosfilt(butter(o,fc,kind,fs=SR,output='sos'),x,axis=0)
def env(n,a,r): e=np.ones(n);A=int(a*SR);R=int(r*SR);e[:A]=np.sin(np.linspace(0,np.pi/2,A))**2;e[-R:]*=np.cos(np.linspace(0,np.pi/2,R))**2;return e
ir=rng.normal(size=(int(2.6*SR),2))*np.exp(-T(2.6)*2.6)[:,None]; ir=filt(filt(ir,'low',5200),'high',220); ir/=np.sqrt((ir**2).sum(0))
def verb(x,w): return x+w*np.stack([fftconvolve(x[:,i],ir[:,i])[:len(x)] for i in (0,1)],1)
def st2(x,p=0.): return np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*1.414
def add(b,x,t0,g=1.):
    i=int(t0*SR)
    if i<0: x=x[-i:];i=0
    n=min(len(x),len(b)-i)
    if n>0: b[i:i+n]+=x[:n]*g
def piano(m,d=3.,v=1.):                 # soft felt piano
    x=T(d);F=f(m);y=0
    for k,a in enumerate([1,.42,.2,.09,.045,.02],1):
        fk=F*k*np.sqrt(1+.0004*k*k); y=y+a*(v**(k*.35))*np.sin(2*np.pi*fk*x+k)*np.exp(-x*(1.1+.55*k)*(F/330)**.35)
    h=filt(rng.normal(size=len(x)),'low',900)*np.exp(-x*70)*.10
    return (y+h)*np.minimum(x/.006,1)*env(len(x),.001,.4)*v
def pad(ms,d,a=1.,r=1.2,fc=1100):
    x=T(d);o=np.zeros((len(x),2))
    for m in ms:
        for dt,p in ((-.06,-.7),(.05,.7),(0,0)):
            F=f(m+dt);ph=2*np.pi*F*x+rng.uniform(0,6)
            o+=st2(sum(np.sin(k*ph)/k**1.5 for k in range(1,8)),p)
    return filt(o,'low',fc)*env(len(x),a,r)[:,None]/len(ms)
def pluck(m,d=.5):
    x=T(d);F=f(m); y=sum(np.sin(2*np.pi*F*k*x)/k**1.2*np.exp(-x*(9+4*k)) for k in range(1,7))
    return y*np.minimum(x/.002,1)
mus=np.zeros((N,2))
# --- 1. hook: held breath, sparse
add(mus,pad([38,45,50],1.75,.5,.35,500),0,.30); add(mus,st2(piano(62,3,.6),.2),.05,.22); add(mus,st2(piano(65,3,.5),-.2),.75,.16)
h=at('hook2',4.47); add(mus,pad([38,45,53],st['panic1'][0]-h+.9,.05,.9,500),h,.30)
# --- 2. inner panic: low drone + slow semitone rub
p0=st['panic1'][0]; p1=st['humor1'][0]
add(mus,pad([38,50],p1-p0+.4,1.,.6,330),p0,.17); add(mus,pad([57,58],p1-p0-1.5,2.2,.8,800),p0+1.6,.075)
# --- 3. humour: tiptoe pizzicato, stops dead before "Таныс па?"
q=st['humor1'][0]; stop=at('humor2',22.95); beat=.5
for i,m in enumerate([50,57,53,57,48,55,52,55,50,57,53,57]):
    tt=q+.1+i*beat/1.25
    if tt<stop: add(mus,st2(pluck(m),(-1)**i*.35),tt,.42)
    if i%4==2 and tt<stop: add(mus,st2(pluck(m+12),.4),tt+beat/2.5,.17)
# --- 4/5/6. turning point -> warmth. 6 bars land exactly on "ұят емес"
w0=st['turn1'][0]; key=at('idea2',44.30); bar=(key-w0)/6; b=bar/4
prog=[([53,57,60,64],41),([52,55,60,64],40),([57,60,64,67],45),([55,59,62,65],43),([53,57,60,64],41),([55,59,62,67],43),
      ([60,64,67,71],36),([57,60,64,69],45),([53,57,60,65],41),([60,64,67,72],36)]
arp=[0,2,1,3,2,1,3,2]
for k,(ch,bs) in enumerate(prog):
    t0=w0+k*bar
    if t0>DUR: break
    big=k>=6; last=k==9
    add(mus,pad(ch,bar+1.4,.9 if k else .5,1.3,1500 if big else 1150),t0-.1,.17 if big else .13)
    x=T(bar+.5); add(mus,st2(np.sin(2*np.pi*f(bs)*x)*env(len(x),.05,.5)),t0,.10 if k else .06)
    if last:
        for j,m in enumerate(ch): add(mus,st2(piano(m+12,3,.8),-.4+.27*j),t0+j*.05,.34)
        continue
    for i,a in enumerate(arp):
        if k==0 and i%2: continue
        add(mus,st2(piano(ch[a]+12,2.6,.55+.2*(i==0)+.1*big),-.35+.1*i),t0+i*b/2+rng.uniform(-.006,.008),.34 if big else .27)
    if big: add(mus,st2(piano([79,76,77][k-6],3.2,.7),.25),t0,.3)
mus=verb(mus,.33); mus=filt(mus,'high',35)
# breath: music vanishes in the dramatic pause and before "Таныс па?"
g=np.ones(N); tt=np.arange(N)/SR
def dip(a,b_,lo,fi=.18,fo=.12):
    global g; g*=1-(1-lo)*np.clip((tt-a)/fi,0,1)*np.clip((b_-tt)/fo+1,0,1)*(tt<b_+fo)
dip(st['hook1'][0]+1.0,h-.03,.12); dip(stop,st['turn1'][0]-.1,.03,.25,.2)
mus*=g[:,None]; mus*=np.clip((DUR-tt)/.55,0,1)[:,None]**.7
mus=mus[:int(DUR*SR)]; mus*=.5/np.abs(mus).max()
out=lambda n,x,pk: wavfile.write(f'public/{n}.wav',SR,(x/np.abs(x).max()*pk*32767).astype(np.int16))
wavfile.write('public/music.wav',SR,(mus*32767).astype(np.int16))
# --- SFX
x=T(1.9); y=np.sin(2*np.pi*(44*x+22*(1-np.exp(-x*9))/9*1.6))*np.exp(-x*3.6)+filt(rng.normal(size=len(x)),'low',240)*np.exp(-x*11)*1.6
out('impact',verb(st2(y*np.minimum(x/.004,1)),.25)*env(len(x),.002,.5)[:,None],.8)
x=T(.75); n=rng.normal(size=len(x)); lo=filt(n,'band',(300,1100));hi=filt(n,'band',(900,3800)); m=np.clip(x/.45,0,1); e=np.exp(-((x-.36)/.15)**2)
pn=np.linspace(-.6,.6,len(x)); w=(lo*(1-m)+hi*m*.7)*e; out('whoosh',np.stack([w*np.cos((pn+1)*np.pi/4),w*np.sin((pn+1)*np.pi/4)],1)*env(len(x),.05,.2)[:,None],.6)
x=T(.16); out('pop',st2(np.sin(2*np.pi*(420*x+260*x*x*4))*np.exp(-x*38)*np.minimum(x/.003,1)),.6)
x=T(.95); th=lambda s,a,F: np.where(x>=s,a*np.sin(2*np.pi*F*(x-s)*(1-.35*(x-s)))*np.exp(-np.clip(x-s,0,9)*17)*np.clip((x-s)/.008,0,1),0)
out('heartbeat',st2(th(0,1,58)+th(0,.35,116)+th(.27,.7,52)+th(.27,.25,104))*env(len(x),.001,.2)[:,None],.8)
y=np.zeros((int(.9*SR),2)); add(y,st2(pluck(69,.5),-.2),0,1); add(y,st2(pluck(63,.6),.2),.13,.9); out('plink',verb(y,.2),.6)
y=np.zeros((int(2.6*SR),2)); [add(y,st2(np.sin(2*np.pi*f(m)*T(2.2))*np.exp(-T(2.2)*2.4)*np.minimum(T(2.2)/.03,1),p),d,.5) for m,p,d in ((84,-.5,0),(88,.1,.07),(91,.5,.14),(96,-.1,.21))]
out('shimmer',verb(y,.5)*env(len(y),.01,.8)[:,None],.5)
print('dur',DUR,'warm',w0,'key',key,'bar',bar,'stop',stop)
