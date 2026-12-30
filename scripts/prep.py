"""Дереккөз видеолардан кадрларды дайындау: speed ramp, motion blur, композиция, түс коррекциясы.
Қолданылуы: python3 scripts/prep.py <media_dir> [shot ids...]"""
import cv2, json, subprocess, sys, os, numpy as np
from concurrent.futures import ProcessPoolExecutor
from multiprocessing import get_context
from scipy.interpolate import PchipInterpolator
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EDL=json.load(open(f'{ROOT}/src/edl.json')); W,H=1080,1920
FILES=dict(a46='a46.mov',b47='b47.mp4',c48='c48.mp4',d49='d49.mp4',e50='e50.mp4',f50='f50.mp4',
  g372='g372_st.mp4',h374='h374_st.mp4',i375='i375_st.mp4',j376='j376_st.mp4',k625='k625_st.mp4')
# ақ баланс (B,G,R) — дастарқанның бейтарап түсі бойынша
WB=dict(a46=(1.0,1.0,1.0),b47=(1.0,1.0,1.0),c48=(1.0,1.0,1.0),d49=(1.02,1.0,1.02),e50=(1.10,1.0,.97),f50=(1.02,1.0,1.0))
ARCH=dict(g372=(1.35,.80),h374=(1.35,.80),i375=(1.22,.84),j376=(1.08,.86),k625=(.95,.95))  # архив: экспозиция, гамма
EXPO=dict(a46=.92,b47=.94,c48=.94,d49=.88,e50=.96,f50=.94)

x=np.linspace(0,1,256,dtype=np.float32)
def curve(ch):  # B,G,R
    y=x+0.055*np.sin(2*np.pi*(x-.5))            # жұмсақ S-контраст
    y=np.where(y>.72,.72+(1-np.exp(-(y-.72)/.24))*.24,y)  # film roll-off
    lift=(.020,.022,.036)[ch]; hi=(.90,.955,1.0)[ch]; gam=(1.07,1.0,.955)[ch]
    return (lift+(1-lift)*np.clip(y,0,1)**gam*hi).astype(np.float32)
CURVES=[curve(c) for c in range(3)]
LUM=np.float32([.0722,.7152,.2126])
def grade(im,src):
    ex,gm=ARCH.get(src,(EXPO.get(src,1),1)); wb=WB.get(src,(1.,1.,1.))
    lut=np.stack([np.interp(np.clip(x*wb[c]*ex,0,1)**gm,x,CURVES[c]) for c in range(3)],-1).astype(np.float32)
    f=cv2.LUT(im,lut[None]) if im.dtype==np.uint8 else im
    l=f@LUM; l=l[...,None]
    f=l+(f-l)*1.07
    s=cv2.resize(np.clip((f-.66)*2.2,0,1),None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA)   # bloom
    g=cv2.resize(cv2.GaussianBlur(s,(0,0),9),(f.shape[1],f.shape[0]))*np.float32([.55,.80,1.0])*.13
    f=1-(1-np.clip(f,0,1))*(1-g)
    return (np.clip(f,0,1)*255+.5).astype(np.uint8)

def sharpen(f,a=.55): return cv2.addWeighted(f,1+a,cv2.GaussianBlur(f,(0,0),1.6),-a,0)
def smooth(e): e=np.clip(e,0,1); return e*e*(3-2*e)
YY=np.arange(H,dtype=np.float32)
def compose(im,s):
    h,w=im.shape[:2]
    if 'win' in s:                               # портрет кадр, төменгі үстел шеті кесіледі
        wx,wy,ww=s['win']; cw=ww*w; ch=cw*16/9; x0=min(wx*w,w-cw); y0=min(wy*h,h-ch)
        M=np.float32([[W/cw,0,-x0*W/cw],[0,W/cw,-y0*W/cw]])
        return sharpen(cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE))
    im=cv2.rotate(im,cv2.ROTATE_90_CLOCKWISE); h,w=im.shape[:2]   # мәтін тік оқылатындай бұру
    ux,uw=s['up']; cw=uw*w; k=W/cw; top=0
    if s.get('rot'):
        c=((ux+uw/2)*w,h*.5); R=cv2.getRotationMatrix2D(c,-s['rot'],1.10)
        im=cv2.warpAffine(im,R,(w,h),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
    M=np.float32([[k,0,-ux*w*k],[0,k,top]])
    sharp=sharpen(cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT))
    small=cv2.resize(sharp,(W//8,H//8),interpolation=cv2.INTER_AREA)
    bl=cv2.resize(cv2.GaussianBlur(small,(0,0),7),(W,H))
    edge=h*k; m=(1-smooth((YY-(edge-330))/310))[:,None,None]
    dark=(1-.55*smooth((YY-(edge-360))/480))[:,None,None]
    return np.clip((sharp*m+bl*(1-m))*dark,0,255).astype(np.uint8)

def run(i):
    cv2.setNumThreads(1)
    sh=EDL['shots']; s=sh[i]
    starts=sorted([(q['at'],q['tin']) for q in sh+EDL['stills']]); nx=[q for q in starts if q[0]>s['at']][0]
    n=nx[0]+nx[1]-s['at']+2
    mp=np.array(s['map']); f=PchipInterpolator(mp[:,0],mp[:,1])
    T=np.arange(n+1)/30; T=np.where(T<=mp[-1,0],f(np.minimum(T,mp[-1,0])),mp[-1,1]+(T-mp[-1,0])*f.derivative()(mp[-1,0]))
    media=sys.argv[1]; a=T[0]; path=f'{media}/{FILES[s["src"]]}'
    dw,dh=(1080,1920) if s['src'] in('a46','j376') else (720,1280)
    p=subprocess.Popen(['ffmpeg','-v','error','-threads','1','-ss',f'{a:.4f}','-i',path,'-an','-vf','fps=60,hqdn3d=1.2:1:4:4','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE,stdin=subprocess.DEVNULL)
    o=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-threads','1','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','ultrafast','-crf','12','-g','10','-pix_fmt','yuv420p',f'{ROOT}/public/shots/{s["id"]}.mp4'],stdin=subprocess.PIPE)
    buf={};k=-1;last=None
    def get(j):
        nonlocal k,last
        while k<j:
            b=p.stdout.read(dw*dh*3)
            if len(b)<dw*dh*3: buf[j]=last; return last
            k+=1; last=np.frombuffer(b,np.uint8).reshape(dh,dw,3); buf[k]=last
        return buf[j]
    for q in range(n):
        t0=(T[q]-a)*60; t1=t0+max((T[q+1]-T[q])*60*.55,0)   # 200° shutter
        j0,j1=int(t0),max(int(np.ceil(t1)),int(t0)+1)
        if t1-t0<=1.0: fr=t0-j0; ws=[(j0,1-fr),(j0+1,fr)] if fr>.12 and fr<.88 else [(int(round(t0)),1)]
        else: ws=[(j,1) for j in range(j0,j1+1)]
        tot=sum(w for _,w in ws)
        im=get(ws[0][0]) if len(ws)==1 else np.clip(sum(get(j).astype(np.float32)*(w/tot) for j,w in ws)+.5,0,255).astype(np.uint8)
        for z in [z for z in buf if z<j0-1]: del buf[z]
        o.stdin.write(grade(compose(im,s),s['src']).tobytes())
    p.kill(); o.stdin.close(); o.wait(); return s['id'],n,round(float(a),2),round(float(T[n]),2)

def still(name,src,a,b,rot):
    """Қозғалмайтын кадрларды орташалау арқылы шуды азайту (жаңа мазмұн қосылмайды)."""
    c=cv2.VideoCapture(f'{sys.argv[1]}/{FILES[src]}'); c.set(cv2.CAP_PROP_POS_MSEC,a*1000); m=0;k=0
    for i in range(int((b-a)*60)):
        ok,im=c.read()
        if not ok: break
        if i%2==0: m=m+cv2.resize(im,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4).astype(np.float32);k+=1
    m/=k; m=np.clip(m+(m-cv2.GaussianBlur(m,(0,0),2.2))*.9,0,255).astype(np.uint8)
    if rot: m=cv2.rotate(m,cv2.ROTATE_90_CLOCKWISE)
    g=grade(m,src)
    if name=='gift':                              # shallow depth of field: сыйлық анық, фон жұмсақ
        q=np.zeros(g.shape[:2],np.float32); cv2.fillPoly(q,[np.int32([[-60,130],[640,-10],[720,-10],[1390,130],[1470,1230],[640,1275],[-60,1270]])],1.)
        q=cv2.resize(cv2.GaussianBlur(cv2.resize(q,None,fx=.25,fy=.25),(0,0),14),(g.shape[1],g.shape[0]))[...,None]
        b=cv2.resize(cv2.GaussianBlur(cv2.resize(g,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),4.5),(g.shape[1],g.shape[0]))
        g=(g*q+b*(1-q)).astype(np.uint8)
    cv2.imwrite(f'{ROOT}/public/stills/{name}.jpg',g,[cv2.IMWRITE_JPEG_QUALITY,95])

if __name__=='__main__':
    ids=sys.argv[2:]
    if not ids or 'letter' in ids: still('letter','d49',25.45,26.4,1)
    if not ids or 'gift' in ids: still('gift','f50',40.6,42.9,0)
    J=[i for i,s in enumerate(EDL['shots']) if not ids or s['id'] in ids]
    J.sort(key=lambda i:-len(EDL['shots'][i]['map']))
    with ProcessPoolExecutor(4,mp_context=get_context('spawn')) as ex:
        for r in ex.map(run,J): print(*r,flush=True)
