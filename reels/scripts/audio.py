"""Voice cleanup + edit, original procedural piano score, subtle foley, ducking, loudness."""
import sys, subprocess, numpy as np, wave
from scipy.signal import fftconvolve, butter, sosfilt
sys.path.insert(0,'.')
from edit import SEGMENTS, STARTS, TOTAL, src2out
SR=48000
src, outwav, work = sys.argv[1:4]
rng=np.random.default_rng(7)

def read(p):
    w=wave.open(p); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
    return a.reshape(-1,w.getnchannels())
def write(p,a):
    a=np.clip(a,-1,1); w=wave.open(p,'wb'); w.setnchannels(a.shape[1]); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()

# ---------- 1. voice: denoise, EQ, de-ess, gentle compression (natural timbre)
vf=("highpass=f=75,afftdn=nr=12:nf=-55:tn=1,"
    "equalizer=f=280:t=q:w=1.0:g=-2.5,equalizer=f=3400:t=q:w=1.2:g=2.5,highshelf=f=9500:g=1.5,"
    "deesser=i=0.25,acompressor=threshold=-26dB:ratio=2.8:attack=8:release=180:makeup=1,"
    "volume=14dB,alimiter=limit=0.89:level=disabled")
subprocess.run(["ffmpeg","-v","error","-y","-i",src,"-af",vf,"-ac","1","-ar",str(SR),f"{work}/voice_clean.wav"],check=True)
v=read(f"{work}/voice_clean.wav")[:,0]
N=int(round(TOTAL*SR)); voice=np.zeros(N,np.float32)
F=int(0.02*SR)
for (a,b),o in zip(SEGMENTS,STARTS):
    seg=v[int(a*SR):int(b*SR)].copy()
    ramp=np.sin(np.linspace(0,np.pi/2,F))**2
    seg[:F]*=ramp; seg[-F:]*=ramp[::-1]
    i=int(round(o*SR)); voice[i:i+len(seg)]+=seg[:N-i]
# final fade on voice bed
fo=int(1.0*SR); voice[-fo:]*=np.linspace(1,0,fo)**2

# ---------- 2. original piano score (procedural, royalty-free)
BAR=STARTS[4]/4          # bar length so the emotional section starts on a downbeat
BEAT=BAR/4
def mtof(m): return 440*2**((m-69)/12)
def piano(m,vel,dur):
    f=mtof(m); n=int((dur+2.5)*SR); t=np.arange(n)/SR
    B=0.00012*(f/261)**1.2; out=np.zeros(n,np.float32)
    for k in range(1,9):
        fk=k*f*np.sqrt(1+B*k*k)
        if fk>12000: break
        amp=(1/k**1.4)*(0.55+0.45*vel)**(k*0.5)
        dec=0.55+f/900+0.55*k
        out+=amp*np.sin(2*np.pi*fk*t+rng.uniform(0,6.28))*np.exp(-t*dec)
    att=np.minimum(t/0.004,1); out*=att
    rel=np.clip(1-(t-dur)/0.35,0,1); out*=rel
    hammer=rng.normal(0,1,n)*np.exp(-t*90)*0.02
    return (out+hammer)*vel*0.18
def pad(ms,dur,amp=0.05):
    n=int((dur+1.6)*SR); t=np.arange(n)/SR; out=np.zeros(n,np.float32)
    for m in ms:
        for d in (-0.07,0.0,0.06):
            f=mtof(m)*2**(d/12); ph=rng.uniform(0,6.28)
            out+=np.sin(2*np.pi*f*t+ph)+0.25*np.sin(4*np.pi*f*t+ph)
    env=np.minimum(t/1.4,1)*np.clip(1-(t-dur)/1.5,0,1)
    sos=butter(2,1400,fs=SR,output='sos'); out=sosfilt(sos,out)
    return out*env*amp/len(ms)
music=np.zeros(N+SR*4,np.float32)
def add(sig,t):
    i=max(int(t*SR),0); j=min(i+len(sig),len(music)); music[i:j]+=sig[:j-i]
# chords (MIDI): F major, warm & reflective
CH=[("Fmaj9",[41,53],[60,64,67,69,72]),("Dm9",[38,50],[57,60,64,65,69]),
    ("Bbmaj9",[46,58],[57,62,65,69,72]),("Csus",[36,48],[55,60,65,67,72]),
    ("Bbmaj9",[46,58],[57,62,65,69,72]),("Am7",[45,57],[55,60,64,67,72]),
    ("Gm9",[43,55],[57,62,65,70,74]),("Fmaj9",[41,53],[57,60,64,67,72])]
arp=[0,2,1,3,2,4,3,1]     # right-hand broken-chord order (eighth notes)
for bi,(nm,bass,rh) in enumerate(CH):
    t0=bi*BAR
    if t0>TOTAL: break
    last=(bi==len(CH)-1)
    add(piano(bass[0],0.55,BAR*(1.6 if last else 1.0)),t0)
    add(piano(bass[1],0.35,BAR),t0+BEAT*2)
    if bi==3:   # scene 6: thinner, music breathes down
        for k,i in enumerate([1,3,4]): add(piano(rh[i],0.30,BAR-k*BEAT),t0+k*BEAT*1.33)
        continue
    if last:
        for k,i in enumerate([0,1,2,3,4]): add(piano(rh[i],0.42-0.04*k,3.0),t0+k*0.11)
        add(piano(rh[4]+12,0.25,3.0),t0+BEAT*2); continue
    for e in range(8):
        if bi<3 and e in (3,7): continue
        vel=0.36 if e%2==0 else 0.27
        add(piano(rh[arp[e]],vel+(0.06 if bi>=4 else 0),BEAT*1.2),t0+e*BEAT/2+rng.normal(0,0.006))
    if bi>=4:   # emotional section: warm pad + simple top melody
        add(pad([m-12 for m in rh[:4]],BAR,0.06),t0)
        mel={4:[(0,77),(1.5,76),(2,74)],5:[(0,72),(2,76)],6:[(0,74),(1.5,77),(2.5,79)]}[bi]
        for b,m in mel: add(piano(m,0.38,BEAT*1.8),t0+b*BEAT)
music=music[:N]
# reverb (synthetic hall IR)
L=int(2.4*SR); t=np.arange(L)/SR
ir=rng.normal(0,1,(L,2)).astype(np.float32)*np.exp(-t*3.0)[:,None]
sos=butter(1,3500,fs=SR,output='sos'); ir=sosfilt(sos,ir,axis=0); ir[:int(0.018*SR)]=0; ir/=np.abs(ir).sum(0)**0.5*6
wet=np.stack([fftconvolve(music,ir[:,c])[:N] for c in (0,1)],1)
mus=np.stack([music,music],1)*0.75+wet*0.9
# section dynamics: dip in scene 6 (people say...), warm lift in scene 7
def lvl(tt):
    s6,s7,s8=STARTS[3],STARTS[4],STARTS[5]
    return np.interp(tt,[0,s6-0.3,s6+0.4,s7-0.2,s7+1.5,s8,TOTAL-2.2,TOTAL],[1,1,0.62,0.62,1.15,1.1,1.0,0.0])
tt=np.arange(N)/SR; mus*=lvl(tt)[:,None]

# ---------- 3. foley (subtle, synthesized)
fx=np.zeros((N,2),np.float32)
def put(sig,t,g,pan=0.0):
    i=int(t*SR); j=min(i+len(sig),N); s=sig[:j-i]*g
    fx[i:j,0]+=s*(1-pan)*0.8; fx[i:j,1]+=s*(1+pan)*0.8
def bp(x,lo,hi): return sosfilt(butter(2,[lo,hi],btype='band',fs=SR,output='sos'),x)
def page(d=0.42):
    n=int(d*SR); t=np.arange(n)/SR; nz=rng.normal(0,1,n)
    env=np.sin(np.pi*np.clip(t/d,0,1))**1.5*(0.6+0.4*np.abs(np.sin(2*np.pi*13*t+rng.uniform(0,3))))
    return bp(nz,1800,7500)*env
def click():
    n=int(0.04*SR); t=np.arange(n)/SR
    return bp(rng.normal(0,1,n),1500,5000)*np.exp(-t*260)+0.4*np.sin(2*np.pi*420*t)*np.exp(-t*180)
def chime():
    n=int(1.2*SR); t=np.arange(n)/SR; s=np.zeros(n)
    for st,f in ((0,1318.5),(0.12,1760.0)):
        tt_=np.clip(t-st,0,None); s+=(t>=st)*(np.sin(2*np.pi*f*tt_)+0.2*np.sin(2*np.pi*2.76*f*tt_))*np.exp(-tt_*5)
    return s*np.minimum(t/0.003,1)
def thump():
    n=int(0.35*SR); t=np.arange(n)/SR
    low=np.sin(2*np.pi*95*t)*np.exp(-t*28); nz=sosfilt(butter(2,900,fs=SR,output='sos'),rng.normal(0,1,n))*np.exp(-t*30)
    return low*0.8+nz*0.5+0.35*page(0.3)[:n] if n<=int(0.3*SR) else low*0.8+nz*0.5
def clink():
    n=int(1.0*SR); t=np.arange(n)/SR; s=np.zeros(n)
    for f,a,d in ((2210,1,9),(3480,0.6,12),(5390,0.35,16),(1270,0.3,7)): s+=a*np.sin(2*np.pi*f*t)*np.exp(-t*d)
    return s*np.minimum(t/0.001,1)
put(page(),STARTS[1]+0.02,0.050,-0.3)                      # scene 2: notebooks
for k in range(5): put(click(),STARTS[2]+0.18+k*0.17+rng.uniform(-.03,.03),0.035,0.2)   # scene 3: keyboard
put(page(0.5),src2out(7.97)+0.01,0.060,-0.2)               # scene 4: notebook opens
put(chime(),src2out(9.75)+0.05,0.030,0.25)                 # scene 5: chat notification
put(thump(),STARTS[5]+0.03,0.11,0.0)                       # scene 8: notebook closes
put(clink(),src2out(30.05),0.028,0.15)                     # tea cup, quiet ending
fx[-int(1.0*SR):]*=np.linspace(1,0,int(1.0*SR))[:,None]

# ---------- 4. ducking (music sits under the voice)
env=np.sqrt(np.convolve(voice**2,np.ones(int(0.05*SR))/int(0.05*SR),'same'))
act=np.clip((20*np.log10(env+1e-6)+42)/10,0,1)
g=np.empty_like(act); a_up=np.exp(-1/(0.04*SR)); a_dn=np.exp(-1/(0.45*SR)); cur=0
for i in range(0,N):           # attack fast, release slow
    x=act[i]; cur= a_up*cur+(1-a_up)*x if x>cur else a_dn*cur+(1-a_dn)*x; g[i]=cur
duck=1-0.55*g
mix=np.stack([voice,voice],1)+mus*0.36*duck[:,None]+fx
write(f"{work}/mix_pre.wav",mix*0.9)
# ---------- 5. loudness: two-pass EBU R128 to -14 LUFS, TP -1.5
import json,re
r=subprocess.run(["ffmpeg","-hide_banner","-i",f"{work}/mix_pre.wav","-af","loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json","-f","null","-"],capture_output=True,text=True).stderr
m=json.loads(r[r.rfind('{'):r.rfind('}')+1])
af=(f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
    f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(["ffmpeg","-v","error","-y","-i",f"{work}/mix_pre.wav","-af",af,"-ar",str(SR),outwav],check=True)
write(f"{work}/music_only.wav",mus*0.36)
print("total",TOTAL,"measured",m['input_i'])
