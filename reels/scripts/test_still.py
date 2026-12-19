import sys,numpy as np,cv2,subprocess
sys.path.insert(0,'.')
from look import retouch,grade
S='/tmp/claude-0/s/638305802825/scratchpad'
lm=np.load(S+'/lm.npy')
for t in [2.0,20.5,30.8]:
    i=int(round(t*60))
    b=subprocess.run(["ffmpeg","-v","error","-i",S+"/src.mp4","-vf",f"fps=60,select=eq(n\\,{i})","-frames:v","1","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
    fr=np.frombuffer(b,np.uint8).reshape(1280,720,3)
    r=retouch(fr,lm[i]); g=grade(r)
    x0,y0=np.maximum(lm[i].min(0).astype(int)-60,0); x1,y1=lm[i].max(0).astype(int)+60
    comp=np.hstack([fr[y0:y1,x0:x1],r[y0:y1,x0:x1],g[y0:y1,x0:x1]])
    comp=cv2.resize(comp,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4)
    cv2.imwrite(f"{S}/frames/cmp_{t}.png",cv2.cvtColor(comp,cv2.COLOR_RGB2BGR))
    cv2.imwrite(f"{S}/frames/full_{t}.png",cv2.cvtColor(np.hstack([fr,g]),cv2.COLOR_RGB2BGR))
    print(fr[100:400,100:400].reshape(-1,3).mean(0))
