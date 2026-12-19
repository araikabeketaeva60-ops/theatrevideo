"""Brand typography (ARAI Creative Education and AI): Montserrat + Cormorant Garamond Italic."""
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
FD=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','fonts')+'/'
NAVY=(16,28,48); GOLD=(214,181,122); IVORY=(247,243,235)
def font(kind,size):
    return ImageFont.truetype(FD+{'sans':'Montserrat-SemiBold.ttf','sansm':'Montserrat-Medium.ttf',
        'serif':'Cormorant-BoldItalic.ttf'}[kind],size)
HEART='\u2661'

def _heart(d,x,y,s,col):
    t=np.linspace(0,2*np.pi,200)
    hx=16*np.sin(t)**3; hy=-(13*np.cos(t)-5*np.cos(2*t)-2*np.cos(3*t)-np.cos(4*t))
    pts=[(x+s*(a+17)/34, y+s*(b+17)/34) for a,b in zip(hx,hy)]
    d.polygon(pts,fill=col)

class Item:
    """A pre-rendered RGBA patch (text + soft shadow) with its own timing."""
    def __init__(self,img,x,y,t0,t1,fin=0.35,fout=0.25,rise=16):
        self.a=np.asarray(img).astype(np.float32)/255.0; self.x=x; self.y=y
        self.t0,self.t1,self.fin,self.fout,self.rise=t0,t1,fin,fout,rise
    def alpha(self,t):
        if t<self.t0 or t>self.t1: return 0.0,0
        u=min((t-self.t0)/self.fin,1.0); e=1-(1-u)**3
        o=min((self.t1-t)/self.fout,1.0) if self.fout>0 else 1.0
        return e*max(o,0), int(round((1-e)*self.rise))

def render_lines(lines, size=58, cx=520, cy=1330, lead=1.22, maxw=840):
    """lines: list of list of (text, style) with style in sans|sansm|serif|gold-serif|gold-sans|heart.
    Returns RGBA image (full frame) & bbox."""
    def measure(sz):
        out=[]
        for ln in lines:
            ws=[]; 
            for txt,st in ln:
                if st=='heart': ws.append((txt,st,None,int(sz*0.72))); continue
                f=font('serif' if 'serif' in st else ('sansm' if st=='sansm' else 'sans'), int(sz*(1.28 if 'serif' in st else 1)))
                ws.append((txt,st,f,int(f.getlength(txt))))
            out.append(ws)
        return out
    sz=size
    while True:
        M=measure(sz); wmax=max(sum(w for *_,w in ln) for ln in M)
        if wmax<=maxw or sz<34: break
        sz-=2
    img=Image.new('RGBA',(1080,1920),(0,0,0,0)); d=ImageDraw.Draw(img)
    lh=int(sz*lead*1.18); y=cy-lh*len(M)//2
    for ln in M:
        tw=sum(w for *_,w in ln); x=cx-tw//2
        for txt,st,f,w in ln:
            col=GOLD if st.startswith('gold') else IVORY
            if st=='heart': _heart(d,x+int(sz*0.12),y+int(sz*0.42),int(sz*0.62),IVORY)
            else:
                base=y+int(sz*0.95)       # common baseline across fonts
                d.text((x,base),txt,font=f,fill=col+(255,),anchor='ls')
            x+=w
        y+=lh
    # soft shadow for legibility (deep navy), no hard boxes
    A=np.asarray(img)[...,3].astype(np.float32)
    sh=cv2.GaussianBlur(A,(0,0),9)*0.55+cv2.GaussianBlur(A,(0,0),3)*0.35
    sh=np.clip(sh,0,255)
    S=np.zeros((1920,1080,4),np.float32); S[...,:3]=NAVY; S[...,3]=sh
    T=np.asarray(img).astype(np.float32)
    a_t=T[...,3:]/255; a_s=S[...,3:]/255
    out_a=a_t+a_s*(1-a_t)
    out_c=(T[...,:3]*a_t+S[...,:3]*a_s*(1-a_t))/np.maximum(out_a,1e-6)
    res=np.dstack([out_c,out_a*255]).clip(0,255).astype(np.uint8)
    ys,xs=np.where(res[...,3]>2); y0,y1=ys.min(),ys.max()+1; x0,x1=xs.min(),xs.max()+1
    return Image.fromarray(res[y0:y1,x0:x1]),x0,y0

def item(lines,t0,t1,**kw):
    fin=kw.pop('fin',0.35); fout=kw.pop('fout',0.25); rise=kw.pop('rise',16)
    img,x,y=render_lines(lines,**kw); return Item(img,x,y,t0,t1,fin,fout,rise)

def gold_rule(cx,cy,w,t0,t1):
    img=Image.new('RGBA',(w+8,8),(0,0,0,0)); d=ImageDraw.Draw(img)
    d.line([(4,4),(w+4,4)],fill=GOLD+(230,),width=2)
    return Item(img,cx-w//2-4,cy,t0,t1,0.6,0.3,0)

def composite(frame,items,t):
    """frame: HxWx3 float32 0..1"""
    for it in items:
        al,dy=it.alpha(t)
        if al<=0: continue
        h,w=it.a.shape[:2]; y=it.y+dy; x=it.x
        reg=frame[y:y+h,x:x+w]; p=it.a[:reg.shape[0],:reg.shape[1]]
        a=p[...,3:]*al; reg[:]=reg*(1-a)+p[...,:3]*a
    return frame
