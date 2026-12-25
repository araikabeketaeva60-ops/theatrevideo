"""Motion tracking: ырғақ, камера қозғалысы және тәж (бетке тимейді)."""
import cv2, numpy as np, json, sys, glob, librosa
from concurrent.futures import ThreadPoolExecutor
wav,V=sys.argv[1:3]
def beats(p,ss,d):
    y,sr=librosa.load(glob.glob(f'{wav}/{p}*')[0],sr=22050,offset=ss,duration=d); t,b=librosa.beat.beat_track(y=y,sr=sr,tightness=200); b=librosa.frames_to_time(b,sr=sr)
    st=np.median(np.diff(b)); pre=[b[0]-st*k for k in range(int(b[0]/st)+1,0,-1)]; return [round(float(x)*30,1) for x in pre+list(b)]
def frames(n,s):
    c=cv2.VideoCapture(f'{V}/{n}.mp4')
    while True:
        ok,f=c.read()
        if not ok: break
        yield cv2.cvtColor(cv2.resize(f,None,fx=s,fy=s,interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY)
def camera(n,s=.25):
    P=[np.zeros(2)]; pr=None
    for g in frames(n,s):
        if pr is not None:
            p=cv2.goodFeaturesToTrack(pr,160,.01,8); d=np.zeros(2)
            if p is not None:
                q,st,_=cv2.calcOpticalFlowPyrLK(pr,g,p,None); k=st[:,0]==1
                if k.sum()>12:
                    M,_=cv2.estimateAffinePartial2D(p[k],q[k])
                    if M is not None: h,w=g.shape; c=np.array([w/2,h*.8]); d=(M[:,:2]@c+M[:,2]-c)/s
            P.append(P[-1]+np.clip(d,-40,40))
        pr=g
    P=np.array(P); K=45; k=np.ones(2*K+1)/(2*K+1); lo=np.stack([np.convolve(np.pad(P[:,i],K,'edge'),k,'valid') for i in (0,1)],1); return np.clip(P-lo,-45,45).round(1).tolist()
def crown(n,box,s=.5):
    it=frames(n,s); g=next(it); x,y,w,h=[int(v*s) for v in box]; T=g[y:y+h,x:x+w].copy(); O=[]; px,py=x,y
    def upd(g,px,py):
        R=60; x0,y0=max(0,px-R),max(0,py-R); A=g[y0:py+h+R,x0:px+w+R]; r=cv2.matchTemplate(A,T,cv2.TM_CCOEFF_NORMED); _,m,_,l=cv2.minMaxLoc(r); return x0+l[0],y0+l[1],m
    O.append((px,py,1))
    for g in it:
        nx,ny,m=upd(g,px,py)
        if m>.45: px,py=nx,ny; T=cv2.addWeighted(T,.93,g[py:py+h,px:px+w],.07,0) if g[py:py+h,px:px+w].shape==T.shape else T
        O.append((px,py,m))
    a=np.array(O); k=np.ones(5)/5; f=lambda v:np.convolve(np.pad(v,2,'edge'),k,'valid'); print(n,'орташа сәйкестік',a[:,2].mean().round(2),file=sys.stderr); return np.stack([f(a[:,0])/s+box[2]/2,f(a[:,1])/s+box[3]/2],1).round(1).tolist()
with ThreadPoolExecutor(4) as e:
    c={k:e.submit(camera,k) for k in ('scarf','lant','prin')}; cr=e.submit(crown,'sing',json.loads(sys.argv[3]))
    b={'scarf':beats('355bdda4',10.8,47.5),'sing':beats('29837378',7,16.5),'apple':beats('5fc25527',23.5,16.5),'teke':beats('9ef8185c',0,9.6)}
    b['scarf']=b['scarf'][::2] if np.median(np.diff(b['scarf']))<13 else b['scarf']
    json.dump({'beats':b,'cam':{k:v.result() for k,v in c.items()},'crown':{'sing':cr.result()}},open('src/track.json','w'))
print({k:(len(v),round(float(np.median(np.diff(v))),1)) for k,v in b.items()})
