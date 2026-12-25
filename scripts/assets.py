"""PNG → WebP, meta.json, өрнек парағы, бұлыңғыр фон."""
import glob,os,json,sys
from PIL import Image,ImageDraw,ImageFilter
from concurrent.futures import ThreadPoolExecutor
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,P+'/blender'); import tex
os.makedirs(P+'/public/sc/fly',exist_ok=True)
im=Image.new('RGBA',(1840,1040),(0,0,0,0)); d=ImageDraw.Draw(im); c=(186,128,40,255)
d.rounded_rectangle([10,10,1830,1030],26,outline=c,width=8); d.rounded_rectangle([34,34,1806,1006],18,outline=c,width=3)
for i in range(15): tex.horn(d,130+i*113,110,84,c,9)
for x,y,s in ((920,540,420),(420,540,240),(1420,540,240)): tex.horn(d,x,y,s,c,int(s*.09))
im.save(P+'/public/sc/orn.png'); Image.open(P+'/blender/tex/gold_blue.png').resize((1480,160)).save(P+'/public/sc/band.png')
def conv(f):
    o=f[:-4]+'.webp'
    if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(f): Image.open(f).save(o,quality=90,method=2)
with ThreadPoolExecutor(3) as e: list(e.map(conv,glob.glob(P+'/public/ch/*/*.png')+glob.glob(P+'/public/sc/*/*.png')))
m={}
for d_ in sorted(glob.glob(P+'/public/ch/*')):
    fs=sorted(glob.glob(d_+'/*.webp'))
    if not fs: continue
    bb=[Image.open(f).getchannel('A').point(lambda v:255*(v>40)).getbbox() for f in fs[::3]]; w,h=Image.open(fs[0]).size
    m[os.path.basename(d_)]=dict(n=len(fs),w=w,h=h,foot=round(max(b[3] for b in bb)/h,3),top=round(min(b[1] for b in bb)/h,3))
json.dump(m,open(P+'/src/meta.json','w'),indent=0)
for p in 'ABC':
    f=f'{P}/public/sc/plate{p}/000.png'
    if os.path.exists(f):
        a=Image.open(f).convert('RGB'); a.save(f'{P}/public/sc/plate{p}.jpg',quality=94); a.filter(ImageFilter.GaussianBlur(5)).save(f'{P}/public/sc/plate{p}_b.jpg',quality=93)
print({k:(v['n'],v['foot'],v['top']) for k,v in m.items()})
