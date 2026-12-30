"""Matte (RVM) + colour grade. Only colour is touched on the subject; geometry is never altered.
usage: grade.py SRC MODEL OUT_PREFIX START_FRAME N_FRAMES [--still]
Writes PREFIX_open.mp4 (warm/open look) and PREFIX_tense.mp4 (muted/cooler background look)."""
import sys, subprocess, numpy as np, onnxruntime as ort, cv2, time
src, model, out, f0, n = sys.argv[1:4] + [int(x) for x in sys.argv[4:6]]
cv2.setNumThreads(1)
W, H = 720, 1280
o = ort.SessionOptions(); o.intra_op_num_threads = 1 if '--still' not in sys.argv else 2
S = ort.InferenceSession(model, o, providers=['CPUExecutionProvider'])
dec = subprocess.Popen(['ffmpeg','-v','error','-ss',f'{f0/30:.5f}','-i',src,'-an','-vf','fps=30,scale=720:1280:in_range=tv:out_range=pc,format=rgb24',
  '-frames:v',str(n),'-f','rawvideo','-'], stdout=subprocess.PIPE, bufsize=10**8)
def enc(name):
    return subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','720x1280','-r','30','-i','-',
     '-vf','scale=1080:1920:flags=lanczos:out_color_matrix=bt709:out_range=tv,unsharp=5:5:0.55:5:5:0,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','13','-g','15',
     '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-movflags','+faststart',name], stdin=subprocess.PIPE)
enco = [enc(f'{out}_{k}.mp4') for k in ('open','tense')]
rec = [np.zeros((1,1,1,1),np.float32)]*4
L = np.array([.2126,.7152,.0722],np.float32)
def curve(x):                       # soft S-curve
    return x + 0.20*(x*x*(3-2*x) - x)
def sat(x, s):
    l = (x@L)[...,None]; return l+(x-l)*s
def tone(x, wb, s):
    x = sat(x*np.array(wb,np.float32), s); return curve(np.clip(x,0,1))
yy, xx = np.mgrid[0:H,0:W].astype(np.float32)
d = np.sqrt(((xx-W*.47)/(W*.78))**2+((yy-H*.44)/(H*.62))**2)
fall = (1-np.clip(d-.45,0,1)*.42)[...,None]
t=time.time()
for i in range(n):
    b = dec.stdout.read(W*H*3)
    if len(b) < W*H*3: break
    x = np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)/255
    r = S.run(None, {'src':x.transpose(2,0,1)[None],'r1i':rec[0],'r2i':rec[1],'r3i':rec[2],'r4i':rec[3],'downsample_ratio':np.array([.3],np.float32)})
    rec = r[2:]
    a = cv2.erode(np.clip(r[1][0,0],0,1), np.ones((5,5),np.uint8))   # pull the edge in so no bright wallpaper rim stays on the subject
    a = cv2.GaussianBlur(a,(0,0),2.2)[...,None]
    # premultiplied blur so the subject never bleeds a halo into the softened wallpaper
    sm = cv2.resize(np.dstack([x*(1-a),1-a]),(W//4,H//4),interpolation=cv2.INTER_AREA)
    sm = cv2.GaussianBlur(sm,(0,0),2.6); bl = np.maximum(sm[...,3:],.02); bg = cv2.resize(sm[...,:3]/bl,(W,H))
    bg = np.clip(bg,0,1)
    for k,(wb,s,bwb,bs,bg_g,mix) in enumerate([
        ((.965,1.025,1.03),.96,(.97,.985,.96),.74,.80,.62),
        ((.94,1.015,1.065),.88,(.88,.95,1.06),.50,.60,.72)]):
        fg = tone(x*(1.04 if k==0 else .97),wb,s)
        b_ = tone((x*(1-mix)+bg*mix),bwb,bs)*bg_g*fall
        y = b_*(1-a)+fg*a
        enco[k].stdin.write((np.clip(y,0,1)*255+.5).astype(np.uint8).tobytes())
for e in enco: e.stdin.close(); e.wait()
print(f0, i+1, 'frames', round(time.time()-t,1),'s')
