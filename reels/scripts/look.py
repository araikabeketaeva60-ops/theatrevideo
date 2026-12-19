"""Natural beauty retouch (landmark-guided, temporally stable) + warm cinematic grade."""
import numpy as np, cv2

OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
EYE_L=[263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466]
EYE_R=[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246]
LOW_L=[263,249,390,373,374,380,381,382,362]
LOW_R=[33,7,163,144,145,153,154,155,133]
BROW_L=[276,283,282,295,285,300,293,334,296,336]
BROW_R=[46,53,52,65,55,70,63,105,66,107]
LIP_O=[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185]
LIP_I=[78,95,88,178,87,14,317,402,318,324,308,415,310,311,312,13,82,81,80,191]
NOSTRIL=[98,97,2,326,327,294,278,344,440,275,4,45,220,115,48,64]

def _poly(m, pts, val=1.0):
    cv2.fillPoly(m, [np.round(pts).astype(np.int32)], val, lineType=cv2.LINE_AA)

def _blur(m, s):
    s=max(s,0.5); k=int(s*3)*2+1
    return cv2.GaussianBlur(m,(k,k),s)

def retouch(img, lm, strength=1.0):
    """img: HxWx3 uint8 RGB. lm: 478x2 smoothed landmarks (pixel coords)."""
    H,W=img.shape[:2]
    fw=float(np.linalg.norm(lm[454]-lm[234]))
    x0,y0=np.floor(lm[OVAL].min(0)-fw*0.25).astype(int); x1,y1=np.ceil(lm[OVAL].max(0)+fw*0.25).astype(int)
    x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,W),min(y1,H)
    crop=img[y0:y1,x0:x1].astype(np.float32)/255.0
    P=lm-np.array([x0,y0],np.float32)
    h,w=crop.shape[:2]
    z=lambda: np.zeros((h,w),np.float32)
    # --- masks
    oval=z(); _poly(oval,P[OVAL])
    prot=z()
    for idx in (EYE_L,EYE_R): _poly(prot,P[idx])
    for idx in (BROW_L,BROW_R,LIP_O): _poly(prot,P[idx])
    prot=cv2.dilate(prot,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(fw*0.06)|1,)*2))
    # skin-tone likelihood protects hair / scarf at oval edge
    ycc=cv2.cvtColor((crop*255).astype(np.uint8),cv2.COLOR_RGB2YCrCb).astype(np.float32)
    cr=ycc[...,1]; skinp=np.clip((cr-133)/10,0,1)*np.clip((ycc[...,0]-45)/30,0,1)
    oval=cv2.erode(oval,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(fw*0.04)|1,)*2))
    skin=_blur(np.clip(oval-prot,0,1),fw*0.03)*_blur(skinp,fw*0.01)
    # --- 1. frequency-separation smoothing: even tone, keep pore texture
    c8=(crop*255).astype(np.uint8)
    base=cv2.bilateralFilter(c8,0,22,fw*0.022).astype(np.float32)/255
    base=cv2.bilateralFilter((base*255).astype(np.uint8),0,14,fw*0.012).astype(np.float32)/255
    tex=crop-_blur(crop,fw*0.005)
    sm=base+0.75*tex
    out=crop+(sm-crop)*(skin*0.62*strength)[...,None]
    # --- Lab adjustments
    lab=cv2.cvtColor(np.clip(out,0,1),cv2.COLOR_RGB2LAB)
    L,a,b=lab[...,0],lab[...,1],lab[...,2]
    # 2. redness / blemish softening (local a* excess)
    aloc=_blur(a,fw*0.07)
    a-= np.clip(a-aloc-0.8,0,None)*0.8*skin*strength
    aloc2=_blur(a,fw*0.16)                      # larger temporary red patches
    a-= np.clip(a-aloc2-1.5,0,None)*0.45*skin*strength
    # 3. under-eye darkness
    ue=z()
    for low in (LOW_L,LOW_R):
        q=P[low]; ew=np.linalg.norm(q[0]-q[-1])
        _poly(ue,np.vstack([q,(q+[0,ew*0.42])[::-1]]))
    ue=_blur(ue,fw*0.035)*(1-_blur(prot,fw*0.01)*0.7)
    Lloc=_blur(L,fw*0.10)
    L+= (np.clip(Lloc-L,0,None)*0.55+2.2)*ue*strength
    b+= 1.2*ue*strength; a-=0.4*ue*strength
    # 4. soften harsh facial shadows + gentle frontal glow
    Lbig=_blur(L,fw*0.13)
    L+= np.clip(Lbig-L,0,None)*0.22*skin*strength
    glow=_blur(oval,fw*0.18)
    L+= 2.0*glow*strength
    # 5. lips: very light natural rosy tint (outer minus inner mouth)
    lip=z(); _poly(lip,P[LIP_O]); inner=z(); _poly(inner,P[LIP_I]); lip=_blur(np.clip(lip-inner,0,1),fw*0.008)
    a+= 3.2*lip*strength; L-=0.6*lip*strength; b+=0.4*lip*strength
    # 6. eye area definition (micro-contrast only, no geometry change)
    em=z(); _poly(em,P[EYE_L]); _poly(em,P[EYE_R])
    em=_blur(cv2.dilate(em,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(fw*0.05)|1,)*2)),fw*0.015)
    L+= (L-_blur(L,1.3))*0.45*em*strength
    lab=np.dstack([np.clip(L,0,100),a,b])
    out=cv2.cvtColor(lab,cv2.COLOR_LAB2RGB)
    res=img.copy()
    res[y0:y1,x0:x1]=np.clip(out*255+0.5,0,255).astype(np.uint8)
    return res

# ---------------- grade ----------------
# soft-contrast filmic curve: lifted blacks, gentle mid contrast, highlight roll-off
_X=[0,0.08,0.22,0.45,0.65,0.82,0.93,1.0]
_Y=[0.035,0.085,0.205,0.445,0.655,0.805,0.880,0.920]
LUT=np.interp(np.linspace(0,1,1024),_X,_Y)
LUT=np.convolve(np.pad(LUT,40,mode='edge'),np.hanning(61)/np.hanning(61).sum(),'same')[40:-40].astype(np.float32)

def grade(img):
    f=img.astype(np.float32)/255.0
    # white balance: tame magenta/pink cast toward creamy beige
    f*=np.array([0.985,1.0,0.972],np.float32)
    f=np.clip(f,0,1)
    f=LUT[(f*1023).astype(np.int32)]
    Y=(f@np.array([0.2126,0.7152,0.0722],np.float32))[...,None]
    # muted saturation
    f=Y+(f-Y)*0.90
    # split toning: soft brown shadows, warm ivory highlights
    sh=np.clip(1-Y/0.45,0,1)**1.5; hl=np.clip((Y-0.55)/0.45,0,1)
    f+=sh*np.array([0.016,0.006,-0.010],np.float32)
    f+=np.array([0.006,0.002,-0.004],np.float32)*np.clip(1-abs(Y-0.5)*2,0,1)
    f+=hl*np.array([0.010,0.004,-0.016],np.float32)
    return np.clip(f*255+0.5,0,255).astype(np.uint8)
