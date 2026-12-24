"""Сол жақ контурды уақыт бойынша медианаға шектеу (маскадан қалған дақтарды алады). refine.py-дан кейін жүргізіледі."""
import os,glob,json,cv2,numpy as np
from multiprocessing import Pool
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../public/frames');cv2.setNumThreads(1)
H=json.load(open(D+'/../../src/data.json'))['head'];F=sorted(glob.glob(D+'/fg/*.webp'))
def edge(p):
    a=cv2.imread(p,-1)[:,:,3]>110;e=np.where(a.any(1),a.argmax(1),-1).astype('f4');e[e>=0]-=H[int(os.path.basename(p)[:4])][0];e[e<-9e2]=np.nan;e[~a.any(1)]=np.nan;return e
def fix(z):
    p,lim=z;im=cv2.imread(p,-1);x=np.arange(1080)[None];im[:,:,3]=(im[:,:,3]*np.clip((x-lim[:,None])/14,0,1)).astype('u1');cv2.imwrite(p,im,[64,90])
if __name__=='__main__':
    with Pool(4) as q:
        E=np.array(q.map(edge,F,chunksize=16));med=np.nanmedian(E[:,:610],0);med=np.concatenate([med,np.full(110,med[-1])]);med=np.where(np.isnan(med),-400,med)
        med=np.convolve(np.pad(med,10,'edge'),np.ones(21)/21,'valid')
        Z=[]
        for p,e in zip(F,E):
            over=np.nansum((med-22-e)[100:610]>12)
            if over>15:Z.append((p,med-22+H[int(os.path.basename(p)[:4])][0]))
        print('түзетілетін кадр:',len(Z),[os.path.basename(z[0])[:4] for z in Z][::12]);q.map(fix,Z,chunksize=8)
