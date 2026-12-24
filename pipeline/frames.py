"""Кадрлар: шу басу -> түс/жарық түзету -> адам маскасы (RVM) -> 1080x1920 bg/fg қабаттары + бас трекингі."""
import sys,subprocess,json,os,numpy as np,cv2,onnxruntime as ort
from multiprocessing import Pool
from cuts import *
S,V=sys.argv[1],sys.argv[2]; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../public/frames'); W,H=720,1280
cv2.setNumThreads(1)
def grade(f,gain):
    x=f.astype('f4')/255; x=np.clip(x-np.array([.016,.006,.014],'f4'),0,1)*gain
    x=x*np.array([1.05,1.0,.95],'f4')                       # BGR: қызғылт реңкті бейтараптау
    x=np.clip(x,0,1)**.66
    x=np.where(x<.72,x,.72+(1-np.exp(-(x-.72)/.26))*.26)    # жарық жерлерді жұмсарту
    l=x@np.array([.11,.59,.30],'f4'); l=l[...,None]
    sh=np.clip(1-l/.35,0,1)
    x=l+(x-l)*(1.06-.35*sh)+sh*np.array([.050,.024,.010],'f4')*np.clip(l/.06,0.25,1)  # көлеңкеге #101C30 реңкі
    return np.clip(x,0,1)
def job(g):
    o=ort.SessionOptions();o.intra_op_num_threads=1;o.inter_op_num_threads=1
    s=ort.InferenceSession(S+'/m/rvm/p.onnx',o); sh={i.name:i.shape for i in s.get_inputs()}; tr={}
    for c in g:
        pre=.4; t0=c['src_in']-pre; n=c['speech']
        raw=subprocess.run(['ffmpeg','-v','error','-threads','1','-ss',f'{t0:.3f}','-i',V,'-t',f"{c['src_out']-t0+.15:.3f}",'-vf','fps=30,hqdn3d=4:3:9:7','-pix_fmt','bgr24','-f','rawvideo','-'],capture_output=True).stdout
        F=np.frombuffer(raw,'u1').reshape(-1,H,W,3); st={k:np.zeros(sh[k],'f4') for k in sh if k!='src'}
        lum=np.array([f[560:760,180:350].mean() for f in F]); lum=np.convolve(np.pad(lum,7,'edge'),np.ones(15)/15,'valid')
        want={}
        for k in range(n): want.setdefault(min(len(F)-1,round((pre+k/FPS*SPEED)*FPS)),[]).append(c['start']+k)
        for i in range(8 if pre else 0,max(want)+1):
            x=grade(F[i],np.clip(74/lum[i],.8,1.45))
            r=s.run(None,{'src':(x[...,::-1]).transpose(2,0,1)[None].astype('f4'),**st}); st=dict(zip(['r1i','r2i','r3i','r4i'],r[2:6]))
            if i not in want: continue
            a=np.clip((r[1][0,0]-.12)/.8,0,1); a=cv2.GaussianBlur(a,(0,0),1.2)
            up=cv2.resize(x,(1080,1920),interpolation=cv2.INTER_CUBIC); up=np.clip(up+.45*(up-cv2.GaussianBlur(up,(0,0),2.0)),0,1)
            up=(up*255+np.random.default_rng(i).normal(0,1.1,up.shape[:2])[...,None]).clip(0,255).astype('u1')
            A=(cv2.resize(a,(1080,1920),interpolation=cv2.INTER_CUBIC).clip(0,1)*255).astype('u1')
            A=A[620:1340].copy(); A[-110:]=(A[-110:]*np.linspace(1,0,110)[:,None]).astype('u1')
            top=np.argmax((a>.5).sum(1)>20); band=a[top:top+260]; cx=(band.sum(0)*np.arange(W)).sum()/band.sum()
            for k in want[i]:
                cv2.imwrite(f'{OUT}/bg/{k:04d}.jpg',up,[1,90]); cv2.imwrite(f'{OUT}/fg/{k:04d}.webp',np.dstack([up[620:1340],A]),[64,86]); tr[k]=(float(cx*1.5),float(top*1.5))
    return tr
if __name__=='__main__':
    for d in('bg','fg'): os.makedirs(f'{OUT}/{d}',exist_ok=True)
    T=timeline(); only=sys.argv[3:] ; G=[[c] for c in sorted(T,key=lambda c:-c['speech']) if not only or c['id'] in only]
    tr={}
    with Pool(4) as p:
        for r in p.imap_unordered(job,G): tr.update(r)
    if only:  # ішінара есептеу: бұрынғы трекингпен біріктіру
        old=json.load(open(os.path.dirname(OUT)+'/../src/data.json')); tr={**{k:tuple(old['head'][k]) for k in range(old['total']) if old['frame'][k]==k},**tr}
    if tr:
        N=T[-1]['end']; idx=[]; last=0
        for k in range(N):
            if k in tr: last=k
            idx.append(last)
        P=np.array([tr[k] for k in idx]); K=np.hanning(13);K/=K.sum(); P=np.stack([np.convolve(np.pad(P[:,j],6,'edge'),K,'valid') for j in(0,1)],1)
        json.dump(dict(total=N,fps=FPS,frame=idx,head=P.round(1).tolist(),cuts=T),open(os.path.dirname(OUT)+'/../src/data.json','w'))
    print('ok',len(tr))
