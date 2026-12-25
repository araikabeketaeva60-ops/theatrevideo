import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *; import chars as C, os, time
# job: name w h frames ; usage: out job[:frames-subset-test]
out=sys.argv[1]; jobs=sys.argv[2:]; test=os.environ.get('TEST')
bpy.context.preferences.system  # init
def run(job):
    kind,act=job.split('-'); W,H=400,500
    if kind.startswith('d') and kind[1:].isdigit(): W,H,n=(520,640,24 if act=='dance' else 18); cam=((0,-9,1.25),(0,0,.66),165)
    elif kind in('qyz','queen'): W,H,n=(560,800,36); cam=((0,-9,1.3),(0,0,.84),150)
    elif kind[:4]=='bird': W,H,n=(360,320,12); cam=((0,-9,1.0),(0,0,.37),240)
    else: W,H,n=(440,540,24); cam=((0,-9,1.0),(0,0,.55),205)
    s=reset(W,H,int(os.environ.get('SPP','20'))); s.render.threads_mode='FIXED'; s.render.threads=int(os.environ.get('THR','4')); studio(); camera(*cam)
    if kind.startswith('d') and kind[1:].isdigit(): g=C.dwarf(int(kind[1:])); p=lambda t:C.pose_dwarf(g,act,t)
    elif kind in('qyz','queen'): g=C.lady(kind); p=lambda t:C.pose_lady(g,act,t)
    elif kind[:4]=='bird': g=C.bird(*[((60,150,215),(255,240,220)),((235,90,90),(255,236,200)),((250,190,60),(255,250,230))][int(kind[4])]); p=lambda t:C.pose_bird(g,t)
    else: g=C.animal(kind); p=lambda t:C.pose_animal(g,t)
    fr=[int(float(test)*n)] if test else range(n)
    for f in fr:
        fn=f'{out}/{job}/{f:03d}.png'
        if os.path.exists(fn): continue
        p(f/n); t0=time.time(); s.render.filepath=fn; bpy.ops.render.render(write_still=True); print(job,f,round(time.time()-t0,2),file=sys.stderr,flush=True)
for j in jobs: run(j)
