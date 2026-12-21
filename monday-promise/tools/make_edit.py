#!/usr/bin/env python3
"""Бастапқы видеодан таза монтаждық негіз жасайды.

Нәтиже (public/ ішінде):
  base.mp4  – 1080x1920, 30 fps, жылы cinematic түстік түзету, дыбыссыз
  voice.wav – шуы тазартылған, анық дауыс (48 kHz)
  edit_map.json – үзінділердің жаңа таймлайндағы орны

Қолдану: python3 tools/make_edit.py /path/to/IMG_0613.mp4
"""
import json, subprocess, sys, wave, os
import numpy as np

SRC = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "public")
TMP = os.path.join(ROOT, "tools", ".tmp")
os.makedirs(TMP, exist_ok=True)
SR = 48000
FPS = 30

segs = json.load(open(os.path.join(ROOT, "tools", "edit.json")))["segments"]
# кадр шекарасына дөңгелектейміз – видео мен дыбыс дәл сәйкес болуы үшін
segs = [(round(s * FPS) / FPS, round(e * FPS) / FPS, t) for s, e, t in segs]


def run(cmd):
    print(" ".join(cmd)[:200])
    subprocess.run(cmd, check=True)


# ---------- ДЫБЫС ----------
clean = os.path.join(TMP, "clean.wav")
afilter = ",".join([
    "highpass=f=85",                       # көліктің төменгі гуілі
    "lowpass=f=13000",
    "afftdn=nr=14:nf=-42:tn=1",            # кең жолақты шу
    "anlmdn=s=0.0006:p=0.002:r=0.006",     # қалдық шу
    "equalizer=f=250:t=q:w=1.2:g=-2.5",    # «қорап» резонансы
    "equalizer=f=3200:t=q:w=1.5:g=2.0",    # сөз анықтығы
    "equalizer=f=7500:t=q:w=2:g=-1.5",     # сибилянттарды жұмсарту
    "acompressor=threshold=-22dB:ratio=2.6:attack=8:release=120:makeup=2",
])
run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-vn", "-ac", "1", "-ar", str(SR),
     "-af", afilter, clean])

wf = wave.open(clean)
a = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768
parts, fade = [], int(0.012 * SR)
ramp = np.linspace(0, 1, fade)
for s, e, _ in segs:
    p = a[int(s * SR):int(e * SR)].copy()
    p[:fade] *= ramp
    p[-fade:] *= ramp[::-1]
    parts.append(p)
voice = np.concatenate(parts)
# соңғы сегменттің «тыныс» бөлігін (сөзден кейін) жұмсақ сөндіру
tail = int(0.6 * SR)
voice[-tail:] *= np.linspace(1, 0, tail) ** 2
tmpv = os.path.join(TMP, "voice_raw.wav")
with wave.open(tmpv, "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(voice, -1, 1) * 32767).astype(np.int16).tobytes())
run(["ffmpeg", "-v", "error", "-y", "-i", tmpv, "-af",
     "loudnorm=I=-16:TP=-2:LRA=9", "-ar", str(SR), os.path.join(PUB, "voice.wav")])

# ---------- ВИДЕО ----------
grade = ",".join([
    "fps=30",
    "scale=1080:1920:flags=lanczos",
    # жылы, жұмсақ cinematic реңк; тері реңкі табиғи қалады
    "colorbalance=rs=0.025:gs=0.005:bs=-0.035:rm=0.03:gm=0.0:bm=-0.03:rh=0.01:bh=-0.02",
    "eq=contrast=1.04:saturation=1.06:gamma=0.98:brightness=-0.005",
    # терезеден түсетін ақ жарықты (highlights) жұмсарту
    "curves=master='0/0.02 0.25/0.24 0.6/0.61 0.88/0.85 1/0.94'",
    "unsharp=5:5:0.35",
])
# әр үзіндіні жеке кодтап, кейін concat (жадты үнемдеу үшін)
lst = os.path.join(TMP, "list.txt")
with open(lst, "w") as L:
    for i, (s, e, _) in enumerate(segs):
        part = os.path.join(TMP, f"seg{i:02d}.mp4")
        nfr = round((e - s) * FPS)
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s:.4f}", "-i", SRC, "-vf", grade,
             "-frames:v", str(nfr), "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "13",
             "-pix_fmt", "yuv420p", "-threads", "3", part])
        L.write(f"file '{part}'\n")
run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy",
     "-movflags", "+faststart", os.path.join(PUB, "base.mp4")])

# ---------- КАРТА ----------
t, mp = 0.0, []
for s, e, txt in segs:
    mp.append({"src": [s, e], "start": round(t, 4), "end": round(t + e - s, 4), "text": txt})
    t += e - s
json.dump({"duration": round(t, 4), "segments": mp},
          open(os.path.join(PUB, "edit_map.json"), "w"), ensure_ascii=False, indent=1)
print("duration", t)
