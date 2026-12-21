#!/usr/bin/env python3
"""Барлық дыбыс эффектілері мен фон музыкасын нөлден синтездейді (авторлық құқықсыз).

Нәтиже: public/sfx/*.wav, public/music.wav (сөйлеу кезінде автоматты бәсеңдейді)
Қолдану: python3 tools/make_audio.py   (алдымен make_edit.py орындалуы керек)
"""
import json, os, wave
import numpy as np
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "public")
SFX = os.path.join(PUB, "sfx")
os.makedirs(SFX, exist_ok=True)
SR = 48000
rng = np.random.default_rng(7)


def save(name, x, stereo=None):
    x = np.asarray(x, np.float32)
    peak = np.max(np.abs(x)) + 1e-9
    if peak > 0.98:
        x = x / peak * 0.98
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    with wave.open(name, "w") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def t_(d):
    return np.arange(int(d * SR)) / SR


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], "bandpass", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, "lowpass", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, "highpass", fs=SR, output="sos"), x)


def reverb(x, dur=1.2, mix=0.25, damp=4000):
    n = int(dur * SR)
    ir = rng.standard_normal(n) * np.exp(-np.linspace(0, 7, n))
    ir = lp(ir, damp)
    ir /= np.sqrt(np.sum(ir ** 2))
    wet = np.pad(signal.fftconvolve(x, ir), (0, 1))[: len(x) + n]
    dry = np.concatenate([x, np.zeros(n)])
    return dry * (1 - mix) + wet * mix


def sweep_noise(d, f0, f1, env, q=2.5):
    """Орталық жиілігі f0→f1 жылжитын сүзілген шу (whoosh)."""
    n = int(d * SR); hop = 256; win = 1024
    noise = rng.standard_normal(n + win)
    out = np.zeros(n + win)
    w = np.hanning(win)
    freqs = np.fft.rfftfreq(win, 1 / SR)
    for i in range(0, n, hop):
        p = i / n
        fc = f0 * (f1 / f0) ** p
        g = np.exp(-0.5 * (np.log2(np.maximum(freqs, 1) / fc) * q) ** 2)
        seg = np.fft.irfft(np.fft.rfft(noise[i:i + win] * w) * g)
        out[i:i + win] += seg * w
    out = out[:n]
    return out / (np.max(np.abs(out)) + 1e-9) * env


def adsr(n, a, d_, s=0.0, r=None):
    e = np.ones(n)
    na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    tt = np.arange(n - na) / SR
    e[na:] = s + (1 - s) * np.exp(-tt / d_)
    return e


def bell(f, d, partials=((1, 1), (2.01, .45), (3.0, .2), (4.2, .12), (5.4, .06))):
    t = t_(d); x = np.zeros_like(t)
    for m, a in partials:
        x += a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * (2.5 + m * 1.6))
    return x * adsr(len(t), 0.003, 10)


# ======================= ЭФФЕКТІЛЕР =======================
def fx_whoosh(d=0.55, f0=300, f1=4000):
    t = t_(d); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    return reverb(sweep_noise(d, f0, f1, env) * 0.8, 0.6, 0.2)


def fx_impact():
    t = t_(1.6)
    boom = np.sin(2 * np.pi * np.cumsum(55 * np.exp(-t * 2.5) + 32) / SR) * np.exp(-t * 3.2)
    thump = lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 18) * 0.6
    air = sweep_noise(1.6, 6000, 1500, np.exp(-t * 4)) * 0.12
    return reverb(boom * 0.9 + thump + air, 1.4, 0.3, 3000)


def fx_alarm():
    # жұмсақ «дзинь-дзинь» оятқыш (қысқа)
    out = np.zeros(int(0.95 * SR))
    for k in range(6):
        b = bell(2093 if k % 2 == 0 else 2637, 0.35) * 0.5
        i = int(k * 0.095 * SR)
        out[i:i + len(b)] += b[: len(out) - i]
    return reverb(out * np.linspace(1, 0.5, len(out)), 0.8, 0.22)


def fx_page_flip():
    d = 0.5; t = t_(d)
    flutter = (0.5 + 0.5 * np.sin(2 * np.pi * 26 * t) ** 2)
    env = np.exp(-((t - 0.16) / 0.11) ** 2) * flutter
    x = bp(rng.standard_normal(len(t)), 900, 7000) * env
    x += bp(rng.standard_normal(len(t)), 200, 1200) * np.exp(-((t - 0.3) / 0.03) ** 2) * 0.6
    return reverb(x, 0.5, 0.15)


def click(strength=1.0):
    t = t_(0.06)
    x = bp(rng.standard_normal(len(t)), 1500, 6500) * np.exp(-t * 180)
    x += np.sin(2 * np.pi * (180 + rng.uniform(-30, 30)) * t) * np.exp(-t * 90) * 0.5
    return x * strength


def fx_typing(d=1.4, rate=11):
    out = np.zeros(int((d + 0.1) * SR)); tt = 0.0
    while tt < d:
        c = click(rng.uniform(0.5, 1.0)); i = int(tt * SR)
        out[i:i + len(c)] += c
        tt += rng.uniform(0.6, 1.4) / rate
    return reverb(out * 0.7, 0.3, 0.1)


def fx_pop(f0=380, f1=1100, d=0.14):
    t = t_(d)
    f = f0 * (f1 / f0) ** np.clip(t / 0.05, 0, 1)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 32)
    return reverb(x * 0.9, 0.3, 0.12)


def fx_notification():
    a = bell(1318.5, 0.5) * 0.6
    b = bell(1975.5, 0.7) * 0.6
    out = np.zeros(int(0.9 * SR)); out[:len(a)] += a
    i = int(0.09 * SR); out[i:i + len(b)] += b[: len(out) - i]
    return reverb(out + np.pad(fx_pop(500, 900, 0.1) * 0.4, (0, len(out) - int(0.1 * SR)))[:len(out)], 0.7, 0.2)


def fx_calendar_flip():
    d = 0.22; t = t_(d)
    x = bp(rng.standard_normal(len(t)), 1200, 8000) * np.exp(-((t - 0.05) / 0.035) ** 2)
    x += bp(rng.standard_normal(len(t)), 150, 900) * np.exp(-((t - 0.11) / 0.012) ** 2) * 0.8
    return x


def fx_pencil(d=1.1):
    t = t_(d)
    strokes = np.abs(np.sin(2 * np.pi * 4.3 * t + 2 * np.sin(2 * np.pi * 1.3 * t))) ** 1.5
    grain = (rng.random(len(t)) < 0.02) * rng.standard_normal(len(t)) * 3
    x = bp(rng.standard_normal(len(t)) + grain, 2200, 7500) * strokes
    x *= np.minimum(1, np.minimum(t / 0.05, (d - t) / 0.08))
    return x * 0.55


def fx_chime():
    out = np.zeros(int(1.8 * SR))
    for k, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]):
        b = bell(f, 1.4) * 0.45; i = int(k * 0.075 * SR)
        out[i:i + len(b)] += b[: len(out) - i]
    return reverb(out, 1.4, 0.3, 6000)


def fx_send():
    w = fx_whoosh(0.4, 600, 6000) * 0.7
    p = fx_pop(700, 1500, 0.1) * 0.35
    out = np.zeros(len(w)); out += w
    i = int(0.28 * SR); out[i:i + len(p)] += p[: len(out) - i]
    return out


def fx_sparkle(d=1.1, n=9):
    out = np.zeros(int((d + 0.6) * SR))
    for k in range(n):
        f = rng.uniform(2800, 6200); b = bell(f, 0.5, ((1, 1), (2.76, .3))) * rng.uniform(0.15, 0.35)
        i = int((k / n) * d * SR + rng.uniform(0, 0.04) * SR)
        out[i:i + len(b)] += b[: len(out) - i]
    return reverb(out, 1.0, 0.35, 9000)


def fx_scratch():
    d = 0.42; t = t_(d)
    sp = np.sin(2 * np.pi * 1 / d * t * 1.5)  # алға-артқа
    fc = 700 * 2 ** (1.6 * sp)
    ph = np.cumsum(fc) / SR
    saw = 2 * (ph % 1) - 1
    x = lp(saw, 3500) * 0.6 + bp(rng.standard_normal(len(t)), 800, 5000) * np.abs(sp) * 0.5
    x *= np.minimum(1, np.minimum(t / 0.01, (d - t) / 0.05))
    return x


def fx_tick():
    t = t_(0.05)
    return bp(rng.standard_normal(len(t)), 3000, 9000) * np.exp(-t * 300) + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 200) * 0.3


def fx_ticks(n=6, gap=0.25):
    out = np.zeros(int((n * gap + 0.1) * SR))
    for k in range(n):
        c = fx_tick() * (1 if k % 2 == 0 else 0.7); i = int(k * gap * SR)
        out[i:i + len(c)] += c
    return out


def fx_paper_slide():
    d = 0.5; t = t_(d)
    return sweep_noise(d, 1800, 700, np.sin(np.pi * t / d) ** 1.5) * 0.7


def fx_tape_stop():
    return fx_scratch()


def fx_riser(d=1.0):
    t = t_(d)
    return sweep_noise(d, 400, 7000, (t / d) ** 2) * 0.6 + sum(
        np.sin(2 * np.pi * f * (1 + t / d) * t) for f in (523, 659)) * (t / d) ** 3 * 0.08


def fx_flip_digits():
    out = np.zeros(int(0.35 * SR))
    for k in range(4):
        c = fx_calendar_flip() * 0.5; i = int(k * 0.06 * SR)
        out[i:i + len(c)] += c[: len(out) - i]
    return out


effects = {
    "whoosh": fx_whoosh(), "whoosh_short": fx_whoosh(0.32, 500, 5000), "impact": fx_impact(),
    "alarm": fx_alarm(), "page_flip": fx_page_flip(), "typing": fx_typing(1.3),
    "typing_long": fx_typing(2.0, 13), "pop": fx_pop(), "notification": fx_notification(),
    "calendar_flip": fx_calendar_flip(), "pencil": fx_pencil(1.1), "chime": fx_chime(),
    "send": fx_send(), "sparkle": fx_sparkle(), "scratch": fx_scratch(), "ticks": fx_ticks(),
    "paper_slide": fx_paper_slide(), "riser": fx_riser(), "flip_digits": fx_flip_digits(),
}
for k, v in effects.items():
    save(os.path.join(SFX, k + ".wav"), v)
print("sfx:", ", ".join(effects))

# ======================= МУЗЫКА =======================
emap = json.load(open(os.path.join(PUB, "edit_map.json")))
DUR = emap["duration"] + 0.2
N = int(DUR * SR)
BPM = 84.0
BEAT = 60 / BPM
L = np.zeros(N); R = np.zeros(N)


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


def place(buf, x, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    x = x[: len(buf) - i]
    buf[i:i + len(x)] += x * gain


def epiano(m, d, vel=1.0):
    f = midi(m); t = t_(d)
    x = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t + 0.3) * np.exp(-t * 3)
         + 0.12 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 6))
    x *= (1 + 0.12 * np.sin(2 * np.pi * 4.5 * t))  # жеңіл тремоло
    return x * adsr(len(t), 0.006, 1.6 + 0.4 * (60 / m), 0.0) * vel


def piano(m, d, vel=1.0):
    f = midi(m); t = t_(d); x = np.zeros_like(t)
    for k, a in enumerate([1, .5, .28, .14, .08, .05], 1):
        x += a * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (0.9 + k * 0.7))
    return x * adsr(len(t), 0.004, 3.0) * vel


def kick():
    t = t_(0.45)
    return np.sin(2 * np.pi * np.cumsum(48 + 90 * np.exp(-t * 28)) / SR) * np.exp(-t * 7)


def snare():
    t = t_(0.3)
    return (bp(rng.standard_normal(len(t)), 1200, 6000) * np.exp(-t * 18) * 0.5
            + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.4)


def hat(open_=False):
    t = t_(0.12 if not open_ else 0.3)
    return hp(rng.standard_normal(len(t)), 7000) * np.exp(-t * (60 if not open_ else 14)) * 0.35


def bass(m, d):
    f = midi(m); t = t_(d)
    return (np.sin(2 * np.pi * f * t) + 0.15 * np.sin(4 * np.pi * f * t)) * adsr(len(t), 0.01, 1.2, 0.3) * np.minimum(1, (d - t) / 0.05)


# Fmaj9 – Em7 – Dm9 – Cmaj7(add9)  (жылы, «cozy» прогрессия)
CH = [[53, 57, 60, 64, 67], [52, 55, 59, 62, 66], [50, 53, 57, 60, 64], [48, 52, 55, 59, 62]]
BASS = [41, 40, 38, 36]
MEL = [[72, 74, 76, 72], [71, 74, 71, 67], [69, 72, 74, 77], [76, 74, 71, 72]]

# бөлімдер (монтаждық таймлайн, сек)
S_HOOK, S_SCRATCH, S_DECR, S_TEACH, S_METHOD, S_CTA = 0.0, 5.88, 8.26, 17.58, 26.58, 43.72
bar = 4 * BEAT
nbars = int(DUR / bar) + 2
drums = np.zeros(N); keys = np.zeros(N); low = np.zeros(N); mel = np.zeros(N); pad = np.zeros(N)
for b in range(nbars):
    t0 = b * bar; ci = b % 4
    for beat in range(4):
        tb = t0 + beat * BEAT
        if tb >= DUR:
            break
        # бөлімге қарай аранжировка
        beat_on = (tb < S_SCRATCH) or (S_METHOD + 0.4 <= tb)
        soft = S_DECR <= tb < S_METHOD
        stopped = S_SCRATCH <= tb < S_DECR
        if stopped:
            continue
        swing = 0.035 if beat % 2 else 0
        if beat_on:
            if beat in (0, 2):
                place(drums, kick(), tb, 0.8 if beat == 0 else 0.6)
            if beat in (1, 3):
                place(drums, snare(), tb + 0.012, 0.45)
            for h in range(2):
                place(drums, hat(open_=(h == 1 and beat == 3)), tb + h * BEAT / 2 + swing * h, 0.5 if h == 0 else 0.3)
        elif soft and S_TEACH <= tb:
            place(drums, hat(), tb + 0.02, 0.22)  # ойлану бөліміне жеңіл пульс
        if beat == 0:
            v = 0.55 if not soft else 0.42
            inst = epiano if not soft else piano
            for k, m in enumerate(CH[ci]):
                place(keys, inst(m, bar + 0.6, v / (1 + k * 0.15)), tb + k * 0.012)
            if not soft:
                place(low, bass(BASS[ci], bar * 0.95), tb, 0.55)
            else:
                place(low, bass(BASS[ci], bar * 0.95), tb, 0.25)
        # нәзік әуен (декрет бөлімінде піано, әдіс/CTA бөлімінде жоғарырақ)
        if soft or tb >= S_METHOD:
            m = MEL[ci][beat] + (12 if tb >= S_CTA else 0)
            if (beat % 2 == 0) or tb >= S_METHOD:
                place(mel, piano(m, 2.0, 0.22 if soft else 0.16), tb + 0.01)
# CTA бөлімінде жылы pad
t = np.arange(N) / SR
for m in [65, 69, 72, 76]:
    pad += np.sin(2 * np.pi * midi(m) * t + 0.3 * np.sin(2 * np.pi * 0.2 * t)) * 0.05
pad *= np.clip((t - S_CTA) / 1.2, 0, 1) * np.clip((DUR - t) / 0.4, 0, 1)

mix = drums * 0.9 + keys * 0.5 + low * 0.6 + mel * 0.6 + pad
# «сәрсенбі» сәтінде – tape-stop: музыка бір сәтке тоқтайды
i0, i1 = int(S_SCRATCH * SR), int((S_SCRATCH + 0.35) * SR)
seg = mix[i0 - int(0.5 * SR): i0].copy()
pos = np.cumsum(np.linspace(1, 0.05, i1 - i0))
pos = np.clip(pos.astype(int), 0, len(seg) - 1)
mix[i0:i1] = seg[pos] * np.linspace(1, 0, i1 - i0)
mix[i1:int(S_DECR * SR)] = 0
mix += 0.012 * lp(rng.standard_normal(N), 3000) * ((rng.random(N) < 0.0008) * 30 + 0.15)  # винил
mix = lp(mix, 6500)  # lo-fi жылылық
mix = np.tanh(mix * 1.3) / 1.3
# музыканы қайта қосқанда (декрет) жұмсақ кіріс
fadein = np.clip((t - S_DECR) / 0.8, 0, 1)
mix = np.where((t >= S_DECR) & (t < S_DECR + 0.8), mix * fadein, mix)
# соңы: жұмсақ сөну (loop үшін қысқа)
mix *= np.clip((DUR - t) / 0.9, 0, 1) ** 0.7

# ---------- auto-ducking (сөйлеу кезінде бәсеңдеу) ----------
vw = wave.open(os.path.join(PUB, "voice.wav"))
v = np.frombuffer(vw.readframes(vw.getnframes()), np.int16).astype(np.float32) / 32768
if vw.getnchannels() == 2:
    v = v[::2]
v = np.pad(np.abs(v), (0, max(0, N - len(v))))[:N]
hop = 480
env = np.array([v[i:i + hop].mean() for i in range(0, N, hop)])
env = env / (np.percentile(env, 95) + 1e-9)
sm = np.zeros_like(env); g = 0
for i, e in enumerate(env):  # attack ~30мс, release ~350мс
    c = 0.5 if e > g else 0.03
    g += (e - g) * c; sm[i] = g
duck = 1 - 0.55 * np.clip(sm * 1.6, 0, 1)
duck = np.repeat(duck, hop)[:N]
mix *= duck
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.9
# стерео ен
stereo = np.stack([mix, np.roll(mix, 96) * 0.97 + mix * 0.03], 1)
save(os.path.join(PUB, "music.wav"), stereo)
print("music", DUR)
