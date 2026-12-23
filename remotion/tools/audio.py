"""Дауыс тазарту + өз қолымызбен синтезделген музыка мен SFX (авторлық құқық мәселесі жоқ) + ducking + -14 LUFS."""
import sys,subprocess,os,numpy as np,scipy.io.wavfile as W
from scipy.signal import butter,sosfilt,fftconvolve
from timeline import segs,words as w
src,tmp,out=sys.argv[1:4]; SR=48000; N=24*SR; rng=np.random.default_rng(7)
def sh(c): subprocess.run(c,shell=True,check=True)
# ---------- дауыс
CLEAN=("highpass=f=80,afftdn=nr=14:nf=-52:tn=1,agate=threshold=0.0022:ratio=2.2:range=0.12:attack=4:release=140,"
"equalizer=f=170:t=q:w=1:g=1.8,equalizer=f=420:t=q:w=1.1:g=-2.2,equalizer=f=3300:t=q:w=1.1:g=2.8,highshelf=f=9000:g=2,"
"volume=15dB,deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-21dB:ratio=3:attack=6:release=110:makeup=2,alimiter=limit=0.89")
sh(f'ffmpeg -v error -y -i "{src}" -vn -ac 1 -ar {SR} -af "{CLEAN}" -c:a pcm_f32le {tmp}/v.wav')
v=W.read(f"{tmp}/v.wav")[1].astype(np.float64); voice=np.zeros(N+SR)
for s in segs:
    if s["id"][0]=="_" or s["id"]=="O": continue
    a=int(s["src"]*SR); n=int(s["n"]/30*SR); tail=0 if s["id"]=="B2" else int(.08*SR); c=v[a:a+int((n+tail)*s["speed"])+int(.03*SR)].copy()
    if s["speed"]!=1:
        W.write(f"{tmp}/c.wav",SR,c.astype(np.float32))
        sh(f'ffmpeg -v error -y -i {tmp}/c.wav -af "rubberband=tempo={s["speed"]}:formant=preserved:pitchq=quality:transients=smooth" -c:a pcm_f32le {tmp}/d.wav')
        c=W.read(f"{tmp}/d.wav")[1].astype(np.float64)
    c=c[:n+tail]; k=int(.008*SR); c[:k]*=np.linspace(0,1,k); k=max(k,int(tail*.6)); c[-k:]*=np.linspace(1,0,k)  # сөз соңы қиылмауы үшін қысқа құйрық
    p=int(s["start"]/30*SR); voice[p:p+len(c)]+=c
voice=voice[:N]
# ---------- синтез құралдары
def t(d): return np.arange(int(d*SR))/SR
def env(x,a=.003,d=.2): n=np.arange(len(x))/SR; return x*np.minimum(1,n/a)*np.exp(-n/d)
def filt(x,f,k="low",o=2): return sosfilt(butter(o,f,k,fs=SR,output="sos"),x)
def noise(d): return rng.standard_normal(int(d*SR))
def sine(fr,d): n=t(d); return np.sin(2*np.pi*fr*n)
def sweep(f0,f1,d,c=1): n=t(d)/d; return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(n**c))/SR)
def svf(x,f0,f1,bw=.5):   # жылжымалы bandpass (блоктап)
    y=np.zeros_like(x); B=1024; n=len(x); h=np.hanning(B*2)
    for i in range(0,n-B*2,B):
        f=f0*(f1/f0)**(i/n); y[i:i+2*B]+=filt(x[i:i+2*B],[f*(1-bw/2),min(f*(1+bw/2),SR*.45)],"band",1)*h
    return y
ir=np.stack([filt(noise(1.8),6500)*np.exp(-t(1.8)/.42) for _ in range(2)],1); ir/=np.sqrt((ir**2).sum(0))
sfx=np.zeros((N+4*SR,2)); mus=np.zeros((N+4*SR,2)); wet=np.zeros((N+4*SR,2))
def put(bus,x,frame,g=1.,pan=0.,rv=0.):
    p=int(frame/30*SR); 
    if x.ndim==1: x=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.414
    if p<0: x=x[-p:];p=0
    x=x[:len(bus)-p]; bus[p:p+len(x)]+=x*g
    if rv: wet[p:p+len(x)]+=x*g*rv
# SFX
def boom(d=1.4,f=48): return np.tanh(1.8*sweep(f*3,f,d,.25)*np.exp(-t(d)/.42))+.5*env(filt(noise(d),900),.001,.05)
def hit(): return np.tanh(2*(env(filt(noise(.7),2600),.001,.09)+.9*sweep(210,55,.7,.3)*np.exp(-t(.7)/.17)))
def whoosh(d=.45,a=500,b=5200):
    x=svf(noise(d+.1),a,b,.7)[:int(d*SR)]; n=np.linspace(0,1,len(x)); return x*np.sin(np.pi*n**1.7)**2*2.6
def rev(d=.6): x=svf(noise(d+.1),900,6500,.9)[:int(d*SR)]; return x*np.linspace(0,1,len(x))**3*3
def glitch():
    x=np.zeros(int(.3*SR))
    for i,p in enumerate([0,.05,.085,.15,.19,.24]):
        n=int(.022*SR); a=int(p*SR); x[a:a+n]=np.sign(sine(rng.choice([420,910,1630,2400]),.022)[:n])*.4+.3*noise(.022)[:n]
    return x
def pop(f=520): return env(sweep(f,f*2.1,.12,.6),.002,.035)
def click(): return env(filt(noise(.03),[1800,7000],"band"),.0004,.004)*3+env(sine(1900,.03),.0005,.004)
def key(): return env(filt(noise(.05),[900+rng.random()*900,6500],"band"),.0005,.008)*2.4+env(sine(180+rng.random()*60,.05),.001,.01)*.7
def bell(f=1046,d=1.3,p=(1,2.01,3.02,4.17)): return sum(env(sine(f*q,d),.002,d/(2.4+1.8*i))/(1+1.2*i) for i,q in enumerate(p))
def chime(fs,gap=.07,d=1.):
    x=np.zeros(int((d+gap*len(fs))*SR))
    for i,f in enumerate(fs): b=bell(f,d); a=int(i*gap*SR); x[a:a+len(b)]+=b*.6
    return x
def sparkle(d=1.):
    x=np.zeros(int((d+.4)*SR))
    for _ in range(22): b=env(sine(rng.uniform(3200,8200),.3),.001,.06); a=int(rng.random()**1.4*d*SR); x[a:a+len(b)]+=b*rng.uniform(.1,.4)
    return x
def shine(): 
    d=.9; return svf(noise(d),2500,11000,.25)*np.sin(np.pi*np.linspace(0,1,int(d*SR)))**2*2.4+sum(env(sine(f,d),.12,.25) for f in(2637,3951,5274,7040))*.13
def paper(d=.17): x=filt(noise(d),[1400,9000],"band"); n=np.linspace(0,1,len(x)); return x*np.sin(np.pi*n)**1.3*(1+.7*np.sin(2*np.pi*38*t(d)))
def scratch(): d=.2; p=np.sin(np.pi*np.linspace(0,1,int(d*SR))*2); return filt(noise(d),[700,4200],"band")*np.abs(p)*1.3+.35*np.sign(np.sin(2*np.pi*np.cumsum(500+900*p)/SR))*np.abs(p)*.4
def error(): x=np.zeros(int(.24*SR)); b=np.tanh(3*sine(196,.09))*.5; x[:len(b)]+=b; a=int(.11*SR); x[a:a+len(b)]+=np.tanh(3*sine(155,.09))*.5; return filt(x,2600)
def riser(d): x=svf(noise(d+.1),300,9000,.8)[:int(d*SR)]; n=np.linspace(0,1,len(x)); return x*n**2.4*2.3+.22*sweep(110,880,d)[:len(x)]*n**2.2
def send(): return env(sweep(500,1700,.2,.7),.004,.08)+.4*whoosh(.25,1500,7000)[:int(.2*SR)]
P=lambda x,f,g,pan=0,rv=.12: put(sfx,x,f,g,pan,rv)
# 1 HOOK
P(boom(),0,.62,0,.1);P(hit(),0,.4);P(glitch(),2,.15,.4);P(rev(.5),w["alsiz"]-15,.18);P(hit(),w["alsiz"],.42);P(boom(.8,60),w["alsiz"],.4);P(glitch(),w["alsiz"]+1,.17,-.4);P(pop(),w["jauap"]-4,.2,.5)
P(whoosh(.35),46,.22,-.3)
# 2 INTERRUPT
P(error(),w["jide"],.4);P(click(),w["jide"],.3);P(scratch(),111,.26);
P(boom(1.8,42),120,.95,0,.2);P(hit(),120,.45);P(shine(),124,.42,.2,.4);P(whoosh(.5,300,3500),134,.42,.3)
# 3 REVEAL
P(riser(1.0),120,.17);P(boom(1.3,46),150,.55,0,.2);P(bell(784),150,.12,0,.6);P(shine(),156,.25,-.2,.4)
for i in range(5): P(paper(),178+i*5,.24,(-1)**i*.3)
for i in range(14): P(env(sine(900+i*70,.04),.001,.012),w["elu"]+i*1.6,.13,.2)
P(boom(.7,55),w["elu"]+24,.42);P(sparkle(),w["elu"]+24,.32,.1,.5);P(pop(420),w["prompt"]-2,.24,.3);P(whoosh(.4),258,.3)
# 4 VALUE
CARD=[w[k] for k in("qmj","test","bagalau","kornekilik","jumys","video","sait")]
for i,f in enumerate(CARD):
    pn=[-.6,.6,-.5,.5,-.6,.6,0][i]; P(whoosh(.24,900,6000),f-5,.17,pn); P(pop([392,440,494,523,587,659,784][i]),f,.34,pn); P([click(),click(),bell(1568,.4),pop(900),paper(),click(),bell(1318,.5)][i],f+2,[.2,.2,.07,.13,.2,.2,.08][i],pn)
P(rev(.5),405,.2);P(boom(1.,50),420,.5);P(hit(),420,.25);P(sparkle(.6),420,.2,0,.5)
# 5 DEMO
P(whoosh(.35),428,.24,.3);P(click(),446,.42);P(chime([1318,1760],.05,.4),448,.09);P(whoosh(.25,2000,7000),458,.15,-.3)
for a,b,c in((466,478,2),(482,488,2),(492,503,1.6)):
    f=a
    while f<b: P(key(),f,.17+.05*rng.random(),rng.uniform(-.2,.2)); f+=c
P(pop(700),506,.17);P(click(),526,.4);P(chime([1046,1318,1568,2093],.055,.8),530,.13,0,.4)
# 6 CTA
P(whoosh(.35),546,.22,-.3);P(riser(.55),552,.12);P(boom(1.5,44),w["tegin"],.75,0,.2);P(bell(1046,1.5),w["tegin"],.17,0,.6);P(shine(),w["tegin"]+2,.32,0,.4);P(sparkle(),w["tegin"]+3,.25,.2,.5)
P(whoosh(.25),580,.16,.3)
for i in range(6): P(key(),600+i*2.4,.26,rng.uniform(-.2,.2))
P(click(),621,.4);P(send(),622,.24,.2);P(pop(880),627,.26);P(whoosh(.45,800,7000),w["direct"]-4,.24,.6);P(chime([1568,2093],.08,.6),w["direct"]+4,.12,.3,.4);P(boom(.8,55),w["jiberemin"],.3)
# 7 OUTRO
P(whoosh(.4,300,3500),664,.26);P(boom(1.3,46),672,.55,0,.2);P(chime([523,784,1046,1568],.07,1.2),673,.15,0,.6);P(shine(),680,.27,0,.4);P(sparkle(.8),676,.2,0,.5);P(rev(.8),696,.3)
# ---------- музыка 120 BPM, D minor, 12 такт => дәл 24 с, loop
B=15; mt=lambda m:440*2**((m-69)/12)
CH=[(38,[62,65,69,72]),(34,[58,62,65,69]),(41,[60,65,69,72]),(36,[60,64,67,74])]
def saw(f,d,det=.004):
    n=t(d); return sum(2*((f*k*n+r)%1)-1 for k,r in((1,.1),(1+det,.5),(1-det,.8)))/3
def active(f): return not(114<=f<120)
def kick(): return np.tanh(1.7*sweep(165,47,.32,.25)*np.exp(-t(.32)/.11))
def clap(): x=filt(noise(.2),[1000,6000],"band"); n=t(.2); return x*(np.exp(-n/.05)+.6*(np.sin(2*np.pi*90*n)>0)*(n<.03))*.8
def hat(o=0): return env(filt(noise(.12),7500,"high"),.0005,.05 if o else .016)
K,CL,HT=kick(),clap(),[hat(),hat(1)]; kicks=[]
def sec(f): return 0 if f<60 else 1 if f<114 else 9 if f<120 else 2 if f<150 else 3 if f<270 else 4 if f<435 else 5 if f<552 else 8 if f<570 else 6 if f<660 else 7
LV={0:.8,1:.6,9:0,2:.5,3:1,4:1,5:.8,8:.5,6:1.1,7:.9}
for bar in range(12):
    root,ch=CH[bar%4]; f0=bar*60
    pad=np.zeros((int(2.3*SR),2))
    for i,m in enumerate(ch):
        pad[:,0]+=filt(saw(mt(m),2.3,.003),1500);pad[:,1]+=filt(saw(mt(m),2.3,.006),1500)
    e=np.minimum(1,t(2.3)/.25)*np.minimum(1,(2.3-t(2.3))/.3); put(mus,pad*e[:,None],f0,.055,0,.35)
    for s16 in range(16):
        f=f0+s16*3.75; S=sec(f); L=LV[S]
        if not L: continue
        if S in(3,4,6) and s16%4==0 or S==5 and s16 in(0,6,8) or S==0 and s16 in(0,8): put(mus,K,f,.52*L); kicks.append(f)
        if S in(4,6) and s16 in(4,12) or S==3 and s16==12: put(mus,CL,f,.2*L,0,.2)
        if S in(3,4,5,6) and s16%2==0: put(mus,HT[s16%4==2 and S!=5],f,.12*L,.25)
        if S in(4,6) and s16%4==3: put(mus,HT[0],f,.07,-.3)
        if S in(3,4,5,6,1,0) and s16 in((0,3,6,10,12) if S in(4,6) else (0,8) if S in(0,1) else(0,6,10)):
            d=.42; x=np.tanh(1.6*(sine(mt(root),d)+.35*filt(saw(mt(root+12),d),700))); put(mus,env(x,.006,.24),f,.27*L)
        if S in(1,3,4,5,6,7) and (s16%2==0 or S==5):
            m=ch[(s16*3//(1 if S==5 else 2))%4]+12*(1+(s16%8>4)); x=env(filt(saw(mt(m),.3),3400),.002,.09)+.5*env(sine(mt(m)*2,.3),.001,.05)
            put(mus,x,f,.075*L,.5*np.sin(s16*1.7),.5)
# сайдчейн + драмалық пауза
n=np.arange(len(mus))/SR*30; sc=np.ones(len(mus))
for k in kicks: m=(n>=k)&(n<k+9); sc[m]=np.minimum(sc[m],.55+.45*((n[m]-k)/9))
wm=fftconvolve(wet,ir,axes=0)[:len(wet)]*.5
mus*=sc[:,None]; g=np.ones(len(n)); g[(n>=114)&(n<119.8)]=0
g=np.convolve(g,np.ones(240)/240,"same"); mus*=g[:,None]; wm*=(.25+.75*g)[:,None]
# loop: соңындағы құйрық басына оралады
def wrap(x): y=x[:N].copy(); y[:SR//2]+=x[N:N+SR//2]*np.linspace(1,0,SR//2)[:,None]*.6; return y
mus,sfx,wm=map(wrap,(mus,sfx,wm))
# ducking
a=np.abs(voice); k=int(.03*SR); lv=np.sqrt(np.convolve(a**2,np.ones(k)/k,"same")); duck=np.zeros(N//48); g_=0.
for i,x in enumerate(lv[::48][:len(duck)]): tr=min(1,x/.05); g_+= (tr-g_)*(.06 if tr>g_ else .006); duck[i]=g_
duck=np.repeat(duck,48)[:N]
rms=lambda x:np.sqrt(np.mean(x[np.abs(x)>1e-3]**2))
voice*=.17/rms(voice)
mix=voice[:,None]*1.0+mus*(1-.70*duck)[:,None]*.56+sfx*(1-.52*duck)[:,None]*.56+wm*(1-.6*duck)[:,None]*.5
for nme,x in(("voice",np.stack([voice]*2,1)),("music",mus),("sfx",sfx),("mix",mix)): W.write(f"{tmp}/{nme}.wav",SR,x.astype(np.float32)); print(nme,"peak",round(float(np.abs(x).max()),2),"rms",round(float(np.sqrt((x**2).mean())),3))
# мастер: жұмсақ limiter -> -14 LUFS / -1.5 dBTP
import re
def lufs(f): r=subprocess.run(f'ffmpeg -nostats -i {f} -af ebur128=peak=true -f null -',shell=True,capture_output=True,text=True).stderr[-900:]; return float(re.findall(r"I:\s+(-?[\d.]+)",r)[-1]),float(re.findall(r"Peak:\s+(-?[\d.]+)",r)[-1])
gain=-14-lufs(f"{tmp}/mix.wav")[0]
for _ in range(4):
    sh(f'ffmpeg -v error -y -i {tmp}/mix.wav -af "volume={gain}dB,aresample=192000,alimiter=limit=0.832:attack=2:release=60:level=0,aresample={SR}" -c:a pcm_s16le {out}')
    I,TP=lufs(out); gain+=-14-I
print("LUFS",I,"TP",TP)
