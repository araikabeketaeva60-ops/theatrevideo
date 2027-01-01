# logo cleanup + light denoise + upscale + warm grade
import subprocess,numpy as np,cv2,sys
W,H=720,1280
src,t0,t1,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
d=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-vf',f'fps=30,trim=start={t0}:end={t1},setpts=PTS-STARTPTS','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
vf=("hqdn3d=1.2:1.0:3:3,scale=1440:2560:flags=lanczos,cas=0.35,"
 "eq=contrast=1.05:brightness=0.015:saturation=1.02,"
 "colorbalance=rs=0.00:gs=-0.012:bs=0.035:rm=0.03:gm=-0.015:bm=-0.002:rh=0.012:gh=0:bh=-0.01,format=yuv420p")
e=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf',vf,'-c:v','libx264','-crf','12','-preset','veryfast','-g','15','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',out],stdin=subprocess.PIPE)
# the printed logo lives in this band of the chest; paper is rejected by size
X0,X1,Y0,Y1=0,230,860,1200
k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7));kc=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))
n=0
while True:
  b=d.stdout.read(W*H*3)
  if len(b)<W*H*3:break
  f=np.frombuffer(b,np.uint8).reshape(H,W,3).copy()
  r=f[Y0:Y1,X0:X1];hsv=cv2.cvtColor(r,cv2.COLOR_BGR2HSV)
  m=((hsv[...,2]>88)&(hsv[...,1]<80)).astype(np.uint8)
  paper=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((27,27),np.uint8))
  paper=cv2.dilate(paper,np.ones((7,7),np.uint8))
  warm=(r[...,0].astype(int)<=r[...,2].astype(int)+4)
  m=(m&(1-paper)&warm).astype(np.uint8)
  j=cv2.morphologyEx(m,cv2.MORPH_CLOSE,kc)
  c,l,s,_=cv2.connectedComponentsWithStats(j)
  keep=np.zeros_like(m)
  for i in range(1,c):
    x,y,w,h,a=s[i]
    touch=(y==0 or y+h==Y1-Y0 or x+w==X1-X0)
    if 12<a<4500 and w<130 and h<75 and x+w/2<185 and 60<y+h/2<300 and not touch: keep|=((l==i)&1).astype(np.uint8)*(m|cv2.erode(j,None))
  if keep.any():
    mk=cv2.dilate(keep,k);o=cv2.inpaint(r,mk,4,cv2.INPAINT_TELEA)
    a=cv2.GaussianBlur(mk.astype(np.float32),(0,0),1.5)[...,None]
    g=np.random.default_rng(n).normal(0,2.2,r.shape[:2])[...,None]
    f[Y0:Y1,X0:X1]=np.clip(r*(1-a)+(o+g)*a,0,255).astype(np.uint8)
  e.stdin.write(f.tobytes());n+=1
e.stdin.close();e.wait();print(out,n)
