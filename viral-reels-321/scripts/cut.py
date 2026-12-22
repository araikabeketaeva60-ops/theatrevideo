"""Raw talking clip -> public/talk.mp4 (cut + graded, 30fps) and work/voice.wav, plus src/timeline.json.
usage: cut.py RAW_TALK.mp4 WORKDIR"""
import json, subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
raw, work = sys.argv[1], sys.argv[2]
os.makedirs(work, exist_ok=True); os.makedirs('public', exist_ok=True)
FPS, FRAMES, SP, BEAT = 30, 882, 1.10, 29.4/48
# id, src in, src out, gap before (s) or absolute beat
S = [('h1',2.24,5.02,0.0),('h2',5.92,6.86,.03),
 ('b1',8.28,9.50,.10),('b2',9.94,11.32,.04),
 ('d1',14.12,14.68,.16),('d2',15.0,16.45,.05),('d3',16.85,17.55,.03),
 ('e1',18.84,19.62,.16),('e2',20.06,21.14,.05),('e3',21.82,22.75,.05),
 ('f1',23.34,25.10,.14),('f2',26.28,26.60,.0),('f3',26.94,27.66,.02),
 ('g0',29.36,30.14,.12),
 ('n3',33.30,33.97,'b25'),('n2',34.09,34.74,'b26'),('n1',35.22,35.70,'b27'),
 ('g4',38.12,40.80,'b28'),
 ('i',51.52,53.98,.10),('p',60.48,62.86,.10),('j',63.64,65.80,.06),('k',72.84,75.90,.08)]
segs, t = [], 0
for id, a, b, g in S:
    if isinstance(g, str):
        # spoken onset sits ~40ms after the cut: start slightly early so it lands on the beat
        st = int(g[1:])*BEAT - .04
        assert st >= t - .02, (id, st, t)
    else: st = t + g
    segs.append(dict(id=id, src=a, out=b, start=st)); t = st + (b-a)/SP
print('speech ends', round(t,2)); assert t < 29.2
for i, s in enumerate(segs):
    s['f0'] = round(s['start']*FPS); s['end'] = s['start'] + (s['out']-s['src'])/SP
for i, s in enumerate(segs): s['f1'] = segs[i+1]['f0'] if i+1 < len(segs) else FRAMES
json.dump(dict(fps=FPS, frames=FRAMES, beat=BEAT, speed=SP, segs=segs), open('src/timeline.json','w'), indent=1)

GRADE = ("hqdn3d=1.5:1.5:4:4,scale=1080:1920:flags=lanczos,unsharp=5:5:0.45,"
 "colorbalance=rs=-0.02:bs=0.03:rm=-0.012:gm=0.008:bm=0.03,"
 "curves=all='0/0 0.25/0.245 0.5/0.535 0.75/0.80 1/1',eq=saturation=1.0")
def one(s):
    n = s['f1']-s['f0']; o = f"{work}/seg_{s['id']}.mp4"
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(s['src']),'-t',str(n/FPS*SP+.3),'-i',raw,'-an',
      '-vf',f"{GRADE},setpts=PTS/{SP},fps={FPS}",'-frames:v',str(n),'-c:v','libx264','-preset','veryfast','-crf','13',
      '-g','15','-pix_fmt','yuv420p','-threads','2',o],check=True)
    return o
with ThreadPoolExecutor(2) as ex: outs = list(ex.map(one, segs))
open(f'{work}/l.txt','w').write(''.join(f"file '{os.path.abspath(o)}'\n" for o in outs))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{work}/l.txt','-c','copy','public/talk.mp4'],check=True)

# voice: denoise -> EQ -> de-ess -> compression on the whole take, then cut with short fades
AF = ("highpass=f=85,afftdn=nr=14:nf=-52:tn=1,equalizer=f=280:t=q:w=1:g=-2.5,equalizer=f=3200:t=q:w=1.1:g=2.5,"
 "equalizer=f=9500:t=h:w=4000:g=1.5,deesser=i=0.25,acompressor=threshold=-30dB:ratio=3:attack=8:release=140:makeup=6,"
 f"atempo={SP}")
subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-vn','-af',AF,'-ac','1','-ar','48000',f'{work}/clean.wav'],check=True)
x, sr = sf.read(f'{work}/clean.wav'); y = np.zeros(int(FRAMES/FPS*sr))
for s in segs:
    c = x[int(s['src']/SP*sr):int(s['out']/SP*sr)].copy(); n = int(.012*sr); r = np.linspace(0,1,n)
    c[:n]*=r; c[-n:]*=r[::-1]; i=int(s['start']*sr); y[i:i+len(c)] += c[:len(y)-i]
sf.write(f'{work}/voice.wav', y/np.abs(y).max()*.8, sr)
