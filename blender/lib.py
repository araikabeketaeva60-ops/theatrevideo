import bpy, math, os, random
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__)); T=D+'/tex/'
pi=math.pi; sin=math.sin; cos=math.cos
def reset(w,h,samples=20,transparent=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=samples; c.use_denoising=True
    try: c.denoiser='OPENIMAGEDENOISE'
    except Exception: pass
    c.max_bounces=4; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=3; c.use_adaptive_sampling=True; c.adaptive_threshold=.04
    c.sample_clamp_indirect=3; c.caustics_reflective=False; c.caustics_refractive=False
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=transparent; s.render.use_persistent_data=True
    s.view_settings.view_transform='Standard' if transparent else 'AgX'
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if transparent else 'RGB'; s.render.image_settings.compression=30
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    return s
def world(col,st):
    n=bpy.context.scene.world.node_tree.nodes.get('Background')
    if n is None:
        nt=bpy.context.scene.world.node_tree; n=nt.nodes.new('ShaderNodeBackground'); o=nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(n.outputs[0],o.inputs[0])
    n.inputs[0].default_value=(*col,1); n.inputs[1].default_value=st
def lin(c): return tuple(((x/255)/12.92 if x/255<.04045 else ((x/255+.055)/1.055)**2.4) for x in c)
_n=[0]
def mat(col,rough=.6,sss=0,sheen=0,metal=0,emit=0,img=None,trans=0,coat=0,alpha=1,vcol=False,bump=0,rep=1,emitcol=None):
    m=bpy.data.materials.new('m'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes.get('Principled BSDF'); I=b.inputs
    c=(*lin(col),1); I['Base Color'].default_value=c; I['Roughness'].default_value=rough; I['Metallic'].default_value=metal
    if sss: I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(.08,.03,.02); I['Subsurface Scale'].default_value=.6
    if sheen: I['Sheen Weight'].default_value=sheen; I['Sheen Roughness'].default_value=.4
    if coat: I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.08
    if trans: I['Transmission Weight'].default_value=trans
    if alpha<1: I['Alpha'].default_value=alpha
    if emit: I['Emission Color'].default_value=(*lin(emitcol or col),1); I['Emission Strength'].default_value=emit
    if img:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(T+img,check_existing=True); nt.links.new(t.outputs[0],I['Base Color'])
        if rep!=1:
            uv=nt.nodes.new('ShaderNodeUVMap'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(rep,1,1); nt.links.new(uv.outputs[0],mp.inputs[0]); nt.links.new(mp.outputs[0],t.inputs[0])
    if vcol:
        a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'; nt.links.new(a.outputs[0],I['Base Color'])
    if bump:
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=60; bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02
        nt.links.new(n.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],I['Normal'])
    return m
def fin(o,m,par,sm=True):
    if m: o.data.materials.append(m)
    if par: o.parent=par
    if sm and o.type=='MESH':
        for p in o.data.polygons: p.use_smooth=True
    return o
def empty(loc=(0,0,0),par=None):
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.location=loc
    if par: e.parent=par
    return e
def ball(loc,r,m,par=None,s=(1,1,1),rot=(0,0,0),seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=r); o=bpy.context.object
    o.location=loc; o.scale=s; o.rotation_euler=rot; return fin(o,m,par)
def box(loc,s,m,par=None,rot=(0,0,0),bev=.02):
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.location=loc; o.rotation_euler=rot
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3
    return fin(o,m,par,False)
def mesh(name,v,f,m,par=None,uv=None,sm=True):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.update(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    if uv:
        l=me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            for li,u in zip(p.loop_indices,uv[p.index]): l.data[li].uv=u
    return fin(o,m,par,sm)
def lathe(prof,m,par=None,loc=(0,0,0),seg=48,wav=0,wn=8,rot=(0,0,0),sub=1):
    """prof: (r,z) тізімі; wav — етек толқыны"""
    v=[];f=[];uv=[];n=len(prof)
    for i,(r,z) in enumerate(prof):
        for j in range(seg):
            a=2*pi*j/seg; k=1+wav*(i/(n-1))*cos(a*wn); v.append((r*k*cos(a),r*k*sin(a),z))
    for i in range(n-1):
        for j in range(seg):
            q=(j+1)%seg; f.append((i*seg+j,i*seg+q,(i+1)*seg+q,(i+1)*seg+j)); uv.append([(j/seg,i/(n-1)),((j+1)/seg,i/(n-1)),((j+1)/seg,(i+1)/(n-1)),(j/seg,(i+1)/(n-1))])
    o=mesh('l',v,f,m,par,uv); o.location=loc; o.rotation_euler=rot
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=1; s.render_levels=1
    return o
def tube(pts,r,m,par=None,loc=(0,0,0),taper=None,cyc=False):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=5; c.use_fill_caps=True
    s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.order_u=3; s.use_endpoint_u=True; s.use_cyclic_u=cyc; s.resolution_u=8
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=taper[i] if taper else 1
    o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; c.materials.append(m); o.parent=par; return o
def torus(loc,R,r,m,par=None,rot=(0,0,0),s=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=64,minor_segments=16); o=bpy.context.object; o.location=loc; o.rotation_euler=rot; o.scale=s; return fin(o,m,par)
_ft=[None]
def fluff(o,strength=.05,size=.06):
    t=bpy.data.textures.new('fl','CLOUDS'); t.noise_scale=size
    s=o.modifiers.new('s','SUBSURF'); s.levels=2; s.render_levels=2
    d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=strength; d.mid_level=.4; return o
def light(loc,e,size,col=(255,255,255),target=(0,0,.6)):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=size; l.color=lin(col); o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def camera(loc,target,lens=85):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); c.lens=lens; o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; return o
def studio():
    world((.55,.65,.95),.45)
    light((-2.5,-4,3.5),260,2,(255,236,205)); light((3,-3,1.5),70,2.5,(190,215,255)); light((1.5,3.5,3),330,1.2,(255,205,120)); light((-2.5,3,2.5),220,1.2,(140,190,255))
