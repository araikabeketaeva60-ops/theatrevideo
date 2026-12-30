"""Музыка + ASMR (түпнұсқа видеоның табиғи дыбысы, кадрға синхронды) + жұмсақ SFX → public/audio/film.wav"""
import numpy as np, json, subprocess, sys, os
from scipy.signal import fftconvolve, butter, sosfiltfilt
from scipy.io import wavfile
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); media,work=sys.argv[1:3]
SR=48000; L=60*SR; rng=np.random.default_rng(3)
EDL=json.load(open(f'{ROOT}/src/edl.json')); FILES=dict(a46='a46.mov',b47='b47.mp4',c48='c48.mp4',d49='d49.mp4',e50='e50.mp4',f50='f50.mp4')
def bp(x,lo,hi,o=2):
    s=butter(o,[lo,hi],'band',fs=SR,output='sos') if hi else butter(o,lo,'high',fs=SR,output='sos'); return sosfiltfilt(s,x,axis=0)
def load(f): 
    x=wavfile.read(f)[1].astype(np.float32)/32768; y=np.zeros((L+4*SR,2),np.float32); k=min(len(x),len(y)); y[:k]=x[:k]; return y
G=dict(piano=1.0,strings=.62,slow=.60,cello=.46,violin=.42,harp=.60,celesta=.55,glock=.42,horn=.42,bass=.62,pizz=.50)
PAN=dict(violin=-.3,strings=-.1,cello=.25,harp=-.35,celesta=.3,glock=.2,horn=-.2,pizz=.2)
WET=dict(piano=.24,pizz=.35,bass=.15)
def pan(x,p): return x*np.float32([min(1,1-p),min(1,1+p)])
dry=0;wet=0
for i,g in G.items():
    s=pan(load(f'{work}/{i}.wav')*g,PAN.get(i,0)); dry=dry+s; wet=wet+s*WET.get(i,.42)
t=np.arange(int(2.8*SR))/SR
ir=rng.normal(0,1,(len(t),2))*np.exp(-t/.52)[:,None]*np.clip(t/.02,0,1)[:,None]; ir=bp(ir,180,5200,1); ir/=np.sqrt((ir**2).sum(0))
rev=lambda x:np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)
music=dry+rev(wet); music/=np.abs(music).max()

# ---- ASMR: әр шоттың өз дыбысы ----
raw={}
for k,f in FILES.items():
    b=subprocess.run(['ffmpeg','-v','error','-i',f'{media}/{f}','-map','0:a:0','-af','highpass=f=220,afftdn=nr=16:nf=-52:tn=1','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,stdin=subprocess.DEVNULL).stdout
    raw[k]=np.frombuffer(b,np.float32)
fol=np.zeros(L+4*SR,np.float32)
def put(buf,x,at,g=1.):
    i=int(at*SR); j=min(len(buf),i+len(x)); 
    if j>i: buf[i:j]+=x[:j-i]*g
def seg(src,a,d,fi=.05,fo=.18):
    x=raw[src][int(a*SR):int((a+d)*SR)].copy(); n1,n2=int(fi*SR),int(fo*SR); x[:n1]*=np.linspace(0,1,n1); x[-n2:]*=np.linspace(1,0,n2)**1.5; return x
GAIN=dict(a1=-23,a2=-20,a3=-22,a4=-27,a5=-25,l1=-27,l4=-27,l5=-27,w1=-23,w2=-23,w3=-22,w4=-24,r1=-26,r2=-26,r3=-26,r4=-25,r5=-26,r6=-26,r7=-26,s1=-22,s2=-22)
allI=sorted(EDL['shots']+EDL['stills'],key=lambda s:s['at'])
for q,s in enumerate(allI):
    if s['id'] not in GAIN: continue
    at=s['at']/30; d=(allI[q+1]['at']-s['at'])/30+.15; mp=s['map']; from_=mp[0][1]; span=np.interp(d,[m[0] for m in mp],[m[1] for m in mp])-from_
    if span>d*1.15:                                   # жылдамдатылған шот: ең айқын бөлігін алу
        x=np.concatenate([seg(s['src'],from_,d)])
    else: x=seg(s['src'],from_,d)
    if s['id'] in('s1','s2'):                         # қайшы: шерту сәтін дәл кадрға туралау
        w0={'s1':36.95,'s2':39.05}[s['id']]; full=raw[s['src']][int(w0*SR):int((w0+.45)*SR)]; hp=np.abs(bp(full,2500,0)); e=np.convolve(hp,np.ones(480)/480,'same'); pk=e.argmax()/SR+w0-from_
        tt=np.interp(from_+pk,[m[1] for m in mp],[m[0] for m in mp]); a=from_+pk-min(tt,.45); x=seg(s['src'],a,1.0,.03,.25); at+=tt-min(tt,.45); print(s['id'],'қайшы src',round(from_+pk,2),'→ фильм',round(s['at']/30+tt,2))
    act=np.abs(x); r=np.sqrt(np.mean(np.sort(x**2)[-len(x)//4:]))+1e-6
    g=min(10**(GAIN[s['id']]/20)/r,14); y=x*g; y=np.tanh(y*3.2)/3.2; put(fol,y,at)
folS=np.stack([fol,np.roll(fol,int(.0006*SR))],1); folS=folS+.10*rev(folS)

# ---- SFX ----
sfx=np.zeros((L+4*SR,2),np.float32)
def whoosh(at,d,g,lo=250,hi=2600):
    n=int(d*SR); u=np.linspace(0,1,n); x=rng.normal(0,1,n); a=bp(x,lo,hi*.5,1); b=bp(x,lo*2,hi,1); env=np.sin(np.pi*u**.8)**2.4
    y=(a*(1-u)+b*u)*env; y/=np.abs(y).max(); p=np.stack([y*np.cos(u*1.2),y*np.sin(.35+u*1.2)],1); put(sfx,p.astype(np.float32),at-d/2,g)
def bell(at,f0,g,d=3.2):
    tt=np.arange(int(d*SR))/SR; y=sum(a*np.sin(2*np.pi*f0*r*tt+ph)*np.exp(-tt/(d*dc)) for r,a,dc,ph in[(1,1,.30,0),(2.0,.5,.2,.4),(2.76,.32,.12,1),(5.4,.16,.06,2)]); y*=np.clip(tt/.004,0,1); put(sfx,np.stack([y,np.roll(y,90)],1).astype(np.float32),at,g)
def pencil(at,strokes,g):                            # «жазылып жатқан» мәтінге жұмсақ қалам сыбдыры
    for i in range(strokes):
        d=rng.uniform(.09,.2); n=int(d*SR); u=np.linspace(0,1,n); y=bp(rng.normal(0,1,n+400),1700,6200,1)[:n]*np.sin(np.pi*u)**.7*(1+.4*np.sin(2*np.pi*rng.uniform(25,45)*u*d)); y/=np.abs(y).max(); put(sfx,np.stack([y,y*.85],1).astype(np.float32),at,g*rng.uniform(.6,1)); at+=d+rng.uniform(.02,.09)
for a in((4.2,1.4,.045),(12.2,1.4,.045),(28.1,.7,.07),(40,1.8,.055)): whoosh(*a)
for a in((.45,1174.7,.028),(36,1174.7,.03),(36.12,1760,.02),(40.1,1568,.025),(56,1174.7,.014),(56.5,1760,.009)): bell(*a)
pencil(20.25,14,.016)
sfx=sfx+.35*rev(sfx)

duck=1-.24*np.clip(np.convolve(np.abs(fol),np.ones(9600)/9600,'same')/.03,0,1)   # ASMR анық естілуі үшін жеңіл ducking
tt=np.arange(L+4*SR)/SR
auto=np.interp(tt,[0,4,12,24,36,40,48,52,57,59.9,64],[.85,.80,.80,.76,.80,1,.95,.80,.74,0,0])
fade=np.interp(tt,[0,58.6,59.95,64],[1,1,0,0])[:,None]
mix=(music*.62*(auto*duck)[:,None]+folS*1.0+sfx)*fade; mix=mix[:L]
k=np.sqrt((mix**2).mean()); print('rms',20*np.log10(k),'peak',np.abs(mix).max())
wavfile.write(f'{work}/pre.wav',SR,mix.astype(np.float32))
for nme,b in(('music',(music*.62*(auto*duck)[:,None])[:L]),('foley',folS[:L]),('sfx',sfx[:L])):
    print(nme,' '.join('%3d'%(20*np.log10(np.sqrt((b[i*2*SR:(i+1)*2*SR]**2).mean())+1e-6)) for i in range(30)))
import re
an=subprocess.run(['ffmpeg','-hide_banner','-i',f'{work}/pre.wav','-af','loudnorm=I=-15:TP=-1.5:LRA=14:print_format=json','-f','null','-'],capture_output=True,text=True,stdin=subprocess.DEVNULL).stderr
j=json.loads(an[an.rindex('{'):]); gain=-15-float(j['input_i']); print('LUFS',j['input_i'],'gain',round(gain,1))
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{work}/pre.wav','-af',f'volume={gain}dB,aresample=192000,alimiter=limit=0.82:attack=4:release=120:level=0,aresample=48000','-c:a','pcm_s16le',f'{ROOT}/public/audio/film.wav'],check=True,stdin=subprocess.DEVNULL)
print(subprocess.run(['ffmpeg','-hide_banner','-i',f'{ROOT}/public/audio/film.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,stdin=subprocess.DEVNULL).stderr[-420:])
