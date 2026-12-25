import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *; import chars as C, time
out=sys.argv[1]; job=sys.argv[2]; frames=sys.argv[3] if len(sys.argv)>3 else 'all'
SPP=int(os.environ.get('SPP','16')); THR=int(os.environ.get('THR','4')); SC=float(os.environ.get('SC','1'))
def ease(t): t=max(0,min(1,t)); return t*t*(3-2*t)
def go(n,pose,sub=''):
    s=bpy.context.scene; s.render.threads_mode='FIXED'; s.render.threads=THR
    fr=range(n) if frames=='all' else eval('range(%s)'%frames) if ',' in frames else [int(frames)]
    for f in fr:
        fn=f'{out}/{job}{sub}/{f:03d}.png'
        if os.path.exists(fn): continue
        pose(f,n); s.render.filepath=fn; t=time.time(); bpy.ops.render.render(write_still=True); print(job,f,round(time.time()-t,1),file=sys.stderr,flush=True)
# ---------- ОРМАН
def fog(col=(96,120,200),d0=14,d1=95,mx=.86):
    for m in bpy.data.materials:
        nt=m.node_tree; o=next((x for x in nt.nodes if x.type=='OUTPUT_MATERIAL'),None); b=nt.nodes.get('Principled BSDF')
        if not o or not b or m.get('nofog'): continue
        cd=nt.nodes.new('ShaderNodeCameraData'); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=d0; mr.inputs[2].default_value=d1; mr.inputs[4].default_value=mx
        e=nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*lin(col),1); e.inputs[1].default_value=.75; mx_=nt.nodes.new('ShaderNodeMixShader')
        nt.links.new(cd.outputs['View Z Depth'],mr.inputs[0]); nt.links.new(mr.outputs[0],mx_.inputs[0]); nt.links.new(b.outputs[0],mx_.inputs[1]); nt.links.new(e.outputs[0],mx_.inputs[2]); nt.links.new(mx_.outputs[0],o.inputs[0])
def snowtop(m,amt=.35):
    nt=m.node_tree; b=nt.nodes.get('Principled BSDF'); g=nt.nodes.new('ShaderNodeNewGeometry'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); r=nt.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=amt; r.inputs[2].default_value=amt+.18
    mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=b.inputs['Base Color'].default_value; mx.inputs[7].default_value=(.86,.91,1,1)
    nt.links.new(g.outputs['Normal'],sx.inputs[0]); nt.links.new(sx.outputs[2],r.inputs[0]); nt.links.new(r.outputs[0],mx.inputs[0]); nt.links.new(mx.outputs[2],b.inputs['Base Color']); return m
def pine(var,m,tr):
    random.seed(var); v=[];f=[]; n=7; seg=40; 
    for k in range(n):
        z0=.55+k*.62; R=1.5*(1-k/(n+.4))**.85+.12; b=len(v); ph=random.random()*6
        for i,(rr,zz) in enumerate(((1,-.12),(.93,.02),(.55,.5),(.12,1.05))):
            for j in range(seg):
                a=2*pi*j/seg; w=1+(.13*sin(a*9+ph)+.07*sin(a*17+ph*2))*(1 if i<2 else .4); dz=(-.14*sin(a*9+ph) if i<2 else 0); v.append((R*rr*w*cos(a),R*rr*w*sin(a),z0+zz*(1-.05*k)+dz))
        for i in range(3):
            for j in range(seg): q=(j+1)%seg; f.append((b+i*seg+j,b+i*seg+q,b+(i+1)*seg+q,b+(i+1)*seg+j))
    o=mesh('pine',v,f,m); o.data.materials.append(tr); 
    t=lathe([(.2,-.3),(.16,.8)],tr,sub=0,seg=10); t.parent=o; o.hide_render=False; return o,t
def castle(par):
    W=mat((236,222,206),.7); R=snowtop(mat((20,150,160),.35,coat=.4),.80); G=mat((250,200,90),.25,metal=1); L=mat((255,196,96),emit=9)
    def tw(x,y,r,h,roof):
        lathe([(r*1.06,-3),(r,h*.5),(r,h),(r*1.22,h+.12*r),(r*1.22,h+.55*r),(r*1.05,h+.55*r)],W,par,(x,y,0),seg=28,sub=0); hh=r*3.35; roof=hh+.5*r; lathe([(r*1.05,h+.5*r),(r*1.3,h+.85*r),(r*1.2,h+1.35*r),(r*.72,h+2.1*r),(r*.3,h+2.9*r),(r*.1,h+3.6*r),(.001,h+3.9*r)],R,par,(x,y,0),seg=28); lathe([(r*1.24,h+.14*r),(r*1.24,h+.5*r)],mat((28,96,150),.6,img='gold_blue.png',rep=1.5),par,(x,y,0),seg=28,sub=0); ball((x,y,h+roof),r*.2,G,par,seg=12); 
        tube([(x,y,h+roof),(x,y,h+roof+r*1.0)],r*.04,G,par)
        for k in range(3):
            for a in (-1.1,-.1,-2.2): 
                if h*(.35+.25*k)<h: ball((x+r*cos(a-.45),y+r*sin(a-.45),h*(.32+.25*k)),r*.17,L,par,(1,1,1.9),seg=12)
    tw(0,0,1.45,8.0,5.2); tw(-2.4,-.6,.95,6.2,3.6); tw(2.4,-.6,.95,6.6,3.6); tw(-4.4,-.9,.8,4.2,2.8); tw(4.4,-.9,.8,4.4,2.8); tw(-1.9,-1.8,.5,5.2,2.6); tw(1.9,-1.8,.5,5.2,2.6)
    box((0,-.9,1.6),(8.4,1.2,5),W,par); 
    for x in range(-10,11): box((x*.42,-1.42,4.25),(.22,.16,.42),W,par,bev=0)
    lathe([(1.0,-1),(1.0,1.4),(.6,2.1),(.001,2.4)],mat((255,170,80),emit=4),par,(0,-1.3,0),seg=24).scale=(1,.35,1)
def yurt(par):
    W=mat((240,232,216),.9,sheen=.4,bump=.4); S=mat((235,242,255),.7,sss=.1); WD=mat((130,66,34),.6); L=mat((255,184,84),emit=10)
    lathe([(1.7,-.2),(1.75,0),(1.75,1.25),(1.72,1.32)],W,par,sub=0); lathe([(1.785,.95),(1.785,1.28)],mat((160,30,40),.7,img='gold_red.png',rep=3),par,sub=0); lathe([(1.785,.0),(1.785,.22)],mat((160,30,40),.7,img='gold_blue.png',rep=3),par,sub=0)
    fluff(lathe([(1.98,1.24),(1.96,1.42),(1.5,1.95),(.85,2.42),(.3,2.6),(.001,2.62)],S,par),.08,.5)
    tube([(.8,.3,1.9),(.8,.3,3.0)],.17,WD,par); fluff(ball((.8,.3,3.02),.24,S,par,(1,1,.5)),.04,.1)
    box((0,-1.72,.62),(.86,.16,1.28),WD,par); 
    for x in (-.2,.2): box((x,-1.81,.62),(.34,.05,1.1),mat((40,110,160),.6),par)
    for a in (-2.35,-.8,-2.75,-.42): 
        ball((1.75*cos(a),1.75*sin(a),.62),.24,L,par,(1,1,1)); torus((1.78*cos(a),1.78*sin(a),.62),.25,.05,WD,par,(pi/2,0,a+pi/2))
    for s in (-1,1): C.lantern((s*.62,-1.95,1.05),.14,par)
def forest(w,h,trans=False):
    s=reset(int(w*SC),int(h*SC),SPP,trans); s.view_settings.view_transform='Standard'; s.cycles.max_bounces=3; random.seed(4)
    nt=s.world.node_tree; bg=nt.nodes.get('Background')
    if bg is None: world((0,0,0),1); bg=[n for n in nt.nodes if n.type=='BACKGROUND'][0]
    tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); cr=nt.nodes.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements
    e[0].position=0; e[0].color=(*lin((226,170,206)),1); e[1].position=.75; e[1].color=(*lin((14,20,72)),1); 
    for p,c in ((.10,(150,130,214)),(.26,(66,84,186)),(.45,(30,44,126))): x=e.new(p); x.color=(*lin(c),1)
    nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[2],cr.inputs[0]); nt.links.new(cr.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.85
    S=mat((226,236,255),.55,sss=.0,bump=.2)
    N=90; v=[];f=[]
    def hz(x,y): 
        d=max(0,abs(x-1.2*sin(y*.12))-1.6); return .55*(1-math.exp(-d*.35))+.18*sin(x*.6+y*.3)*min(1,d*.3)+.12*sin(y*.8)*min(1,d*.2)+max(0,(y-38)*.11)
    for j in range(N):
        for i in range(N): x=-45+90*i/(N-1); y=-12+92*j/(N-1); v.append((x,y,hz(x,y)))
    for j in range(N-1):
        for i in range(N-1): f.append((j*N+i,j*N+i+1,j*N+i+N+1,j*N+i+N))
    g=mesh('g',v,f,S); q=g.modifiers.new('s','SUBSURF'); q.render_levels=1
    ms=[snowtop(mat(c,.8),.42) for c in ((24,84,92),(30,100,96),(28,72,104))]; tr=mat((70,44,36),.9); P0=[pine(k,ms[k%3],tr) for k in range(4)]
    for o,t in P0: o.location=(0,-200,0)
    pts=[]
    for k in range(900):
        y=random.uniform(-9,62); x=random.uniform(-34,34)
        if abs(x-1.2*sin(y*.12))<2.7+max(0,(y-8)*.10): continue
        if y>17 and abs(x-2)<7+(y-17)*.12: continue
        if (x+5.4)**2+(y-13)**2<16 or (-6.5<x<-1.5 and 3<y<13): continue
        if any((x-a)**2+(y-b)**2<2.0 for a,b in pts): continue
        pts.append((x,y)); o,t=P0[random.randrange(4)]; sc=random.uniform(.75,1.5)*(1+.012*max(0,y)); r=random.random()*6
        a=o.copy(); bpy.context.collection.objects.link(a); a.location=(x,y,hz(x,y)-.15); a.scale=(sc,sc,sc*random.uniform(.95,1.25)); a.rotation_euler=(0,0,r); b=t.copy(); bpy.context.collection.objects.link(b); b.parent=a
        if len(pts)>210: break
    c=empty((3.5,50,hz(3.5,50)+.3)); c.scale=(1.75,)*3; castle(c); y=empty((-5.4,13,hz(-5.4,13)-.02)); y.rotation_euler=(0,0,.42); y.scale=(1.15,)*3; yurt(y)
    l=bpy.data.lights.new('p','POINT'); l.energy=260; l.color=lin((255,170,80)); l.shadow_soft_size=.6; o=bpy.data.objects.new('p',l); bpy.context.collection.objects.link(o); o.location=(-4.0,10.4,1.4)
    l=bpy.data.lights.new('p','POINT'); l.energy=2600; l.color=lin((255,180,110)); l.shadow_soft_size=2; o=bpy.data.objects.new('p',l); bpy.context.collection.objects.link(o); o.location=(3.5,42,5)
    for k in range(9): # жолдағы шамдар
        yy=1+k*3.4; xx=1.2*sin(yy*.12)+(1.75 if k%2 else -1.75); C.lantern((xx,yy,hz(xx,yy)+.75),.13,None); tube([(xx,yy,hz(xx,yy)-.1),(xx,yy,hz(xx,yy)+.62)],.035,tr)
        l=bpy.data.lights.new('p','POINT'); l.energy=18; l.color=lin((255,170,80)); l.shadow_soft_size=.12; o=bpy.data.objects.new('p',l); bpy.context.collection.objects.link(o); o.location=(xx,yy-.05,hz(xx,yy)+1.05)
    M=mat((255,246,220),emit=1.6); M['nofog']=1; ball((-13,75,28),4.6,M)
    sl=bpy.data.lights.new('s','SUN'); sl.energy=1.7; sl.angle=.05; sl.color=lin((186,206,255)); o=bpy.data.objects.new('s',sl); bpy.context.collection.objects.link(o); o.rotation_euler=(Vector((.55,-.6,-.75))).to_track_quat('-Z','Y').to_euler()
    fog()
if job=='forest':
    forest(1280,720); cam=camera((0,-10,1),(0,0,1),30); cam.data.dof.use_dof=False
    def p(f,n):
        t=f/(n-1); k=ease(t)*.75+t*.25; y=-9+13*k; cam.location=(1.2*sin(y*.12)+.25*sin(k*3),y,1.25+2.1*k); tg=Vector((-1.2+2.3*k,30,3.4+2.2*k)); cam.rotation_euler=(tg-cam.location).to_track_quat('-Z','Y').to_euler()
    go(60,p)
if job in('plateA','plateB','plateC'):
    forest(1920,1080); k={'plateA':((0,-2,1.9),(-.3,30,4.6),30),'plateB':((1.2,4,2.0),(-5.2,14,2.6),30),'plateC':((0,14,2.6),(3.4,50,8.6),36)}[job]; camera(*k); go(1,lambda f,n:0)
# ---------- КІТАП
if job in('book1','book2'):
    s=reset(int(1600*SC),int(1000*SC),SPP); s.view_settings.view_transform='Standard'; world((.5,.55,.9),.5)
    light((-3,-5,4),420,2.5,(255,230,190),(0,0,.9)); light((4,-4,1),120,3,(180,205,255),(0,0,.9)); light((0,3,4),300,2,(255,200,120),(0,0,.9))
    W,H,TH=1.2,1.56,.2; root=empty((0,0,H/2)); root.rotation_euler=(-.16,0,0)
    LE=mat((92,12,28),.5,sheen=.3); G=mat((245,185,75),.22,metal=1); PG=mat((248,236,206),.8); ed=mat((226,204,160),.85)
    box((W/2,.02,0),(W+.06,.05,H+.08),LE,root,bev=.015); box((W/2-.01,-TH/2,0),(W-.05,TH-.02,H-.06),ed,root,bev=.01); tube([(-.02,-TH/2,-H/2-.04),(-.02,-TH/2,H/2+.04)],TH*.56,LE,root)
    for z in (-.55,-.2,.2,.55): torus((-.02,-TH/2,z),TH*.57,.018,G,root)
    q=lambda m,p,x0,x1,y,flip: mesh('q',[(x0,y,-H/2),(x1,y,-H/2),(x1,y,H/2),(x0,y,H/2)],[(0,1,2,3)],m,p,[[(0,0),(1,0),(1,1),(0,1)]] if not flip else [[(1,0),(0,0),(0,1),(1,1)]],False)
    r=q(mat((250,238,208),.8,img='pageR.png'),root,.02,W-.04,-TH-.001,False); r.scale=(1,1,.96)
    cv=empty((-.01,-TH,0),root); cm=mat((92,12,28),.42,img='cover1.png' if job=='book1' else 'cover2.png',coat=.25)
    mt=bpy.data.images.load(T+('cover1_m.png' if job=='book1' else 'cover2_m.png')); mt.colorspace_settings.name='Non-Color'; nt=cm.node_tree; ti=nt.nodes.new('ShaderNodeTexImage'); ti.image=mt; b=nt.nodes['Principled BSDF']; ml=nt.nodes.new('ShaderNodeMath'); ml.operation='MULTIPLY'; ml.inputs[1].default_value=.55; nt.links.new(ti.outputs[0],ml.inputs[0]); nt.links.new(ml.outputs[0],b.inputs['Metallic']); bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.8; bp.inputs['Distance'].default_value=.02; nt.links.new(ti.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
    em=nt.nodes.new('ShaderNodeMath'); em.operation='MULTIPLY'; em.inputs[1].default_value=.28; nt.links.new(ti.outputs[0],em.inputs[0]); nt.links.new(em.outputs[0],b.inputs['Emission Strength']); b.inputs['Emission Color'].default_value=(1,.55,.12,1)
    box((W/2,-.025,0),(W+.06,.05,H+.08),LE,cv,bev=.015); fc=q(cm,cv,-.02,W+.02,-.0525,False); fc.scale=(1,1,1.03)
    ins=q(mat((248,236,206),.8),cv,.02,W-.03,.003,True); ins.scale=(1,1,.96)
    for x in (.05,W-.02):
        for z in (-1,1): ball((x,-.05,z*(H/2-.02)),.06,G,cv,(1,.5,1))
    box((W+.0,-.02,0),(.09,.09,.26),G,cv,bev=.02); ball((W+.01,-.075,0),.05,mat((200,20,40),.05,coat=1,emit=.4),cv)
    # парақтар
    pgs=[]
    for k in range(5):
        n=14; o=mesh('pg',[(0,0,0)]*(2*(n+1)),[(i*2,i*2+2,i*2+3,i*2+1) for i in range(n)],(mat((250,238,208),.8,img='pageL.png') if k==4 else PG),root,[[(i/n,0),((i+1)/n,0),((i+1)/n,1),(i/n,1)] for i in range(n)]); pgs.append(o)
    gl=bpy.data.lights.new('g','AREA'); gl.size=1.1; gl.color=lin((255,196,96)); go_=bpy.data.objects.new('g',gl); bpy.context.collection.objects.link(go_); go_.parent=root; go_.location=(W/2,-TH-.03,0); go_.rotation_euler=(-pi/2,0,0)
    cam=camera((0,-8,1.2),(0,0,.8),85)
    def p(f,n):
        t=f/(n-1); a=ease(t/.62)*(pi-.10); cv.rotation_euler=(0,0,-a if False else -0) ; cv.rotation_euler=(0,0,-a)
        for k,o in enumerate(pgs):
            u=ease((t-.16-.085*k)/.5); A=u*(pi-.14-.02*k); bend=.55*sin(pi*u); x=y=0; N=14; y0=-TH-.002-.0*k
            for i in range(N+1):
                an=A-bend*(i/N-.35)*1.3
                if i: x+=(W-.06)/N*cos(an); y-=(W-.06)/N*abs(sin(an))
                zz=(H-.09)/2; yy=y0-.004*(k+1)+y-(.008*k if u>.5 else 0)
                o.data.vertices[i*2].co=(x,yy,-zz); o.data.vertices[i*2+1].co=(x,yy,zz)
            o.data.update(); o.hide_render=u<=0
        gl.energy=60*ease((t-.25)/.5); k=ease(t/.7); cam.location=(W/2*(1-k)-.35*(1-k),-8.2+ .1*k,1.25+.5*sin(pi*k)); cam.rotation_euler=(Vector((W/2*(1-k),0,.79))-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.lens=98-6*k
    go(60 if job=='book1' else 36,p)
# ---------- АЛМА / АЙНА / РУХ
if job=='apple':
    s=reset(int(640*SC),int(640*SC),SPP); s.view_settings.view_transform='Standard'; studio(); light((-1.5,-3,2.6),90,.6,(255,255,255),(0,0,.5)); r=empty((0,0,.5)); r.rotation_euler=(.18,.12,0); g=empty((0,0,0),r); m=mat((206,10,24),.16,sss=.05,coat=1)
    nt=m.node_tree; b=nt.nodes['Principled BSDF']; tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(9,9,1.2); no=nt.nodes.new('ShaderNodeTexNoise'); cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.42; cr.color_ramp.elements[0].color=(*lin((190,6,20)),1); cr.color_ramp.elements[1].position=.72; cr.color_ramp.elements[1].color=(*lin((255,120,40)),1)
    nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],no.inputs[0]); nt.links.new(no.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],b.inputs['Base Color'])
    pr=[(.001,-.30),(.07,-.335),(.17,-.35),(.30,-.27),(.385,-.08),(.40,.10),(.35,.25),(.23,.335),(.12,.32),(.04,.25),(.001,.22)]; o=lathe(pr,m,g,seg=60); 
    for v in o.data.vertices: a=math.atan2(v.co.y,v.co.x); k=1+.028*cos(5*a)*(-v.co.z+.35); v.co.x*=k; v.co.y*=k
    tube([(0,0,.2),(.01,0,.36),(.05,0,.47)],.02,mat((96,58,30),.7),g,taper=[.8,.8,1.3]); L=ball((.17,0,.43),.13,mat((70,160,60),.45,coat=.4),g,(1.25,.62,.12),(0,-.35,.2)); camera((0,-6,.9),(0,0,.52),165)
    go(48,lambda f,n:setattr(g,'rotation_euler',(0,0,2*pi*f/n)))
if job=='mirror':
    s=reset(int(900*SC),int(1100*SC),SPP); s.view_settings.view_transform='Standard'; studio(); G=mat((245,182,70),.24,metal=1); G2=mat((214,130,40),.35,metal=1); J=mat((150,50,190),.05,coat=1,emit=.5); r=empty((0,0,.62))
    torus((0,0,0),.43,.055,G,r,(pi/2,0,0),(1,1.22,1)); torus((0,-.03,0),.365,.018,G2,r,(pi/2,0,0),(1,1.24,1)); torus((0,.0,0),.485,.02,G2,r,(pi/2,0,0),(1,1.2,1))
    for k in range(16):
        a=2*pi*k/16; e=empty((.43*cos(a),-.05,.525*sin(a)),r); ball((0,0,0),.022,J if k%2 else G,e)
    def hn(x,z,sc,ro):
        e=empty((x,0,z),r); e.rotation_euler=(0,ro,0); e.scale=(sc,)*3
        for m_ in (-1,1): tube([(0,0,-.05),(m_*.03,-.02,.05),(m_*.11,-.02,.11),(m_*.17,-.02,.05),(m_*.13,-.02,-.01),(m_*.09,-.02,.03),(m_*.115,-.02,.06)],.022,G,e,taper=[1.2,1.2,1.1,1,.8,.7,.5])
        ball((0,-.03,.15),.035,J,e,(1,.6,1.5))
    hn(0,.60,1.0,0); hn(0,-.60,.7,pi); hn(.50,0,.62,pi/2); hn(-.50,0,.62,-pi/2)
    for sx in (-1,1): hn(sx*.36,.44,.62,sx*.68); hn(sx*.36,-.44,.55,sx*2.46)
    camera((0,-9,.75),(0,0,.64),205); go(1,lambda f,n:0)
if job=='spirit':
    s=reset(int(480*SC),int(480*SC),SPP); s.view_settings.view_transform='Standard'; studio(); g=C.Rig(); g.root=empty((0,0,.5)); g.h=C.head(g.root,0,.3,skin=(206,180,255),eye=(120,60,190),brow=(150,110,220),esc=1.1,nose=.09,smile=True); M=mat((255,214,110),.3,metal=.5,emit=.8)
    for b_,sx in zip(g.h.brows,(-1,1)): b_.rotation_euler=(0,sx*.22,sx*.35); b_.location.z+=.02
    for a in range(-3,4): C.star((.36*sin(a*.36),.03,.36*cos(a*.36)),.055 if a else .085,M,g.h.e)
    camera((0,-7,.6),(0,0,.53),225)
    def p(f,n): t=f/n; g.h.e.rotation_euler=(.05*sin(4*pi*t),.12*sin(2*pi*t),.25*sin(2*pi*t)); C.blink(g,t)
    go(36,p)
