import bpy,bmesh,math
from mathutils import Vector as V
import os; T=os.path.join(os.path.dirname(os.path.abspath(__file__)),"tex","")
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
_m={}
def mat(name,col=(1,1,1),rough=.6,metal=0,tex=None,ds=True,emit=None,es=0):
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); 
    try: m.use_nodes=True
    except Exception: pass
    m.use_backface_culling=not ds
    b=next(n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value=(*col,1); b.inputs["Roughness"].default_value=rough; b.inputs["Metallic"].default_value=metal
    if tex:
        t=m.node_tree.nodes.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(T+tex,check_existing=True)
        m.node_tree.links.new(t.outputs[0],b.inputs["Base Color"])
    if emit: b.inputs["Emission Color"].default_value=(*emit,1); b.inputs["Emission Strength"].default_value=es
    return m
def mesh(name,vs,fs,m=None,uvs=None,smooth=False):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs],[],fs); me.validate()
    if uvs:
        l=me.uv_layers.new()
        for p in me.polygons:
            for k,li in enumerate(p.loop_indices): l.data[li].uv=uvs[p.index][k]
    if smooth:
        for p in me.polygons: p.use_smooth=True
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    return o
def quad(n,a,b,c,d,m,uv=((0,0),(1,0),(1,1),(0,1))): return mesh(n,[a,b,c,d],[(0,1,2,3)],m,[uv])
def box(n,c,s,m,bev=0,rot=None):
    x,y,z=[k/2 for k in s]
    vs=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    o=mesh(n,vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m); o.location=c
    if rot: o.rotation_euler=rot
    if bev:
        b=o.modifiers.new("b","BEVEL"); b.width=bev; b.segments=2
        for p in o.data.polygons:p.use_smooth=True
    return o
def tube(n,pts,r,m,closed=False,res=4,spline="POLY",radii=None):
    c=bpy.data.curves.new(n,"CURVE"); c.dimensions="3D"; c.bevel_depth=r; c.bevel_resolution=res; c.use_fill_caps=True
    s=c.splines.new(spline if spline=="POLY" else "NURBS"); s.points.add(len(pts)-1)
    for i,p in enumerate(pts):
        s.points[i].co=(*p,1); s.points[i].radius=radii[i] if radii else 1
    if spline!="POLY": s.use_endpoint_u=not closed; s.order_u=3; s.resolution_u=5
    s.use_cyclic_u=closed
    o=bpy.data.objects.new(n,c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def lathe(n,prof,m,seg=48,uvrep=(1,1),a0=0,a1=math.tau,smooth=True):
    vs=[];fs=[];uv=[];k=len(prof)
    for i in range(seg+1):
        a=a0+(a1-a0)*i/seg
        for r,z in prof: vs.append((r*math.cos(a),r*math.sin(a),z))
    L=[0]
    for j in range(1,k): L.append(L[-1]+math.dist(prof[j],prof[j-1]))
    for i in range(seg):
        for j in range(k-1):
            fs.append((i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1))
            u0,u1=i/seg*uvrep[0],(i+1)/seg*uvrep[0]; v0,v1=[L[q]/L[-1]*uvrep[1] for q in(j,j+1)]
            uv.append([(u0,v0),(u1,v0),(u1,v1),(u0,v1)])
    return mesh(n,vs,fs,m,uv,smooth)
def cyl(n,a,b,r,m,seg=24): 
    a,b=V(a),V(b); L=(b-a).length
    o=lathe(n,[(0.0001,0),(r,0),(r,L),(0.0001,L)],m,seg,smooth=False); o.location=a; o.rotation_mode="QUATERNION"; o.rotation_quaternion=(b-a).to_track_quat("Z","Y"); return o
def ring(n,c,R,r,m,axis="Y",seg=48):
    p=[]
    for i in range(seg):
        a=math.tau*i/seg; u,v=R*math.cos(a),R*math.sin(a)
        p.append({"Y":(c[0]+u,c[1],c[2]+v),"X":(c[0],c[1]+u,c[2]+v),"Z":(c[0]+u,c[1]+v,c[2])}[axis])
    return tube(n,p,r,m,True,3)
def export(path):
    bpy.ops.export_scene.gltf(filepath=path,export_format="GLB",export_image_format="JPEG",export_jpeg_quality=86,export_apply=True,export_yup=True)
