import numpy as np,soundfile as sf,subprocess as sp
from scipy.signal import butter,sosfiltfilt,fftconvolve
from cues import *
sr=48000;N=int(DUR*sr)+1;rng=np.random.default_rng(7)
bp=lambda x,a,b:sosfiltfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x,axis=0)
lp=lambda x,f:sosfiltfilt(butter(2,f,'low',fs=sr,output='sos'),x,axis=0)
hp=lambda x,f:sosfiltfilt(butter(2,f,'high',fs=sr,output='sos'),x,axis=0)
# ---------- voice
sp.run(['ffmpeg','-v','error','-y','-i','a48.wav','-ac','1','-af',
 'highpass=f=80,afftdn=nr=14:nf=-52:tn=1,equalizer=f=240:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1.1:g=2.5,treble=g=1.5:f=9000,deesser=i=0.25,'
 'volume=10dB,acompressor=threshold=-24dB:ratio=3:attack=8:release=140:makeup=3dB:knee=5dB,alimiter=limit=0.8','-ar','48000','vclean.wav'],check=True)
x,_=sf.read('vclean.wav');v=np.zeros(N)
for n,a,b,t in EDL:
    s=x[a*800:b*800].copy();f=720;s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f);v[t*800:t*800+len(s)]+=s
sf.write('voice.wav',v,sr)
# ---------- synth helpers
def rev(x,T60=2.6,mix=.35,cut=5000):
    n=int(T60*1.2*sr);t=np.arange(n)/sr
    ir=rng.standard_normal((n,2))*np.exp(-6.9*t/T60)[:,None];ir[:int(.012*sr)]=0;ir=lp(ir,cut);ir/=np.sqrt((ir**2).sum(0))
    if x.ndim==1:x=np.stack([x,x],1)
    w=np.stack([fftconvolve(x[:,c],ir[:,c]) for c in(0,1)],1)[:len(x)]
    return x*(1-mix)+w*mix
def add(buf,s,t,g=1.,pan=0.):
    i=int(t*sr)
    if i<0:s=s[-i:];i=0
    if s.ndim==1:s=np.stack([s*np.sqrt(.5*(1-pan)),s*np.sqrt(.5*(1+pan))],1)*1.2
    e=min(len(buf),i+len(s));buf[i:e]+=g*s[:e-i]
F=lambda m:440*2**((m-69)/12)
def piano(m,d=3.5,vel=1.):
    t=np.arange(int(d*sr))/sr;f=F(m);y=0
    for k in range(1,9):
        fk=f*k*np.sqrt(1+.0004*k*k)
        if fk>9000:break
        y=y+np.sin(2*np.pi*fk*t+rng.random()*6)*(.55**(k-1))*np.exp(-t*(.9+.55*k)*(f/260)**.45)*(vel**(.3*k))
    th=rng.standard_normal(len(t))*np.exp(-t*90)*.05
    return (y+lp(th,900))*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.3)*.3*vel
def pad(ms,d,a=.9,r=1.2):
    t=np.arange(int((d+r)*sr))/sr;y=np.zeros((len(t),2))
    for m in ms:
        for det,c in((-.05,0),(.05,1),(.0,0),(.02,1)):
            f=F(m+det)
            for k in(1,2,3):y[:,c]+=np.sin(2*np.pi*f*k*t+rng.random()*6)/k**2.2
    env=np.minimum(1,t/a)*np.clip((d+r-t)/r,0,1)**1.5
    return y*env[:,None]*.05
# ---------- music (original, synthesised): Am -> F -> Dm -> Am -> drone | C -> G -> F -> C
mus=np.zeros((N,2));pi=np.zeros((N,2));h=.4
S=START;stop=C['koiady']+.25
def sec(t0,t1,ch,bass,pat,vel=.7):
    add(mus,pad(ch,t1-t0),t0,.9)
    if bass:add(pi,piano(bass,4,vel*.9),t0,.9)
    for i in range(int(round((t1-t0)/h))):
        j=pat[i%len(pat)]
        if j is not None:
            add(pi,piano(ch[j%len(ch)]+12*(1+j//len(ch)),3,vel*(.85+.3*rng.random())),t0+i*h+rng.normal(0,.006),.6,pan=.5*np.sin(i*1.7))
g=lambda t:round(t/h)*h
p1=[0,2,None,3,None,1,None,None];p2=[0,2,3,1,4,2,3,None]
sec(0,g(S['B']),[57,60,64,71],33+12,p1,.6)
sec(g(S['B']),g(S['E']),[53,57,60,64],41,p2,.6)
sec(g(S['E']),g(S['F']),[50,57,60,65],38,p1,.6)
sec(g(S['F']),S['G'],[57,60,64,67],45,[0,None,3,None],.5)
add(mus,pad([45,52,57],stop-S['G'],.5,.35),S['G'],1.1)           # thin drone, then silence
b=S['H']
def s2(a,z,*r):sec(a,z,*r)
s2(b,S['I'],[60,64,67,74],36,p2,.8); s2(S['I'],S['J'],[59,62,67,74],43,p2,.85)
s2(S['J'],S['K'],[57,60,65,72],41,p2,.95); s2(S['K'],S['L'],[55,60,64,71],40,p2,.8)
s2(S['L'],C['ketiniz'],[57,60,65,67],41,p2,.8); s2(C['ketiniz'],C['ketiniz']+1.0,[59,62,67,69],43,p2,.8)
e=C['ketiniz']+1.0
for i,m in enumerate([36,48,55,60,64,67,76]):add(pi,piano(m,5,.75),e+i*.035,.55)
add(mus,pad([48,60,64,67],DUR-e,.4,.3),e,.9)
music=rev(pi,2.8,.42,4500)+rev(lp(mus,2600),3,.5,3000)
gate=np.ones(N);i0,i1=int(stop*sr),int((S['H'])*sr)
gate[i0:i1]=np.maximum(0,1-np.arange(i1-i0)/sr/.35)**2          # strategic silence before the turn
pre=music.copy();music*=gate[:,None]
# ---------- sfx
fx=np.zeros((N,2));tt=lambda d:np.arange(int(d*sr))/sr
def boom(f0=70,f1=38,d=1.6,cl=.25):
    t=tt(d);ph=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*9))/sr
    y=np.sin(ph)*np.exp(-t*3.2)*np.minimum(1,t/.004);y=y+.25*np.sin(2*ph)*np.exp(-t*7)
    return y+cl*bp(rng.standard_normal(len(t)),150,1400)*np.exp(-t*22)
def whoosh(d=.6,pk=.55,lo=300,hi=3500):
    t=tt(d)/d;n=rng.standard_normal((len(t),2));env=np.where(t<pk,(t/pk)**2.2,((1-t)/(1-pk))**2)
    a=bp(n,lo,hi*.45);b=bp(n,hi*.45,hi);m=env[:,None];return (a*(1-m*.5)+b*m)*m
def click(f=1900):
    t=tt(.12);return (np.sin(2*np.pi*f*t)*np.exp(-t*75)+.5*np.sin(2*np.pi*f*2.4*t)*np.exp(-t*130))+.25*hp(rng.standard_normal(len(t)),2500)*np.exp(-t*400)
def chime(ms,d=2.4):
    y=np.zeros(int(d*sr)+int(.3*sr))
    for i,m in enumerate(ms):
        t=tt(d);s=sum(a*np.sin(2*np.pi*F(m)*r*t)*np.exp(-t*q) for r,a,q in((1,1,2.2),(2.0,.35,3.5),(3.01,.15,6)))*np.minimum(1,t/.004)
        k=int(i*.07*sr);y[k:k+len(s)]+=s
    return y*.35
L=[('soft impact',0.0,boom(60,36,1.4,.1),.20),
 ('bass hit — КЕШ',C['kesh'],boom(78,40),.34),
 ('click — жұмыс',C['zhumys'],click(1650),.16),('click — идея',C['ideya'],click(1850),.16),('click — нәтиже',C['natizhe'],click(2080),.16),
 ('reverse whoosh — бірақ',S['E']-.62,whoosh(.72,.92),.20),
 ('soft impact — МІНСІЗ',C['minsiz'],boom(66,42,1.3,.12),.24)]
t=tt(C['deitin']-C['bolganda']);r=np.sin(2*np.pi*np.cumsum(180+260*(t/t[-1])**2)/sr)*(t/t[-1])**2+.5*bp(rng.standard_normal(len(t)),900,3500)*(t/t[-1])**2
r[-600:]*=np.linspace(1,0,600);L.append(('riser stalls — бастаймын…',C['bolganda'],r,.07))
for i in range(4):L.append(('tick — күту',C['daiyn']+.12+i*.42,click(1150 if i%2 else 1400),.085))
L+=[('low pulse — ішімде',C['ishimde'],boom(52,34,1.1,0),.34),('low pulse — қалып қояды',C['koiady'],boom(48,31,1.1,0),.28),
 ('whoosh — сондықтан',S['H']-.25,whoosh(.6,.5),.15),('soft impact — БИЫЛ',C['biyl'],boom(70,41),.28),
 ('click — білім',C['bilimimdi'],click(1850),.11),('click — нәтиже',C['natizhemen'],click(2080),.11),
 ('deep bass hit — БӨЛІСЕМІН',C['bolisemin'],boom(85,38,2.0,.3),.46),
 ('chime — бірге',C['birge'],chime([72,79]),.09),('chime — CTA',C['zhazylyp'],chime([72,76,79,84]),.15)]
for n,t0,s,g0 in L:add(fx,s,t0,g0)
fx=rev(fx,1.6,.22,7000)
# ---------- mix with ducking
def lufs(a):
    sf.write('_m.wav',a,sr);o=sp.run(['ffmpeg','-hide_banner','-i','_m.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float(o[o.rindex('I:')+2:].split()[0])
v*=10**((-15-lufs(v))/20)
env=lp(np.abs(v),4);env=np.clip(env/np.percentile(env,80),0,1)
music*=10**((-27.5-lufs(pre))/20);duck=10**(-5.5*env/20);music*=duck[:,None]
fade=np.ones(N);k=int(.5*sr);fade[-k:]=np.linspace(1,0,k)
mix=(np.stack([v,v],1)+music+fx)*fade[:,None]
sf.write('mix.wav',mix,sr,subtype='FLOAT')
sp.run(['ffmpeg','-v','error','-y','-i','mix.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000','-c:a','pcm_s24le','master.wav'],check=True)
m=lambda a:20*np.log10(np.sqrt((a**2).mean())+1e-9)
print('LUFS voice/music/mix/master',lufs(v),lufs(music),lufs(mix),lufs(sf.read('master.wav')[0]))
for n,a,b,t in EDL:print(n,'voice-music dB',round(m(v[t*800:(t+b-a)*800])-m(music[t*800:(t+b-a)*800]),1))
