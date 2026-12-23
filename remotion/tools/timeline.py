"""Монтаж кестесі: түпнұсқа уақыт -> 30 fps кадр. Audio да, Remotion да осыны қолданады."""
import json,sys,os
FPS=30; SP=1.06   # SP тек кадр сыртындағы дауысқа (биіктігі сақталады)
# id, src_a, frames, speed
P=[("A",2.04,51,1),("B1",4.62,46,1),("B2",6.60,19,1),("_p",7.23,4,0),("B3",7.23,22,1),
("C1",8.72,66,SP),("C2",11.34,62,SP),
("D1",14.30,24,SP),("D2",15.36,13,SP),("D3",16.14,44,SP),("D4",17.80,41,SP),("D5",19.62,42,SP),
("E1",22.40,28,SP),("E2",23.96,50,SP),("E3",25.86,20,SP),("E4",27.04,12,SP),("_q",27.50,8,0),
("F1",28.80,29,1),("F2",30.32,17,1),("F3",31.24,31,1),("F4",32.60,40,1),("O",33.95,51,1)]
segs=[];f=0
for i,a,n,s in P:
    segs.append(dict(id=i,src=a,start=f,n=n,speed=s,end_src=a+n/FPS*(s or 0))); f+=n
assert f==720,f
def fr(t):
    for s in segs:
        if s["speed"] and s["src"]-.03<=t<s["end_src"]+.05: return round(s["start"]+(t-s["src"])/s["speed"]*FPS)
    raise SystemExit(f"no seg for {t}")
W=dict(ji=2.10,sizge=2.26,alsiz=2.64,jauap=3.0,bere=3.32,me=3.5,masele1=4.66,jide=5.42,emes=5.76,masele2=6.66,promptta=7.24,
sondyqtan=8.74,men=9.26,mugalimderge=9.5,arnalgan=10.36,elu=11.36,daiyn=11.64,prompt=12.36,jinadym=12.88,
qmj=14.32,test=15.38,bagalau=16.16,kornekilik=16.96,jumys=17.82,video=18.62,tipti=19.62,sait=19.90,jasauga=20.38,
koshiresiz=22.42,jaqsha=23.98,oz=24.64,sabaq=24.98,auys=25.88,boldy=27.08,
jinaq=28.84,tegin=29.36,pikirge=30.34,PROMPT=31.26,dep=31.62,jazynyz=31.88,men2=32.62,direct=32.9,jiberemin=33.38)
words={k:max(0,fr(v)) for k,v in W.items()}
if __name__=="__main__":
    json.dump(dict(segs=segs,words=words),open(os.path.join(os.path.dirname(__file__),"../src/timeline.json"),"w"),indent=1)
    for s in segs: print(s["id"],s["start"],s["n"],round(s["end_src"],2),end=" | ")
    print();print(words)
