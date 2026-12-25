"""Ою-өрнек текстуралары (қошқар мүйіз)."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math, os
D=os.path.dirname(os.path.abspath(__file__)); T=D+'/tex/'; F=D+'/../public/fonts/'
def horn(d,cx,cy,s,col,w):
    for m in (-1,1):
        p=[]
        for i in range(60):
            t=i/59; a=-math.pi/2+t*math.pi*2.6; r=s*.36*(1-t*.78)
            p.append((cx+m*(s*.36+r*math.cos(math.pi+ (a+math.pi/2))),cy-s*.05-r*math.sin((a+math.pi/2))))
        p=[(cx,cy+s*.5)]+p
        d.line(p,fill=col,width=w,joint='curve')
        for x,y in p: d.ellipse([x-w/2,y-w/2,x+w/2,y+w/2],fill=col)
    d.polygon([(cx,cy-s*.62),(cx+s*.12,cy-s*.45),(cx,cy-s*.28),(cx-s*.12,cy-s*.45)],fill=col)
def band(name,bg,fg,n=8,w=2048,h=256):
    im=Image.new('RGB',(w,h),bg); d=ImageDraw.Draw(im); s=w/n
    for i in range(n): horn(d,s*(i+.5),h*.52,h*.62,fg,int(h*.075))
    d.rectangle([0,0,w,h*.06],fill=fg); d.rectangle([0,h*.94,w,h],fill=fg); im.save(T+name)
G=(236,178,62)
def cover(name,lines):
    W,H=1200,1560; im=Image.new('RGB',(W,H),(74,8,22)); m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m)
    for a,w in ((40,10),(66,4),(190,6)): d.rounded_rectangle([a,a,W-a,H-a],30,outline=255,width=w)
    for i in range(9): horn(d,190+i*(W-380)/8,130,84,255,9); 
    for i in range(9):
        x=190+i*(W-380)/8; t=Image.new('L',(120,120),0); horn(ImageDraw.Draw(t),60,62,84,255,9); m.paste(t.rotate(180),(int(x-60),H-190))
    for i in range(12):
        y=235+i*(H-470)/11
        t=Image.new('L',(120,120),0); horn(ImageDraw.Draw(t),60,62,84,255,9)
        m.paste(t.rotate(90),(70,int(y-60))); m.paste(t.rotate(-90),(W-190,int(y-60)))
    y=300 if len(lines)>4 else 390
    for s,sz,f in lines:
        ft=ImageFont.truetype(F+f,sz); 
        while d.textlength(s,ft)>W-440: sz-=2; ft=ImageFont.truetype(F+f,sz)
        d.text((W/2,y),s,font=ft,fill=255,anchor='mt'); y+=sz*1.22
    # қар ұлпасы
    cx,cy,R=W/2,H-430,120
    for k in range(6):
        a=k*math.pi/3
        d.line([(cx,cy),(cx+R*math.cos(a),cy+R*math.sin(a))],fill=255,width=9)
        for q in (.45,.72):
            for b in (-.9,.9): d.line([(cx+R*q*math.cos(a),cy+R*q*math.sin(a)),(cx+R*(q*math.cos(a)+.26*math.cos(a+b)),cy+R*(q*math.sin(a)+.26*math.sin(a+b)))],fill=255,width=7)
    m=m.filter(ImageFilter.GaussianBlur(1)); m.save(T+name.replace('.png','_m.png'))
    im.paste(Image.new('RGB',(W,H),G),(0,0),m); im.save(T+name)
def page(name,side):
    W,H=1200,1560; im=Image.new('RGB',(W,H),(250,238,208)); d=ImageDraw.Draw(im); c=(186,128,40)
    d.rounded_rectangle([60,60,W-60,H-60],24,outline=c,width=8); d.rounded_rectangle([84,84,W-84,H-84],16,outline=c,width=3)
    for x in (170,W-170): horn(d,x,190,110,c,11)
    if side:
        ft=ImageFont.truetype(F+'Kurale.ttf',120); d.text((W/2,330),'Ерте, ерте,',font=ft,fill=(110,40,30),anchor='mt'); d.text((W/2,480),'ертеде…',font=ft,fill=(110,40,30),anchor='mt')
        for i in range(5): horn(d,240+i*180,900,130,c,12)
        for i in range(4): horn(d,330+i*180,1110,130,(170,60,50),12)
        for i in range(5): horn(d,240+i*180,1320,130,c,12)
    im.save(T+name)
if __name__=='__main__':
    band('gold_blue.png',(28,96,150),G); band('gold_white.png',(240,244,250),(40,130,190)); band('gold_red.png',(150,22,34),G); band('dark_gold.png',(214,150,44),(120,66,10))
    band('gold_purple.png',(70,30,110),G); band('white_brown.png',(245,240,228),(120,60,30))
    t=[('Қарша қыз',190,'Lobster.ttf'),('және жеті',130,'Lobster.ttf'),('ергежейлі',190,'Lobster.ttf')]
    cover('cover1.png',t); cover('cover2.png',t+[('',30,'Kurale.ttf'),('Ертегі жалғасады…',110,'Kurale.ttf')])
    page('pageL.png',0); page('pageR.png',1)
