"""Монтаж тізімі: бастапқы видеодағы уақыт (с). freeze = соңғы кадр қатып тұратын кадр саны."""
FPS=30; SPEED=1.08
CUTS=[ # id, in, out, tail(freeze frames)
 ('hook',   6.70,  8.80, 16),
 ('start',  9.17, 11.36, 0),
 ('bedph', 12.21, 15.68, 3),
 ('cups1', 30.34, 32.95, 0),
 ('cups2', 33.08, 35.42, 0),
 ('cups3', 37.50, 39.50, 4),
 ('goal1', 51.32, 52.64, 0),
 ('goal2', 53.28, 54.72, 0),
 ('goal3', 54.87, 56.48, 4),
 ('les1',  57.27, 58.35, 0),
 ('les2',  64.95, 68.48, 4),
 ('wow1',  72.95, 75.44, 5),
 ('wow2',  83.08, 85.20, 0),
 ('wow3',  85.58, 87.98, 5),
 ('form1', 90.92, 92.84, 0),
 ('form2', 93.24, 94.32, 10),
 ('cta1',  94.84, 96.34, 0),
 ('cta2',  96.84, 99.72, 3),
 ('cta3',  99.93, 101.47, 0),
 ('cta4', 101.70, 102.74, 34),
]
def timeline():
    out=[];f=0
    for i,a,b,t in CUTS:
        n=round((b-a)/SPEED*FPS); out.append(dict(id=i,src_in=a,src_out=b,start=f,speech=n,tail=t,end=f+n+t)); f+=n+t
    return out
if __name__=='__main__':
    for s in timeline(): print(s['id'],s['start'],s['end'],round(s['start']/30,2),round(s['end']/30,2))
