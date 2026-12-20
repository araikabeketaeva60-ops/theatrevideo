# Procedural burgundy velvet curtain backdrop (1080x1920) -> public/curtain.png
import numpy as np
from PIL import Image
W,H=1080,1920
rng=np.random.default_rng(7)
x=np.arange(W)[None,:].astype(np.float32); y=np.arange(H)[:,None].astype(np.float32)
# folds: height field, lit by a soft key light from above-left
h=np.zeros((H,W),np.float32)
for f,a in [(1/115,1.0),(1/61,0.35),(1/240,0.8),(1/33,0.08)]:
    p=rng.uniform(0,6.28)
    h+=a*np.sin(2*np.pi*f*(x+26*np.sin(y/520+p)+ (y/H)**2*30*np.sin(p))+p)
dx=np.gradient(h,axis=1)*60
lam=np.clip(0.55+0.45*np.tanh(-dx*1.2),0,1)
cav=(h-h.min())/(h.max()-h.min())
shade=lam*(0.45+0.55*cav)
sheen=np.clip((lam-0.82)/0.18,0,1)**2*cav
vy=0.35+0.65*np.sin(np.clip((y+200)/(H+200),0,1)*np.pi)**0.7
base=np.array([0x10,0x03,0x06],np.float32)/255
mid=np.array([0x5c,0x0d,0x1c],np.float32)/255
hi=np.array([0x8c,0x1a,0x26],np.float32)/255
img=base*(1-shade[...,None])+mid*shade[...,None]
img=img+(hi-mid)*sheen[...,None]
img*=vy[...,None]
n=rng.normal(0,0.008,(H,W,1)).astype(np.float32)
img=np.clip(img+n,0,1)
Image.fromarray((img*255).astype(np.uint8)).save("public/curtain.png")
print("ok")
