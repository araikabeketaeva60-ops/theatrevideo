"""Pass 1: detect 478 face-mesh landmarks on every source frame (60fps), save + temporally smooth."""
import sys, subprocess, numpy as np
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
src, model, out = sys.argv[1:4]
W, H = 720, 1280
opts = vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=model),
        running_mode=vision.RunningMode.VIDEO, num_faces=1,
        min_face_detection_confidence=0.4, min_tracking_confidence=0.4)
det = vision.FaceLandmarker.create_from_options(opts)
import atexit; atexit.register(det.close)
p = subprocess.Popen(["ffmpeg","-v","error","-i",src,"-vf","fps=60","-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
L=[]; i=0
while True:
    b = p.stdout.read(W*H*3)
    if len(b) < W*H*3: break
    fr = np.frombuffer(b,np.uint8).reshape(H,W,3)
    r = det.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(fr)), int(i*1000/60))
    if r.face_landmarks:
        L.append(np.array([[q.x*W,q.y*H] for q in r.face_landmarks[0]],np.float32))
    else:
        L.append(np.full((478,2),np.nan,np.float32))
    i+=1
L=np.stack(L)
bad=np.isnan(L[:,0,0]); print("frames",len(L),"missing",bad.sum())
# fill gaps by nearest valid frame
idx=np.where(~bad)[0]
for k in np.where(bad)[0]:
    L[k]=L[idx[np.argmin(abs(idx-k))]]
# temporal smoothing (gaussian, sigma ~2.5 frames @60fps) -> stable masks, no flicker
from scipy.ndimage import gaussian_filter1d
Ls=gaussian_filter1d(L,2.5,axis=0,mode="nearest")
np.save(out,Ls)
