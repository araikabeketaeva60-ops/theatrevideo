import sys,math; sys.path.insert(0,sys.argv[1]); from lib import *
OUT=sys.argv[2]
def chest(P,W,D,H,rim,rise,base,leg,lid_full,wood,metal=(.42,.29,.12)):
    """front faces -Y"""
    f=lambda k,r=.55: mat(P+k,rough=r,tex=P+k+".jpg")
    w,d=W/2,D/2; z0=leg; z1=leg+H; g=.012; z2=z1+g+rim
    dark=mat("dark",(.02,.012,.008),.9); br=mat("brass",metal,.38,.9); wd=mat(P+"woodc",wood,.6)
    quad("front",(-w,-d,z0),(w,-d,z0),(w,-d,z1),(-w,-d,z1),f("_front"))
    quad("back",(w,d,z0),(-w,d,z0),(-w,d,z1),(w,d,z1),f("_front"))
    quad("L",(-w,d,z0),(-w,-d,z0),(-w,-d,z1),(-w,d,z1),f("_side"))
    quad("R",(w,-d,z0),(w,d,z0),(w,d,z1),(w,-d,z1),f("_side"),((1,0),(0,0),(0,1),(1,1)))
    quad("bot",(-w,d,z0),(w,d,z0),(w,-d,z0),(-w,-d,z0),dark)
    box("seam",(0,0,z1+g/2),(W-.02,D-.02,g),dark)
    e=.008;we,de=w+e,d+e;za=z1+g
    quad("rf",(-we,-de,za),(we,-de,za),(we,-de,z2),(-we,-de,z2),f("_rim"))
    quad("rb",(we,de,za),(-we,de,za),(-we,de,z2),(we,de,z2),f("_rim"))
    quad("rl",(-we,de,za),(-we,-de,za),(-we,-de,z2),(-we,de,z2),f("_siderim"))
    quad("rr",(we,-de,za),(we,de,za),(we,de,z2),(we,-de,z2),f("_siderim"))
    quad("ru",(-we,de,za),(we,de,za),(we,-de,za),(-we,-de,za),dark)
    # lid
    N=28; prof=[(-de*math.cos(math.pi*i/N),z2+rise*math.sin(math.pi*i/N)**(1 if lid_full else .8)) for i in range(N+1)]
    vs=[];fs=[];uv=[]
    for y,z in prof: vs+=[(-we,y,z),(we,y,z)]
    for i in range(N):
        fs.append((2*i,2*i+1,2*i+3,2*i+2))
        if lid_full: a,b=[1-abs(1-2*t/N) for t in(i,i+1)]
        else: a,b=i/N,(i+1)/N
        uv.append([(0,a),(1,a),(1,b),(0,b)])
    mesh("lid",vs,fs,f("_lid" if lid_full else "_top"),uv,True)
    for s in(-1,1):
        vs=[(s*we,y,z) for y,z in prof]; idx=list(range(N+1)); 
        if s<0: idx=idx[::-1]
        U=lambda y,z:((1 if s<0 else 1)*( .5-y/(2*de) if s<0 else .5-y/(2*de)), (z-z2)/rise)
        mesh("end",vs,[idx],f("_end" if lid_full else "_side"),[[U(*prof[i]) for i in idx]])
        # end band
        tube("eb",[(s*we,y,z) for y,z in prof],.012,br if lid_full else wd,res=2)
    return w,d,z0,z1,z2,br,wd,dark
def feet(w,d,leg,m,ln,th=.05,mm=None):
    # curved bracket feet on both faces
    def bracket(o,ux,uy,L):
        pts=[(0,0),(.13,0),(.145,.35),(.2,.6),(.32,.8),(.46,.9),(.5,1),(0,1)]
        n=len(pts); nx,ny=-uy,ux
        vs=[(o[0]+ux*a*L-0*nx,o[1]+uy*a*L,b*leg) for a,b in pts]+[(o[0]+ux*a*L+nx*th,o[1]+uy*a*L+ny*th,b*leg) for a,b in pts]
        fs=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
        o=mesh("foot",vs,fs,m); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
    for sx in(-1,1):
        for sy in(-1,1):
            c=(sx*w,sy*d)
            for (ux,uy,L) in((-sx,0,ln),(0,-sy,ln*.8)):
                if uy: c=(sx*(w-.003),sy*(d-.004))
                nx,ny=-uy,ux
                inward=(nx*(-sx)+ny*(-sy))>0
                if inward: bracket(c,ux,uy,L)
                else: bracket((c[0]-nx*th,c[1]-ny*th),ux,uy,L)
def corners(w,d,zs,h,m,rm,L=.09,t=.012):
    for sx in(-1,1):
        for sy in(-1,1):
            for z in zs:
                box("cm",(sx*(w-L/2+t),sy*(d+t/2),z),(L,t,h),m,.004); box("cm",(sx*(w+t/2),sy*(d-L/2+t),z),(t,L,h),m,.004)
                for k in(-.3,.3):
                    for (x,y) in((sx*(w-L*.45),sy*(d+t)),(sx*(w+t),sy*(d-L*.45))):
                        o=lathe("rv",[(.0001,.011),(.007,.009),(.011,0)],rm,10); o.location=(x,y,z+k*h)
                        o.rotation_euler=(math.pi/2*(1 if y==sy*(d+t) and sy<0 else -1),0,0) if y==sy*(d+t) else (0,math.pi/2*sx,0)
def ringpull(x,y,z,R,m): ring("pull",(x,y,z),R,.011,m,"Y",32)
# ---- Sandugash
reset()
w,d,z0,z1,z2,br,wd,dark=chest("s",1.6,.92,.74,.1,.36,0,.17,True,(.09,.016,.007))
box("base",(0,0,z0+.0),(1.62,.94,.035),wd,.006); feet(w,d,z0,wd,.42)
corners(w,d,[z0-.03,z1-.09,],.19,br,br); 
lk=mat("s_lock",rough=.35,metal=.5,tex="s_lock.jpg")
O=[(.5,1),(.68,.93),(.88,.82),(.99,.68),(.97,.5),(.93,.3),(.78,.12),(.5,.02),(.22,.12),(.07,.3),(.03,.5),(.01,.68),(.12,.82),(.32,.93)]
LW,LH=.285,.40; zc=z1-.235
pts=[((u-.5)*LW,-d-.026,zc+v*LH) for u,v in O]; n=len(pts)
mesh("lock",pts+[(x,-d,z) for x,y,z in pts],[tuple(range(n))[::-1]]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],lk,[[O[i] for i in range(n)][::-1]]+[[O[i],O[(i+1)%n],O[(i+1)%n],O[i]] for i in range(n)])
ringpull(.01,-d-.045,z1-.17,.05,br)
export(OUT+"/sandugash.glb")
# ---- Kebezhe
reset()
w,d,z0,z1,z2,br,wd,dark=chest("k",1.7,.95,.78,.13,.13,0,.24,False,(.075,.026,.01),(.28,.19,.09))
box("base",(0,0,z0),(1.74,.99,.06),wd,.01); feet(w+.01,d+.01,z0,wd,.5,.06); corners(w,d,[z0+.12,z1-.1],.17,br,br,.1)
corners(w+.008,d+.008,[z1+.075],.1,br,br,.1)
bx=box("hasp",(0,-d-.02,z1+.02),(.12,.03,.22),br,.008); box("lk",(0,-d-.02,z1-.14),(.17,.035,.2),br,.012); box("pl",(0,-d-.02,z1+.08),(.26,.025,.07),br,.012); cyl("kh",(0,-d-.045,z1-.12),(0,-d-.03,z1-.12),.014,dark,12); box("kh2",(0,-d-.04,z1-.15),(.012,.01,.05),dark)
export(OUT+"/kebezhe.glb")
# ---- Yurt
reset()
felt=mat("felt",rough=.95,tex="y_felt.jpg"); band=mat("band",rough=.9,tex="y_band.jpg"); band2=mat("band2",rough=.9,tex="y_band2.jpg")
wood=mat("ywood",(.36,.16,.05),.6); red=mat("yred",(.22,.02,.015),.85); rope=mat("rope",(.42,.2,.09),.9)
da=.36 # half door angle ; front -Y
a0=-math.pi/2+da; a1=a0+math.tau-2*da
R=1.62; wall=1.12; r=lambda z:R*(1.04-.06*z/wall)
lathe("wall",[(r(0),0),(r(.4),.4),(r(.8),.8),(r(wall),wall)],felt,72,(9,1),a0,a1)
rp=[(r(wall)*math.cos(t)**.62 if False else 0,0) for t in[0]]
roof=[(r(wall),wall)]
for i in range(1,13):
    t=i/12; roof.append((r(wall)+( .46-r(wall))*t, wall+.98*math.sin(t*math.pi/2)**.92*(1-.04*t)))
lathe("roof",roof,felt,72,(9,2))
def bandm(z,h,m,rep):
    lathe("b",[(r(z)+.012,z),(r(z+h)+.012,z+h)],m,72,(rep,1),a0,a1)
    for q in(z,z+h): 
        tube("bt",[(( r(q)+.018)*math.cos(a0+(a1-a0)*i/60),(r(q)+.018)*math.sin(a0+(a1-a0)*i/60),q) for i in range(61)],.014,red,res=2)
bandm(.07,.24,band2,7); bandm(.8,.25,band,7)
lathe("eave",[(r(wall)+.03,wall-.03),(r(wall)+.035,wall+.02),(r(wall)-.03,wall+.06)],felt,72,(9,.1))
def rz(rad): 
    for (r1,z1),(r2,z2) in zip(roof,roof[1:]):
        if r1>=rad>=r2: return z1+(z2-z1)*(r1-rad)/(r1-r2)
    return roof[-1][1]
for k in range(12):
    for s in(-1,1):
        b=math.tau*k/12+.26; p=[]
        for i in range(15):
            t=i/14; rad=r(wall)+(.5-r(wall))*t; a=b+s*t*1.1; p.append((rad*1.004*math.cos(a),rad*1.004*math.sin(a),rz(rad)+.014))
        tube("rope",p,.013,rope,res=1)
# shanyraq
zt=roof[-1][1]; ring("sh",(0,0,zt),.47,.045,wood,"Z"); 
for s in(0,1):
    for o in(-.09,0,.09):
        p=[]
        for i in range(13):
            t=-1+2*i/12; x=t*math.sqrt(.47**2-o*o); q=(x,o) if s else (o,x); p.append((*q,zt+.16*(1-t*t)))
        tube("ku",p,.014,wood,res=2)
# door
door=mat("door",rough=.7,tex="y_door.jpg"); lin=mat("lintel",rough=.9,tex="y_lintel.jpg")
x=r(0)*math.sin(da); y=-r(0)*math.cos(da)-.03; dh=.98
quad("door",(-x*.93,y+.03,.02),(x*.93,y+.03,.02),(x*.93,y+.05,dh),(-x*.93,y+.05,dh),door)
for s in(-1,1): box("jamb",(s*x*.965,y+.02,dh/2),(.07,.12,dh),felt if False else wood,.01)
quad("lin",(-x*1.03,y-.05,dh-.01),(x*1.03,y-.05,dh-.01),(x*1.03,y-.01,dh+.17),(-x*1.03,y-.01,dh+.17),lin)
box("sill",(0,y-.02,.03),(2*x,.14,.06),wood,.01)
arc=[(x*1.03*math.cos(math.pi*i/8),y+.0-.0,0) for i in range(9)]
mesh("ltop",[(-x*1.03,y-.01,dh+.17),(x*1.03,y-.01,dh+.17),(x*.98,y+.24,dh+.17),(-x*.98,y+.24,dh+.17)],[(0,1,2,3)],felt,[[(0,0),(1,0),(1,.3),(0,.3)]])
for s in(-1,1):
    for q in(0,1): mesh("lsd",[(s*x*1.03,y-.05,dh-.01),(s*x*1.03,y-.01,dh+.17),(s*x*.98,y+.24,dh+.17),(s*x*.98,y+.24,dh-.01)],[(0,1,2,3)],felt,[[(0,0),(0,.2),(.2,.3),(.2,0)]]); break
    tx=s*x*1.05; tube("cord",[(tx,y-.07,dh+.14),(tx,y-.075,.66)],.011,rope,res=2)
    o=lathe("tas",[(.0001,.17),(.022,.16),(.03,.13),(.02,.12),(.05,0),(.0001,0)],red,14); o.location=(tx,y-.075,.5)
export(OUT+"/kiiz-uy.glb")
# ---- Sewing machine
reset()
iron=mat("iron",(.012,.012,.014),.32,.7); blk=mat("enamel",(.006,.006,.008),.12,.3); gold=mat("gold",(.72,.46,.16),.28,1); steel=mat("steel",(.6,.6,.6),.22,1)
wd=mat("table",(1,1,1),.42,tex="k_wood.jpg"); wdd=mat("tabled",(.055,.017,.008),.38); cl=mat("cloth",(.72,.62,.48),.95); bd=mat("cband",rough=.95,tex="y_band.jpg")
H=1.0; box("top",(0,0,H),(1.75,.72,.055),wdd,.012)
quad("topt",(-.86,-.35,H+.0285),(.86,-.35,H+.0285),(.86,.35,H+.0285),(-.86,.35,H+.0285),wd,((0,0),(1,0),(1,1),(0,1)))
box("apron",(-.12,0,H-.07),(1.2,.56,.09),wdd,.008); box("drw",(.68,0,H-.13),(.34,.6,.2),wdd,.012); box("drf",(.68,-.305,H-.13),(.27,.02,.14),wdd,.01)
o=lathe("knob",[(.0001,.03),(.018,.026),(.02,.015),(.009,.01),(.009,0)],gold,16); o.location=(.68,-.315,H-.13); o.rotation_euler=(math.pi/2,0,0)
def scr(x,y,z,s,f,m=iron,r=.011):  # spiral scroll
    p=[]
    for i in range(22):
        a=i*.42; q=s*(1-i/25); p.append((x,y+f*q*math.cos(a),z+q*math.sin(a)))
    tube("sc",p,r,m,res=2)
for sx in(-1,1):
    X=sx*.56
    for s in(-1,1):
        tube("leg",[(X,s*.16,H-.06),(X,s*.13,.8),(X,s*.10,.6),(X,s*.14,.42),(X,s*.24,.2),(X,s*.33,.05)],.026,iron,spline="N",res=3)
        cyl("caster",(X-.02,s*.33,.03),(X+.02,s*.33,.03),.035,iron,16); scr(X,s*.05,.74,.062,s); scr(X,s*.06,.48,.05,s); scr(X,s*.13,.25,.07,s)
    for z in(.9,.62,.36): tube("cb",[(X,-.14 if z>.4 else -.18,z),(X,.14 if z>.4 else .18,z)],.016,iron)
    ring("med",(X,0,.62),.05,.012,iron,"X"); tube("arc",[(X,-.25,.17),(X,-.1,.3),(X,.1,.3),(X,.25,.17)],.018,iron,spline="N"); box("tp",(X,0,H-.045),(.07,.5,.03),iron,.006)
for s in(-1,1): tube("br",[(-.56,.0,.62+s*.16),(-.2,.02,.62+s*.03),(.2,.02,.62+s*.03),(.56,0,.62+s*.16)],.015,iron,spline="N")
o=ring("brm",(0,.02,.62),.06,.012,gold,"Y"); tube("ax",[(-.56,0,.17),(.56,0,.17)],.014,iron)
# treadle
for i in range(9): tube("tr",[(-.24+i*.06,-.17,.155),(-.24+i*.06,.15,.2)],.007,iron,res=1)
for i in range(6): t=i/5; tube("tr2",[(-.24,-.17+.32*t,.155+.045*t),(.24,-.17+.32*t,.155+.045*t)],.007,iron,res=1)
tube("trf",[(-.27,-.19,.15),(.27,-.19,.15),(.27,.17,.205),(-.27,.17,.205)],.016,iron,True)
# flywheel
fx=.44; ring("fw",(fx,.05,.52),.24,.022,iron,"X",56); ring("fw2",(fx,.05,.52),.2,.007,iron,"X"); cyl("hub",(fx-.03,.05,.52),(fx+.12,.05,.52),.03,iron)
for k in range(6):
    a=k*math.pi/3; tube("sp",[(fx,.05,.52),(fx,.05+.11*math.cos(a+.25),.52+.11*math.sin(a+.25)),(fx,.05+.235*math.cos(a),.52+.235*math.sin(a))],.01,iron,spline="N")
cyl("con",(fx-.03,-.02,.42),(.2,.0,.18),.009,steel,10)
for s in(-1,1): tube("belt",[(fx+.03,.05+s*.2,.52),(fx+.0,.0+s*.085,1.29)],.005,mat("leather",(.1,.04,.015),.8),res=2)
# head
B=H+.03; box("bed",(.12,0,B+.025),(.82,.32,.05),blk,.014); box("bedg",(.12,0,B+.052),(.77,.27,.004),gold); box("bedi",(.12,0,B+.053),(.755,.255,.006),blk)
def sweep(n,secs,m):
    k=20; vs=[];fs=[]
    for (c,ax1,ax2) in secs:
        for i in range(k):
            a=math.tau*i/k; f=lambda t:math.copysign(abs(t)**.75,t); vs.append(V(c)+V(ax1)*f(math.cos(a))+V(ax2)*f(math.sin(a)))
    for j in range(len(secs)-1):
        for i in range(k): fs.append((j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i))
    fs+= [tuple(range(k))[::-1],tuple(range((len(secs)-1)*k,len(secs)*k))]
    o=mesh(n,vs,fs,m,None,True); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
sweep("body",[((.40,0,B+.04),(.115,0,0),(0,.115,0)),((.40,0,B+.09),(.085,0,0),(0,.085,0)),((.395,0,B+.18),(.066,0,0),(0,.068,0)),((.385,0,B+.25),(.07,0,.02),(0,.07,0)),((.34,0,B+.315),(.055,0,.055),(0,.068,0)),((.26,0,B+.335),(.012,0,.058),(0,.06,0)),((.1,0,B+.325),(0,0,.045),(0,.05,0)),((-.06,0,B+.325),(0,0,.046),(0,.05,0)),((-.13,0,B+.325),(0,0,.06),(0,.055,0)),((-.2,0,B+.325),(0,0,.06),(0,.052,0))],blk)
box("face",(-.175,0,B+.28),(.075,.085,.2),blk,.014); box("facep",(-.216,0,B+.28),(.006,.07,.17),steel,.003)
cyl("nb",(-.175,0,B+.06),(-.175,0,B+.46),.0095,steel,12); cyl("pb",(-.15,0,B+.07),(-.15,0,B+.44),.008,steel,12); box("pf",(-.165,-.01,B+.062),(.05,.05,.008),steel); cyl("th",(-.175,0,B+.44),(-.175,0,B+.47),.018,steel,14)
cyl("ten",(-.165,-.06,B+.25),(-.165,-.09,B+.25),.022,steel,18); cyl("np",(-.16,0,B+.053),(-.16,0,B+.058),.05,steel,24)
cyl("sp",(.2,0,B+.37),(.2,0,B+.41),.006,steel); cyl("spool",(.2,0,B+.41),(.2,0,B+.5),.026,mat("thread",(.35,.03,.02),.9),18)
for z in(.405,.5): cyl("sr",(.2,0,B+z),(.2,0,B+z+.008),.033,wdd,18)
hx=.5; ring("hw",(hx+.03,0,B+.26),.125,.02,steel,"X"); ring("hw2",(hx+.03,0,B+.26),.075,.012,blk,"X"); cyl("hb",(.42,0,B+.26),(hx+.06,0,B+.26),.03,blk); cyl("hbg",(hx+.055,0,B+.26),(hx+.068,0,B+.26),.022,gold)
for k in range(5):
    a=k*math.tau/5; tube("hs",[(hx+.03,0,B+.26),(hx+.03,.115*math.cos(a),B+.26+.115*math.sin(a))],.011,blk)
# gold ornament on both faces
for s in(-1,1):
    yy=s*.0545
    for z in(.297,.353): tube("gl",[(-.08,yy*.86,B+z),(.25,yy*1.0,B+z+.004)],.0022,gold,res=1)
    for i in range(5):
        c=(-.045+i*.066,yy,B+.325); ring("go",c,.013,.0022,gold,"Y",18)
        for f in(-1,1): tube("gt",[(c[0]+f*.015,yy,c[2]),(c[0]+f*.026,yy,c[2]+.011),(c[0]+f*.033,yy,c[2])],.002,gold,spline="N",res=1)
    ring("gm",(.385,s*.0715,B+.265),.036,.0032,gold,"Y"); ring("gm",(.385,s*.0725,B+.265),.024,.002,gold,"Y")
    for k in range(4): 
        a=k*math.pi/2; tube("gp",[(.385,s*.0725,B+.265),(.385+.02*math.cos(a+.5),s*.0725,B+.265+.02*math.sin(a+.5)),(.385+.023*math.cos(a),s*.0725,B+.265+.023*math.sin(a))],.002,gold,spline="N",res=1)
    for z,q in((.2,.016),(.165,.022),(.13,.015)): tube("gd",[(.395,s*.0715,B+z+q),(.395+q,s*.071,B+z),(.395,s*.0735,B+z-q),(.395-q,s*.071,B+z)],.0024,gold,True,res=1)
# cloth draped over left
import random; random.seed(4); vs=[];fs=[];uv=[]; nx,ny=26,22
def drape(t,u): # t across table edge, u along y
    y=-.42+.62*u; 
    if t<.45: x=-.30-(t/.45)*.585; z=H+.034; 
    else:
        k=(t-.45)/.55; x=-.888-.014*math.sin(k*3)-.02*k*math.sin(u*17); z=H+.03-k*.42
    if y<-.365: z2=H+.03-(-.365-y)*1.0; 
    return (x+.05*math.sin(u*4+1)*(1 if t<.45 else 0)*(1-t/.45 if t<.45 else 0),max(y,-.34)-.0+.01*math.sin(t*20)*u,z+.004*math.sin(t*30+u*9))
for i in range(nx+1):
    for j in range(ny+1): vs.append(drape(i/nx,.12+.8*j/ny))
q=lambda i,j:i*(ny+1)+j; A=[];Bn=[]
for i in range(nx):
    for j in range(ny): fs.append((q(i,j),q(i,j+1),q(i+1,j+1),q(i+1,j)))
c=mesh("cloth",vs,fs,cl,None,True); so=c.modifiers.new("s","SOLIDIFY"); so.thickness=.008
b0=[v for v in vs]; bi=[i for i in range(nx) if .74<i/nx<.93]
o=mesh("cb",[(x-.012,y,z) for x,y,z in vs],[(q(i,j+1),q(i,j),q(i+1,j),q(i+1,j+1)) for i in bi for j in range(ny)],bd,[[((j+1)/ny*1.6,1-(i-bi[0])/len(bi)),(j/ny*1.6,1-(i-bi[0])/len(bi)),(j/ny*1.6,1-(i+1-bi[0])/len(bi)),((j+1)/ny*1.6,1-(i+1-bi[0])/len(bi))] for i in bi for j in range(ny)],True)
export(OUT+"/tigin-mashinasy.glb")
