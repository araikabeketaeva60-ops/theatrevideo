import sys,math; sys.path.insert(0,sys.argv[1]); from lib import *
mode,out,W,H,SPP,TH=sys.argv[2],sys.argv[3],*map(int,sys.argv[4:8])
G=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","public","models","")
reset(); S=bpy.context.scene
navy=mat("navy",(.012,.026,.06),.75); navy2=mat("navy2",(.006,.012,.028),.8); gold=mat("gold",(.75,.47,.17),.3,1); goldg=mat("goldg",(.75,.45,.15),.3,1,emit=(1,.55,.18),es=.25)
strip=mat("strip",(1,.7,.35),.5,emit=(1,.55,.2),es=4); walnut=mat("wal",(.035,.014,.008),.35); 
floor=mat("floor",(.012,.016,.026),.13); marble=mat("marble",(.014,.014,.018),.2); taupe=mat("taupe",(.12,.083,.055),.85)
def nz(m,scale,a,b,fac=.5):
    n=m.node_tree.nodes; l=m.node_tree.links; t=n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value=scale; t.inputs["Detail"].default_value=9; t.inputs["Distortion"].default_value=1.6
    r=n.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].color=(*a,1); r.color_ramp.elements[1].color=(*b,1); r.color_ramp.elements[0].position=.42; r.color_ramp.elements[1].position=.72
    c=n.new("ShaderNodeTexCoord"); l.new(c.outputs["Object"],t.inputs["Vector"]); l.new(t.outputs["Fac"],r.inputs["Fac"]); l.new(r.outputs[0],next(x for x in n if x.type=="BSDF_PRINCIPLED").inputs["Base Color"])
nz(marble,2.2,(.008,.008,.011),(.05,.045,.045)); nz(floor,.9,(.008,.012,.022),(.03,.036,.05)); nz(navy,1.2,(.009,.02,.048),(.016,.034,.075)); nz(walnut,3,(.022,.009,.005),(.06,.024,.012))
def horn(s=1):
    p=[(0,0),(.03,.25),(.12,.5),(.3,.72),(.52,.78),(.7,.66),(.72,.48),(.6,.36),(.45,.38),(.4,.5),(.48,.58)]
    r=[1.5,1.6,1.7,1.8,1.7,1.5,1.3,1.1,1,.9,.9]; return [(x*s,y*s) for x,y in p],r
def motif(f,s,m,r=.03):
    """f maps local (u,v)->xyz"""
    p,rr=horn(s)
    for a in(-1,1):
        for b in(-1,1): tube("h",[f(a*u,b*v) for u,v in p],r*s,m,spline="N",radii=rr,res=1)
    for q in(1,-1): tube("d",[f(0,q*.62*s),f(.12*s,q*.85*s),f(0,q*1.12*s),f(-.12*s,q*.85*s)],r*s*1.2,m,True,res=1)
def arch(xc,y,w,h,z0=0,n=32,sq=1.0):
    R=w/2; return [(xc-R,y,z0)]+[(xc-R*math.cos(math.pi*i/n),y,h-R+R*sq*math.sin(math.pi*i/n)) for i in range(n+1)]+[(xc+R,y,z0)]
def wall_arch(xc,y,w,h,X0,X1,Z,depth,m,trim=True):
    a=arch(xc,y,w,h); n=len(a)
    # wall around the arch as strips
    vs=[];fs=[]
    for (x,yy,z) in a: vs+=[(x,y,z),(x,y,Z),(x,y+depth,z)]
    for i in range(n-1): fs+=[(3*i,3*i+3,3*i+4,3*i+1),(3*i,3*i+2,3*i+5,3*i+3)]
    mesh("wa",vs,fs,m)
    for x0,x1 in((X0,a[0][0]),(a[-1][0],X1)): quad("wp",(x0,y,0),(x1,y,0),(x1,y,Z),(x0,y,Z),m)
    if trim:
        tube("tr",[(x,y-.03,z) for x,_,z in a],.045,gold,res=3); tube("tr2",[((x-xc)*1.05+xc,y-.02,z*1.02) for x,_,z in a],.014,gold,res=2)
def light(p,tgt,e,size,col=(1,.72,.42),spot=None,blend=.7):
    l=bpy.data.lights.new("l","SPOT" if spot else "AREA"); l.energy=e; l.color=col
    if spot: l.spot_size=math.radians(spot); l.spot_blend=blend; l.shadow_soft_size=size
    else: l.size=size
    o=bpy.data.objects.new("l",l); S.collection.objects.link(o); o.location=p; o.rotation_euler=(V(tgt)-V(p)).to_track_quat("-Z","Y").to_euler()
def glb(n,p,s,rz):
    bpy.ops.import_scene.gltf(filepath=G+n+".glb"); e=bpy.data.objects.new("e",None); S.collection.objects.link(e)
    for o in bpy.context.selected_objects:
        if not o.parent: o.parent=e
    e.location=p; e.scale=(s,)*3; e.rotation_euler=(0,0,rz)
def ped(x,y,r,h,m=marble):
    lathe("p",[(.0001,h),(r*.96,h),(r,h-.03),(r*1.03,h*.42),(r*1.14,h*.42),(r*1.16,h*.36),(r*1.17,0)],m,96,smooth=False).location=(x,y,0)
    ring("pg",(x,y,h-.015),r*.985,.012,goldg,"Z",96); ring("pg",(x,y,h*.38),r*1.155,.014,goldg,"Z",96); ring("ps",(x,y,.02),r*1.19,.018,strip,"Z",96)
def cam(p,t,f):
    c=bpy.data.objects.new("c",bpy.data.cameras.new("c")); S.collection.objects.link(c); S.camera=c; c.location=p; c.data.lens=f; c.rotation_euler=(V(t)-V(p)).to_track_quat("-Z","Y").to_euler(); return c
def column(x,y,Z,w=.62):
    box("col",(x,y,Z/2),(w,.4,Z),navy2,.02); 
    for s in(-1,1): tube("ce",[(x+s*w*.4,y-.21,.5),(x+s*w*.4,y-.21,Z-.2)],.012,gold,res=1)
    z=1.0
    while z<Z-.5: motif(lambda u,v,z=z:(x+u,y-.215,z+v),.24,gold,.075); z+=.56
    box("cb",(x,y,.2),(w*1.2,.55,.4),walnut,.02); box("cs",(x,y-.0,.42),(w*1.22,.57,.03),gold)
if mode in("hall","room"):
    quad("fl",(-14,-12,0),(14,-12,0),(14,12,0),(-14,12,0),floor)
    y=3.2; Z=8
    wall_arch(1.9,y,4.7,5.6,-1.15,4.95,Z,1.6,navy); quad("bk",(-1.5,y+1.6,0),(5.4,y+1.6,0),(5.4,y+1.6,Z),(-1.5,y+1.6,Z),navy2)
    wall_arch(-4.1,y,3.6,4.5,-7.6,-1.15,Z,2.6,navy); quad("bk",(-8,y+2.6,0),(-1,y+2.6,0),(-1,y+2.6,Z),(-8,y+2.6,Z),navy2)
    wall_arch(7.9,y,3.6,4.5,4.95,11,Z,2.6,navy); quad("bk",(4.6,y+2.6,0),(12,y+2.6,0),(12,y+2.6,Z),(4.6,y+2.6,Z),navy2)
    for x in(-1.42,5.22,-7.0): column(x,y-.2,Z)
    motif(lambda u,v:(1.9+u,y+1.56,4.0+v),.95,goldg,.045)
    if mode=="hall": ped(1.9,0,1.72,.62)
    for r,t in((2.55,.03),(2.68,.012),(3.75,.012),(3.88,.035)): 
        o=ring("fr",(1.9,0,0),r,t,gold,"Z",128); o.scale=(1,1,.12)
    for k in range(16):
        a=k*math.tau/16+math.pi/2*3; c,s=math.cos(a),math.sin(a)
        motif(lambda u,v:(1.9+c*(3.2+v)-s*u,s*(3.2+v)+c*u,.004),.42,gold,.05)
    ped(-4.1,y+.9,1.5,.35); glb("kiiz-uy",(-4.1,y+.9,.35),.78,.25)
    ped(7.6,y+.6,1.25,.5); glb("tigin-mashinasy",(7.6,y+.6,.5),1.1,-.4)
    light((1.9,-1.2,7.2),(1.9,.2,.6),2600,.35,spot=42); light((1.9,y+.5,5.0),(1.9,y+1.6,3.4),420,.8); light((1.9,y+.9,.4),(1.9,y+1.6,3),60,2)
    light((-4.1,1.2,5.5),(-4.1,y+.9,1),700,.3,spot=48); light((7.6,.8,5.5),(7.6,y+.6,1),800,.3,spot=46)
    for x in(-2.0,-6.0,5.8,10): light((x,y-.35,.15),(x,y-.1,5),45,.3)
    light((-7,-8,6),(0,2,1),260,5,(.35,.5,1)); light((9,-7,5),(3,1,1),160,5,(.4,.55,1))
    cam((0,-9.2,1.95),(0,0,2.05),27) if mode=="hall" else cam((1.9,-9.5,2.6),(1.9,0,3.2),24)
elif mode=="niche":
    # single exhibit niche, portrait
    quad("fl",(-6,-6,0),(6,-6,0),(6,3,0),(-6,3,0),floor)
    wall_arch(0,0,3.5,4.35,-4,4,7,0.05,navy); 
    a=arch(0,0,3.5,4.35); 
    lathe("cv",[(1.75,0),(1.75,4.4)],taupe,48,a0=0,a1=math.pi).location=(0,.03,0)
    lathe("dm",[(1.75*math.cos(t*math.pi/24),2.6+1.75*math.sin(t*math.pi/24)) for t in range(13)],taupe,48,a0=0,a1=math.pi).location=(0,.03,0)
    lathe("pd",[(.0001,.95),(1.9,.95),(1.93,.92),(1.93,.8),(1.97,.78),(1.97,.72),(1.9,.7),(1.9,0)],walnut,96,smooth=False)
    ring("g",(0,0,.94),1.92,.016,goldg,"Z",96); ring("g",(0,0,.75),1.975,.022,goldg,"Z",96); ring("g",(0,0,.70),1.93,.012,strip,"Z",96); ring("g",(0,0,.03),1.95,.02,strip,"Z",96)
    light((0,-.2,4.15),(0,.25,.95),420,.12,spot=95,blend=1); light((0,-5,4.5),(0,0,1.8),70,3); light((0,-4,1),(0,0,.4),25,2)
    lathe("lamp",[(.0001,0),(.13,0)],mat("lp",(1,1,1),emit=(1,.8,.5),es=30),24).location=(0,.45,4.05)
    cam((0,-8.4,2.1),(0,0,2.17),41 )
S.render.engine="CYCLES"; S.cycles.samples=SPP; S.cycles.use_denoising=True; S.cycles.max_bounces=5; S.cycles.sample_clamp_indirect=3; S.render.resolution_x=W; S.render.resolution_y=H; S.render.threads_mode="FIXED"; S.render.threads=TH
w=bpy.data.worlds.new("w");S.world=w;w.use_nodes=True;w.node_tree.nodes["Background"].inputs[0].default_value=(.01,.02,.05,1);w.node_tree.nodes["Background"].inputs[1].default_value=.35
S.view_settings.view_transform="AgX"; 
try: S.view_settings.look="AgX - Medium High Contrast"
except Exception as e: print(e)
S.view_settings.exposure=.75 if mode!="niche" else 1.25
S.render.filepath=out; bpy.ops.render.render(write_still=True)
