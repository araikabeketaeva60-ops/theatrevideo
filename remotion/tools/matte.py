"""Сөйлеген кадрлар: адамды фоннан бөлу (MODNet), фонды бұлдырату, жеңіл түс коррекциясы. Бет ретушталмайды."""
import sys,cv2,numpy as np,onnxruntime as ort
from timeline import segs
src,model,out=sys.argv[1:4]
so=ort.SessionOptions(); so.intra_op_num_threads=4
S=ort.InferenceSession(model,so); 
cap=cv2.VideoCapture(src); fps=cap.get(5)
want={}
for s in segs:
    n=s["n"]; i=s["id"]
    if i in("A","B1","B2","B3","F1","F2","F3","F4") or i=="C1" or i=="O":
        if i=="C1": n=14
        if i=="O": n=22
        for k in range(n): want.setdefault(round((s["src"]+k/30*s["speed"])*fps),[]).append(s["start"]+k)
    if i=="_p":
        for k in range(n): want.setdefault(round(s["src"]*fps),[]).append(s["start"]+k)
yy,xx=np.mgrid[0:1920,0:1080].astype(np.float32)
vig=1-.30*np.clip((((xx-520)/900)**2+((yy-860)/1300)**2)-.12,0,1)
def grade(b): # BGR 0..1: жұмсақ контраст + жылы реңк
    b=np.clip(b*np.array([.985,1.0,.985],np.float32)*1.10,0,1)
    b=b-.018*np.sin(2*np.pi*b)
    y=(b@np.array([.114,.587,.299],np.float32))[...,None]
    return np.clip(y+(b-y)*.86,0,1)
prev=None; i=0; last=-99
hi=max(want)
while i<=hi:
    ok=cap.grab()
    if not ok: break
    near=any((i+d) in want for d in range(0,3))
    if near and (i%2==0 or i in want):
        _,f=cap.retrieve()
        if f.shape[1]>f.shape[0]: f=cv2.rotate(f,cv2.ROTATE_90_CLOCKWISE)
        x=cv2.resize(f,(512,896),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32).transpose(2,0,1)[None]/127.5-1
        m=S.run(None,{S.get_inputs()[0].name:x})[0][0,0]
        a=m if prev is None or i-last>4 else .7*m+.3*prev   # уақыт бойынша тегістеу
        prev=m; last=i
        if i in want:
            up=cv2.resize(f,(1080,1920),interpolation=cv2.INTER_LANCZOS4).astype(np.float32)/255
            up=np.clip(up+.35*(up-cv2.GaussianBlur(up,(0,0),1.6)),0,1)
            al=np.clip(cv2.resize(a,(1080,1920),interpolation=cv2.INTER_CUBIC),0,1)[...,None]
            # фон: адамды алып тастап бұлдырату -> жиекте сәуле болмайды
            w=1-al; bg=cv2.GaussianBlur(up*w,(0,0),13)/(cv2.GaussianBlur(w,(0,0),13)[...,None]+1e-3)
            fgc=grade(up); bgc=grade(np.clip(bg,0,1))*.86*vig[...,None]
            comp=fgc*al*(.5+.5*vig[...,None])+bgc*(1-al)
            for n in want[i]:
                cv2.imwrite(f"{out}/talk/{n:03d}.jpg",(comp*255).astype(np.uint8),[1,94])
                cv2.imwrite(f"{out}/fg/{n:03d}.webp",(np.concatenate([fgc*(.5+.5*vig[...,None]),al],2)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92])
    i+=1
