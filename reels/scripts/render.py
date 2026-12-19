"""Pass 2: edit + retouch + grade + virtual camera + typography -> 1080x1920 H.264 MP4."""
import sys, subprocess, time, numpy as np, cv2
sys.path.insert(0,'.')
from edit import SEGMENTS, STARTS, TOTAL, FPS, src2out, out2src
from look import retouch, grade
import captions as C
from scipy.ndimage import gaussian_filter1d
src, lmfile, audio, out = sys.argv[1:5]
PREVIEW = len(sys.argv)>5 and sys.argv[5]=='preview'
W,H,OW,OH=720,1280,1080,1920
lm=np.load(lmfile)
FLIP=True   # source is a mirrored selfie: un-mirror so on-screen text reads correctly
if FLIP: lm=lm.copy(); lm[...,0]=W-lm[...,0]
eyes=(lm[:,468]+lm[:,473])/2 if lm.shape[1]>=474 else (lm[:,33]+lm[:,263])/2
cam=gaussian_filter1d(eyes,30,axis=0,mode='nearest')     # calm camera follow (0.5s)

# ---------- shots: (out_start, out_end, zoom_from, zoom_to, face_x)
c4,c5=src2out(7.97),src2out(9.75)
SH=[(0,STARTS[1],1.12,1.20,0.56),(STARTS[1],STARTS[2],1.28,1.32,0.54),
    (STARTS[2],c4,1.14,1.17,0.56),(c4,c5,1.28,1.31,0.54),(c5,STARTS[3],1.15,1.19,0.56),
    (STARTS[3],STARTS[4],1.20,1.29,0.55),(STARTS[4],STARTS[5],1.10,1.27,0.55),
    (STARTS[5],TOTAL,1.21,1.14,0.56)]
def ease(u): return u*u*(3-2*u)
def camera(t):
    for a,b,z0,z1,fx in SH:
        if t<b or (a,b)==SH[-1][:2]:
            u=np.clip((t-a)/(b-a),0,1); return z0+(z1-z0)*ease(u), fx
# ---------- typography (out timeline)
I=C.item; T=TOTAL
items=[
 I([[("Неге бұл туралы",'sans')],[("ешкім",'gold-serif'),(" айтпайды?",'sans')]],0.12,STARTS[1]-0.02,size=64,fout=0.12),
 I([[("Мұғалімнің сенбісі —",'sans')],[("демалыс емес.",'gold-serif')]],src2out(3.70),STARTS[2]-0.02,size=60,fout=0.15),
 I([[("Таңертең —",'gold-serif')],[("дүйсенбінің жоспары",'sans')]],src2out(6.02),c4-0.02,size=58,fout=0.15),
 I([[("Түсте —",'gold-serif'),(" дәптер",'sans')]],c4+0.04,c5-0.02,size=60,fout=0.15),
 I([[("Кешке —",'gold-serif'),(" чат",'sans')]],c5+0.04,STARTS[3]-0.02,size=60,fout=0.2),
 I([[("«Мұғалімнің демалысы",'sans')],[("көп қой…»",'gold-serif')]],src2out(13.42),STARTS[4]-0.05,size=56,fout=0.3),
 I([[("Сіз тек мұғалім",'sans')],[("ғана емессіз…",'gold-serif')]],src2out(17.36),src2out(19.42),size=58,fin=0.5,fout=0.3),
 I([[("Сіздің де ",'sans'),("арманыңыз",'gold-serif'),(" бар.",'sans')]],src2out(19.50),src2out(22.28),size=58,fin=0.5,fout=0.3),
 C.gold_rule(520,1262,110,src2out(22.30),STARTS[5]-0.05),
 I([[("Өзіңізге ",'serif'),("уақыт бөлуді",'gold-serif')]],src2out(22.36),STARTS[5]-0.05,size=60,cy=1318,fin=0.6,fout=0.35,rise=10),
 I([[("ұмытпаңыз.",'serif')]],src2out(23.30),STARTS[5]-0.05,size=60,cy=1404,fin=0.7,fout=0.35,rise=10),
 I([[("Демалыс күні де жұмыс істеп отырған",'sansm')],[("әріптесіңізге",'gold-serif'),(" жіберіңіз ",'sansm'),("",'heart')]],
   STARTS[5]+0.25,T-0.05,size=46,cy=1330,fin=0.6,fout=0.8),
]
# ---------- static layers
yy,xx=np.mgrid[0:OH,0:OW].astype(np.float32)
r2=((xx-OW/2)/(OW/2))**2*0.6+((yy-OH*0.45)/(OH/2))**2*0.8
vig=(1-0.10*np.clip(r2,0,1.6))[...,None].astype(np.float32)
# soft deep-navy gradient under the caption zone for legibility (editorial, no boxes)
gy=np.clip((yy[:,:1]-1060)/300,0,1)**1.4*0.42*np.clip((1900-yy[:,:1])/500,0.55,1)
GRAD=gy[...,None].astype(np.float32)
NAVY=np.array(C.NAVY,np.float32)/255
rng=np.random.default_rng(3)
# ---------- io
dec=subprocess.Popen(["ffmpeg","-v","error","-i",src,"-vf","fps=60","-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
enc_cmd=["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{OW}x{OH}","-r",str(FPS),"-i","-"]
if not PREVIEW: enc_cmd+=["-i",audio,"-map","0:v","-map","1:a","-c:a","aac","-b:a","320k","-ar","48000"]
enc_cmd+=["-c:v","libx264","-preset","slow" if not PREVIEW else "veryfast","-crf","18","-maxrate","20M","-bufsize","40M","-pix_fmt","yuv420p","-profile:v","high",
          "-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709","-movflags","+faststart","-shortest",out]
enc=subprocess.Popen(enc_cmd,stdin=subprocess.PIPE)
cur=-1; frame=None
NF=int(round(TOTAL*FPS)); t0=time.time()
for n in range(NF):
    t=n/FPS; s=out2src(t); k=min(int(round(s*60)),len(lm)-1)
    while cur<k:
        b=dec.stdout.read(W*H*3)
        if len(b)<W*H*3: break
        frame=np.frombuffer(b,np.uint8).reshape(H,W,3); cur+=1
        if FLIP: frame=np.ascontiguousarray(frame[:,::-1])
    img=grade(retouch(frame,lm[k]))
    z,fxp=camera(t); cw,ch=W/z,H/z
    ex,ey=cam[k]
    x0=np.clip(ex-fxp*cw,0,W-cw); y0=np.clip(ey-0.40*ch,0,H-ch)
    sc=OW/cw; M=np.float32([[sc,0,-x0*sc],[0,sc,-y0*sc]])
    o=cv2.warpAffine(img,M,(OW,OH),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT).astype(np.float32)/255
    o=o+(o-cv2.GaussianBlur(o,(0,0),1.1))*0.35          # restore crispness after upscale
    o*=vig
    o=o*(1-GRAD)+np.array(C.NAVY,np.float32)/255*GRAD
    g=cv2.resize(rng.normal(0,1,(OH//2,OW//2)).astype(np.float32),(OW,OH),interpolation=cv2.INTER_LINEAR)
    Y=o.mean(2,keepdims=True); o+=g[...,None]*0.014*(0.35+np.clip(1-abs(Y-0.5)*2,0,1))
    o=np.clip(o,0,1)
    o=C.composite(o,items,t)
    fo=np.clip((t-(TOTAL-0.9))/0.9,0,1)
    if fo>0: o=o*(1-fo)+NAVY*fo
    enc.stdin.write((o*255+0.5).clip(0,255).astype(np.uint8).tobytes())
    if n%60==0: print(f"{n}/{NF} {time.time()-t0:.0f}s",flush=True)
enc.stdin.close(); enc.wait(); dec.kill()
print("done",out)
