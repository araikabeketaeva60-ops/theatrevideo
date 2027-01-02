"""voice edit + original piano score + pencil foley -> mix.wav.  usage: mix.py <source.mp4> <samples_dir> <strokes.json> <workdir>"""
import sys,json,subprocess,os,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve,resample_poly
src,pdir,stk,wd=sys.argv[1:5]; SR=48000; here=os.path.dirname(os.path.abspath(__file__))
E=json.load(open(here+"/../src/edl.json")); fps=E["fps"]; rnd=np.random.default_rng(7)
def dec(path,af=None,ch=1):
    r=subprocess.run(["ffmpeg","-v","error","-i",path,"-vn",*(["-af",af] if af else []),"-ac",str(ch),"-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,ch).astype(float)
def save(n,x): subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-c:a","pcm_f32le",f"{wd}/{n}.wav"],input=x.astype(np.float32).tobytes(),check=True)
# ---- voice: light NR, low cut, gentle EQ, soft compression, de-ess (timbre untouched)
V=dec(src,"volume=15dB,highpass=f=75:p=2,afftdn=nr=10:nf=-42:tn=1,equalizer=f=260:t=q:w=1.1:g=-2,equalizer=f=3400:t=q:w=1:g=1.6,highshelf=f=9500:g=1.2,deesser=i=0.25:m=0.4:f=0.5,acompressor=threshold=-24dB:ratio=2.4:attack=12:release=160:knee=6:makeup=2dB")[:,0]
S={};t=0;parts=[]
for s in E["segments"]:
    n=round((s["out"]-s["in"])*fps); S[s["id"]]=t/fps; parts.append((t,s["in"],n)); t+=n
T=t/fps; N=int(T*SR); voice=np.zeros(N+SR)
F=int(.03*SR)
for st,i,n in parts:
    a=int(i*SR)-F//2; L=int(n/fps*SR)+F; x=V[a:a+L].copy(); r=np.sin(np.linspace(0,np.pi/2,F)); x[:F]*=r; x[-F:]*=r[::-1]
    o=int(st/fps*SR)-F//2
    if o<0: x=x[-o:];o=0
    voice[o:o+len(x)]+=x
voice=voice[:N]
# ---- score
NN={"C":0,"D#":3,"Ds":3,"F#":6,"Fs":6,"A":9}; smp={}
import re,glob
for f in glob.glob(pdir+"/**/*v4.*",recursive=True):
    m=re.match(r"([A-G][#s]?)(\d)v4",os.path.basename(f))
    if m and m[1] in NN and 2<=int(m[2])<=6: smp[NN[m[1]]+12*(int(m[2])+1)]=f
cache={}
def note(m):
    if m in cache: return cache[m]
    b=min(smp,key=lambda k:abs(k-m)); x=dec(smp[b],None,2)[:SR*9]; r=2**((m-b)/12)
    if m!=b: i=np.arange(0,len(x)-1,r); x=np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in(0,1)],1)
    x=x/np.abs(x).max(); cache[m]=x; return x
M=np.zeros((N+SR*12,2))
def play(t,m,v,pan=0):
    x=note(m).copy(); g=v*np.array([1-pan,1+pan]); a=int(t*SR); M[a:a+len(x)]+=x*g
pad=np.zeros_like(M)
def padn(t0,t1,ms,v):
    n=int((t1-t0+2.4)*SR); tt=np.arange(n)/SR; env=np.minimum(1,tt/1.8)*np.minimum(1,(tt[-1]-tt)/2.4); a=int(t0*SR)
    for m in ms:
        f=440*2**((m-69)/12)
        for c in(0,1):
            for d in(-.9,.7): pad[a:a+n,c]+=(v*env*np.sin(2*np.pi*f*2**((d*(1+.3*c))/1200)*tt+rnd.uniform(0,6))*(1+.15*np.sin(.7*tt+c)))[:max(0,len(pad)-a)]
yet=S["yet"]+.80   # "әзірге" is spoken here: minor -> major turn
q=lambda a,b,n:[a+(b-a)*i/n for i in range(n)]
ch=[(x,)+c for x,c in zip(q(0,S["broll1"],2)+q(S["broll1"],yet,3),[((38,57,62,65,69)),(34,53,62,65,69),(43,58,62,65,70),(38,57,62,64,69),(36,55,60,62,67)])]
ch+=[(x,)+c for x,c in zip(q(yet,S["resolve"],2)+q(S["resolve"],S["cta"],2)+q(S["cta"],T-.2,2),[(41,60,65,69,72),(36,55,64,67,72),(38,57,65,69,72),(34,58,62,65,70),(41,57,60,65,69),(41,60,65,67,72)])]
for i,c in enumerate(ch):
    t0=c[0]; t1=ch[i+1][0] if i+1<len(ch) else T; warm=t0>=yet-.01; d=(t1-t0)
    play(t0,c[1],.55,-.15)
    for k,m in enumerate(c[2:]):
        step=min(.62,d/5.2); play(t0+.02+step*(k+ (0 if k==0 else .15))+rnd.uniform(-.012,.012),m,(.34 if warm else .27)*rnd.uniform(.9,1.05),.12*(k-1.5)/1.5)
    if warm and i+1<len(ch): play(t0+d*.72,c[4]+12-(0 if c[4]<70 else 12),.20,.2)
    padn(t0,t1,[c[1]+12,c[3],c[4]],.020 if warm else .014)
ir=rnd.standard_normal((int(2.8*SR),2))*np.exp(-np.arange(int(2.8*SR))/SR*2.3)[:,None]; ir=sosfilt(butter(2,[180,4200],"band",fs=SR,output="sos"),ir,axis=0); ir/=np.sqrt((ir**2).sum(0))
mus=M+pad; wet=np.stack([fftconvolve(mus[:,c],ir[:,c])[:len(mus)] for c in(0,1)],1); mus=(mus+.38*wet)[:N]
mus=sosfiltfilt(butter(1,6500,"low",fs=SR,output="sos"),mus,axis=0)
fi=int(.25*SR); mus[:fi]*=np.linspace(.3,1,fi)[:,None]; fo=int(1.3*SR); mus[-fo:]*=np.cos(np.linspace(0,np.pi/2,fo))[:,None]**1.2
# ---- levels: voice -18 rms while speaking, music ~20 dB below, ducked
env=np.sqrt(np.maximum(1e-12,sosfiltfilt(butter(1,2.2,"low",fs=SR,output="sos"),voice**2))); act=env>10**(-40/20)
voice*=10**(-18/20)/np.sqrt((voice[act]**2).mean()); mus*=10**(-33/20)/np.sqrt((mus**2).mean())
sp=np.clip(env/np.percentile(env[act],50),0,1); duck=10**((4.5-6.0*sosfiltfilt(butter(1,1.2,"low",fs=SR,output="sos"),sp))/20); mus*=duck[:,None]
# ---- pen on paper, barely audible
fol=np.zeros(N); w0=S["oneword"]+1.2; json.dump({"write_start":w0},open(wd+"/write.json","w"))
for a,b in json.load(open(stk)):
    a+=w0;b+=w0; n=int((b-a)*SR); u=np.linspace(0,1,n); x=rnd.standard_normal(n)*np.sin(np.pi*u)**.6*(1+.35*np.sin(2*np.pi*rnd.uniform(9,14)*u)); i=int((a-1/15)*SR); fol[i:i+n]+=x
fol=sosfilt(butter(2,[1400,6000],"band",fs=SR,output="sos"),fol); fol*=10**(-41/20)/np.sqrt((fol[fol!=0]**2).mean())
save("voice",np.stack([voice]*2,1)); save("music",mus); save("premix",np.stack([voice+fol]*2,1)+mus)
def meas(f,af=""):
    e=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",f,"-af",af+"ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr.split("Summary:")[-1]
    return float(re.search(r"I:\s+(-?[\d.]+)",e)[1]),float(re.search(r"Peak:\s+(-?[\d.]+)",e)[1])
I,_=meas(wd+"/premix.wav"); g=-14-I
for _ in range(4):   # converge through the limiter, 4x oversampled for true peak
    af=f"volume={g:.2f}dB,aresample=192000,alimiter=limit=0.84:attack=4:release=80:level=0,aresample=48000"
    subprocess.run(["ffmpeg","-v","error","-y","-i",wd+"/premix.wav","-af",af,"-c:a","pcm_s24le",wd+"/mix.wav"],check=True); I,P=meas(wd+"/mix.wav"); g+=-14-I
print("duration",T,"LUFS",I,"TP",P); print({k:round(v,3) for k,v in S.items()}); print("voice/music",meas(wd+"/voice.wav"),meas(wd+"/music.wav"))
