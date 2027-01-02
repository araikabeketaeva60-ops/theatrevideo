# Edit decision list: source in/out seconds (from measured speech energy + word timestamps)
FPS=60
SEG=[('A',1.94,5.84),('B',6.58,8.22),('C',8.30,9.44),('D',9.68,10.96),('E',11.62,14.94),
     ('F',15.64,18.88),('G',19.00,22.02),('H',22.58,25.38),('I',25.72,27.36),('J',27.62,29.12),
     ('K',29.98,33.00),('L',33.38,36.10)]
HOLD=1.3   # freeze on last frame for CTA
EDL=[];_t=0
for n,a,b in SEG:
    fa=round(a*FPS);fb=round(b*FPS);EDL.append((n,fa,fb,_t));_t+=fb-fa
NF=_t+round(HOLD*FPS);DUR=NF/FPS
def T(src):
    "source second -> timeline second"
    f=src*FPS
    for n,a,b,t in EDL:
        if f<b: return (t+max(f,a)-a)/FPS
    return (_t)/FPS
START={n:t/FPS for n,a,b,t in EDL}
if __name__=='__main__':
    print(NF,DUR);[print(n,round(t/FPS,2)) for n,a,b,t in EDL]
