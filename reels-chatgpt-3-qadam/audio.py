import json,numpy as np,subprocess,sys
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;TL=json.load(open("timeline.json"));E=json.load(open("events.json"));F=TL["fps"];N=int(TL["total"]/F*SR);rng=np.random.default_rng(7)
def rd(p):
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR)]+sys.argv[2:]+["-"],capture_output=True,check=True).stdout,np.float32).astype(float)
CH="highpass=f=75,afftdn=nr=6:nf=-60,equalizer=f=190:t=q:w=1:g=1.8,equalizer=f=420:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1:g=1.8,highshelf=f=8500:g=1.2,deesser=i=0.25,acompressor=threshold=-24dB:ratio=2.6:attack=8:release=140:makeup=2"
sys.argv[2:]=["-af",CH];src=rd(sys.argv[1]);sys.argv[2:]=[]
v=np.zeros(N+SR);fd=int(.012*SR)
for c in TL["clips"]:
    if not c["voice"]:continue
    a=int(c["src"]/F*SR);n=int(c["n"]/F*SR);x=src[a:a+n].copy();x[:fd]*=np.linspace(0,1,fd);x[-fd:]*=np.linspace(1,0,fd);o=int(c["out"]/F*SR);v[o:o+n]+=x
v=v[:N];act=v[np.abs(v)>.01];v*=10**(-17/20)/np.sqrt(np.mean(act**2))*.8
t=np.arange(N)/SR
def flt(x,f,k="low",o=2):return sosfilt(butter(o,f,k,fs=SR,output="sos"),x)
def add(b,x,at,g=1,pan=0):
    i=int(at*SR)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];b[0,i:i+len(x)]+=x*g*(1-max(0,pan));b[1,i:i+len(x)]+=x*g*(1+min(0,pan))
# ---- original music: 100 BPM, Dm9 - Bbmaj7 - Fmaj9 - C6
m=np.zeros((2,N));B=.6;hz=lambda n:440*2**((n-69)/12)
CHD=[[50,57,60,64,65],[46,53,57,62,65],[53,57,60,64,67],[48,55,57,62,64]]
def env(n,a,r):e=np.ones(n);A=int(a*SR);Q=int(r*SR);e[:A]=np.linspace(0,1,A)**1.5;e[-Q:]*=np.linspace(1,0,Q)**1.5;return e
bars=int(np.ceil(N/SR/(4*B)))
for b in range(bars):
    ch=CHD[b%4];T0=b*4*B;n=int((4*B+.7)*SR);tt=np.arange(n)/SR
    for side in(0,1):
        p=sum((2*((hz(k)*d*tt+rng.random())%1)-1) for k in ch[1:] for d in(1-.0025*(1+side*.4),1+.0028))
        p=flt(p,900,"low",3)*env(n,.5,.8);i=int(T0*SR);q=p[:max(0,N-i)];m[side,i:i+len(q)]+=q*.016
    for s8,k in enumerate([0,3,2,4,1,3,2,4]):   # plucks
        n2=int(.5*SR);tt=np.arange(n2)/SR;f=hz(ch[k]+12);x=(np.sin(2*np.pi*f*tt+1.4*np.exp(-tt*14)*np.sin(4*np.pi*f*tt)))*np.exp(-tt*9);x[:96]*=np.linspace(0,1,96)
        for e,g in((0,1),(.45,.35),(.9,.14)):add(m,x,T0+s8*B/2+e,.045*g*(1 if s8%4 else 1.3),[-.35,.35][(s8+int(e*2))%2])
    for bt in range(4):
        n2=int(.5*SR);tt=np.arange(n2)/SR
        if b>0 or bt==0:
            if bt in(0,2):add(m,np.sin(2*np.pi*(46*tt+4.2*(1-np.exp(-tt*26))))*np.exp(-tt*8),T0+bt*B,.24)
            f=hz(ch[0]-12 if ch[0]>47 else ch[0]);add(m,np.tanh(1.5*np.sin(2*np.pi*f*tt))*env(n2,.02,.25),T0+bt*B+B/2,.075)
        if b>=2:
            h=flt(rng.normal(size=int(.06*SR)),7500,"high")*np.exp(-np.arange(int(.06*SR))/SR*70);add(m,h,T0+bt*B+B/2,.028,.2)
            if bt in(1,3):
                h=flt(rng.normal(size=int(.16*SR)),[1400,5200],"band")*np.exp(-np.arange(int(.16*SR))/SR*32);add(m,h,T0+bt*B,.05,-.1)
ve=np.sqrt(flt(v**2,6,"low",1).clip(0));duck=1-.58*np.clip(ve/.05,0,1)
k=int(.09*SR);duck=np.convolve(duck,np.ones(k)/k,"same")
m*=duck;f=int(1.1*SR);m[:,-f:]*=np.linspace(1,0,f)**1.3
# ---- SFX
s=np.zeros((2,N))
def click(p=1):n=int(.05*SR);tt=np.arange(n)/SR;return np.sin(2*np.pi*2100*p*tt)*np.exp(-tt*170)+.4*flt(rng.normal(size=n),3000,"high")*np.exp(-tt*380)
def keyk():n=int(.07*SR);tt=np.arange(n)/SR;return flt(rng.normal(size=n),[900*rng.uniform(.9,1.2),5200],"band")*np.exp(-tt*120)+.5*np.sin(2*np.pi*rng.uniform(170,230)*tt)*np.exp(-tt*90)
def whoosh(d=.5):
    n=int(d*SR);x=rng.normal(size=n);w=np.sin(np.pi*np.linspace(0,1,n)**.8)**2;lo=flt(x,[300,1400],"band");hi=flt(x,[1200,5000],"band");r=np.linspace(0,1,n);return (lo*(1-r)+hi*r*.6)*w
def bass():n=int(.9*SR);tt=np.arange(n)/SR;return np.sin(2*np.pi*(42*tt+3.2*(1-np.exp(-tt*18))))*np.exp(-tt*4.5)*np.minimum(1,tt*300)
def notif(ns=(81,88)):
    n=int(1.1*SR);o=np.zeros(n);tt=np.arange(n)/SR
    for i,k in enumerate(ns):j=int(i*.09*SR);q=tt[:n-j];o[j:]+=(np.sin(2*np.pi*hz(k)*q)+.25*np.sin(4*np.pi*hz(k)*q))*np.exp(-q*6.5)*np.minimum(1,q*400)
    return o
add(s,bass(),0,.42);add(s,click(),E["logo"],.16);add(s,bass(),E["h1"],.3)
for i,k in enumerate(("n1","n2","n3")):add(s,click(1+.12*i),E[k],.15,(-.3,0,.3)[i])
def typ(a,b,g,r=11):
    x=a
    while x<b:add(s,keyk(),x,g,rng.uniform(-.2,.2));x+=rng.uniform(.7,1.3)/r
whoos=[E["w1"]-.1,E["mg"]-.05,E["b3"][0]-.2,E["ls"]-.2,E["end"]-.15]
for x in whoos:add(s,whoosh(),x,.11)
typ(E["ty0"],E["b1"][0],.07);typ(E["b1"][0],E["b1"][1],.13);typ(E["b1"][1],E["ty1"],.07)
add(s,click(),E["click"],.2);add(s,notif(),E["ok1"],.055)
typ(E["t2a"],E["t2b"],.1,15);typ(E["q0"],E["q1"],.05,10)
add(s,notif((76,83)),E["ok3"],.05)
for i,k in enumerate(("r1","r2","r3")):add(s,click(1+.1*i),E[k],.12)
add(s,click(.8),E["bm"]+.3,.15);add(s,notif((81,88,93)),E["end"]+.4,.055);add(s,bass(),E["end"],.24)
def room(x):
    n=int(.9*SR);return np.stack([fftconvolve(c,flt(rng.normal(size=n)*np.exp(-np.arange(n)/SR*7),5000)*.012)[:N] for c in x])
s=s+room(s)*.5;m=m+room(m)*.25
mix=np.stack([v,v])+m*.85+s
for n,x in(("voice",np.stack([v,v])),("music",m*.85),("sfx",s),("mix",mix)):wavfile.write(f"{n}.wav",SR,x.T.astype(np.float32)); print(n,"rms dB",round(20*np.log10(np.sqrt(np.mean(x**2))),1),"peak",round(np.abs(x).max(),2))
