"""cover.py RAW MODEL T -> public/cover.jpg + public/cover_person.png (same grade as the reel)"""
import sys,subprocess,re,numpy as np,cv2,onnxruntime as ort
raw,model,t=sys.argv[1:4]; g=eval(re.search(r'GRADE = (\(.*?\))\n',open('scripts/cut.py').read(),re.S).group(1))
subprocess.run(['ffmpeg','-v','error','-y','-ss',t,'-i',raw,'-frames:v','1','-vf',g,'-q:v','1','public/cover.jpg'],check=True)
i=cv2.imread('public/cover.jpg'); s=ort.InferenceSession(model); W,H=736,1312
a=cv2.cvtColor(cv2.resize(i,(W,H),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB).astype(np.float32)/127.5-1
m=s.run(None,{s.get_inputs()[0].name:a.transpose(2,0,1)[None]})[0][0,0]
m=np.clip((cv2.resize(m,(1080,1920),interpolation=cv2.INTER_CUBIC)-.3)/.62,0,1)
core=cv2.erode((m>.5).astype(np.uint8),np.ones((9,9))); n,l,st,_=cv2.connectedComponentsWithStats(core); b=(l==1+st[1:,4].argmax()).astype(np.uint8)
m*=cv2.GaussianBlur(cv2.dilate(b,np.ones((31,31))).astype(np.float32),(0,0),4)
cv2.imwrite('public/cover_person.png',np.dstack([i,(m*255).astype(np.uint8)]))
