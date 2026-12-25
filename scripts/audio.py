"""Монтаж голоса по cuts.json + полностью синтезированные (оригинальные) музыка и SFX."""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
R=48000; root=os.path.join(os.path.dirname(os.path.abspath(__file__)),".."); out=root+"/public/audio/"
cuts=json.load(open(root+"/src/cuts.json"))["cuts"]; rng=np.random.default_rng(7)
v,_=sf.read(out+"voice_full.wav"); fade=int(.012*R); parts=[]
for a,b in cuts:
    s=v[round(a*R):round(b*R)].copy(); w=np.linspace(0,1,fade); s[:fade]*=w; s[-fade:]*=w[::-1]; parts.append(s)
voice=np.concatenate(parts); voice*=10**(-17/20)/np.sqrt(np.mean(voice[np.abs(voice)>.01]**2))
pk=.89; voice=np.where(np.abs(voice)>.6,np.sign(voice)*(.6+(pk-.6)*np.tanh((np.abs(voice)-.6)/(pk-.6))),voice)
sf.write(out+"voice.wav",voice,R,subtype="PCM_24"); N=len(voice); print("voice",N/R)
def flt(x,f,k): return sosfilt(butter(2,f,k,fs=R,output="sos"),x)
def t(d): return np.arange(int(d*R))/R
def nz(d): return rng.standard_normal(int(d*R))
def sweep(f0,f1,d,c=3): x=t(d); f=f1+(f0-f1)*np.exp(-c*x/d*2); return np.sin(2*np.pi*np.cumsum(f)/R)
def verb(x,d=1.2,m=.25):
    n=int(d*R); ir=np.stack([flt(rng.standard_normal(n)*np.exp(-5*np.arange(n)/n),6000,"low") for _ in "lr"],1); ir/=np.sqrt((ir**2).sum(0))
    x=x if x.ndim==2 else np.stack([x,x],1); y=np.zeros((len(x)+n-1,2)); y[:len(x)]=x
    for c in 0,1: y[:,c]+=m*fftconvolve(x[:,c],ir[:,c])
    return y
def save(n,x,p=.8):
    x=x if x.ndim==2 else np.stack([x,x],1); x=x/np.abs(x).max()*p; f=int(.01*R); x[-f:]*=np.linspace(1,0,f)[:,None]; sf.write(out+n+".wav",x,R,subtype="PCM_16")
def whoosh(d,lo,hi):
    x=nz(d); q=t(d)/d; y=np.zeros_like(x); B=24; n=len(x)
    for i in range(B):   # перекрывающиеся окна с движущейся полосой
        c=(i+.5)/B; f=lo*(hi/lo)**np.sin(np.pi*c); w=np.clip(1-np.abs(q-c)*B,0,1); y+=flt(x,[f*.6,min(f*1.6,20000)],"band")*w
    return y*np.sin(np.pi*q**.7)**2
imp=lambda d,f:np.tanh(2.2*sweep(f*3,f,d)*np.exp(-4.5*t(d)/d))
x=imp(1.4,42); x[:int(.05*R)]+=.6*flt(nz(.05),2500,"low")*np.exp(-60*t(.05)); save("impact",verb(x,1.4,.3),.9)
x=imp(2.0,36)*np.minimum(1,t(2)/.02); save("impact_soft",verb(flt(x,900,"low"),2,.45),.8)
save("whoosh",verb(whoosh(.55,350,3500),.6,.2)); save("whoosh_soft",verb(whoosh(.7,250,1800),.7,.2))
def click(f,d=.05): return np.sin(2*np.pi*f*t(d))*np.exp(-90*t(d))+.35*flt(nz(d),3000,"high")*np.exp(-350*t(d))
save("click",verb(click(1500),.25,.1),.7)
def pop(f): return sweep(f*.55,f,.16,-1)*np.exp(-22*t(.16))+.25*np.sin(4*np.pi*f*t(.16))*np.exp(-45*t(.16))
for i,f in enumerate((523,659,784)): save(f"pop{i+1}",verb(pop(f),.5,.2),.8)
k=np.zeros(int(1.62*R)); p=0.0
while p<1.52:                        # клавиатура, 1.55 c
    d=.035; g=rng.uniform(.5,1); s=int(p*R); h=flt(nz(d),[1400*g+500,6500],"band")*np.exp(-160*t(d))+.5*np.sin(2*np.pi*190*t(d))*np.exp(-120*t(d)); k[s:s+len(h)]+=g*h; p+=rng.uniform(.045,.085)
save("typing",k,.6)
k=np.zeros(int(1.5*R))               # часы
for i in range(5):
    s=int(i*.27*R); d=.06; f=2400 if i%2==0 else 1800; h=np.sin(2*np.pi*f*t(d))*np.exp(-120*t(d))+.4*flt(nz(d),4000,"high")*np.exp(-300*t(d)); k[s:s+len(h)]+=h
save("clock",verb(k,.3,.12),.6)
y=np.zeros(int(1.0*R))               # AI processing: быстрые пентатонические зёрна
for i in range(14):
    f=[880,1047,1319,1568,1760][i*3%5]; s=int(i*.05*R); h=np.sin(2*np.pi*f*t(.12))*np.exp(-32*t(.12)); y[s:s+len(h)]+=h*(.5+.5*i/14)
save("ai",verb(y,.8,.3),.6)
y=np.zeros(int(.42*R))
for s,f in((0,392),(.13,277)): h=np.tanh(3*np.sin(2*np.pi*f*t(.2)))*np.exp(-11*t(.2)); s=int(s*R); y[s:s+len(h)]+=h
save("error",verb(flt(y,2600,"low"),.4,.15),.7)
g=np.sign(np.sin(2*np.pi*np.repeat(rng.uniform(200,3000,16),int(.012*R))*t(.012*16)[:16*int(.012*R)]))*np.repeat(rng.uniform(0,1,16)>.35,int(.012*R)); save("glitch",flt(g.astype(float),5000,"low"),.4)
y=np.zeros(int(1.1*R))
for i,f in enumerate((784,988,1175,1568)): h=(np.sin(2*np.pi*f*t(.7))+.3*np.sin(4.01*np.pi*f*t(.7)))*np.exp(-6*t(.7)); s=int(i*.075*R); y[s:s+len(h)]+=h
save("success",verb(y,1.2,.35),.7)
y=flt(nz(.8),5000,"high")*np.sin(np.pi*t(.8)/.8)**2*.25+sum(np.sin(2*np.pi*f*t(.8)*(1+.02*t(.8)))*np.sin(np.pi*t(.8)/.8)**2 for f in(2093,2637,3136))*.12
save("sweep",verb(y,1,.4),.5); save("riser",flt(nz(1.),[500,6000],"band")*t(1.)**3+.5*sweep(200,900,1.,-1)*t(1.)**2,.5)
# --- музыка: 112 BPM, Am9-Fmaj7-C-G, minimal electronic
B=60/112; L=N+R; pad=np.zeros((L,2)); arp=np.zeros((L,2)); dr=np.zeros((L,2)); bass=np.zeros((L,2))
def add(b,s,x,pan=0.,g=1.):
    s=int(s*R)
    if s<L: x=x[:L-s]; b[s:s+len(x),0]+=x*g*np.sqrt((1-pan)/2); b[s:s+len(x),1]+=x*g*np.sqrt((1+pan)/2)
hz=lambda m:440*2**((m-69)/12)
ch=[[57,60,64,67,71],[53,57,60,64,67],[48,55,60,64,67],[55,59,62,67,69]]; bs=[33,29,36,31]
kick=np.tanh(1.8*sweep(170,46,.3,4)*np.exp(-11*t(.3))); hat=flt(nz(.05),8000,"high")*np.exp(-75*t(.05)); clap=flt(nz(.16),[1200,5000],"band")*np.exp(-26*t(.16))
T=N/R; bar=4*B; goal=21.4; brk=(11.9,13.8)
for b in range(int(T/bar)+1):
    c=ch[b%4]; s=b*bar
    for j,m in enumerate(c):
        for det in(-.06,.06):
            x=t(bar*1.12); w=sum(np.sin(2*np.pi*hz(m+det)*n*x)/n**1.7 for n in range(1,6)); add(pad,s,w*np.minimum(1,x/.35)*np.minimum(1,(x[-1]-x)/.35),(j-2)*.35*(1 if det>0 else -1),.05)
    for i in range(16):
        ti=s+i*B/4; quiet=brk[0]<ti<brk[1]
        m=c[(i*3)%5]+12*(1+(i%4==2)); x=t(.32); add(arp,ti,(np.sin(2*np.pi*hz(m)*x)+.35*np.sin(4*np.pi*hz(m)*x)*np.exp(-25*x))*np.exp(-13*x),.6*np.sin(i*1.7),.16*(.5 if quiet else 1)*(1.35 if ti>goal else 1))
        if quiet: continue
        if i%4==0: add(dr,ti,kick,0,.55)
        if i%4==2: add(dr,ti,hat,.2,.16)
        elif ti>5: add(dr,ti,hat,-.25,.06)
        if i in(4,12) and ti>5: add(dr,ti,clap,.05,.13)
        if i in(0,3,6,10,14): x=t(.24); add(bass,ti,np.tanh(1.5*(np.sin(2*np.pi*hz(bs[b%4]+12)*x)+.4*np.sin(2*np.pi*hz(bs[b%4]+24)*x)))*np.exp(-7*x),0,.24)
pump=1-.45*np.exp(-((np.arange(L)/R)%B)*9)
e=np.zeros((L,2)); d=int(B*.75*R); e[d:]+=arp[:-d,::-1]*.35; e[2*d:]+=arp[:-2*d]*.15
mus=(pad+bass)*pump[:,None]+arp+e+dr; mus=verb(mus,1.4,.12)[:N]
env=np.abs(voice); w=int(.12*R); env=fftconvolve(env,np.hanning(w)/np.hanning(w).sum(),"same"); mus*=(1-.68*np.clip(env/.05,0,1))[:,None]
f=int(.35*R); mus[-f:]*=np.linspace(1,0,f)[:,None]**1.5
for c in 0,1: mus[:,c]-=.55*flt(mus[:,c],[300,3500],"band")     # место для голоса
save("music",np.tanh(mus/np.abs(mus).max()*1.6),.8)
