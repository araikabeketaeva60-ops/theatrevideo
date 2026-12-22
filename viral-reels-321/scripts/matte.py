"""Person matte (MODNet, Apache-2.0) for a frame range -> WORK/matte/%04d.png  usage: matte.py MODEL WORK F0 F1"""
import sys, subprocess, os, numpy as np, cv2, onnxruntime as ort
model, work, f0, f1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
os.makedirs(f'{work}/matte', exist_ok=True)
o=ort.SessionOptions(); o.intra_op_num_threads=1; s=ort.InferenceSession(model,o,providers=['CPUExecutionProvider'])
W,H=512,896
p=subprocess.Popen(['ffmpeg','-v','error','-ss',str(f0/30),'-i','public/talk.mp4','-frames:v',str(f1-f0),'-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
for f in range(f0,f1):
    a=np.frombuffer(p.stdout.read(W*H*3),np.uint8).reshape(H,W,3).astype(np.float32)/127.5-1
    m=s.run(None,{s.get_inputs()[0].name:a.transpose(2,0,1)[None]})[0][0,0]
    cv2.imwrite(f'{work}/matte/{f:04d}.png',(np.clip(m,0,1)*255).astype(np.uint8))
