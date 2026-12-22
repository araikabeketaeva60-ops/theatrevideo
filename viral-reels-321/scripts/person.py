"""talk.mp4 + mattes -> public/person/%04d.webp (RGBA cut-out).  usage: person.py WORK F0 F1"""
import sys,os,subprocess,numpy as np,cv2
w,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); os.makedirs('public/person',exist_ok=True); W,H=1080,1920
p=subprocess.Popen(['ffmpeg','-v','error','-ss',str(a/30),'-i','public/talk.mp4','-frames:v',str(b-a),'-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
for f in range(a,b):
    i=np.frombuffer(p.stdout.read(W*H*3),np.uint8).reshape(H,W,3)
    m=cv2.resize(cv2.imread(f'{w}/matte/{f:04d}.png',0),(W,H),interpolation=cv2.INTER_CUBIC)
    m=np.clip((m.astype(np.float32)-20)*255/225,0,255).astype(np.uint8)
    cv2.imwrite(f'public/person/{f:04d}.webp',np.dstack([i,m]),[cv2.IMWRITE_WEBP_QUALITY,88])
