import sys,subprocess as sp,numpy as np,cv2,functools
from PIL import Image,ImageDraw,ImageFont
from cues import *
cv2.setNumThreads(1)
W,H=1080,1920
NAVY=(16,28,48);GOLD=(214,181,122);BEIGE=(245,239,230);WHITE=(255,255,255)
ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
eo=lambda x:1-(1-np.clip(x,0,1))**3.2
@functools.lru_cache(None)
def font(k,size,wt):
    f=ImageFont.truetype({'s':'fonts/Montserrat.ttf','i':'fonts/PlayfairDisplay-Italic.ttf'}[k],size);f.set_variation_by_axes([wt]);return f
def width(txt,f,tr):return sum(f.getlength(c) for c in txt)+tr*(len(txt)-1)
@functools.lru_cache(256)
def glyphs(txt,k,size,wt,tr,col,shadow):
    "premultiplied float RGBA with tracking + soft shadow; returns (img, pad)"
    f=font(k,size,wt);P=60;w=int(width(txt,f,tr))+2*P;h=int(size*1.5)+2*P
    im=Image.new('L',(w,h));d=ImageDraw.Draw(im);x=P
    if tr==0:d.text((P,P+size*1.1),txt,font=f,fill=255,anchor='ls')
    else:
        for c in txt:d.text((x,P+size*1.1),c,font=f,fill=255,anchor='ls');x+=f.getlength(c)+tr
    a=np.asarray(im,np.float32)/255
    sh=cv2.GaussianBlur(a,(0,0),14)*shadow
    A=a+sh*(1-a);rgb=np.array(col,np.float32)/255*a[...,None]
    return np.dstack([rgb,A]),P
def blit(fr,img,x,y,op=1.,sc=1.,mask=None,clip=None):
    "x,y = top-left for sc=1, scaled around its centre, subpixel"
    if op<=.003:return
    h,w=img.shape[:2];cx,cy=x+w/2,y+h/2;x0,y0=cx-w*sc/2,cy-h*sc/2
    X0,Y0=max(0,int(np.floor(x0))),max(0,int(np.floor(y0)));X1,Y1=min(W,int(x0+w*sc)+2),min(H,int(y0+h*sc)+2)
    if clip:Y0=max(Y0,int(clip[0]));Y1=min(Y1,int(clip[1]))
    if X1<=X0 or Y1<=Y0:return
    M=np.float32([[sc,0,x0-X0],[0,sc,y0-Y0]])
    g=cv2.warpAffine(img,M,(X1-X0,Y1-Y0),flags=cv2.INTER_LINEAR)*op
    if mask is not None:g=g*mask[Y0:Y1,X0:X1,None]
    r=fr[Y0:Y1,X0:X1];r*=1-g[...,3:];r+=g[...,:3]
# ---- text events: (text,font,size,weight,tracking,colour,cx|None,left,baseline,t0,t1,anim,layer)
E=[]
def add(txt,base,t0,t1,k='s',size=90,wt=800,tr=0,col=WHITE,cx=540,left=None,anim='rise',layer='front',sh=.55,op=1.):
    if width(txt,font(k,size,wt),tr)>880 and layer=='front':print('WIDE',txt,width(txt,font(k,size,wt),tr))
    E.append(dict(txt=txt,base=base,t0=t0-.06,t1=t1,k=k,size=size,wt=wt,tr=tr,col=col,cx=cx,left=left,anim=anim,layer=layer,sh=sh,op=op))
c=C;S=START
# A hook
a1=c['bastadym']+1.25
add('Өзімді көрсетуді',1165,-.25,a1,'i',88,500,0,BEIGE)
add('НЕГЕ СОНША',1290,c['nege'],a1,size=112)
add('КЕШ',1290+172,c['kesh'],a1,size=190,wt=900,tr=8,col=GOLD,anim='impact',cx=540)
add('бастадым?',1290+172+92,c['bastadym'],a1,'i',74,500,0,BEIGE)
# B-D checklist
L1=S['E']-.05
ROWS=[('ЖҰМЫСТАРЫМ',c['zhumys'],1185,'work'),('ИДЕЯМ',c['ideya'],1315,'idea'),('НӘТИЖЕЛЕРІМ',c['natizhe'],1445,'chart')]
for t,t0,y,_ in ROWS:add(t,y,t0,L1,size=68,wt=800,left=230,anim='mask')
# E perfect
add('бірақ…',1250,c['birak'],c['bari']+.05,'i',104,500,0,BEIGE,anim='fade')
e1=S['F']-.05
add('МІНСІЗ',476,c['minsiz'],e1,size=226,wt=900,tr=6,col=GOLD,anim='scale',layer='behind',sh=.25)
add('бәрі',1250,c['bari'],c['bolganda']-.1,'i',104,500,0,BEIGE)
add('БОЛҒАНДА',1260,c['bolganda'],e1,size=100)
add('бастаймын…',1372,c['bastaimyn'],e1,'i',88,500,0,BEIGE)
# F waiting
f1=S['G']-.02
add('шын мәнінде',1180,c['shyn'],f1,'i',78,500,0,BEIGE)
add('МІНСІЗ ДАЙЫНДЫҚТЫ',1290,c['minsiz2'],f1,size=66)
add('КҮТІП ЖҮРГЕНДЕ…',1400,c['kutip'],f1,size=74,col=GOLD,anim='track')
# G inside
g1=S['H']-.10
add('бөлісетін',1180,c['bolisetin'],g1,'i',78,500,0,BEIGE,anim='fade')
add('БІЛІМІМ',1300,c['bilimim'],g1,size=118,col=GOLD,anim='scale')
add('ішімде қалып қояды…',1410,c['ishimde'],g1,'i',86,500,0,WHITE,anim='slow')
# H-J turn
h1=c['bilimimdi']-.12
add('сондықтан',1260,c['sond'],h1,'i',104,500,0,BEIGE)
add('БИЫЛ',478,c['biyl'],S['I']-.03,size=252,wt=900,tr=20,col=GOLD,anim='scale',layer='behind',sh=.25)
i1=S['J']-.03
add('БІЛІМІМДІ ДЕ',1265,c['bilimimdi'],i1,size=96,anim='mask')
add('НӘТИЖЕЛЕРІММЕН ДЕ',1360,c['natizhemen'],i1,size=67,anim='mask')
j1=S['K']-.03
add('БӨЛІСЕМІН',1300,c['bolisemin'],j1,size=130,wt=900,tr=0,col=GOLD,anim='impact')
add('деп шештім.',1410,c['dep'],j1,'i',84,500,0,BEIGE)
# K invite
k1=S['L']-.03
add('сіз де бастағыңыз келсе,',1190,c['eger']+.3,k1,'i',72,500,0,BEIGE)
add('БІРГЕ БОЛАЙЫҚ',1320,c['birge'],k1,size=90,wt=900,col=GOLD,anim='scale')
# L CTA
add('Білімім мен нәтижелерімді бөлісемін',1120,S['L']+.1,99,'i',48,500,0,BEIGE,anim='fade')
add('ARAI MANASQYZY',1400,c['zhazylyp']+.45,99,size=44,wt=600,tr=13,col=BEIGE,anim='fade')
CT=c['parak']
def draw_text(fr,t,layer,mask=None):
    for e in E:
        if e['layer']!=layer or t<e['t0'] or t>e['t1']+.01:continue
        u=t-e['t0'];op=1;dy=0;sc=1;clip=None;tr=e['tr'];an=e['anim']
        out=ss((e['t1']-t)/.16)
        if an=='rise':p=eo(u/.42);op=ss(u/.22);dy=34*(1-p)
        elif an=='mask':
            p=eo(u/.5);dy=e['size']*1.05*(1-p);clip=(e['base']-e['size']*1.0,e['base']+e['size']*.32)
        elif an=='impact':p=eo(u/.28);sc=1.13-.13*p+.012*min(u,2);op=ss(u/.10)
        elif an=='scale':p=eo(u/.65);sc=.93+.07*p+.012*min(u,3);op=ss(u/.35)
        elif an=='fade':op=ss(u/.45)
        elif an=='slow':op=ss(u/.95);dy=12*(1-eo(u/1.3))
        elif an=='track':op=ss(u/.35);sc=1
        if an=='track':                      # letters drift apart = waiting
            f=font(e['k'],e['size'],e['wt']);tx=7*(1-np.exp(-u/1.1));x=e['cx']-width(e['txt'],f,tx)/2
            for ch in e['txt']:
                if ch!=' ':
                    g,P=glyphs(ch,e['k'],e['size'],e['wt'],0,e['col'],e['sh']);blit(fr,g,x-P,e['base']-e['size']*1.1-P,op*out)
                x+=f.getlength(ch)+tx
            continue
        g,P=glyphs(e['txt'],e['k'],e['size'],e['wt'],tr,e['col'],e['sh'])
        x=(e['left'] if e['left'] is not None else e['cx']-(g.shape[1]-2*P)/2)-P;y=e['base']-e['size']*1.1-P
        blit(fr,g,x,y+dy,op*out*e['op'],sc,mask,clip)
# ---- vector elements drawn 2x supersampled
def vec(fr,box,fn,op=1.):
    x0,y0,x1,y1=box;z=2;im=Image.new('RGBA',((x1-x0)*z,(y1-y0)*z),(0,0,0,0));fn(ImageDraw.Draw(im),z)
    g=np.asarray(im.resize((x1-x0,y1-y0),Image.LANCZOS),np.float32)/255;a=g[...,3:]*op;r=fr[y0:y1,x0:x1];r*=1-a;r+=g[...,:3]*a
def stroke(d,z,pts,p,col,w):
    "draw first fraction p of a polyline"
    P=np.array(pts,float)*z;sg=np.hypot(*np.diff(P,axis=0).T);left=sg.sum()*p
    for a,b,l in zip(P[:-1],P[1:],sg):
        if left<=0:break
        q=a+(b-a)*min(1,left/max(l,1e-6));d.line([*a,*q],fill=col,width=int(w*z))
        for c0 in(a,q):d.ellipse([c0[0]-w*z/2,c0[1]-w*z/2,c0[0]+w*z/2,c0[1]+w*z/2],fill=col)
        left-=l
arc=lambda cx,cy,r,a,b,n=28:[(cx+r*np.cos(u),cy+r*np.sin(u)) for u in np.radians(np.linspace(a,b,n))]
ICON={'work':[[(14,14),(62,14),(62,46),(14,46),(14,14)],[(4,58),(72,58)]],
 'idea':[arc(38,30,21,125,415),[(28,56),(48,56)],[(31,66),(45,66)]],
 'chart':[[(8,64),(70,64)],[(10,50),(27,34),(42,43),(66,12)],[(52,12),(66,12),(66,26)]]}
def extras(fr,t):
    g=GOLD+(255,)
    for txt,t0,y,ic in ROWS:
        u=t-t0+.06
        if u<0 or t>L1:continue
        o=float(ss((L1-t)/.16))
        vec(fr,(120,y-68,200,y+12),lambda d,z:[stroke(d,z,p,eo(u/.55),g,4.5) for p in ICON[ic]],o)
        vec(fr,(890,y-62,960,y+8),lambda d,z:stroke(d,z,[(12,38),(28,54),(58,18)],eo((u-.28)/.3),g,7),o)
    u=t-c['bolganda']
    if 0<u and t<e1:                          # the bar that never reaches the end
        p=.9*(1-(1-min(1,u/(c['deitin']-c['bolganda'])))**1.7)
        def f(d,z):
            d.rounded_rectangle([0,4*z,760*z,10*z],3*z,fill=BEIGE+(70,));d.rounded_rectangle([0,4*z,(8+752*p)*z,10*z],3*z,fill=g)
        vec(fr,(160,1448,920,1462),f,float(ss(u/.2)*ss((e1-t)/.16)))
    u=t-CT+.06
    if u>0:
        p=eo(u/.55);pw=int(820*(.9+.1*p));pr=np.exp(-((t-c['zhazylyp']-.18)/.13)**2)*.03
        pw=int(pw*(1-pr));ph=int(128*(1-pr));x0=540-pw//2;y0=1252-ph//2
        vec(fr,(x0,y0,x0+pw,y0+ph),lambda d,z:d.rounded_rectangle([0,0,pw*z-1,ph*z-1],ph*z//2,fill=g),float(ss(u/.3)))
        im,P=glyphs('Парақшаға жазылыңыз','s',58,800,0,NAVY,0);blit(fr,im,540-im.shape[1]/2,1252+21-58*1.1-P,float(ss((u-.1)/.3)),1-pr)
# ---- camera: (zoom start, zoom end, focus-x) per segment; crops stay in 100-115 %
CAM=dict(A=(1.0,1.07),B=(1.10,1.11),C=(1.10,1.11),D=(1.11,1.12),E=(1.0,1.05),F=(1.09,1.12),G=(1.04,1.14),H=(1.0,1.05),I=(1.05,1.07),J=(1.13,1.15),K=(1.03,1.07),L=(1.0,1.03))
LIT=dict(A=.72,B=.72,C=.72,D=.72,E=.62,F=.50,G=.44,H=.74,I=.82,J=.86,K=.86,L=.80)   # background exposure follows the story
def seg(f):
    for n,a,b,t in EDL:
        if f<t+b-a:return n,a+f-t,(f-t)/(b-a),t
    n,a,b,t=EDL[-1];return n,b-1,1+(f-t-(b-a))/(b-a),t
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
low=ss((yy-960)/420)[...,None]*.80                                       # navy gradient under typography
vig=(1-.30*np.clip(np.hypot((xx-520)/900,(yy-820)/1250),0,1.2)**2.2)[...,None].astype(np.float32)
navy=np.array(NAVY,np.float32)/255
def curve(x,con):return x+con*(x-.45)*x*(1-x)*4*.5
def grade(x):
    x=x*np.array([1.015,.99,1.0],np.float32)                          # remove green cast
    l=(x@np.array([.2126,.7152,.0722],np.float32))[...,None]
    blue=np.clip((x[...,2:]-x[...,:1])*3,0,1);x=l+(x-l)*(1.04-.30*blue)  # calmer T-shirt, skin untouched
    x=x*(1-.10*blue);return curve(x,.22)
def main(a,b,out,shots=None):
    fs=list(range(a,b)) if shots is None else shots
    if shots is None:
        enc=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','60','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv420p',out],stdin=sp.PIPE)
    dec=None;want=None
    def opn(s):
        return [sp.Popen(['ffmpeg','-v','error','-ss',f'{max(0,s/60-.004):.5f}','-i',n,'-f','rawvideo','-pix_fmt',p,'-'],stdout=sp.PIPE) for n,p in(('src60.mp4','rgb24'),('matte.mkv','gray'))]
    last=None
    for f in fs:
        n,sf_,p,t0=seg(f);t=f/FPS
        if sf_!=last:
            if sf_!=want:
                if dec:[d.kill() for d in dec]
                dec=opn(sf_)
            im=np.frombuffer(dec[0].stdout.read(720*1280*3),np.uint8).reshape(1280,720,3);mt=np.frombuffer(dec[1].stdout.read(720*1280),np.uint8).reshape(1280,720)
            last=sf_;want=sf_+1
        z0,z1=CAM[n];z=z0+(z1-z0)*float(ss(min(p,1)) if n in 'AGHEL' else min(p,1))
        if n=='C':z=1.11+.0*p
        s=1.5*z;fx,fy=338,455                                        # anchor on the face
        ty=fy*1.5+15*(z-1)*10+(92 if n in 'EH' else 0)
        M=np.float32([[s,0,np.clip(507-fx*s,W-720*s,0)],[0,s,np.clip(ty-fy*s,H-1280*s,100 if n in 'EH' else 0)]])
        fg=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)/255
        al=cv2.warpAffine(mt,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)/255
        al=np.clip((al-.12)/.82,0,1)
        # background: matte-aware blur so hair/skin never bleeds into the wall
        q=cv2.resize(im,(180,320),interpolation=cv2.INTER_AREA).astype(np.float32)/255
        w=cv2.resize((mt<8).astype(np.float32),(180,320),interpolation=cv2.INTER_AREA);w=cv2.erode(w,np.ones((3,3)))
        num=cv2.GaussianBlur(q*w[...,None],(0,0),3.5);de=cv2.GaussianBlur(w,(0,0),3.5)
        n2=cv2.GaussianBlur(q*w[...,None],(0,0),30);d2=cv2.GaussianBlur(w,(0,0),30)
        k=np.clip(de*4,0,1)[...,None];bgq=num/(de[...,None]+1e-4)*k+n2/(d2[...,None]+1e-4)*(1-k)
        Mq=M.copy();Mq[:,:2]*=4
        bg=cv2.warpAffine(bgq,Mq,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        prev=LIT[chr(max(65,ord(n)-1))];lit=prev+(LIT[n]-prev)*float(ss((t-t0/FPS)/.7))
        if n=='G':lit-=.16*float(ss((t-c['ishimde'])/1.0))
        lum=bg@np.array([.3,.59,.11],np.float32);lum=(lum/(1+.35*lum))[...,None]    # tame wall glare
        cool=float(np.clip((.62-lit)/.3,0,1))
        tint=np.array([1.12,.98,.80],np.float32)*(1-cool)+np.array([.62,.80,1.10],np.float32)*cool
        bg=lum*tint*lit*vig+navy*.10
        A=al[...,None];y=grade(fg)
        fr=bg.astype(np.float32).copy()
        draw_text(fr,t,'behind')
        dim=1-.16*float(ss((t-c['ishimde'])/1.0)) if n=='G' else 1.
        # edge spill: blend subject's rim toward the new backdrop brightness
        rim=(4*al*(1-al))[...,None]*.45
        fr=fr*(1-A)+y*dim*A*(1-rim)+bg*A*rim
        kk=low*(.85 if n!='L' else 1.05);fr=fr*(1-kk)+navy*.55*kk
        draw_text(fr,t,'front');extras(fr,t)
        if t>DUR-.35:fr=fr*float(1-.0*(t-DUR+.35))
        o=np.clip(fr*255+np.random.default_rng(f).uniform(-.5,.5,(H,W,1)).astype(np.float32)+.5,0,255).astype(np.uint8)
        if shots is None:enc.stdin.write(o.tobytes())
        else:cv2.imwrite(f'shots/{f:04d}.jpg',cv2.resize(o,(540,960),interpolation=cv2.INTER_AREA)[...,::-1] if len(shots)>1 else o[...,::-1])
    if dec:[d.kill() for d in dec]
    if shots is None:enc.stdin.close();enc.wait()
if __name__=='__main__':
    if sys.argv[1]=='shots':main(0,0,'',[int(float(x)*60) for x in sys.argv[2].split(',')])
    else:
        k,K=int(sys.argv[1]),int(sys.argv[2]);main(NF*k//K,NF*(k+1)//K,f'part{k}.mp4')
