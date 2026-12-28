"""Голосовая дорожка по edit.json, оригинальная музыка (96 BPM), SFX и SRT.
Вся музыка и звуки синтезируются здесь с нуля — сторонних сэмплов нет."""
import json, os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SR, FPS = 48000, 30
rng = np.random.default_rng(7)
TL = json.load(open(".cache/timeline.json"))
T = {k: v / FPS for k, v in TL["T"].items()}
DUR = TL["DURATION"] / FPS
N = int(round(DUR * SR))

def save(name, x):
    x = np.asarray(x, dtype=np.float32)
    wavfile.write(f"public/audio/{name}.wav", SR, x)
def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x, axis=0)
def tt(d): return np.arange(int(d * SR)) / SR
def norm(x, peak): return x / (np.abs(x).max() + 1e-9) * peak

# ---------- голос ----------
_, v = wavfile.read(".cache/voice_full.wav")
voice = np.zeros(N)
fi, fo = int(.012 * SR), int(.03 * SR)
for s in TL["SEGMENTS"]:
    a, o, n = (int(s[k] * SR / FPS) for k in ("src", "out", "len"))
    c = v[a:a + n].astype(float).copy()
    c[:fi] *= np.linspace(0, 1, fi); c[-fo:] *= np.linspace(1, 0, fo)
    voice[o:o + len(c)] += c[:N - o]
save("voice", np.stack([voice, voice], 1))

# ---------- реверберация ----------
def ir(d, lp=5000):
    t = tt(d); h = rng.standard_normal((len(t), 2)) * np.exp(-t * 6.9 / d)[:, None]
    h = filt(filt(h, "low", lp), "high", 250)
    return h / np.sqrt((h ** 2).sum(0))
HALL, ROOM = ir(2.4), ir(.5, 7000)
def verb(x, h, wet):
    if x.ndim == 1: x = np.stack([x, x], 1)
    w = np.stack([fftconvolve(x[:, c], h[:, c]) for c in (0, 1)], 1)
    y = w * wet; y[:len(x)] += x
    return y

# ---------- SFX ----------
def ceramic(f0=1900, d=.35, bright=1.0):
    t = tt(d); x = np.zeros(len(t))
    for r, a, dec in ((1, 1, 26), (1.52, .6, 34), (2.31, .5, 46), (3.17, .32 * bright, 62), (4.4, .2 * bright, 90)):
        x += a * np.sin(2 * np.pi * f0 * r * t + rng.random() * 6) * np.exp(-t * dec)
    x += filt(rng.standard_normal(len(t)), "high", 2500) * np.exp(-t * 420) * .5
    x += np.sin(2 * np.pi * 210 * t) * np.exp(-t * 45) * .8      # касание о стол
    return x * np.minimum(1, t / .0008)
save("tap", norm(verb(ceramic(), ROOM, .18), .5))
save("tap_soft", norm(verb(ceramic(2300, .25, .5), ROOM, .15), .4))
e = np.zeros(int(1.5 * SR)); c = ceramic(1750, .4)
for i, g in enumerate((1, .32, .13, .05)):
    k = int(i * .19 * SR); e[k:k + len(c)] += c * g
save("tap_echo", norm(verb(e, HALL, .3), .5))
t = tt(1.3)
save("impact", norm(verb(np.sin(2 * np.pi * (46 * t + 26 * (1 - np.exp(-t * 14)) / 14 * 1.6)) * np.exp(-t * 4.2) * np.minimum(1, t / .006)
     + filt(rng.standard_normal(len(t)), "low", 320) * np.exp(-t * 16) * .5, HALL, .12), .7))
def bell(f, d=1.3):
    t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 5)) * np.exp(-t * 4.5) * np.minimum(1, t / .01)
save("chime", norm(verb(bell(783.99), HALL, .35), .4)); save("chime_hi", norm(verb(bell(1046.5), HALL, .35), .4))
save("pulse", norm(verb(bell(523.25, .5) * np.exp(-tt(.5) * 6), ROOM, .2), .4))
t = tt(.09); save("tick", norm(verb(filt(rng.standard_normal(len(t)), "band", [1800, 4200]) * np.exp(-t * 170) + .5 * np.sin(2 * np.pi * 1250 * t) * np.exp(-t * 90), ROOM, .15), .4))
def sweep(d, f1, f2, shape):
    n = rng.standard_normal(int(d * SR)); y = np.zeros_like(n); M = 24; L = len(n) // M
    for i in range(M):
        fc = f1 * (f2 / f1) ** (i / M); b = filt(n, "band", [fc * .7, fc * 1.4]); w = np.zeros(len(n))
        x = np.arange(len(n)); w = np.clip(1 - np.abs(x - (i + .5) * L) / L, 0, 1); y += b * w
    return y * shape(np.linspace(0, 1, len(n)))
save("whoosh", norm(sweep(.6, 500, 2600, lambda u: np.sin(np.pi * u) ** 2), .4))
save("slide", norm(filt(sweep(.6, 1400, 2400, lambda u: np.sin(np.pi * u) ** 1.3), "high", 700), .35))
save("rise", norm(sweep(.75, 300, 1800, lambda u: u ** 2.2 * np.minimum(1, (1 - u) * 14)), .4))

# ---------- музыка: 96 BPM, ля минор -> до мажор ----------
BT = 60 / 96
music = np.zeros((N + 4 * SR, 2)); dry = np.zeros_like(music)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(buf, x, at_, g, pan=0.):
    i = int(max(0, at_) * SR); x = x[:len(buf) - i]
    buf[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2); buf[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2)
def felt(m, d=2.2):          # мягкое «войлочное» пианино
    t = tt(d); f = hz(m); x = np.zeros(len(t))
    for k in range(1, 7):
        x += np.sin(2 * np.pi * f * k * np.sqrt(1 + 4e-4 * k * k) * t) * np.exp(-t * (1.6 + .9 * k)) / k ** 1.9
    x += filt(rng.standard_normal(len(t)), "low", 900) * np.exp(-t * 90) * .1
    return x * np.minimum(1, t / .006)
def pad(ms, d):
    t = tt(d); x = np.zeros(len(t))
    for m in ms:
        for det in (-.06, 0, .05):
            for k in (1, 2, 3): x += np.sin(2 * np.pi * hz(m + det) * k * t + rng.random() * 6) / k ** 2.2
    a = np.minimum(1, t / .7) * np.minimum(1, (d - t) / .8).clip(0)
    return x * a / len(ms)
def kick():
    t = tt(.35); return np.sin(2 * np.pi * (48 * t + 45 * (1 - np.exp(-t * 32)) / 32)) * np.exp(-t * 11) * np.minimum(1, t / .003)
CH = {"Am": (45, [57, 60, 64, 71]), "F": (41, [57, 60, 65, 67]), "C": (48, [55, 60, 64, 67]), "G": (43, [55, 59, 62, 67]), "Dm": (50, [57, 62, 65, 69])}
bars = ["Am", "F", "Am", "F", "C", "G", "Am", "F", "G", "C", "F", "G", "C", "C"]
bar = 4 * BT
def sec(t):
    if t < T["silence"]: return "hook"
    if t < T["ask"]: return "quiet"
    if t < T["turn"]: return "method"
    if t < T["flip"]: return "turn"
    return "lift" if t < T["brand"] else "warm"
pat = [0, 2, 1, 3, 2, 1, 3, 2]
K = kick()
for b, name in enumerate(bars):
    t0 = b * bar
    if t0 >= DUR: break
    root, notes = CH[name]
    put(music, pad([root + 12] + notes, bar + .8), t0 - (.1 if b else 0), .16)
    put(dry, felt(root, 2.4), t0, .30)
    for e8 in range(8):
        t_ = t0 + e8 * BT / 2; s = sec(t_); m = notes[pat[e8]]
        if t_ >= DUR - .4: break
        beat = e8 % 2 == 0
        if s == "hook" and beat: put(dry, felt(notes[0], 1), t_, .15); put(dry, K, t_, .30)
        if s == "quiet" and e8 in (0, 5): put(music, felt(m + 12), t_, .12, .3)
        if s == "method": put(dry, felt(m + 12, 1.4), t_, .16 if beat else .10, .35 * (-1) ** e8); beat and put(dry, K, t_, .30)
        if s == "turn" and e8 % 4 == 0: put(music, felt(m + 12), t_, .16)
        if s == "lift": put(dry, felt(m + 12, 1.6), t_, .20 if beat else .15, .4 * (-1) ** e8); put(dry, K, t_, .40 if beat else 0); e8 % 4 == 0 and put(music, felt(notes[3] + 12), t_, .16)
        if s == "warm": put(dry, felt(m + 12, 1.8), t_, .16 if beat else .09, .4 * (-1) ** e8); e8 % 4 == 0 and put(dry, K, t_, .28)
mix = verb(music, HALL, .5)[:N] + verb(dry, HALL, .16)[:N]
mix = filt(filt(mix, "low", 7500), "high", 35)
# паузы драматургии
tm = np.arange(N) / SR
def dip(a, b, g, r=.12): return 1 - (1 - g) * np.clip(np.minimum((tm - a) / r + 1, (b - tm) / r + 1), 0, 1)
au = dip(T["silence"] - .42, T["silence"] + .05, .08) * dip(T["fearWord"] - .02, T["fearWord"] + .28, .1) * dip(T["question"] - .22, T["question"] + .9, .3)
# ducking по огибающей голоса: быстрый спад, мягкий возврат
env = np.sqrt(filt(np.maximum(voice ** 2, 0), "low", 12, 1).clip(0)); hop = 240; g = np.ones(N // hop + 1); cur = 1.
for i in range(len(g)):
    tgt = .42 if env[min(i * hop, N - 1)] > .018 else 1.
    cur += (tgt - cur) * (.16 if tgt < cur else .014); g[i] = cur
duck = np.interp(np.arange(N), np.arange(len(g)) * hop, g)
end = np.clip((DUR - tm) / .12, 0, 1)
mix = norm(mix, 1.) * (au * duck * end)[:, None]
rms = lambda x: np.sqrt((x[np.abs(x).max(-1) > 1e-4] ** 2).mean())
vr = np.sqrt((voice[env > .018] ** 2).mean()); mr = np.sqrt((mix[env > .018] ** 2).mean())
mix *= vr * 10 ** (-19 / 20) / mr          # под речью музыка на 19 дБ тише голоса
save("music", mix)
print(f"voice rms {20*np.log10(vr):.1f} dB, music peak {np.abs(mix).max():.2f}")

# ---------- SRT ----------
def tc(f):
    ms = round(f / FPS * 1000); return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"
with open("out/subtitles_kk.srt", "w", encoding="utf-8") as h:
    for i, s in enumerate(TL["subs"], 1):
        h.write(f"{i}\n{tc(s['a'])} --> {tc(s['b'])}\n{s['t']}\n\n")
