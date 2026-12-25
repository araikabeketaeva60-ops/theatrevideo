from lib import *
SK=(246,196,164)
class Rig: pass
def head(par,z,r,skin=SK,eye=(70,45,30),brow=(90,60,40),esc=1,nose=.16,smile=True,lash=False):
    g=Rig(); g.e=empty((0,0,z),par); m=mat(skin,.45,sss=.25,vcol=True)
    o=ball((0,0,0),r,m,g.e,(1,.94,.96),seg=48); g.r=r
    a=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); b=lin(skin); c=lin((240,110,100))
    for i,v in enumerate(o.data.vertices):
        p=v.co/r; k=0
        for sx in (-1,1): k=max(k,1-((p.x-sx*.56)**2+(p.z+.26)**2)**.5/.34) if p.y<0 else k
        k=max(0,min(1,k*1.2))*.6; a.data[i].color=(*[b[j]*(1-k)+c[j]*k for j in range(3)],1)
    W=mat((255,255,255),.15,coat=1); I=mat(eye,.2,coat=1); K=mat((12,8,10),.1,coat=1); H=mat((255,255,255),emit=2.5); B=mat(brow,.7)
    g.eyes=[];g.brows=[]
    for sx in (-1,1):
        q=empty((sx*r*.36,-r*.80,r*.10),g.e); q.rotation_euler=(0,0,sx*.32); er=r*.21*esc
        ball((0,0,0),er,W,q,(.88,.42,1.12)); ball((-sx*er*.06,-er*.30,-er*.02),er*.72,I,q,(.86,.25,1)); ball((-sx*er*.06,-er*.44,-er*.02),er*.44,K,q,(.86,.2,1))
        ball((er*.22,-er*.52,er*.34),er*.17,H,q,(1,.4,1)); ball((-er*.2,-er*.52,-er*.28),er*.08,H,q,(1,.4,1))
        if lash:
            for t in (-.2,.35,.9): tube([(sx*er*(.55+.2*t),-er*.25,er*(1.0-.35*t)),(sx*er*(.8+.42*t),-er*.45,er*(1.28-.33*t))],er*.07,K,q)
        g.eyes.append(q)
        b=tube([(-r*.15,0,0),(0,-r*.03,r*.055),(r*.15,0,0)],r*(.03 if lash else .055),B,g.e,(sx*r*.38,-r*.87,r*.46),[.5,1,.5]); b.rotation_euler=(0,-sx*.1,sx*.35); g.brows.append(b)
        ball((sx*r*.98,0,-r*.02),r*.17,mat(skin,.45,sss=.2),g.e,(.55,.8,1.1))
    if nose: ball((0,-r*1.0,-r*.12),r*nose,mat(tuple(min(255,int(x)) for x in (skin[0],skin[1]*.86,skin[2]*.84)),.4,sss=.3),g.e,(1.15,.9,.9))
    if smile:
        ball((0,-r*.83,-r*.40),r*.19,mat((120,20,34),.4),g.e,(1.15,.42,.62)); ball((0,-r*.885,-r*.335),r*.13,mat((255,255,255),.2),g.e,(1.2,.3,.33)); ball((0,-r*.875,-r*.465),r*.10,mat((240,110,120),.35),g.e,(1.15,.35,.45))
    return g
def limb(par,loc,L,r,m,hm,hand=.075,cuff=None,foot=False,bm=None):
    """иық/жамбас буыны + шынтақ/тізе"""
    a=empty(loc,par); tube([(0,0,0),(0,0,-L*.25),(0,0,-L*.5)],r,m,a); ball((0,0,0),r*1.05,m,a)
    b=empty((0,0,-L*.5),a); ball((0,0,0),r,m,b); tube([(0,0,0),(0,0,-L*.25),(0,0,-L*.45)],r,m,b,taper=[1,1.02,1.12])
    if cuff: fluff(torus((0,0,-L*.45),r*1.0,r*.42,cuff,b),.03,.04)
    if foot:
        ball((0,-r*.8,-L*.58),r*1.45,bm,b,(.95,1.55,.8)); torus((0,-.0,-L*.44),r*1.12,r*.3,bm,b)
    else:
        ball((0,0,-L*.56),hand,hm,b,(1,.85,1.1)); ball((hand*.75,-hand*.35,-L*.52),hand*.42,hm,b,(1,1,1.4))
    return a,b
def hat(kind,par,r,col,img):
    F=mat((250,248,242),.95,sheen=1); C=mat(col,.75,sheen=.6); G=mat((240,180,60),.25,metal=1)
    h=empty((0,0,r*.36),par); h.rotation_euler=(-.10,0,0)
    if kind=='qalpaq':   # биік айыр қалпақ
        W=mat((245,240,228),.85,sheen=.5)
        lathe([(r*1.02,0),(r*1.0,r*.3),(r*.86,r*.8),(r*.55,r*1.3),(r*.12,r*1.62),(.001,r*1.64)],W,h); lathe([(r*1.04,r*.02),(r*1.22,r*.12),(r*1.27,r*.42)],mat(col,.7,img=img,rep=2),h)
        lathe([(r*1.25,r*.42),(r*1.02,r*.1)],C,h); ball((0,0,r*1.68),r*.12,C,h)
        for k in range(4): tube([(r*.99*cos(k*pi/2+pi/4)*q,r*.99*sin(k*pi/2+pi/4)*q,z*r) for q,z in ((1.01,.3),(.89,.8),(.58,1.3),(.1,1.64))],r*.025,G,h)
    elif kind=='tymaq':  # үлпілдек тымақ
        lathe([(r*1.0,0),(r*1.02,r*.35),(r*.85,r*.75),(r*.4,r*1.02),(.001,r*1.08)],C,h); fluff(torus((0,0,r*.12),r*.98,r*.25,F,h),.08,.07)
        for s in (-1,1): fluff(ball((s*r*1.06,r*.05,-r*.42),r*.3,F,h,(.55,.9,1.75)),.06,.07)
        lathe([(r*1.03,r*.32),(r*.97,r*.56)],mat(col,.6,img=img,rep=2),h); ball((0,0,r*1.12),r*.13,G,h)
    elif kind=='borik':  # жүнді бөрік
        lathe([(r*1.0,0),(r*1.05,r*.3),(r*.98,r*.7),(r*.6,r*.95),(.001,r*1.0)],mat(col,.7,img=img,rep=1.5),h); fluff(torus((0,0,r*.08),r*.98,r*.2,F,h),.07,.06); fluff(ball((0,0,r*1.08),r*.2,F,h),.06,.05)
    else:                # иілген жұлдызды телпек
        p=[(0,0,0),(0,0,r*.6),(r*.1,.02,r*1.15),(r*.45,.04,r*1.5),(r*.9,.05,r*1.42)]; tube(p,r*1.0,C,h,taper=[1.0,.86,.5,.24,.06])
        fluff(torus((0,0,r*.05),r*.98,r*.2,F,h),.07,.06); star((r*.95,.05,r*1.28),r*.24,mat((255,205,80),.3,metal=.6,emit=.8),h)
    return h
def star(loc,R,m,par,t=.35):
    v=[(0,-R*t,0),(0,R*t,0)]+[((R if i%2==0 else R*.48)*sin(i*pi/5),0,(R if i%2==0 else R*.48)*cos(i*pi/5)) for i in range(10)]
    f=[(0,2+(i+1)%10,2+i) for i in range(10)]+[(1,2+i,2+(i+1)%10) for i in range(10)]; o=mesh('st',v,f,m,par,sm=False); o.location=loc; return o
def lantern(loc,s,par):
    e=empty(loc,par); M=mat((200,140,50),.3,metal=1); ball((0,0,0),s*.62,mat((255,190,80),emit=7),e,(1,1,1.2)); lathe([(s*.8,s*.8),(s*.5,s*1.1),(.001,s*1.35)],M,e); lathe([(.001,-s*.95),(s*.8,-s*.95),(s*.8,-s*.75)],M,e)
    for k in range(6): tube([(s*.75*cos(k*pi/3),s*.75*sin(k*pi/3),-s*.8),(s*.75*cos(k*pi/3),s*.75*sin(k*pi/3),s*.85)],s*.07,M,e)
    torus((0,0,s*1.5),s*.28,s*.06,M,e,(pi/2,0,0)); return e
def beard(par,r,kind,col):
    m=mat(col,.8,sheen=.7,bump=.6); g=empty((0,0,0),par)
    if kind==0: # толық
        for i,(x,z,s,l) in enumerate([(0,-1.12,.4,1.7),(-.36,-.98,.36,1.4),(.36,-.98,.36,1.4),(-.66,-.68,.3,1.3),(.66,-.68,.3,1.3),(-.18,-1.3,.3,1.6),(.18,-1.3,.3,1.6)]): ball((x*r,-r*(.62-abs(x)*.3),z*r),s*r,m,g,(1,.7,l))
    elif kind==1: # өрілген екі тарам
        for s in (-1,1):
            for k in range(5): ball((s*r*(.18+.05*k),-r*(.7-.02*k),-r*(.75+.24*k)),r*(.27-.03*k),m,g,(1,.8,.9))
            ball((s*r*.44,-r*.6,-r*1.93),r*.09,mat((240,180,60),.3,metal=1),g); ball((s*r*.55,-r*.52,-r*.62),r*.3,m,g,(1,.8,1.1))
    elif kind==2: # дөңгелек үлпілдек
        fluff(ball((0,-r*.45,-r*.82),r*.68,m,g,(1.15,.75,.8)),.09,.09)
    elif kind==3: # үшкір
        lathe([(r*.68,0),(r*.6,-r*.4),(r*.32,-r*1.0),(.001,-r*1.5)],m,g,(0,-r*.32,-r*.6),rot=(-.12,0,0))
    if kind<4:
        for s in (-1,1): tube([(0,0,0),(s*r*.22,-r*.05,-r*.07),(s*r*.46,0,-r*.02),(s*r*.6,r*.1,r*.12)],r*.14,m,g,(0,-r*.97,-r*.27),[1,1.1,.7,.15])
    return g
# Шамшы, Домбырашы, Наубайшы, Қоңыраушы, Жұлдызшы, Бағбан, Ұста
DW=[dict(col=(222,140,30),img='gold_red.png',hat='qalpaq',b=0,bc=(238,236,230),w=1.0,prop='lantern',eye=(60,90,130)),
    dict(col=(190,34,50),img='gold_blue.png',hat='tymaq',b=1,bc=(150,72,30),w=.9,prop='dombra',eye=(70,110,60)),
    dict(col=(74,160,196),img='gold_white.png',hat='borik',b=2,bc=(236,196,120),w=1.22,prop='baursak',eye=(90,55,30)),
    dict(col=(122,70,170),img='gold_purple.png',hat='star',b=3,bc=(205,205,215),w=.88,prop='bell',eye=(80,60,130)),
    dict(col=(36,70,150),img='gold_blue.png',hat='star',b=4,bc=(90,50,30),w=.92,prop='star',eye=(60,120,150)),
    dict(col=(100,160,60),img='gold_red.png',hat='borik',b=0,bc=(196,110,50),w=1.1,prop='pine',eye=(60,100,50)),
    dict(col=(206,92,130),img='gold_red.png',hat='qalpaq',b=2,bc=(110,74,54),w=1.05,prop='none',eye=(90,60,40))]
def dwarf(i):
    d=DW[i]; g=Rig(); g.root=empty(); g.turn=empty((0,0,0),g.root); g.body=empty((0,0,.26),g.turn); w=d['w']; C=mat(d['col'],.8,sheen=.7,bump=.25); dk=mat(tuple(int(x*.5) for x in d['col']),.8); G=mat((240,180,60),.25,metal=1); F=mat((250,248,242),.95,sheen=1); SKm=mat(SK,.45,sss=.2); BT=mat((96,54,34),.45)
    lathe([(.001,-.03),(.20*w,-.03),(.27*w,.04),(.285*w,.16),(.24*w,.32),(.15*w,.42),(.10,.45)],C,g.body)
    lathe([(.274*w,-.02),(.292*w,.03),(.296*w,.075)],mat(d['col'],.7,img=d['img']),g.body); lathe([(.298*w,.13),(.302*w,.16),(.292*w,.19)],mat((80,44,26),.4),g.body); box((0,-.30*w,.16),(.085,.03,.075),G,g.body,bev=.012); box((0,-.315*w,.16),(.045,.02,.035),mat((80,44,26),.4),g.body)
    tube([(0,-.291*w,.22),(0,-.25*w,.33),(0,-.16*w,.42)],.012,G,g.body)
    g.h=head(g.body,.62,.225,eye=d['eye'],brow=d['bc'] if d['b']!=4 else (90,50,30),esc=1.05,nose=.24 if i%2 else .2,smile=True); g.hat=hat(d['hat'],g.h.e,.225,d['col'],d['img']); beard(g.h.e,.225,d['b'],d['bc'])
    if d['b']==4:
        for s in (-1,1): ball((s*.17,-.0,-.02),.07,mat((90,50,30),.8),g.h.e,(.6,1,1.3))
    g.al=limb(g.body,(-.20*w,0,.34),.36,.062,C,SKm,.062,F); g.ar=limb(g.body,(.20*w,0,.34),.36,.062,C,SKm,.062,F)
    g.ll=limb(g.turn,(-.11*w,0,.27),.30,.075,dk,None,foot=True,bm=BT); g.lr=limb(g.turn,(.11*w,0,.27),.30,.075,dk,None,foot=True,bm=BT)
    hnd=g.al[1]; p=d['prop']; WD=mat((170,96,44),.4,coat=.5)
    if p=='lantern': lantern((0,-.03,-.32),.075,hnd)
    if p=='star': star((0,-.05,-.27),.10,mat((255,205,80),.3,emit=1.6),hnd)
    if p=='bell': lathe([(.09,-.32),(.07,-.28),(.05,-.2),(.001,-.17)],G,hnd); ball((0,0,-.33),.025,G,hnd)
    if p=='baursak':
        lathe([(.001,-.30),(.09,-.29),(.12,-.22)],mat((60,130,180),.3,coat=.7),hnd)
        for k in range(5): ball((.05*cos(k*1.26),.05*sin(k*1.26),-.21),.045,mat((226,150,60),.5,sss=.1),hnd)
    if p=='pine':
        for k in range(3): lathe([(.09-.022*k,-.27+.075*k),(.02,-.17+.075*k)],mat((40,120,70),.8),hnd,seg=20,wav=.2,wn=9)
        ball((0,0,-.0),.02,G,hnd)
    if p=='dombra':
        e=empty((.02,-.31,.14),g.body); e.rotation_euler=(0,.95,0); lathe([(.001,-.14),(.075,-.10),(.10,-.03),(.07,.06),(.02,.13)],WD,e).scale=(1,.42,1); tube([(0,0,.1),(0,0,.3),(0,0,.42)],.014,WD,e); ball((0,-.042,-.03),.022,mat((40,20,10)),e,(1,.3,1)); g.dom=True
    g.d=d; g.i=i; return g
def aim(j,x=0,y=0,z=0): j.rotation_euler=(x,y,z)
def blink(g,t,ph=0):
    k=(t+ph)%1; b=.08 if .46<k<.52 else 1
    for e in g.h.eyes: e.scale=(1,1,b)
def arms(g,l,le,r,re):
    """l/r — жанынан көтеру бұрышы (рад), e — шынтақ"""
    aim(g.al[0],0,l,0); aim(g.al[1],0,le,0); aim(g.ar[0],0,-r,0); aim(g.ar[1],0,-re,0)
def pose_dwarf(g,act,t):
    i=g.i; w=2*pi*t; g.root.location=(0,0,0); g.turn.rotation_euler=(0,0,0); g.body.rotation_euler=(0,0,0); g.body.location=(0,0,.26); g.h.e.rotation_euler=(0,0,0)
    for l in (g.ll,g.lr): aim(l[0]); aim(l[1])
    if act=='walk':
        g.turn.rotation_euler=(0,0,.85); s=sin(w); aim(g.ll[0],s*.75); aim(g.lr[0],-s*.75); aim(g.ll[1],-max(0,-cos(w))*.9*1); aim(g.lr[1],-max(0,cos(w))*.9)
        g.body.location.z=.26+.035*abs(cos(w)); g.body.rotation_euler=(-.06,.07*s,.1*s); aim(g.al[0],-s*.6,.35); aim(g.ar[0],s*.6,-.35); aim(g.al[1],.5); aim(g.ar[1],.5); g.h.e.rotation_euler=(.03,-.06*s,-.35)
    elif act=='wave':
        s=sin(2*w); arms(g,.35+.05*sin(w),.3,2.35+.12*s,.35+.55*s); g.body.rotation_euler=(0,.05*sin(w),0); g.h.e.rotation_euler=(0,-.14+.05*s,.05*sin(w)); g.body.location.z=.26+.012*abs(s)
    else: # би: t — екі соққы
        s=sin(w); c=cos(w); b=abs(sin(w)); k=i%7
        def hop(h): g.root.location.z=h*b
        if k==0: hop(.13); arms(g,1.9+.35*s,.5,1.9-.35*s,.5); aim(g.ll[0],0,.35*b); aim(g.lr[0],0,-.35*b); g.body.rotation_euler=(0,.10*s,0)
        elif k==1: g.body.rotation_euler=(0,.17*s,.2*s); g.body.location.z=.26-.03*b; aim(g.al[0],.7,.5); aim(g.al[1],1.1,-.5); aim(g.ar[0],.75+.15*sin(4*w),-.25); aim(g.ar[1],1.2,.7); aim(g.ll[0],.5*max(0,s)); aim(g.lr[0],.5*max(0,-s)); g.h.e.rotation_euler=(.1*c,.12*s,0)
        elif k==2: arms(g,1.2+.2*s,1.4,1.2-.2*s,1.4); g.body.rotation_euler=(0,.2*s,0); g.body.location.x=.07*s; g.body.location.z=.26+.02*b; aim(g.ll[0],0,.2*max(0,s)); aim(g.lr[0],0,-.2*max(0,-s))
        elif k==3: g.turn.rotation_euler=(0,0,w); arms(g,1.5,.1,1.5,.1); hop(.05); aim(g.ll[0],.35*s); aim(g.lr[0],-.35*s)
        elif k==4: hop(.18); arms(g,2.5*b+.4,.2,2.5*b+.4,.2); aim(g.ll[0],.5*b); aim(g.lr[0],.5*b); aim(g.ll[1],-1.1*b); aim(g.lr[1],-1.1*b)
        elif k==5: arms(g,2.3,.4*s,.9,1.5); aim(g.ll[0],1.0*max(0,s)); aim(g.lr[0],1.0*max(0,-s)); g.body.rotation_euler=(.05,.09*s,.25*s); hop(.05)
        else: q=.5-.5*cos(2*w); arms(g,1.75-.2*q,.9*q,1.75-.2*q,.9*q); g.body.location.z=.26-.05*q; g.body.rotation_euler=(0,.12*s,0); g.h.e.rotation_euler=(0,.16*s,0); aim(g.ll[0],.28*q); aim(g.lr[0],.28*q); aim(g.ll[1],-.55*q); aim(g.lr[1],-.55*q); g.root.location.z=0
        if k not in(1,6): g.h.e.rotation_euler=(.04*c,-.08*s,0)
    blink(g,t,i*.13)
def lady(kind):
    """kind: qyz — Қарша қыз, queen — Патшайым"""
    g=Rig(); g.i=0; q=kind=='queen'; g.root=empty(); g.turn=empty((0,0,0),g.root); g.body=empty((0,0,.80),g.turn); r=.20
    col=(96,44,140) if q else (238,246,255); img='gold_purple.png' if q else 'gold_white.png'; hair=(150,70,40) if q else (74,44,32)
    C=mat(col,.55,sheen=.8); G=mat((245,190,80),.22,metal=1); F=mat((250,250,250),.95,sheen=1); S=mat(SK,.42,sss=.2); H=mat(hair,.45,sheen=.4,bump=.3); TQ=mat((60,170,205),.5,sheen=.7) if not q else mat((214,120,60),.5,sheen=.6)
    g.sk=empty((0,0,0),g.body)
    lathe([(.105,.02),(.17,-.10),(.27,-.32),(.36,-.56),(.42,-.77)],C,g.sk,wav=.05,wn=10); lathe([(.375,-.60),(.415,-.70),(.432,-.775)],mat(col,.5,img=img,rep=2),g.sk,wav=.05,wn=10)
    fluff(torus((0,0,-.775),.42,.04,F,g.sk),.05,.06)
    lathe([(.108,.0),(.115,.08),(.13,.17),(.10,.27),(.055,.31)],TQ,g.body); lathe([(.112,-.02),(.118,.03),(.114,.06)],G,g.body); 
    for z in (.10,.15,.20): ball((0,-.128,z),.012,G,g.body)
    # камзол етегі
    lathe([(.118,.02),(.215,-.12),(.30,-.27)],TQ,g.body,wav=.05,wn=10); lathe([(.284,-.232),(.308,-.278)],mat(col,.5,img=img,rep=2),g.body,wav=.05,wn=10)
    tube([(0,0,.29),(0,0,.40)],.045,S,g.body)
    g.h=head(g.body,.52,r,eye=(96,60,34) if not q else (90,60,110),brow=(66,40,30) if not q else (100,40,30),esc=1.12,nose=.085,lash=True)
    he=g.h.e; o=ball((0,.035,.035),r*1.06,H,he,(1.02,.94,1.0),seg=48)
    for s in (-1,1): tube([(0,-r*.80,r*.80),(s*r*.55,-r*.78,r*.55),(s*r*.95,-r*.35,r*.05),(s*r*.96,-r*.05,-r*.45)],r*.2,H,he,taper=[.6,1,.9,.5])
    g.br=[]
    if q:
        fluff(ball((0,.09,.17),.13,H,he,(1.2,1,1)),.02,.1)
        lathe([(.155,.12),(.165,.17),(.175,.24)],mat(col,.5,img='dark_gold.png',rep=1),he)
        for k in range(9): a=k*2*pi/9-pi/2; ball((.172*cos(a),.172*sin(a),.26+.02*(k==0)),.022 if k else .034,mat((190,60,120),.1,coat=1,emit=.3) if k%2==0 else G,he)
        cv=[];cf=[]
        for k in range(25):
            a=math.radians(-30+k*10); 
            for rr,zz in ((.07,.28),(.15,.38),(.235,.40+.16*max(0,sin(a)))): cv.append((rr*cos(a),rr*sin(a)*.9+.02,zz))
        for k in range(24):
            for h in range(2): cf.append((k*3+h,k*3+3+h,k*3+4+h,k*3+1+h))
        o=mesh('col',cv,cf,mat((120,60,160),.5,sheen=.8),g.body); m_=o.modifiers.new('t','SOLIDIFY'); m_.thickness=.012; m_=o.modifiers.new('s','SUBSURF'); m_.render_levels=2
    else:
        # қырлы тақия + үкі
        lathe([(r*.98,.075),(r*1.0,.13),(r*.93,.20),(r*.5,.225),(.001,.235)],mat(col,.6,img='gold_blue.png',rep=1),he); fluff(torus((0,0,.085),r*.98,.028,F,he),.04,.05)
        ball((0,-.03,.245),.028,G,he)
        for a_ in (-.5,-.25,0,.25,.5): fluff(ball((.13*sin(a_),0,.235+.13*cos(a_)),.03,F,he,(.95,.5,2.9-abs(a_)),(0,a_,0)),.03,.03)
        for s in (-1,1):
            j=empty((s*.165,-.02,-.13),he); g.br.append(j)
            for k in range(9): ball((s*.012*(k%2*2-1),-.055-.004*k,-.06*k),.043-.0015*k,H,j,(1,.9,.85))
            tube([(-s*.0,-.09,-.54),(0,-.09,-.62)],.03,H,j,taper=[1,.2]); ball((0,-.09,-.525),.03,G,j); 
            for z in (-.17,-.35): ball((0,-.095,z),.02,G,j)
            ball((s*.195,-.03,-.08),.018,G,he)
    g.al=limb(g.body,(-.115,0,.24),.42,.042,C,S,.042,F); g.ar=limb(g.body,(.115,0,.24),.42,.042,C,S,.042,F)
    if not q:
        for a in (g.al,g.ar): ball((0,0,-.01),.072,C,a[0],(1,1,1.1))
        w=tube([(0,-.02,-.23),(0,-.12,-.23),(0,-.26,-.23)],.009,G,g.ar[1]); star((0,-.29,-.23),.055,mat((255,225,130),emit=3),g.ar[1])
    BT=mat((235,235,245),.4)
    for s in (-1,1): ball((s*.09,-.05,-.775),.06,BT,g.body,(1,1.6,.7))
    return g
def pose_lady(g,act,t):
    w=2*pi*t; s=sin(w); g.root.location=(0,0,0); g.turn.rotation_euler=(0,0,0); g.body.rotation_euler=(0,.025*s,0); g.sk.rotation_euler=(0,0,.05*s); g.body.location=(0,0,.80+.008*sin(2*w))
    if act=='wave': k=sin(2*w); arms(g,.42+.05*s,.25,2.2+.1*k,.35+.5*k); g.h.e.rotation_euler=(0,-.13+.04*k,.06*s)
    elif act=='dance': g.turn.rotation_euler=(0,0,w); g.body.location.z=.80+.05*abs(s); arms(g,1.35+.3*s,.45,1.9-.3*s,.45); g.sk.scale=(1.1,1.1,1); g.h.e.rotation_euler=(0,.08*s,0)
    elif act=='idle': arms(g,.9+.08*s,1.25,.75-.06*s,1.5); g.h.e.rotation_euler=(.02*s,.09*s,.28*sin(w)); g.turn.rotation_euler=(0,0,.25)
    for j,sg in zip(g.br,(1,-1)): j.rotation_euler=(.06*cos(w),(.10*sin(w-.6)+(sg*.35 if act=='dance' else sg*-.03)),0)
    blink(g,t,.1)
def animal(kind):
    g=Rig(); g.i=0; g.root=empty(); g.turn=empty((0,0,0),g.root); g.body=empty((0,0,.3),g.turn); g.ears=[]
    col=dict(fox=(232,118,40),hare=(236,240,248),deer=(178,112,62),bear=(122,78,52),owl=(150,110,80))[kind]
    C=mat(col,.85,sheen=.9,bump=.5); W=mat((252,246,236),.9,sheen=.8); K=mat((30,18,16),.25,coat=1); P=mat((245,160,160),.6)
    fluff(ball((0,0,0),.21,C,g.body,(1,.9,1.15)),.02,.05); ball((0,-.09,-.01),.15,W,g.body,(.95,.75,1.2))
    r=.2; g.h=head(g.body,.36,r,skin=col,eye=(60,36,20),esc=1.05,nose=0,smile=False,brow=tuple(int(x*.6) for x in col)); he=g.h.e
    for e in g.h.brows: e.hide_render=kind!='bear'
    if kind=='owl': 
        lathe([(.03,0),(.001,-.07)],mat((240,170,50),.4),he,(0,-.2,-.03)); 
        for s in (-1,1): ball((s*.13,0,.18),.05,C,he,(.6,.5,1.4),(0,s*.5,0))
    else:
        long={'fox':1.5,'hare':.8,'deer':1.35,'bear':1.0}[kind]; ball((0,-.17,-.075),.095,W if kind!='deer' else mat((230,190,150),.8,sheen=.6),he,(1.05,long*.8,.78)); ny=-.17-.076*long; ball((0,ny,-.045),.032,K if kind not in('hare',) else P,he,(1.25,.8,.85))
        tube([(-.05,ny+.03,-.115),(-.02,ny+.012,-.13),(0,ny+.01,-.11),(.02,ny+.012,-.13),(.05,ny+.03,-.115)],.007,K,he)
    for s in (-1,1):
        if kind=='owl': continue
        j=empty((s*.11,.02,.16),he); g.ears.append(j); j.rotation_euler=(0,s*.3,0)
        if kind=='hare': ball((0,0,.17),.055,C,j,(1,.55,3.3)); ball((0,-.022,.17),.035,P,j,(1,.5,3.6))
        elif kind=='bear': ball((0,0,.02),.065,C,j,(1,.6,1)); ball((0,-.03,.02),.038,W,j,(1,.5,1))
        else: 
            sc=1 if kind=='fox' else .8; lathe([(.075*sc,-.03),(.06*sc,.05),(.001,.16*sc)],C,j).scale=(1,.55,1); lathe([(.045*sc,-.01),(.035*sc,.05),(.001,.12*sc)],P if kind=='deer' else W,j,(0,-.03,0)).scale=(1,.4,1)
            if kind=='deer': 
                j.rotation_euler=(0,s*1.05,0); A=mat((226,196,150),.6); tube([(s*.07,0,.17),(s*.10,.02,.28),(s*.17,0,.38)],.018,A,he,taper=[1,.9,.4]); tube([(s*.10,.02,.27),(s*.05,0,.34)],.014,A,he,taper=[1,.4])
    # мойынорағыш
    sc=dict(fox=(40,130,170),hare=(200,50,60),deer=(190,40,60),bear=(60,140,80),owl=(120,60,160))[kind]; torus((0,-.01,.185),.135,.04,mat(sc,.8,img='gold_red.png' if kind in('hare','deer') else 'gold_blue.png'),g.body); box((.09,-.17,.07),(.06,.02,.18),mat(sc,.85,sheen=.6),g.body,(.12,-.15,0))
    g.al=limb(g.body,(-.16,-.02,.10),.24,.05,C,C if kind!='fox' else K,.052); g.ar=limb(g.body,(.16,-.02,.10),.24,.05,C,C if kind!='fox' else K,.052)
    for s in (-1,1): ball((s*.11,-.09,-.24),.075,C if kind!='fox' else K,g.body,(1,1.4,.7))
    if kind=='fox': fluff(tube2(g.body,C),.0) if False else tube([(0,.15,-.12),(.25,.2,-.12),(.36,.2,.1),(.30,.2,.32)],.085,C,g.body,taper=[.5,1,1.15,.3])
    if kind=='hare': fluff(ball((0,.2,-.12),.07,W,g.body),.03,.04)
    return g
def pose_animal(g,t):
    w=2*pi*t; s=sin(w); b=abs(s); g.root.location.z=.05*b; g.body.rotation_euler=(0,.06*s,0); g.body.scale=(1+.03*(1-b),1,1-.04*(1-b)); g.h.e.rotation_euler=(0,.12*s,.12*s); arms(g,.5+.1*s,.3,2.3+.15*sin(2*w),.2+.4*sin(2*w))
    for j,k in zip(g.ears,(-1,1)): j.rotation_euler.x=.12*sin(2*w)
    blink(g,t,.2)
def bird(col,belly):
    g=Rig(); g.i=0; g.root=empty(); g.turn=empty((0,0,.3),g.root); g.turn.rotation_euler=(0,0,.95); C=mat(col,.75,sheen=.9); W=mat(belly,.8,sheen=.6); O=mat((250,170,50),.4)
    ball((0,0,0),.17,C,g.turn,(.85,1.15,.9),(.15,0,0)); ball((0,-.05,-.05),.14,W,g.turn,(.85,1.05,.8)); g.h=head(g.turn,.12,.13,skin=col,esc=1.25,nose=0,smile=False); g.h.e.location.y=-.13
    for b in g.h.brows: b.hide_render=True
    lathe([(.035,0),(.001,.09)],O,g.h.e,(0,-.115,-.01),rot=(pi/2,0,0)); tube([(0,.0,.12),(0,.03,.2),(.0,.08,.22)],.02,C,g.h.e,taper=[1,.8,.2])
    for x in (-.05,0,.05): ball((x,.25,.02),.04,C,g.turn,(.7,2.6,.3),(.25,0,-x*4))
    g.w=[]
    for s in (-1,1):
        j=empty((s*.11,0,.05),g.turn); g.w.append(j)
        for k in range(4): ball((s*(.13+.035*k),.03+.055*k-.05,0),.075,C if k else W,j,(1.9-.22*k,.75,.18),(0,0,s*.25*k))
    return g
def pose_bird(g,t):
    s=sin(2*pi*t)
    for j,k in zip(g.w,(-1,1)): j.rotation_euler=(.1,-k*.95*s,0)
    g.root.location.z=-.035*s
