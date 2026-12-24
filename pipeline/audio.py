"""Түпнұсқа музыка + SFX синтезі, ducking, мастеринг. Барлық дыбыс осы файлда жасалады (авторлық құқық таза)."""
import sys,json,os,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
D=os.path.dirname(os.path.abspath(__file__));S=sys.argv[1];K=json.load(open(D+'/../src/keys.json'));N=json.load(open(D+'/../src/data.json'))['total']
R=48000;L=N*R//30;rg=np.random.default_rng(7);T=lambda d:np.arange(int(d*R))/R
def filt(x,fc,k='low',o=2):return sosfilt(butter(o,np.clip(np.array(fc)/(R/2),1e-4,.99),k,output='sos'),x,axis=0)
def noise(d):return rg.normal(0,1,int(d*R))
def env(d,a=.004,k=6):t=T(d);return np.minimum(t/a,1)*np.exp(-k*t)
def sweepf(f0,f1,d,c=1):t=T(d)/d;return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(t**c))/R)
def st(x,pan=0.):return np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.414
ir=noise(1.8)[:,None]*0+rg.normal(0,1,(int(1.8*R),2))*np.exp(-3.4*T(1.8))[:,None];ir=filt(filt(ir,6500),250,'high');ir/=np.sqrt((ir**2).sum(0))
def rev(x,w=.3,tail=1.2):x=np.concatenate([x,np.zeros((int(tail*R),2))]);y=np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1);return x+w*y
def norm(x):return x/np.abs(x).max()
# ---- SFX ----
def whoosh(d=.45,lo=300,hi=5000,rev_=False,pk=.6):
    n=noise(d);t=T(d)/d;out=np.zeros_like(n);bands=np.geomspace(lo,hi,9);e=np.where(t<pk,(t/pk)**2.2,((1-t)/(1-pk))**1.6);c=e*8
    for i,b in enumerate(bands):out+=filt(n,[b*.75,b*1.3],'band')*np.exp(-((c-i)**2)/3)
    x=out*e;x=x[::-1] if rev_ else x;p=np.linspace(-.8,.8,len(x));return norm(np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1))
def bass(d=1.5,f0=150,f1=36,cr=.35):x=sweepf(f0,f1,d,.35)*env(d,.002,3.2);x=np.tanh(x*2.2);n=int(.09*R);x[:n]+=cr*filt(noise(.09),3500)*np.exp(-45*T(.09));return norm(rev(st(x),.22))
def impact():return norm(bass(1.9,190,32,.9)[:int(1.9*R)]+.35*rev(st(filt(noise(1.9),[200,7000],'band')*env(1.9,.001,7)),.9,0)[:int(1.9*R)])
def bell(fs,d=1.2,k=4,g=.055,inh=(1,2.76,5.4)):
    out=np.zeros(int((d+g*len(fs))*R));
    for i,f in enumerate(fs):
        t=T(d);x=sum(np.sin(2*np.pi*f*m*t)*np.exp(-k*(1+j*1.3)*t)/(1+j*1.8) for j,m in enumerate(inh))*np.minimum(t/.002,1);p=int(i*g*R);out[p:p+len(x)]+=x
    return norm(rev(st(out),.35))
def pop(f=420):return norm(st(sweepf(f,f*2.6,.11,.6)*env(.11,.003,22)))
def clink(f=2300):return norm(rev(st(sum(np.sin(2*np.pi*f*m*T(.6)+m)*np.exp(-(11+6*i)*T(.6))/(1+i*.6) for i,m in enumerate((1,1.52,2.31,3.17)))+.5*filt(noise(.6),3000,'high')*np.exp(-160*T(.6))),.25,.5))
def click(f=1900):return norm(st(np.sin(2*np.pi*f*T(.07))*np.exp(-70*T(.07))+.6*noise(.07)*np.exp(-220*T(.07))+.6*np.sin(2*np.pi*210*T(.07))*np.exp(-45*T(.07))))
def glitch(d=.32):x=np.zeros(int(d*R));p=0
def glitch(d=.32):
    x=np.zeros(int(d*R));p=0
    while p<len(x)-2000:
        n=int(rg.uniform(.012,.04)*R);f=rg.choice([180,420,900,1700,2600]);s=np.sign(np.sin(2*np.pi*f*np.arange(n)/R))*.5+rg.normal(0,.5,n)*(rg.random()<.5);h=rg.integers(6,30);s=np.repeat(s[::h],h)[:n]
        if rg.random()<.75:x[p:p+len(s)]+=s[:len(x)-p]
        p+=n
    return norm(st(filt(x,7000),rg.uniform(-.4,.4)))
def buzz(d=.42):t=T(d);x=np.sign(np.sin(2*np.pi*98*t))+np.sign(np.sin(2*np.pi*104*t));x*=((t<.16)|(t>.2));return norm(st(filt(x,2200)*np.minimum(t/.004,1)*np.minimum((d-t)/.03,1)))
def beep():t=T(.26);x=np.sin(2*np.pi*np.where(t<.12,620,440)*t)*((t<.1)|((t>.13)&(t<.24)));return norm(st(filt(np.tanh(3*x),3500)))
def splash(d=.95):
    t=T(d);x=filt(noise(d),[700,6500],'band')*(np.exp(-7*t)+.35*np.exp(-2.6*t))*np.minimum(t/.01,1)
    for i in range(34):
        p=int(rg.uniform(.03,.8)*R);f=rg.uniform(500,1500);b=sweepf(f,f*rg.uniform(1.5,2.4),.05)*np.hanning(int(.05*R))*rg.uniform(.6,1.6);b=b[:len(x)-p];x[p:p+len(b)]+=b*1.2
    return norm(rev(st(x),.2,.4))
def page():t=T(.42);x=filt(noise(.42),[1500,9000],'band')*(np.exp(-((t-.1)/.05)**2)+.8*np.exp(-((t-.27)/.05)**2))*(1+.6*np.sin(2*np.pi*55*t));return norm(st(x,.2))
def thunk():t=T(.7);x=sweepf(260,85,.7,.3)*np.exp(-13*t)+.6*filt(noise(.7),2500)*np.exp(-55*t)+.4*np.sin(2*np.pi*(150+12*np.sin(2*np.pi*22*t))*t)*np.exp(-7*t);return norm(rev(st(x),.2,.4))
def riser(d):t=T(d)/d;x=filt(noise(d),1200,'high')*t**2.5*.5+(sweepf(180,900,d)+sweepf(181.5,912,d))*t**2*.35;return norm(st(x*np.minimum((1-t)*d/.02,1)))
def counter():
    x=np.zeros(int(.5*R))
    for i in range(9):b=np.sign(np.sin(2*np.pi*(900+110*i)*T(.022)))*np.hanning(int(.022*R));p=int(i*.045*R);x[p:p+len(b)]+=b
    return norm(st(filt(x,5000)))
def spark():
    x=np.zeros((int(1.5*R),2))
    for i in range(22):f=rg.choice([2093,2637,3136,3520,4186,5274]);b=np.sin(2*np.pi*f*T(.35))*np.exp(-14*T(.35))*rg.uniform(.3,1);p=int(rg.uniform(0,.95)**1.2*R);x[p:p+len(b)]+=st(b,rg.uniform(-.9,.9))
    return norm(rev(x,.5,.6))
def notif():return bell([1318,1760],.5,8,.09,(1,2,3))
def send():return norm(np.concatenate([st(sweepf(500,1500,.13)*np.hanning(int(.13*R)))*.8,whoosh(.55,700,9000,pk=.35)*.7]))
fx=np.zeros((L+4*R,2));KEY=[]
def put(x,f,db,al=0):# al: шыңы f кадрына дәл келуі үшін алға жылжыту (с)
    p=int(f*R/30-al*R);q=max(0,-p);p=max(0,p);x=x[q:];n=min(len(x),len(fx)-p);fx[p:p+n]+=x[:n]*10**(db/20)
h,s_,c,g,l,w,m,z=[K[k] for k in('hook','start','cups','goal','les','wow','form','cta')]
put(impact(),h['w1'],-7);put(whoosh(.3),h['w2'],-13,.18);put(bass(1.1,170,40,.6),h['w2'],-9)
for i,q in enumerate(h['q']):put(pop(360+90*i),q,-12)
put(riser(.62),h['freeze'],-16);put(whoosh(.35,rev_=True),h['freeze'],-17)
put(bass(1.,140,42),74,-10)
for i,q in enumerate(s_['words']):put(glitch(.2),q,-19);put(click(1200+200*i),q,-18)
put(pop(300),s_['q'],-14);put(whoosh(.4),s_['bed']-2,-18,.2);put(pop(240),s_['bed']+1,-10);put(glitch(.25),146,-21);put(whoosh(.35),188,-22,.1)
put(pop(330),s_['phone'],-13);put(notif(),s_['phone']+4,-16);put(notif(),s_['phone']+13,-19);put(beep(),222,-20)
put(whoosh(.45),234,-15,.27)
for i in range(3):put(clink(2100+260*i),c['drop'][i]+4,-15);put(clink(1750+240*i),c['land'][i],-13);put(whoosh(.22,600,6000),c['land'][i]-8,-25)
put(splash(),c['wash'],-13)
for i,q in enumerate(c['check']):put(bell([[784,1175],[880,1318],[988,1480,1976]][i],.7,6),q,-17)
put(bass(.9,130,45,.5),c['eq'][0],-12);put(bass(.9,150,42,.6),c['eq'][1],-10);put(whoosh(.3),c['eq'][0],-19,.18)
put(whoosh(.6,300,8000),432,-13,.36);put(bass(1.4,110,40,.15),434,-11);put(page(),g['doc'],-13);put(whoosh(.35),g['book'],-21,.2);put(page(),g['book']+16,-14);put(whoosh(.35),g['compass']-6,-20,.2);put(bell([1568],.7,6),g['compass'],-21);put(bell([1318,1976],.8,5),g['pathEnd'],-20)
put(whoosh(.5),558,-13,.3);put(bass(1.,120,42,.2),560,-14);put(whoosh(.45,800,9000,pk=.85),l['hit'],-15,.42);put(thunk(),l['hit'],-6)
for i,q in enumerate(l['words']):put(click(1500+350*i),q,-11);put(bass(.35,150,70,.2),q,-15)
put(bell([1047,1318,1568,2093],1.1,4,.06),l['words'][2]+4,-18)
put(whoosh(.5),690,-12,.3);put(bass(1.2,120,38,.4),691,-10);put(buzz(),w['x'],-12);put(bass(.8,130,45,.8),w['x'],-10);put(glitch(.5),w['gone']-1,-17);put(whoosh(.6,rev_=True,pk=.25),w['good'],-10,.58)
put(impact(),w['good'],-5);put(counter(),w['five']-8,-19);put(bass(.8,160,45,.6),w['five'],-9)
for i,q in enumerate(w['verbs']):put(pop(400+70*i),q,-16)
put(bass(.8,150,42,.6),w['two'],-9);put(whoosh(.35),w['two']-4,-19,.2);put(bell([1175,1760],.8,5),w['two']+3,-19)
for q in w['sents']:put(whoosh(.25,600,7000),q,-21,.12);put(pop(520),q+4,-17)
put(whoosh(.4),895,-15,.24);put(thunk(),m['a']+3,-12);put(pop(520),m['plus'],-14);put(thunk(),m['b']+3,-12);put(riser(1.),m['res'],-17,1.);put(click(2100),m['eq'],-13)
put(impact(),m['res'],-4);put(bell([1047,1318,1568,2093,2637],1.5,3,.05),m['res']+3,-14);put(spark(),m['res']+4,-21)
put(whoosh(.55),988,-15,.33);put(bell([1318],.9,5),z['card']+4,-21);put(spark(),z['card']+6,-23)
put(click(1400),z['plane']-5,-14);put(send(),z['plane'],-11);put(spark(),z['plane']+12,-21);put(whoosh(.4),z['follow'],-17,.2);put(pop(420),z['follow']+4,-16);put(click(1700),z['tap'],-8);put(bell([784,1047,1318,1568],1.3,3.5,.05),z['tap']+2,-14);put(spark(),z['tap']+3,-20);put(bass(1.6,90,38,0),z['tap'],-12)
fx=fx[:L]
# ---- музыка: BPM негізгі ауысымдарға сәйкестендіріледі ----
cuts=np.array([74,234,432,558,690,764,895,944,988])/30
best=min(((np.sum(np.abs(((cuts-o)/(30/b)+.5)%1-.5)*(30/b)),b,o) for b in np.arange(100,126,.1) for o in np.arange(0,.6,.01)),key=lambda x:x[0]);bpm,off=best[1],best[2];B=60/bpm
print('BPM %.1f, орташа ауытқу %.0f мс'%(bpm,best[0]/len(cuts)*1000))
mu=np.zeros((L+3*R,2));kick_t=[]
def add(x,t,g):
    p=int(t*R)
    if p<0 or p>=len(mu):return
    n=min(len(x),len(mu)-p);mu[p:p+n]+=x[:n]*g
kick=st(np.tanh(1.8*sweepf(150,44,.28,.3)*np.exp(-13*T(.28))));cl=noise(.2);clap=st(filt(cl,[900,6000],'band')*np.exp(-24*T(.2)));clap/=np.abs(clap).max();hat=st(filt(noise(.05),8000,'high')*np.exp(-95*T(.05)),.25);hat/=np.abs(hat).max()
mid=lambda n:440*2**((n-69)/12)
CH=[(45,[57,60,64,71]),(41,[53,57,60,67]),(48,[55,60,64,67]),(43,[55,59,62,69])]
def saw(f,d):t=T(d);return 2*((f*t)%1)-1
def pad(ns,d):
    x=np.zeros((int(d*R),2))
    for n in ns:
        for dt,p in((-.07,-.7),(0,0),(.07,.7)):x+=st(saw(mid(n+dt),d),p)
    e=np.minimum(T(d)/.25,1)*np.minimum((d-T(d))/.25,1);return filt(x,1500)*e[:,None]/9
def pluck(n,d=.4,br=2600):x=saw(mid(n),d)*.5+np.sin(2*np.pi*mid(n)*T(d));return st(filt(x*np.exp(-9*T(d))*np.minimum(T(d)/.003,1),br),rg.uniform(-.5,.5))
end=L/30*30/R;t0=off-B*4;bar=0;t=t0
while t<end:
    root,ns=CH[(bar)%4]
    lv=lambda x:0 if x<2.45 else 1 if x<14.4 else 2 if x<22.98 else .5 if x<25.45 else 3 if x<29.8 else 1.5 if x<31.45 else 3 if x<32.9 else 1 if x<L/R-1.3 else 0
    v=lv(t+B*2);add(pad(ns,B*4+.25),t,.30 if v<2 else .42)
    for q in range(16):
        x=t+q*B/4;v=lv(x+.01)
        if x<0 or x>=end:continue
        if v>=1 and q%4==0 and not(v==1.5):add(kick,x,.62 if v<3 else .85);kick_t.append(x)
        if v>=2 and q in(4,12):add(clap,x,.3 if v<3 else .42)
        if v>=1 and q%2==0:add(hat,x,.10 if q%4 else .05)
        if v>=3 and q%2:add(hat,x,.05)
        if v>0:
            if q%8 in(0,3,6):add(pluck(ns[(q//3+bar)%4]+12,.5,1800+900*v),x,.16+.03*v)
            if v>=2 and q%2==0:add(pluck(ns[(q//2)%4]+24,.3,3500),x,.07)
        if v>=1 and q in(0,3,6,8,11,14):b=np.tanh(1.6*np.sin(2*np.pi*mid(root-12)*T(B*.6)))*np.minimum(T(B*.6)/.008,1)*np.minimum((B*.6-T(B*.6))/.03,1);add(st(b),x,.30 if v<3 else .42)
        if v==1.5 and x>29.8:add(clap,x,.10+.25*(x-29.8)/1.65)
    t+=B*4;bar+=1
mu=mu[:L];tt=np.arange(L)/R
pump=np.ones(L)
for k in kick_t:p=int(k*R);n=min(int(.26*R),L-p);pump[p:p+n]=np.minimum(pump[p:p+n],.55+.45*(np.arange(n)/(.26*R))**.7)
gate=np.interp(tt,[0,.05,1.8,2.4,24.7,24.9,25.4,25.46,31.2,31.42,31.46,L/R-1.3,L/R],[.5,.7,.7,.0+.5,1,.25,.12,1,1,.35,1,1,.0]) 
mu=rev(mu,.12,0)[:L]*(pump*gate)[:,None];mu/=np.sqrt((mu**2).mean())
# ---- микс ----
vo,_=sf.read(S+'/an/voice.wav');vo=np.pad(vo,(0,max(0,L-len(vo))))[:L]
e=np.sqrt(np.maximum(sosfilt(butter(1,6/(R/2),output='sos'),vo**2),0));act=np.clip((20*np.log10(e+1e-6)+42)/14,0,1)
k=np.exp(-1/(.12*R));from scipy.signal import lfilter
rel=np.maximum(act,lfilter([1-k],[1,-k],act));duck=10**(-7.5*np.clip(rel,0,1)/20)
vr=np.sqrt((vo[act>.5]**2).mean());mus=mu*vr*10**(-8.5/20)*duck[:,None];fxd=fx*.62*(10**(-3.0*np.clip(rel,0,1)/20))[:,None]
fxd-= .35*filt(fxd,[1200,3600],'band',1)*np.clip(rel,0,1)[:,None]
mixd=np.stack([vo,vo],1)+mus+fxd
db=lambda x:20*np.log10(np.sqrt((x[act>.5]**2).mean())+1e-9)
print('сөйлеу кезінде: дауыс %.1f дБ, музыка %.1f, SFX %.1f'%(db(np.stack([vo,vo],1)),db(mus),db(fxd)))
sf.write(S+'/an/premix.wav',np.clip(mixd*.5,-1,1),R,subtype='FLOAT')
subprocess.run(['ffmpeg','-v','error','-y','-i',S+'/an/premix.wav','-af','volume=6dB,acompressor=threshold=-14dB:ratio=2:attack=12:release=160:makeup=1.5dB,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000,alimiter=limit=0.84:level=0',D+'/../public/mix.wav'],check=True)
