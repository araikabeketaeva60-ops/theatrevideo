"""Split the real handwriting photo into plate / black ink / red strike / red word layers.
usage: ink.py STILL.png   (1080x1920 frame of the paper clip)"""
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]).astype(np.float32); H,W,_ = im.shape
def poly(p, blur=0):
    m = np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array(p,np.int32)],255); return m
pen = poly([(672,640),(700,628),(724,650),(762,684),(775,668),(824,668),(842,694),(918,784),(944,838),(972,955),(985,1062),(950,1050),(905,985),(780,830),(690,690)])
wide = poly([(664,655),(690,655),(745,655),(780,675),(860,680),(1000,900),(1035,1130),(920,1140),(670,790)])
pen_t = poly([(668,634),(682,632),(697,652),(722,664),(762,700),(764,682),(780,668),(826,684),(918,784),(972,955),(905,985),(690,690)])
b,g,r = cv2.split(im); lum = im.mean(2)
paper = poly([(0,225),(1080,600),(1080,1640),(0,1330)])
# smooth paper estimate from ink-free, pen-free paper pixels
bad = ((lum<cv2.GaussianBlur(cv2.dilate(lum,np.ones((25,25))),(0,0),12)-16)|(r-g>22)).astype(np.uint8)*255
bad = cv2.dilate(bad,np.ones((9,9))) | cv2.dilate(pen|wide,np.ones((13,13)))
ok = ((paper>0)&(bad==0)).astype(np.float32); s=28
def nblur(s):
    d = cv2.GaussianBlur(ok,(0,0),s); return np.dstack([cv2.GaussianBlur(im[...,c]*ok,(0,0),s)/(d+1e-6) for c in range(3)]), d
near, dn = nblur(s); far, _ = nblur(95)
t = np.clip(dn/.25,0,1)[...,None]; smooth = near*t+far*(1-t)   # wide holes fall back to the broad paper tone
smooth = cv2.GaussianBlur(smooth,(0,0),14)
grain = im-cv2.GaussianBlur(im,(0,0),3)
patch = np.tile(grain[1010:1190,150:650],(11,3,1))[:H,:W]
text = poly([(0,310),(130,320),(480,440),(1080,620),(1080,770),(960,790),(720,810),(520,850),(260,720),(0,500)])
fill = cv2.GaussianBlur((cv2.dilate(pen|wide,np.ones((9,9))) | (text&bad)).astype(np.float32)/255,(0,0),2.5)[...,None]
inside = (cv2.erode(paper,np.ones((3,3)))>0)[...,None]
plate = np.where(inside, im*(1-fill)+(smooth+patch)*fill, im)
cv2.imwrite('public/plate.jpg',plate,[1,94])
# keep the letters that touch the pen, drop the pen itself
notpen = 1-cv2.GaussianBlur((pen_t>0).astype(np.float32),(0,0),1.2)
black = np.clip((plate[...,2]-r)/(plate[...,2]-62),0,1); black = np.nan_to_num(np.clip((black-.3)/.5,0,1))*(text>0)*notpen
red = np.clip((r-(g+b)/2-18)/80,0,1)
word = poly([(385,590),(440,578),(620,660),(632,700),(560,712),(455,700),(385,650)]); strike = poly([(270,645),(400,680),(560,728),(705,780),(705,800),(560,765),(400,715),(270,672)])
# red ink edges leak faintly into black: keep only blobs with a solid core
n_,lab,st,_c=cv2.connectedComponentsWithStats((black>.02).astype(np.uint8))
core=np.array([np.count_nonzero((lab==i)&(black>.9))>60 for i in range(n_)]); core[0]=False; black=black*core[lab]
def save(n,a,col,crop=None):
    o=np.zeros((H,W,4),np.uint8); o[...,:3]=col; o[...,3]=(np.clip(a,0,1)*255)
    if crop: x0,y0,x1,y1=crop; o=o[y0:y1,x0:x1]
    cv2.imwrite(f'public/{n}.png',o)
save('ink_black',black,(48,42,40)); save('ink_strike',red*(strike>0)*(word==0),(62,40,205)); 
wa=red*(word>0); save('ink_word',wa,(62,40,205))
# "барды" for the answer sheets: her own, cleanly written "барады" without the second "а" (the red marker clogs the "ы")
M=cv2.getRotationMatrix2D((480,720),17,1); M=np.array([[4,0,-4*270],[0,4,-4*620]],float)@np.vstack([M,[0,0,1]])
w=cv2.warpAffine(black.astype(np.float32),M,(1680,880),flags=cv2.INTER_CUBIC); w=np.clip((w-.5)/.35,0,1)
L=w.copy(); L[:,729:]=0
R=w.copy(); R[:,:900]=0; R[:528,:1008]=0
R=cv2.warpAffine(R,np.float32([[1,0,-280],[0,1,9]]),(1680,880))
w=cv2.GaussianBlur(np.maximum(L,R),(0,0),1.1); yy,xx=np.where(w>.3); w=w[yy.min()-12:yy.max()+12,xx.min()-12:xx.max()+12]
o=np.zeros((*w.shape,4),np.uint8); o[...,:3]=(110,60,32); o[...,3]=np.clip(w,0,1)*255; cv2.imwrite('public/bardy.png',o)
