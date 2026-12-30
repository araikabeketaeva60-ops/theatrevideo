"""Түпнұсқа саундтрек (осы фильмге арнап жазылған, D-dur, 60 BPM: 1 соққы = 30 кадр).
Аспаптар: MuseScore General SoundFont (MIT). Нәтиже: <work>/*.wav стемдер."""
import mido, sys, os, subprocess, random
from concurrent.futures import ThreadPoolExecutor
out=sys.argv[1]; os.makedirs(out,exist_ok=True); random.seed(7)
N={n:i for i,n in enumerate(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])}
def m(s): return N[s[:-1]]+12*(int(s[-1])+1)
P=dict(piano=0,strings=48,slow=49,cello=42,violin=40,harp=46,celesta=8,glock=9,horn=60,bass=43,pizz=45)
E={k:[] for k in P}
def n(i,t,d,p,v,hum=.012): 
    t=max(0,t+(random.uniform(-hum,hum) if i in('piano','harp','celesta') else 0)); E[i].append((t,d,m(p) if isinstance(p,str) else p,max(1,min(127,int(v+random.uniform(-3,3))))))
# такт (4 с) гармониясы: бас, аккорд дауыстары
B=[('D2','A3 D4 E4 F#4'),('D2','F#3 A3 D4 E4'),('C#2','E3 A3 C#4 E4'),
   ('B1','F#3 B3 D4 A4'),('G1','G3 B3 D4 F#4'),('D2','F#3 A3 D4 A4'),
   ('G1','G3 B3 D4 A4'),('A1','A3 C#4 E4 A4'),('B1','F#3 B3 D4 F#4'),('D2','A3 D4 F#4 A4'),
   ('G1','B3 D4 G4 B4'),('A1','C#4 E4 A4 B4'),('B1','D4 F#4 A4 B4'),('G1','B3 D4 F#4 A4'),('D2','A3 D4 E4 F#4')]
for b,(bs,ch) in enumerate(B):
    t=b*4; c=ch.split(); lo=m(bs)
    if b==0:                                             # жалғыз фортепиано
        n('piano',.4,3.5,'D3',44);n('piano',.4,3.5,'A3',40); n('piano',1.4,2.6,'E4',38);n('piano',2.4,1.6,'A3',36)
    elif b in(1,2,3,4,5):
        pat=[lo+12,m(c[0]),m(c[1]),m(c[2]),m(c[3]),m(c[2]),m(c[1]),m(c[2])]
        for i,p in enumerate(pat): n('piano',t+i*.5,2.2 if i==0 else 1.1,p,46-(i>0)*8+(b>2)*3)
    elif b in(6,7,8,9):
        pat=[lo+12,m(c[0]),m(c[2]),m(c[1]),m(c[3]),m(c[1]),m(c[2]),m(c[0])]
        for i,p in enumerate(pat): n('piano',t+i*.5,1.2,p,54-(i%2)*8+b-6)
        for i in range(8): n('pizz',t+i*.5,.3,[lo+24,m(c[1]),m(c[2]),m(c[1]),lo+24,m(c[2]),m(c[3]),m(c[2])][i],50+(i%4==0)*12)
        for i in range(4): n('celesta',t+i+.5,.8,m(c[(i*2+1)%4])+12,36+3*(i%2))
    elif b in(10,11,12):
        for i,p in enumerate([lo+12,lo+19]+[m(x) for x in c]+[m(c[2]),m(c[1])]): n('piano',t+i*.5,1.8,p,62-(i>0)*8-(b==12)*6)
        for i,x in enumerate(c+[c[0],c[1],c[2],c[3]]): n('harp',t+i*.25,2,m(x)+(12 if i>3 else 0),46)
        n('horn',t,3.9,m(c[0]),54-(b==12)*10); n('horn',t,3.9,m(c[1]),48-(b==12)*10)
    elif b==13:
        for i,p in enumerate([lo+12,m(c[0]),m(c[1]),m(c[2])]): n('piano',t+i,3,p,44-i*3)
    else:
        for i,p in enumerate(['D2','A2','D3','A3','E4','F#4']): n('piano',t+i*.16,3.8,p,44-i)
    if b>=1:
        v={1:30,2:34,3:42,4:46,5:48,6:46,7:50,8:52,9:58,10:74,11:76,12:62,13:46,14:38}[b]
        for x in c[:3]: n('slow',t,4.15,m(x),v)
        if b>=3: n('bass',t,4.05,lo+12 if lo<28 else lo,v-4)
    if b in(10,11,12): 
        for x in c[1:]: n('strings',t,4.1,m(x),60 if b<12 else 46)
# тақырып: әуен
mel=lambda i,L,v,tr=0:[n(i,t,d,m(p)+tr,v) for t,d,p in L]
mel('piano',[(.4,1,'F#5'),(1.4,1,'E5'),(2.4,1.6,'A4')],54)
mel('piano',[(4,1.5,'F#5'),(5.5,.5,'G5'),(6,1,'A5'),(7,1,'F#5'),(8,1.5,'E5'),(9.5,.5,'D5'),(10,2,'E5')],56)
mel('cello',[(12,1.5,'D4'),(13.5,.5,'E4'),(14,2.05,'F#4'),(16,1.5,'G4'),(17.5,.5,'F#4'),(18,1.05,'D4'),(19,1.05,'B3'),(20,2.05,'A3'),(22,1.05,'D4'),(23,1.05,'E4')],76)
mel('piano',[(13,1,'A5'),(15,1,'F#5'),(17,1,'B5'),(19,1,'A5'),(21,1,'F#5'),(23,1,'E5')],42)
W=[(24,.5,'D5'),(24.5,.5,'G5'),(25,1,'B5'),(26,.5,'A5'),(26.5,.5,'G5'),(27,1,'D5'),(28,.5,'E5'),(28.5,.5,'A5'),(29,1,'C#6'),(30,.5,'B5'),(30.5,.5,'A5'),(31,1,'E5'),(32,.5,'F#5'),(32.5,.5,'B5'),(33,1,'D6'),(34,.5,'C#6'),(34.5,.5,'B5'),(35,1,'A5')]
mel('piano',W,62); mel('strings',[(t,d,p) for t,d,p in W if d==1],50,-12)
mel('violin',[(32,2.05,'B4'),(34,1,'D5'),(35,1.05,'E5')],46)
# лента байланған сәт — 36-секунд
for i,p in enumerate(['D4','F#4','A4','D5','F#5','A5','D6']): n('harp',35.62+i*.055,3,p,58+i*3)
n('glock',36,3,'D6',66);n('glock',36.02,3,'A6',54);n('piano',36,3.5,'D2',70);n('piano',36,3.5,'D3',66)
mel('violin',[(36,1.5,'F#5'),(37.5,.5,'E5'),(38,1,'D5'),(39,1.05,'A5')],58)
C=[(40,1.5,'B5'),(41.5,.5,'A5'),(42,1.05,'G5'),(43,1.05,'D5'),(44,1.5,'C#6'),(45.5,.5,'B5'),(46,1.05,'A5'),(47,1.05,'E5'),(48,2.05,'F#5'),(50,1.05,'D5'),(51,1.05,'E5')]
mel('violin',C,80); mel('strings',C,66); mel('strings',C,58,-12); mel('piano',C,58,0)
for i,p in enumerate(['G3','B3','D4','G4','B4','D5','G5','B5','D6']): n('harp',39.52+i*.055,3,p,54+i*2)
for t,p in [(40,'G6'),(42,'D6'),(44,'A6'),(46,'E6'),(48,'F#6')]: n('glock',t,3,p,50)
mel('piano',[(52,1.5,'F#5'),(53.5,.5,'E5'),(54,2,'D5'),(56,1,'F#5'),(57,1,'E5'),(58,2.5,'D5')],46)
mel('cello',[(52,2,'B3'),(54,2,'A3'),(56,4,'D3')],54)
n('glock',56,3,'A6',40);n('glock',57,3,'F#6',34);n('glock',58,3,'D6',36);n('celesta',56.5,2,'D6',34)

VOL=dict(piano=112,strings=84,slow=84,cello=104,violin=74,harp=92,celesta=88,glock=62,horn=70,bass=90,pizz=84)
def render(i):
    mid=mido.MidiFile(ticks_per_beat=960); tr=mido.MidiTrack(); mid.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo',tempo=1000000)); tr.append(mido.Message('program_change',program=P[i])); tr.append(mido.Message('control_change',control=7,value=VOL[i]))
    ev=[(0,2,mido.Message('control_change',control=11,value=127))]
    for t,d,p,v in E[i]: ev+= [(t,1,mido.Message('note_on',note=p,velocity=v)),(t+d,0,mido.Message('note_off',note=p))]
    if i=='piano':
        for b in range(15): ev+=[(b*4+.02 if b else 0,2,mido.Message('control_change',control=64,value=127)),(b*4+3.95,0,mido.Message('control_change',control=64,value=0))] if b<14 else [(56.02,2,mido.Message('control_change',control=64,value=127))]
    if i in('slow','strings','violin','cello','horn'):       # тыныс: дыбыс күшінің баяу толқыны
        import math
        for q in range(0,600):
            t=q/10; ph=(t%4)/4; ev.append((t,2,mido.Message('control_change',control=11,value=int(96+26*math.sin(ph*math.pi)))))
    ev.sort(key=lambda e:(e[0],e[1])); last=0
    for t,_,msg in ev: k=int(t*960); msg.time=k-last; last=k; tr.append(msg)
    f=f'{out}/{i}.mid'; mid.save(f)
    subprocess.run(['fluidsynth','-ni','-q','-g','0.6','-R','0','-C','0','-r','48000','-F',f'{out}/{i}.wav','/usr/share/sounds/sf3/MuseScore_General_Full.sf3',f],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,stdin=subprocess.DEVNULL)
with ThreadPoolExecutor(2) as ex: list(ex.map(render,P))
print('stems ok')
