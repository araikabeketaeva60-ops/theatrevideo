"""Voice-over processing: tighten long pauses (never cuts words), gentle cleanup, loudness
normalisation, and a time map so subtitles/scenes stay frame-accurate.
Input : the original voice-over (read only)
Output: public/audio/voiceover.wav, src/data/timeline.json
"""
import json, subprocess, sys, wave, numpy as np, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = sys.argv[1]
SR = 48000
tmp = ROOT / "scripts/_vo_48k.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-ac", "1", "-ar", str(SR), str(tmp)], check=True)
w = wave.open(str(tmp)); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768

# ---- speech regions (20 ms RMS, -50 dBFS) -----------------------------------------
H = 0.02; n = int(len(a) / SR / H)
db = np.array([20*np.log10(np.sqrt((a[int(i*H*SR):int((i+1)*H*SR)]**2).mean())+1e-9) for i in range(n)])
regs = []; i = 0
while i < n:
    if db[i] > -50:
        j = i
        while j < n and db[j] > -50: j += 1
        regs.append([i*H, j*H]); i = j
    else: i += 1
merged = [regs[0]]
for r in regs[1:]:
    if r[0] - merged[-1][1] < 0.18: merged[-1][1] = r[1]
    else: merged.append(r)

# ---- keep-segments: every pause longer than MAXGAP is shortened to NEWGAP -----------
LEAD, MAXGAP, NEWGAP, TAIL_PAD, HEAD_PAD = 0.30, 0.72, 0.52, 0.24, 0.20
keep = []; cur = max(0, merged[0][0] - LEAD)
for k in range(len(merged) - 1):
    end, nxt = merged[k][1], merged[k+1][0]
    if nxt - end > MAXGAP:
        keep.append([cur, end + TAIL_PAD]); cur = nxt - (NEWGAP - TAIL_PAD)
keep.append([cur, min(len(a)/SR, merged[-1][1] + 0.6)])

def remap(t):
    """original time -> new time"""
    acc = 0.0
    for s, e in keep:
        if t < s: return acc
        if t <= e: return acc + (t - s)
        acc += e - s
    return acc

# ---- splice with 12 ms equal-power fades (cuts fall in silence at -70 dBFS) --------
F = int(0.012*SR); out = []
for s, e in keep:
    seg = a[int(s*SR):int(e*SR)].copy()
    ramp = np.sin(np.linspace(0, np.pi/2, F))**2
    seg[:F] *= ramp; seg[-F:] *= ramp[::-1]
    out.append(seg)
y = np.concatenate(out)
raw = ROOT / "scripts/_vo_tight.wav"
with wave.open(str(raw), "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((np.clip(y, -1, 1)*32767).astype(np.int16).tobytes())

# gentle cleanup: rumble HPF, very light FFT denoise, soft de-mud, gentle compression, loudness
chain = ("highpass=f=75,afftdn=nr=6:nf=-60,equalizer=f=280:t=q:w=1.2:g=-1.5,"
         "equalizer=f=4500:t=q:w=1.5:g=1.2,"
         "acompressor=threshold=-20dB:ratio=2.2:attack=8:release=160:makeup=1.5,"
         "loudnorm=I=-16:TP=-1.5:LRA=9")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", chain, "-ar", str(SR), "-ac", "2",
                str(ROOT / "public/audio/voiceover.wav")], check=True)
dur = len(y) / SR

# ---- transcript: script-corrected text + word timings (Whisper, hand-corrected) ----
# Each cue: original start/end (s) and corrected Kazakh text. Gold = key words.
CUES = [
 (1.45, 5.00, "ҚМЖ жобасын ЖИ-ге дұрыс жазғызудың формуласы.", ["ҚМЖ", "формуласы."]),
 (5.04, 7.40, "Сақтап алыңыз, қазір көрсетемін.", ["Сақтап"]),
 (8.30, 11.00, "Көп мұғалім ЖИ-ге тек тақырыпты жазады.", ["тек", "тақырыпты"]),
 (11.05, 14.30, "Нәтижесі — кез келген сыныпқа келетін жалпы жоспар.", ["жалпы", "жоспар."]),
 (15.25, 17.00, "Енді алты бөлік қосамыз.", ["алты", "бөлік"]),
 (17.70, 20.05, "Бірінші: сынып пен пән.", ["Бірінші:"]),
 (20.75, 22.10, "Екі: тақырып.", ["Екі:"]),
 (22.85, 26.35, "Үш, ең маңыздысы: оқу мақсаты.", ["Үш,", "оқу", "мақсаты."]),
 (26.40, 28.95, "Оны бағдарламадан өзіңіз көшіресіз,", ["бағдарламадан"]),
 (29.05, 30.95, "ЖИ-ге ойдан шығартпайсыз.", ["шығартпайсыз."]),
 (31.95, 36.30, "Төртінші: сыныптың деңгейі және үш деңгейлі саралау.", ["Төртінші:", "саралау."]),
 (36.70, 39.30, "Бес: уақыт пен кезеңдер.", ["Бес:"]),
 (40.40, 43.65, "Соңғысы, алтыншы: формат — кесте,", ["алтыншы:", "формат"]),
 (43.70, 45.70, "критерий, дескриптор.", []),
 (46.10, 51.05, "Нәтиже — кезеңдері, тапсырмалары, дескрипторлары бар кесте.", ["Нәтиже"]),
 (51.50, 52.95, "Бірақ бұл — жоба.", ["жоба."]),
 (52.95, 57.10, "Мақсат пен дескрипторды бағдарламамен салыстырып, өзіңіз түзетесіз.", ["бағдарламамен", "түзетесіз."]),
 (57.70, 59.92, "ЖИ мұғалімнің орнын баспайды,", ["баспайды,"]),
 (60.10, 61.65, "уақытын қайтарады.", ["уақытын", "қайтарады."]),
 (61.80, 63.50, "Толық промпт сипаттамада.", ["Толық", "промпт"]),
 (63.55, 65.00, "Сақтап алыңыз.", ["Сақтап"]),
 (65.75, 69.05, "Және дәл осындай кеңестер қажет болатын болса,", []),
 (69.10, 71.25, "парақшаға тіркеліп кетіңіз.", ["тіркеліп"]),
]
# scene anchors = original time where the narration for that scene starts
ANCHORS = {"Hook": 0.0, "WrongPrompt": 8.30, "FormulaIntro": 15.25, "Part01": 17.70, "Part02": 20.75,
           "Part03": 22.85, "Part04": 31.95, "Part05": 36.70, "Part06": 40.40, "Result": 46.10,
           "ExpertPosition": 51.50, "CTA": 61.80}
FPS = 30
cues = [{"start": round(remap(s), 3), "end": round(remap(e), 3), "text": t, "gold": g} for s, e, t, g in CUES]
order = list(ANCHORS)
end_hold = 2.6   # CTA end card stays static >= 2 s after the last word
total = remap(71.25) + end_hold
scenes = []
for k, name in enumerate(order):
    st = remap(ANCHORS[name]) if k else 0.0
    en = remap(ANCHORS[order[k+1]]) if k+1 < len(order) else total
    scenes.append({"name": name, "from": round(st*FPS), "dur": round(en*FPS) - round(st*FPS)})
tl = {"fps": FPS, "durationInFrames": round(total*FPS), "voDuration": round(dur, 3),
      "originalDuration": round(len(a)/SR, 3), "scenes": scenes, "cues": cues,
      "keep": [[round(s, 3), round(e, 3)] for s, e in keep]}
(ROOT / "src/data").mkdir(exist_ok=True)
json.dump(tl, open(ROOT / "src/data/timeline.json", "w"), ensure_ascii=False, indent=1)
print("original", round(len(a)/SR, 2), "-> tightened", round(dur, 2), "| video total", round(total, 2))
for s in scenes: print(f"{s['name']:15s} {s['from']/FPS:6.2f}s  dur {s['dur']/FPS:5.2f}s")
