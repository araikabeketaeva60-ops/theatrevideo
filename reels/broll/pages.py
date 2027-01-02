"""Draws the notebook page textures (ruled ivory paper + handwriting)."""
import sys, random, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
out, fdir = sys.argv[1], sys.argv[2]
S=200; W,H=int(14.8*S),int(21*S)
fonts=[]
for sub in ("cyrillic-ext","cyrillic","latin"):
    f=TTFont(f"{fdir}/caveat-{sub}-500-normal.woff2"); f.flavor=None
    p=f"{out}/cav-{sub}.ttf"; f.save(p); fonts.append((set(f.getBestCmap()),p))
def write(d,x,y,t,size,ink,rnd):
    for ch in t:
        if ch==" ": x+=size*.28; continue
        p=next(p for cm,p in fonts if ord(ch) in cm)
        f=ImageFont.truetype(p,int(size*rnd.uniform(.97,1.03)))
        d.text((x,y+rnd.uniform(-5,5)),ch,font=f,fill=ink,anchor="ls"); x+=f.getlength(ch)
    return x
def page(name,lines,checks):
    rnd=random.Random(name)
    im=Image.new("RGB",(W,H),(238,228,208)); d=ImageDraw.Draw(im)
    y=int(2.6*S)
    while y<H-S: d.line((0,y,W,y),fill=(206,199,184),width=4); y+=int(.9*S)
    ink=Image.new("L",(W,H),0); k=ImageDraw.Draw(ink)
    for row,t in lines:
        yy=int((2.6+.9*row)*S)-14; x=int(2.0*S)
        if checks and row>=2:
            a=int(.52*S); j=lambda:rnd.randint(-7,7)
            q=[(x+j(),yy-a+j()),(x+a+j(),yy-a+j()),(x+a+j(),yy+j()),(x+j(),yy+j())]
            k.line(q+[q[0],q[1]],fill=225,width=9,joint="curve"); x+=int(1.0*S)
        write(k,x,yy,t,215 if not(checks and row==0) else 260,235,rnd)
    ink=ink.filter(ImageFilter.GaussianBlur(1.6))
    im.paste((26,33,58),(0,0),ink); im.save(f"{out}/{name}.png")
page("list",[(0,"Бастау керек істер"),(2,"кітап жазу"),(4,"курсқа тіркелу"),(6,"ағылшын тілі"),(8,"жаңа жоба"),(10,"өз ісімді ашу")],True)
page("left",[(1,"Ертең бастаймын..."),(3,"Дүйсенбіден бастап"),(4,"міндетті түрде")],False)
page("blank",[],False)
