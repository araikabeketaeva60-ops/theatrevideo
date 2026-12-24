"""Масканы тазалау: адамнан бөлек «түтінді» алып, шетін анықтау. Бір рет жүргізіледі (frames.py-дан кейін)."""
import os,glob,cv2,numpy as np
from multiprocessing import Pool
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../public/frames');cv2.setNumThreads(1)
ramp=np.ones((720,1),'f4');ramp[-110:,0]=np.linspace(1,0,110)
def job(p):
    a=cv2.imread(p,-1)[...,3].astype('f4')/255;a=np.where(ramp>.08,np.clip(a/np.maximum(ramp,.08),0,1),0)
    solid=cv2.morphologyEx((a>.95).astype('u1'),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(31,31)))
    n,l,st,_=cv2.connectedComponentsWithStats(solid)
    keep=np.isin(l,[i for i in range(1,n) if st[i,4]>9000]).astype('u1')
    near=cv2.GaussianBlur(cv2.dilate(keep,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25))).astype('f4'),(0,0),4)
    m=cv2.GaussianBlur(np.clip((a-.42)/.48,0,1)*np.clip(near*1.3-.15,0,1),(0,0),1.1)*ramp
    rgb=cv2.imread(f'{D}/bg/'+os.path.basename(p).replace('webp','jpg'))[620:1340]
    cv2.imwrite(p,np.dstack([rgb,(m*255).astype('u1')]),[64,88])
if __name__=='__main__':
    F=sorted(glob.glob(D+'/fg/*.webp'))
    with Pool(4) as q:q.map(job,F,chunksize=8)
    print(len(F))
