"""Толық дыбыс жолы: өз музыкамыз + SFX + балалардың табиғи дыбысы."""
import numpy as np, json, subprocess, sys, glob
from scipy.signal import fftconvolve, butter, sosfilt
U,OUT=sys.argv[1:3]; SR=48000; T=json.load(open(__file__.replace('scripts/audio.py','src/timeline.json'))); S={k:v[0]/30 for k,v in T['scenes'].items()}; L={k:v[1]/30 for k,v in T['scenes'].items()}
N=int(T['total']/30*SR)+SR; R=np.random.default_rng(7)
mus=np.zeros((N,2)); sfx=np.zeros((N,2)); nat=np.zeros((N,2)); wet=np.zeros((N,2)); swet=np.zeros((N,2))
def put(b,x,t,g=1,pan=0):
    i=int(t*SR); 
    if i<0 or i>=N: return
    if x.ndim==1: x=np.stack([x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)],1)*1.41
    n=min(len(x),N-i); b[i:i+n]+=x[:n]*g
def f(m): return 440*2**((m-69)/12)
def tt(d): return np.arange(int(d*SR))/SR
def flt(x,a,b=None,k='low'): return sosfilt(butter(2,[a,b] if b else a,k if not b else 'band',fs=SR,output='sos'),x,axis=0)
def bell(m,d=2.2):
    t=tt(d); w=2*np.pi*f(m); return (np.sin(w*t+1.4*np.exp(-t*7)*np.sin(w*3.01*t))*np.exp(-t*2.4)+.35*np.sin(w*2*t)*np.exp(-t*4)+.12*np.sin(w*5.4*t)*np.exp(-t*12))*np.minimum(1,t*400)*.5
_c={}
def pluck(m,d=1.4,br=.5):
    k=(m,d,br)
    if k in _c: return _c[k]
    n=int(d*SR); p=int(SR/f(m)); b=R.uniform(-1,1,p); b=np.convolve(b,np.ones(3)/3,'same'); y=np.empty(n); y[:p]=b
    i=p
    while i<n:
        e=min(p,n-i); prev=y[i-p:i-p+e]; pr=np.concatenate([[y[i-p-1] if i>p else 0],prev[:-1]]); y[i:i+e]=.996*(br*prev+(1-br)*pr); i+=e
    y*=np.minimum(1,(n-np.arange(n))/2000); _c[k]=y*.6; return _c[k]
def strings(ms,d,a=.5,r=.8,cut=2200):
    t=tt(d+r); o=np.zeros((len(t),2))
    for m in ms:
        for j,dt in enumerate((-.09,-.04,.03,.08)):
            fr=f(m+dt); ph=2*np.pi*fr*t+.12*np.sin(2*np.pi*(4.8+.3*j)*t+j)*min(1,1)+R.uniform(0,6); x=sum(np.sin(h*ph)/h**1.25 for h in range(1,9)); o[:,j%2]+=x*.09; o[:,1-j%2]+=x*.04
    e=np.minimum(1,t/a)*np.clip((d+r-t)/r,0,1); return flt(o*e[:,None],cut)
def bass(m,d=.5): t=tt(d); return (np.sin(2*np.pi*f(m)*t)+.3*np.sin(4*np.pi*f(m)*t))*np.exp(-t*5)*np.minimum(1,t*200)*.7
def jing(): 
    t=tt(.25); x=sum(np.sin(2*np.pi*q*t+R.uniform(0,6)) for q in (4100,5230,6180,7350,8800))*np.exp(-t*22); return x*.06
def timp(m=38,d=1.6): t=tt(d); return np.sin(2*np.pi*(f(m)*t+8*np.exp(-t*30)/30))*np.exp(-t*3.2)*.9+flt(R.normal(size=len(t)),500)*np.exp(-t*25)*.5
def snare(): t=tt(.16); return flt(R.normal(size=len(t)),1200,6000)*np.exp(-t*30)*.5
M=lambda *a: put(mus,*a)
def MW(x,t,g=1,pan=0): put(mus,x,t,g,pan); put(wet,x,t,g*.7,pan)
# ---- 1. Интро
prog=[[50,57,62,66],[47,54,62,66],[55,59,62,67],[57,61,64,69]]; t0=0
for b in range(6):
    ch=prog[b%4] if b<4 else [[55,59,62,69],[57,61,64,69]][b-4]; MW(strings([m for m in ch]+[ch[1]+12],2.75,1.0,1.0,1500+250*b),t0+b*2.75,.42+.05*b)
    for i in range(11): MW(bell(ch[[0,1,2,3,2,1,3,2,1,3,2][i]]+24,1.8),t0+b*2.75+i*.25,.16,((i%5)-2)/4)
for t,m,d in ((5.5,78,.9),(6.4,81,.5),(6.9,83,1.4),(8.25,81,.9),(9.15,78,.5),(9.65,76,1.4),(11,79,.7),(11.7,83,.7),(12.4,86,1.4),(13.75,85,.7),(14.4,88,.7),(15.1,90,1.8)): MW(bell(m,2.6),t,.36); MW(strings([m-12],d,.12,.5,2600),t,.40)
# ---- музыкалық төсеніш (тақпақ)
for b in range(13):
    ch=prog[b%4]; t=S['poem']+1+b*2.9
    if t+3<S['lant']: MW(strings(ch[1:],2.9,1.2,1.2,1000),t,.085); MW(bell(ch[b%3+1]+24,2.5),t+.4,.04)
# ---- 2. Ергежейлілер биі: 120 BPM
bt=.5; D0=S['lant']; nb=int((S['mirror']-D0)/bt)
mel=[74,None,78,81,  79,78,76,None, 76,None,79,83, 81,79,78,None, 78,None,81,86, 85,83,81,None, 79,83,81,79, 78,76,74,None]
cr=[50,57,55,57, 50,47,52,57]
for i in range(nb):
    t=D0+i*bt; c=cr[(i//4)%8]; mn=c in(47,52); fade=min(1,.55+i/12)
    M(bass(c-12 if i%2==0 else c-5),t,.55*fade); 
    for q in (0,.25): 
        for z in (0,3 if mn else 4,7): M(pluck(c+12+z,.35,.6),t+q,(.10 if q==0 else .17)*fade,.35)
    m=mel[i%32]
    if m: MW(pluck(m,.9,.55),t,.5*fade,-.2); MW(bell(m+12,1.2),t,.20*fade,.2); M(pluck(m,.25,.6),t+.25,.25*fade,-.2) if i%4==3 else None
    for q in (0,.25): M(jing(),t+q,.7 if q else .4,.5)
    if i%2: M(snare(),t,.3)
    if i%8==0: MW(timp(38),t,.35)
    if i%4==0 and i>=16: MW(strings([c+12,c+19,c+24+(3 if mn else 4)],1.9,.15,.3,2600),t,.28)
# ---- 3. Айна: жұмбақ, бірақ жұмсақ вальс
t=S['mirror']+.3
for b,ch in enumerate(([50,57,65,69],[46,58,65,70],[55,58,62,70],[57,61,64,67],[50,57,62,66],[55,59,62,71])):
    MW(strings(ch,1.75,.5,.8,1300),t+b*1.8,.34)
    for i,k in enumerate((0,2,3,1,3,2)): MW(bell(ch[k]+24,1.6),t+b*1.8+i*.3,.17,(i-2.5)/4)
# ---- 4. Алма: оркестрлік өрлеу
t=S['appleFx']
for i,m in enumerate((50,52,54,57,59,62,64,66,69,71)): MW(strings([m,m+7,m+12],.6,.1,.4,1200+260*i),t+i*.5,.12+.035*i)
# ---- 5. Финал
t0=S['fwave']; BL=2.4; F=[[50,57,62,66],[57,61,64,69],[47,54,62,66],[55,59,62,67],[50,57,62,66],[55,59,62,71],[52,55,62,67],[57,61,64,67]]
ml=[(0,81,1.6),(1.6,78,.8),(2.4,76,1.6),(4.0,73,.8),(4.8,74,1.6),(6.4,78,.8),(7.2,79,2.4),(9.6,81,1.2),(10.8,86,1.2),(12,83,1.6),(13.6,81,.8),(14.4,79,1.2),(15.6,76,1.2),(16.8,78,.8),(17.6,76,1.6)]
bars=int((S['close']+3-t0)/BL)
for b in range(bars):
    ch=F[b%8]; g=min(1,.6+b*.06); MW(strings([ch[0]-12]+ch+[ch[2]+12],BL,.35,.7,1500+110*b),t0+b*BL,.36*g)
    for i in range(8): MW(pluck(ch[[0,1,2,3,2,3,2,1][i]]+12,1.2,.6),t0+b*BL+i*.3,.22*g,(i%4-1.5)/4); 
    if b>7:
        for i in range(8): M(jing(),t0+b*BL+i*.3,.4,.4)
        MW(timp(ch[0]-12 if ch[0]>49 else 38),t0+b*BL,.35)
for rep in range(2):
    for a,m,d in ml:
        t=t0+rep*8*BL+a
        if t<S['close']+1.5: MW(bell(m,2.6),t,.26); MW(strings([m]+([m-12] if rep else []),d,.12,.6,3200),t,.40+.12*rep)
tc=t0+bars*BL; MW(strings([38,50,57,62,66,69,74],3.2,.3,2.2,2000),tc,.42); [MW(bell(m,3.5),tc+.2+i*.16,.28) for i,m in enumerate((74,78,81,86,90,93))]; [MW(bell(m,3.2),tc+3+i*.35,.2) for i,m in enumerate((86,90,98))]
# ---- SFX
def X(x,t,g=1,pan=0,w=.4): put(sfx,x,t,g,pan); put(swet,x,t,g*w,pan)
def whoosh(d=1.0,lo=300,hi=5000):
    n=int(d*SR); x=R.normal(size=n); o=np.zeros(n); K=24; e=np.sin(np.pi*np.linspace(0,1,n))**2
    for k in range(K):
        a=np.arange(n)/n; c=lo*(hi/lo)**(k/(K-1)); w=np.exp(-((a*1.15-.05-k/(K-1))/.13)**2); o+=flt(x,c*.7,min(c*1.4,20000))*w
    return o*e*.5
def sparkle(n=14,d=1.0,up=True):
    o=np.zeros(int((d+1.2)*SR)); sc=[86,88,90,93,95,98,100,102,105,107]
    for i in range(n): m=sc[int((i/n if up else 1-i/n)*9.9)]+R.integers(0,2)*12*(R.random()<.2); b=bell(m,1.0); k=int(i/n*d*SR+R.uniform(0,.02)*SR); o[k:k+len(b)]+=b[:len(o)-k]*.35
    return o
def impact(): t=tt(2.6); return np.sin(2*np.pi*(42*t+20*(1-np.exp(-t*9))/9))*np.exp(-t*1.9)+flt(R.normal(size=len(t)),900)*np.exp(-t*9)*.5
def rise(d=2.5): t=tt(d); a=(t/d)**2; return (sum(np.sin(2*np.pi*np.cumsum(k*(110+240*(t/d)**2))/SR) for k in (1,1.5,2,3))*.16+flt(R.normal(size=len(t)),1500,7000)*.25)*a
def chirp(n=5):
    o=np.zeros(int(1.6*SR)); p=0
    for i in range(n):
        d=R.uniform(.06,.14); t=tt(d); b=R.uniform(2600,4200); s=np.sin(2*np.pi*(b*t+R.choice([-1,1])*2600*t**2+30/50*np.sin(2*np.pi*38*t)))*np.sin(np.pi*t/d)**2*.4; k=int(p*SR); o[k:k+len(s)]+=s[:max(0,len(o)-k)]; p+=d+R.uniform(.04,.16)
    return o
def paper(d=.35): t=tt(d); x=flt(R.normal(size=len(t)),1500,8000)*np.sin(np.pi*t/d)*(.6+.4*np.sin(2*np.pi*31*t)); return x*.7
def creak(): t=tt(.9); p=np.cumsum(85+55*np.sin(t*4)+R.normal(size=len(t))*30)/SR; x=(p%1<.12).astype(float); return flt(x,400,2200)*np.sin(np.pi*t/.9)*.5
def thump(): t=tt(.6); return np.sin(2*np.pi*(70*t+8*(1-np.exp(-t*30))/8))*np.exp(-t*9)+flt(R.normal(size=len(t)),700)*np.exp(-t*30)
def boing(b=220): t=tt(.4); return np.sin(2*np.pi*(b*t+b*.9*t**2+6*np.sin(2*np.pi*13*t)*np.exp(-t*7)*.1))*np.exp(-t*7)*.45
def pop(b=500): t=tt(.12); return np.sin(2*np.pi*(b*t+b*4*t**2))*np.exp(-t*28)*.6
def step(): t=tt(.09); return flt(R.normal(size=len(t)),900,4200)*np.exp(-t*45)*.5
def wand(): return sparkle(22,.7)+np.pad(whoosh(.8,900,8000)*.4,(0,int(1.9*SR)-int(.8*SR)))
def tinkle(n=8): 
    o=np.zeros(int((n*.14+.5)*SR));
    for i in range(n): j=jing()*1.6; k=int(i*.14*SR); o[k:k+len(j)]+=j
    return o
def wind(d): n=int(d*SR); x=flt(R.normal(size=n),250,900); a=np.linspace(0,1,n); return x*(.5+.5*np.sin(a*9))*np.sin(np.pi*a)*.25
X(wind(9),0,.5); 
for t in (.8,2.1,3.6,5): X(chirp(4+int(t)%3),t,.16,(-1)**int(t)*.6)
X(tinkle(10),1.2,.5); X(sparkle(20,1.6),5.4,.35); X(whoosh(1.2),5.6,.5); X(creak(),7.5,.35); X(thump(),7.5,.5)
for i in range(6): X(paper(),8.1+i*.2,.35,(.5-i*.2))
X(wand(),9.3,.5); X(impact(),9.4,.35)
for i in range(7): X(pop(420+60*i),9.9+i*.22,.35,(i-3)/4); X(boing(200+25*i),9.95+i*.22,.16,(i-3)/4)
X(impact(),11.0,.55); X(sparkle(26,1.4),11.0,.45); X(rise(2.2),14.4,.35); 
tr={'march':'page','row':'snow','poem':'portal','lant':'light','prin':'burst','mirror':'mist','sing':'portal','apple':'burst','teke':'page','ayaz':'snow','scarf':'light','joy':'burst','fwave':'light'}
for k,v in tr.items():
    t=S[k]; g=.45 if k in('march','lant','mirror','sing','apple') else .3
    X(whoosh(.95,250 if v!='snow' else 900),t-.15,g); 
    if v=='page': X(paper(.5),t,.5); X(paper(.3),t+.25,.3)
    if v in('portal','burst'): X(sparkle(16,.7),t+.15,.3)
    if v=='light': X(wand(),t+.05,.25)
    if v=='snow': X(tinkle(6),t+.1,.4)
    if v=='mist': X(sparkle(14,1.6,False),t+.2,.3)
for i in range(16): X(step(),S['march']+1+i*.3,.22,-.7+i*.09); 
for i in range(7): X(boing(190+22*i),S['march']+1.2+i*.62,.07,-.6)
X(chirp(5),S['poem']+4,.05,.6); X(sparkle(10,.8),S['poem']+3,.07)
for i in range(7): X(pop(420+55*i),D0+.5+i*.5,.28,(i-3)/4); X(boing(200+20*i),D0+4+i*.5,.12,(i-3)/4)
X(chirp(6),S['prin']+1.5,.14,.4); X(sparkle(20,1.2),S['mirror']+3.2,.3); X(wand(),S['mirror']+7.6,.45); X(rise(2.6),S['mirror']+8.1,.3)
X(tinkle(12),S['appleFx']+.6,.4); X(rise(3.6),S['appleFx']+1.4,.42); X(sparkle(30,2.2),S['appleFx']+2.4,.35); X(impact(),S['apple']+.1,.5)
X(wand(),S['scarf']+20.95,.18); X(chirp(5),S['joy']+2.5,.07); 
for k in ('fjoy','fscarf','fsing','f2027'): X(whoosh(.8),S[k]-.1,.22); X(sparkle(10,.6),S[k]+.1,.2)
X(impact(),S['f2027']+.6,.5); X(tinkle(14),S['f2027']+.7,.6); X(impact(),S['outro']+.2,.4); X(sparkle(30,2),S['outro']+.2,.35)
for i in range(7): X(pop(420+60*i),S['outro']+.5+i*.15,.25,(i-3)/4)
X(chirp(6),S['outro']+3,.16,-.5); X(chirp(5),S['outro']+5,.14,.5)
for i in range(5): X(paper(),S['close']+.5+i*.16,.3)
X(creak(),S['close']+.8,.2); X(thump(),S['close']+1.75,.7); X(impact(),S['close']+1.8,.3); X(sparkle(24,1.6),S['close']+2.0,.35); X(tinkle(10),S['close']+3.2,.35)
# ---- табиғи дыбыс
def src(p,ss,d,lufs,extra='',tempo=1):
    af=(f'{extra},' if extra else '')+(f'atempo={tempo},' if tempo!=1 else '')+f'loudnorm=I={lufs}:TP=-2:LRA=11'
    b=subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(d),'-i',glob.glob(f'{U}/{p}*')[0],'-map','0:a:0','-af',af,'-ar',str(SR),'-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).astype(float)
def P(k,p,ss,lufs=-17,fi=.5,fo=.6,extra='highpass=f=70',d=None):
    d=d or L[k]; x=src(p,ss,d,lufs,extra); n=len(x); e=np.minimum(1,np.arange(n)/(fi*SR))*np.minimum(1,(n-np.arange(n))/(fo*SR)); put(nat,x*e[:,None],S[k])
P('march','737d6185',4.3,-21); P('row','a28d7e73',2.7,-19)
P('poem','b01fc41a',.3,-16,.3,.6,'highpass=f=140,lowpass=f=9000,afftdn=nr=14:nf=-48,dynaudnorm=f=350:g=21:m=28:p=0.7,equalizer=f=2800:t=q:w=1:g=3')
P('lant','6660aee7',0,-32,.3,1,d=5.9); P('prin','befa7196',0,-30,.3,1,d=5.3)
P('sing','29837378',7.0); P('apple','5fc25527',23.5); P('teke','9ef8185c',0); P('ayaz','a28d7e73',21.0); P('scarf','355bdda4',10.8,-16); P('joy','2ba1aa6c',6.2,-17,.4,1.4)
P('fwave','2ba1aa6c',.4,-31,.4,1,d=2.6); P('f2027','a28d7e73',37,-30,.4,1,d=4.6)
# ---- реверб және микс
t=tt(2.6); ir=np.stack([R.normal(size=len(t)),R.normal(size=len(t))],1)*np.exp(-t*2.6)[:,None]; ir=flt(ir,5200); ir/=np.sqrt((ir**2).sum(0))
rv=lambda x: np.stack([fftconvolve(x[:,c],ir[:,c])[:N] for c in (0,1)],1)
mus+=rv(wet)*.5; sfx+=rv(swet)*.6
env=np.sqrt(np.convolve((nat**2).mean(1)[::480],np.ones(40)/40,'same')); env=np.repeat(env,480)[:N]; env=np.pad(env,(0,N-len(env))); duck=1/(1+np.maximum(0,env-.02)*9)
if len(sys.argv)>3: print('mus',mus.std(),'sfx',sfx.std(),'nat',nat.std())
mix=mus*.62*duck[:,None]+sfx*.55*(.35+.65*duck)[:,None]+nat*1.0
mix=mix[:int(T['total']/30*SR)]; fo=int(1.5*SR); mix[-fo:]*=np.linspace(1,0,fo)[:,None]; mix=np.tanh(mix*1.05)
pr=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-15:TP=-1.2:LRA=13','-ar',str(SR),'-c:a','pcm_s16le',OUT],input=mix.astype(np.float32).tobytes(),check=True)
