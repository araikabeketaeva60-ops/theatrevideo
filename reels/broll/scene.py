"""Cycles B-roll. usage: scene.py <shot: list|pen|write> <texdir> <out> <width> <samples> <frames|range a-b[:step]>"""
import bpy, sys, math, os
from mathutils import Vector
shot,tex,out,width,samples,rng=sys.argv[1:7]; width=int(width)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine="CYCLES"; c=sc.cycles
c.samples=int(samples); c.use_denoising=True; c.denoiser="OPENIMAGEDENOISE"; c.max_bounces=5; c.use_adaptive_sampling=True
c.seed=0; c.caustics_reflective=c.caustics_refractive=False
if shot=="write": c.max_bounces=3; c.denoising_prefilter="FAST"; c.denoising_quality="BALANCED"; c.use_light_tree=False
sc.render.use_persistent_data=True; sc.render.threads_mode="FIXED"; sc.render.threads=4
sc.render.resolution_x=width; sc.render.resolution_y=width*16//9; sc.render.fps=30
sc.view_settings.view_transform="AgX"; sc.view_settings.look="AgX - Medium High Contrast"; sc.view_settings.exposure=.35
sc.render.image_settings.file_format="PNG"
def mat(n,col,rough=.5,metal=0,img=None,nrm=None,scale=1,mult=None,nstr=.3,coat=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value=(*col,1); b.inputs["Roughness"].default_value=rough; b.inputs["Metallic"].default_value=metal; b.inputs["Coat Weight"].default_value=coat
    uv=t.nodes.new("ShaderNodeTexCoord"); mp=t.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value=(scale,)*3; t.links.new(uv.outputs["UV"],mp.inputs[0])
    if img:
        i=t.nodes.new("ShaderNodeTexImage"); i.image=bpy.data.images.load(img); t.links.new((uv.outputs["UV"] if nrm and scale!=1 and mult is None else mp.outputs[0]),i.inputs[0]); o=i.outputs[0]
        if mult:
            x=t.nodes.new("ShaderNodeMix"); x.data_type="RGBA"; x.blend_type="MULTIPLY"; x.inputs[0].default_value=1; t.links.new(o,x.inputs[6]); x.inputs[7].default_value=(*mult,1); o=x.outputs[2]
        t.links.new(o,b.inputs["Base Color"])
    if nrm:
        i=t.nodes.new("ShaderNodeTexImage"); i.image=bpy.data.images.load(nrm); i.image.colorspace_settings.name="Non-Color"; t.links.new(mp.outputs[0],i.inputs[0])
        k=t.nodes.new("ShaderNodeNormalMap"); k.inputs[0].default_value=nstr; t.links.new(i.outputs[0],k.inputs[1]); t.links.new(k.outputs[0],b.inputs["Normal"])
    return m
P=f"{tex}/Paper001_2K-JPG/Paper001_2K-JPG_NormalGL.jpg"; WD=f"{tex}/Wood051_2K-JPG/Wood051_2K-JPG_"
def mesh(n,v,f,uv,m,smooth=True):
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); l=me.uv_layers.new()
    for p in me.polygons:
        p.use_smooth=smooth
        for li in p.loop_indices: l.data[li].uv=uv[me.loops[li].vertex_index]
    o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); me.materials.append(m); return o
# notebook: right page x 0..14.8, y 0..21; flat height .62
HT=.62; zf=lambda x:HT*(1-math.exp(-x/1.1))-.0016*max(0,x-9)**2
def page(side,img):
    N=90; v=[];uv=[];f=[]
    for i in range(N+1):
        x=14.8*i/N
        for y,t in((0,0),(21,1)): v.append((side*x,y,zf(x))); uv.append((i/N if side>0 else 1-i/N,t))
    for i in range(N): q=(2*i,2*i+2,2*i+3,2*i+1); f.append(q if side>0 else q[::-1])
    mesh("page",v,f,uv,mat("paper"+str(side),(1,1,1),.85,img=img,nrm=P,scale=3,nstr=.35))
    # page block edges
    v=[];f=[]
    for i in range(N+1):
        x=14.8*i/N
        v+= [(side*x,0,zf(x)-.004),(side*x,0,.05),(side*x,21,zf(x)-.004),(side*x,21,.05)]
    for i in range(N): a=4*i; f+= [(a,a+1,a+5,a+4),(a+2,a+6,a+7,a+3)]
    a=4*N; f.append((a,a+1,a+3,a+2)); mesh("block",v,f,[(0,0)]*len(v),mat("edge",(.72,.66,.55),.9),False)
page(1,f"{tex}/{'blank' if shot=='write' else 'list'}.png"); page(-1,f"{tex}/{'blank' if shot=='write' else 'left'}.png")
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,10.5,.0)); o=bpy.context.object; o.scale=(30.4,21.8,.1); o.data.materials.append(mat("cover",(.012,.022,.05),.45))
mesh("desk",[(-60,-60,-.05),(60,-60,-.05),(60,60,-.05),(-60,60,-.05)],[(0,1,2,3)],[(0,0),(3.2,0),(3.2,3.2),(0,3.2)],mat("wood",(1,1,1),.42,img=WD+"Color.jpg",nrm=WD+"NormalGL.jpg",mult=(.42,.33,.27),nstr=.5))
# pen, tip at origin along +z
def lathe(n,pr,m,par):
    K=64;v=[];f=[]
    for r,z in pr:
        for k in range(K): a=2*math.pi*k/K; v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(len(pr)-1):
        for k in range(K): f.append((i*K+k,i*K+(k+1)%K,(i+1)*K+(k+1)%K,(i+1)*K+k))
    o=mesh(n,v,f,[(0,0)]*len(v),m); o.parent=par; return o
pen=bpy.data.objects.new("pen",None); sc.collection.objects.link(pen)
steel=mat("steel",(.62,.6,.57),.22,1); gold=mat("gold",(.67,.47,.20),.25,1); navy=mat("navy",(.010,.017,.038),.28,0,coat=.6)
lathe("tip",[(.02,0),(.045,.02),(.055,.08),(.06,.28),(.1,.3),(.13,.5),(.24,1.15),(.30,1.6)],steel,pen)
lathe("ring",[(.30,1.6),(.335,1.61),(.335,1.74),(.32,1.75)],gold,pen)
lathe("barrel",[(.32,1.75),(.36,1.9),(.42,3),(.45,5),(.45,9.0)],navy,pen)
lathe("ring2",[(.45,9.0),(.475,9.01),(.475,9.2),(.45,9.21)],gold,pen)
lathe("cap",[(.45,9.21),(.45,12.6),(.40,13.2),(.30,13.3),(0,13.32)],navy,pen)
def area(loc,tgt,size,e,col):
    l=bpy.data.lights.new("a","AREA"); l.size=size; l.energy=e; l.color=col; o=bpy.data.objects.new("a",l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat("-Z","Y").to_euler()
area((-34,38,30),(5,10,0),16,26000,(1,.87,.70)); area((36,-10,34),(5,10,0),30,3800,(.80,.88,1))
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(.30,.33,.38,1); w.node_tree.nodes["Background"].inputs[1].default_value=.35
cam=bpy.data.cameras.new("c"); co=bpy.data.objects.new("c",cam); sc.collection.objects.link(co); sc.camera=co; cam.sensor_fit="HORIZONTAL"; cam.sensor_width=24; cam.dof.use_dof=True
def aim(loc,tgt,focus=None,f=None):
    co.location=loc; co.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat("-Z","Y").to_euler(); cam.dof.focus_distance=(Vector(focus or tgt)-Vector(loc)).length
def penpose(p,tilt,az,roll=0):
    d=Vector((math.sin(tilt)*math.cos(az),math.sin(tilt)*math.sin(az),math.cos(tilt))); pen.location=p; pen.rotation_mode="QUATERNION"; pen.rotation_quaternion=d.to_track_quat("Z","Y")
if shot=="list":
    penpose((12.7,7.2,zf(12)+.33),math.radians(89.5),math.radians(-118)); cam.lens=62; cam.dof.aperture_fstop=.11
    aim((9.2,-13,25),(7.3,10.6,.6),(6,14.5,.62))
elif shot=="pen":
    penpose((5.2,6.3,HT+.30),math.radians(89.7),math.radians(-28)); cam.lens=70; cam.dof.aperture_fstop=.07
    aim((1.5,-12.5,11.5),(6.9,6.4,.4),(6.5,5.6,.9))
if shot!="write":
    sc.frame_set(1); sc.render.filepath=out; bpy.ops.render.render(write_still=True); sys.exit()
# --- handwriting ---
L=[(.80,[[(.10,.80),(.34,1.0),(.64,.86),(.74,.5),(.60,.12),(.34,0),(.09,.15),(.04,.49),"|",(.40,.50),(.73,.53)]]),
   (.66,[[(.06,.84),(.28,1.0),(.52,.84),(.44,.62),(.20,.53),"|",(.50,.47),(.58,.22),(.32,0),(.03,.13)]]),
   (.20,[[(.05,1.0),(.045,.5),(.04,0)]]),
   (.62,[[(.04,1.0),(.03,.5),(.02,0)],[(.0,.95),(.30,1.03),(.54,.79),(.36,.52),(.03,.45)]]),
   (.58,[[(.03,1.0),(.02,.5),(.02,0)],[(.0,.99),(.25,1.01),(.52,1.03)]]),
   (.52,[[(.47,1.02),(.04,1.0),"|",(.02,.5),(.01,.01),"|",(.25,.0),(.50,.04)],[(.03,.52),(.2,.53),(.40,.55)]])]
SZ=1.18; X0,Y0=5.0,11.3
def spline(p):
    r=[]
    for i in range(len(p)-1):
        a=p[max(i-1,0)];b=p[i];e=p[i+1];d=p[min(i+2,len(p)-1)]
        for k in range(14):
            t=k/14; r.append(tuple(.5*(2*b[j]+(e[j]-a[j])*t+(2*a[j]-5*b[j]+4*e[j]-d[j])*t*t+(3*b[j]-a[j]-3*e[j]+d[j])*t**3) for j in(0,1)))
    return r+[p[-1]]
strokes=[];x=X0
for wd,ss in L:
    for s in ss:
        seg=[[]];
        for q in s:
            if q=="|": seg.append([seg[-1][-1]])
            else: seg[-1].append(q)
        pts=[]
        for g in seg: pts+=spline(g)
        strokes.append([Vector((x+(u+.10*v)*SZ, Y0+v*SZ+.035*(x-X0), 0)) for u,v in pts])
    x+=(wd+.13)*SZ
XE=x; ink=mat("ink",(.006,.009,.026),.38)
T0,T1=10,100; gap=3.0
def length(s): return sum((s[i+1]-s[i]).length for i in range(len(s)-1))
tot=sum(length(s)**.75 for s in strokes); avail=(T1-T0)-gap*(len(strokes)-1); tl=[];t=T0
for s in strokes: d=avail*length(s)**.75/tot; tl.append((t,t+d)); t+=d+gap
if out.endswith('.json'):
    import json; json.dump([(a/30,b/30) for a,b in tl],open(out,'w')); sys.exit()
Z=HT+.006
objs=[]
for s in strokes:
    cu=bpy.data.curves.new("s","CURVE"); cu.dimensions="3D"; cu.bevel_depth=.040; cu.bevel_resolution=3; cu.use_fill_caps=True; sp=cu.splines.new("POLY"); sp.points.add(len(s)-1)
    n=len(s)
    for i,p in enumerate(s): sp.points[i].co=(*p.xy,0,1); u=i/(n-1); sp.points[i].radius=.80+.28*math.sin(3.1*u+.4)
    cu.bevel_factor_mapping_end="SPLINE"; o=bpy.data.objects.new("s",cu); o.location.z=Z; o.scale.z=.12; cu.materials.append(ink); sc.collection.objects.link(o); objs.append(o)
ease=lambda u:u*u*(3-2*u)
def at(s,u):
    d=length(s)*u
    for i in range(len(s)-1):
        q=(s[i+1]-s[i]).length
        if d<=q: return s[i].lerp(s[i+1],d/q if q else 0)
        d-=q
    return s[-1]
def tip(f):
    if f<tl[0][0]: u=(tl[0][0]-f)/T0; return strokes[0][0]+Vector((.9*u,-.5*u,1.0*u*u+.05*u))
    for i,(a,b) in enumerate(tl):
        if a<=f<=b: u=(f-a)/(b-a); return at(strokes[i],.35*u+.65*ease(u))
        if i+1<len(tl) and b<f<tl[i+1][0]: u=(f-b)/(tl[i+1][0]-b); return strokes[i][-1].lerp(strokes[i+1][0],ease(u))+Vector((0,0,.16*math.sin(math.pi*u)))
    u=(f-T1)/26; return strokes[-1][-1]+Vector((5.5*u*u+.5*u,-3.8*u*u,2.6*u*u+.9*u))
cam.lens=85; cam.dof.aperture_fstop=.10
def setup(f):
    for o,(a,b) in zip(objs,tl):
        u=min(1,max(0,(f-a)/(b-a))); o.data.bevel_factor_end=.35*u+.65*ease(u); o.hide_render=u<=0
    p=tip(f); penpose(p+Vector((0,0,Z+.01)),math.radians(46+1.5*math.sin(f*.11)),math.radians(-40+2*math.sin(f*.07)))
    g=ease(min(1,max(0,f/126))); mx=X0+1.75+.62*g; d=1.06+.16*g
    tg=Vector((mx,Y0-1.35,HT)); aim(tg+Vector((-1.6,-9.5,17.0))*1.02*d,tg,(mx,Y0+.4,HT))
fr=[]
for r in rng.split(","):
    a,_,b=r.partition("-"); b,_,st=b.partition(":"); fr+=range(int(a),int(b or a)+1,int(st or 1))
# 60 fps: whole 30 fps steps plus true half steps (no optical-flow interpolation)
half=len(fr)>1
for g in sorted({2*f for f in fr}|({2*f+1 for f in fr[:-1]} if half else set())):
    p=f"{out}/h{g:04d}.png"
    if os.path.exists(p): continue
    setup(g/2); sc.render.filepath=p; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True)
