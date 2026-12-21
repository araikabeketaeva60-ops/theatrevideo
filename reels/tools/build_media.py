# -*- coding: utf-8 -*-
"""Cut the source take with FFmpeg according to the EDL, grade the picture, clean the voice,
and write the output-time timeline (words + segments) used by the Remotion composition.

Usage: python3 tools/build_media.py
Inputs : public/media/source_IMG_0573.mp4, tools/words_aligned.json (from align.py)
Outputs: public/media/talking.mp4  (1080x1920, 30 fps, graded, no audio)
         public/media/voice.wav    (48 kHz, cleaned voice)
         src/timeline.json
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from edl import SEGMENTS

SRC = os.path.join(ROOT, "public/media/source_IMG_0573.mp4")
FPS = 30
FADE = 0.012  # short audio fades at every cut -> no clicks

# --- 1. snap cut points to the 30 fps grid so picture and sound stay locked ---
segs = []
t = 0.0
for seg_id, s_in, s_out, _ in SEGMENTS:
    n = round((s_out - s_in) * FPS)
    dur = n / FPS
    segs.append(dict(id=seg_id, src_in=s_in, src_out=s_in + dur, start=round(t, 4), end=round(t + dur, 4)))
    t += dur
total = t
print(f"edited speech duration: {total:.2f}s ({round(total * FPS)} frames)")

# --- 2. picture ---
GRADE = ",".join([
    "hqdn3d=1.2:1.2:4:4",
    "scale=1080:1920:flags=lanczos",
    "eq=contrast=1.06:brightness=-0.012:saturation=1.04:gamma=0.98",
    "colorbalance=rm=-0.03:gm=0.008:bm=0.02:rh=-0.02:bh=0.012",
    "curves=master='0/0.02 0.25/0.225 0.5/0.5 0.8/0.81 1/0.965'",
    "unsharp=5:5:0.45:5:5:0.0",
])
VOICE = ",".join([
    "highpass=f=85", "lowpass=f=15000",
    "afftdn=nf=-48:nr=10",                      # gentle room-noise reduction
    "equalizer=f=220:t=q:w=1.2:g=-2.5",           # less boxiness
    "equalizer=f=3200:t=q:w=1.4:g=2.0",           # presence / clarity
    "equalizer=f=7500:t=q:w=2:g=-1.5",            # soft de-ess
    "acompressor=threshold=-22dB:ratio=3:attack=6:release=90:makeup=3",
    "loudnorm=I=-16:TP=-1.5:LRA=7",
    "aresample=48000",
])
media = os.path.join(ROOT, "public/media")
tmp = os.path.join(ROOT, "out/_segments")
os.makedirs(tmp, exist_ok=True)
vlist, alist = [], []
for i, s in enumerate(segs):
    d = s['src_out'] - s['src_in']
    v, a = os.path.join(tmp, f"v{i:02d}.mp4"), os.path.join(tmp, f"a{i:02d}.wav")
    # accurate seek (input -ss + re-encode), resample 60 -> 30 fps, grade, exact frame count
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s['src_in']:.4f}", "-i", SRC,
                    "-frames:v", str(round(d * FPS)), "-vf", f"fps={FPS},{GRADE},format=yuv420p",
                    "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "14", v,
                    "-t", f"{d:.4f}", "-vn", "-af",
                    f"afade=t=in:d={FADE},afade=t=out:st={d - FADE:.4f}:d={FADE}",
                    "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", a], check=True)
    vlist.append(v); alist.append(a)
for name, lst in (("v.txt", vlist), ("a.txt", alist)):
    open(os.path.join(tmp, name), "w").write("".join(f"file '{x}'\n" for x in lst))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(tmp, "v.txt"),
                "-c", "copy", os.path.join(media, "talking.mp4")], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(tmp, "a.txt"),
                "-af", VOICE, "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le",
                os.path.join(media, "voice.wav")], check=True)

# --- 3. timeline (output time) ---
aligned = json.load(open(os.path.join(HERE, "words_aligned.json")))
by = {s['id']: s for s in segs}
words = []
for w in aligned:
    s = by[w['seg']]
    off = s['start'] - s['src_in']
    words.append(dict(seg=w['seg'], w=w['w'], s=round(w['s'] + off, 3), e=round(w['e'] + off, 3)))

json.dump(dict(fps=FPS, speechDuration=round(total, 4), segments=segs, words=words),
          open(os.path.join(ROOT, "src/timeline.json"), "w"), ensure_ascii=False, indent=1)
for s in segs:
    print(f"{s['id']:8s} {s['start']:6.2f} -> {s['end']:6.2f}")
for w in words:
    print(f"   {w['s']:6.2f} {w['e']:6.2f} {w['w']}")
