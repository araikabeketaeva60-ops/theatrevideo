import sys,subprocess as sp,numpy as np,onnxruntime as ort,cv2
k,K=int(sys.argv[1]),int(sys.argv[2]);N=int(sys.argv[3]);W,H=720,1280
a,b=N*k//K,N*(k+1)//K;w=min(a,20)
o=ort.SessionOptions();o.intra_op_num_threads=1
s=ort.InferenceSession('models/rvm.onnx',o)
p=sp.Popen(['ffmpeg','-v','error','-ss',str((a-w)/60+1e-4),'-i','src60.mp4','-frames:v',str(b-a+w),'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=sp.PIPE)
q=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','gray','-s',f'{W}x{H}','-r','60','-i','-','-c:v','ffv1','-pix_fmt','gray',f'matte{k}.mkv'],stdin=sp.PIPE)
r=[np.zeros((1,1,1,1),np.float32)]*4;d=np.array([.3],np.float32);n=0
while True:
    u=p.stdout.read(W*H*3)
    if len(u)<W*H*3:break
    x=np.frombuffer(u,np.uint8).reshape(H,W,3).transpose(2,0,1)[None].astype(np.float32)/255
    out=s.run(None,dict(src=x,r1i=r[0],r2i=r[1],r3i=r[2],r4i=r[3],downsample_ratio=d));r=out[2:]
    if n>=w:q.stdin.write((out[1][0,0]*255+.5).astype(np.uint8).tobytes())
    n+=1
q.stdin.close();q.wait();print(k,n-w,b-a)
