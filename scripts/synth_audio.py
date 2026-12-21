"""
Procedural sound design for "Абай — Қыс" Reels.
Everything here is synthesized from scratch with numpy/scipy (no samples):
  - public/audio/music.wav : 32 s "Cinematic Winter Fantasy" score
  - public/audio/sfx/*.wav : individual sound effects (placed in SoundDesign.tsx)
"""
import os
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
rng = np.random.default_rng(2026)
OUT = "public/audio"
os.makedirs(OUT + "/sfx", exist_ok=True)


# ----------------------------------------------------------------- utilities
def t_axis(dur):
    return np.arange(int(dur * SR)) / SR


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def sos(kind, f, order=2):
    if kind == "bp":
        return signal.butter(order, f, btype="bandpass", fs=SR, output="sos")
    return signal.butter(order, f, btype=kind, fs=SR, output="sos")


def filt(x, kind, f, order=2):
    return signal.sosfilt(sos(kind, f, order), x, axis=0)


def sweep_filter(x, f0, f1, kind="lp", q=0.7, curve=1.0):
    """Time-varying state-variable filter (cutoff sweeps f0->f1)."""
    n = len(x)
    fc = f0 + (f1 - f0) * (np.linspace(0, 1, n) ** curve)
    g = np.tan(np.pi * np.clip(fc, 20, SR * 0.45) / SR)
    k = 1.0 / q
    ic1 = ic2 = 0.0
    y = np.zeros(n)
    a1 = 1 / (1 + g * (g + k))
    for i in range(n):
        v3 = x[i] - ic2
        v1 = a1[i] * ic1 + g[i] * a1[i] * v3
        v2 = ic2 + g[i] * v1
        ic1 = 2 * v1 - ic1
        ic2 = 2 * v2 - ic2
        y[i] = v2 if kind == "lp" else (v1 if kind == "bp" else x[i] - k * v1 - v2)
    return y


def adsr(n, a=0.01, d=0.1, s=0.7, r=0.2):
    a_n, d_n, r_n = int(a * SR), int(d * SR), int(r * SR)
    s_n = max(n - a_n - d_n - r_n, 0)
    e = np.concatenate([
        np.linspace(0, 1, a_n, endpoint=False),
        np.linspace(1, s, d_n, endpoint=False),
        np.full(s_n, s),
        np.linspace(s, 0, r_n),
    ])
    return np.pad(e, (0, max(0, n - len(e))))[:n]


def stereo(x, pan=0.0, width=0.0):
    l = x * np.cos((pan + 1) * np.pi / 4)
    r = x * np.sin((pan + 1) * np.pi / 4)
    if width:
        d = int(width * SR)
        r = np.concatenate([np.zeros(d), r[:-d]]) if d else r
    return np.stack([l, r], 1)


def reverb(x, t60=2.5, mix=0.3, pre=0.02, bright=6000):
    if x.ndim == 1:
        x = stereo(x)
    n = int(t60 * SR)
    tt = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-6.9 * tt / t60)[:, None]
    ir = filt(ir, "lp", bright)
    ir[: int(pre * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum(0))
    wet = np.stack([signal.fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], 1)
    return x * (1 - mix) + wet * mix * 1.2


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * peak


def save(name, x, peak=0.9):
    if x.ndim == 1:
        x = stereo(x)
    x = norm(x, peak)
    fade = min(len(x), int(0.004 * SR))
    x[-fade:] *= np.linspace(1, 0, fade)[:, None]
    wavfile.write(f"{OUT}/{name}.wav", SR, (x * 32767).astype(np.int16))


def place(buf, x, at, gain=1.0):
    if x.ndim == 1:
        x = stereo(x)
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i] * gain


def noise(dur):
    return rng.standard_normal(int(dur * SR))


def saw(f, t, detune=0.0):
    ph = np.cumsum(np.full_like(t, f) * (1 + detune)) / SR if np.isscalar(f) else np.cumsum(f) / SR
    ph += rng.random()
    return 2 * (ph % 1) - 1


# ----------------------------------------------------------------- instruments
def piano(note, dur, vel=0.8):
    f = midi(note)
    t = t_axis(dur + 1.2)
    B = 0.0004
    x = np.zeros_like(t)
    for k in range(1, 12):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 16000:
            break
        amp = vel / k ** 1.25 * (1.0 if k == 1 else 0.8)
        dec = 0.7 + 0.55 * k + f / 500
        x += amp * np.sin(2 * np.pi * fk * t + rng.random()) * np.exp(-t * dec)
    hammer = filt(noise(0.02), "bp", [1500, 5000]) * np.exp(-np.arange(int(0.02 * SR)) / 150)
    x[: len(hammer)] += hammer * 0.15 * vel
    att = np.minimum(t / 0.004, 1)
    rel = np.clip((dur + 0.6 - t) / 0.6, 0, 1)
    return x * att * rel * 0.5


def bell(note, dur=3.0, vel=0.6, ratio=3.5, idx=2.5):
    f = midi(note)
    t = t_axis(dur)
    env = np.exp(-t * 1.6)
    mod = np.sin(2 * np.pi * f * ratio * t) * idx * np.exp(-t * 3)
    x = np.sin(2 * np.pi * f * t + mod) * env
    x += 0.25 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4)
    return x * np.minimum(t / 0.002, 1) * vel


def string_pad(notes, dur, vel=0.5, att=0.6, rel=0.8, bright=2600):
    t = t_axis(dur + rel)
    x = np.zeros_like(t)
    vib = 1 + 0.003 * np.sin(2 * np.pi * 5.2 * t + rng.random() * 6)
    for n in notes:
        for d in (-0.006, -0.002, 0.003, 0.007):
            x += saw(midi(n) * vib, t, d)
    x = filt(x, "lp", bright, 2)
    x = filt(x, "hp", 60)
    env = adsr(len(t), att, 0.3, 0.85, rel)
    return x * env * vel / (len(notes) * 4) * 1.6


def choir(notes, dur, vel=0.5):
    t = t_axis(dur + 1.0)
    src = np.zeros_like(t)
    for n in notes:
        for d in (-0.004, 0.0, 0.005):
            src += saw(midi(n) * (1 + 0.004 * np.sin(2 * np.pi * 4.8 * t)), t, d)
    x = sum(filt(src, "bp", [fc * 0.9, fc * 1.1]) * g for fc, g in ((700, 1.0), (1220, 0.6), (2600, 0.25)))
    return x * adsr(len(t), 0.7, 0.3, 0.9, 1.0) * vel / len(notes)


def pluck(note, dur=0.35, vel=0.6, bright=3000):
    t = t_axis(dur)
    x = saw(midi(note), t) + 0.5 * saw(midi(note) * 1.005, t)
    x = sweep_filter(x, bright, 300, "lp", 1.2, 0.5)
    return x * np.exp(-t * 9) * vel * 0.5


def pizz(note, vel=0.6):
    t = t_axis(0.6)
    f = midi(note)
    x = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.5 for k in range(1, 6))
    return x * np.exp(-t * 8) * np.minimum(t / 0.003, 1) * vel * 0.6


def drum(at_buf, at, vel=1.0, pitch=55):
    t = t_axis(1.2)
    f = pitch * (1 + 1.5 * np.exp(-t * 18))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4)
    skin = filt(noise(1.2), "lp", 900) * np.exp(-t * 18) * 0.5
    place(at_buf, reverb((body + skin) * vel, 1.8, 0.25), at)


def hat(dur=0.06, vel=0.2):
    t = t_axis(dur)
    return filt(noise(dur), "hp", 7000) * np.exp(-t * 60) * vel


# ----------------------------------------------------------------- MUSIC
DUR = 32.0
mus = np.zeros((int(DUR * SR) + SR * 2, 2))
pad_bus = np.zeros_like(mus)
pno_bus = np.zeros_like(mus)
perc_bus = np.zeros_like(mus)
bell_bus = np.zeros_like(mus)

Dm = [50, 57, 62, 65, 69]
Bb = [46, 53, 58, 62, 65]
F = [41, 53, 57, 60, 65]
C = [48, 55, 60, 64, 67]
A = [45, 52, 57, 61, 64]
Gm = [43, 55, 58, 62, 67]

# 0-2 HOOK: dark drone + tension cluster crescendo + high sparkle
place(pad_bus, stereo(string_pad([38, 45, 50], 2.6, 0.9, 0.05, 0.8, 1400)), 0.0)
cl = string_pad([62, 64, 65, 69], 2.0, 0.35, 1.6, 0.3, 5000)
place(pad_bus, stereo(cl, 0.2, 0.012), 0.0)
for i, n in enumerate([86, 81, 89, 84, 93]):
    place(bell_bus, stereo(bell(n, 2.0, 0.18), (-1) ** i * 0.6), 0.15 + i * 0.32)

# 2-6 BOOK: warm piano arpeggios + soft pad
arp_dm = [50, 57, 62, 64, 65, 69, 65, 64]
arp_bb = [46, 53, 58, 60, 62, 65, 62, 60]
for bar, (arp, ch) in enumerate([(arp_dm, Dm), (arp_bb, Bb)]):
    t0 = 2.0 + bar * 2.0
    place(pad_bus, stereo(string_pad(ch[1:], 2.2, 0.35, 0.5, 0.7, 1800), 0, 0.01), t0)
    for i, n in enumerate(arp):
        place(pno_bus, stereo(piano(n, 0.5, 0.55 + 0.2 * (i % 4 == 0)), -0.3 + 0.08 * i), t0 + i * 0.25)
# melody bell on the poem line
for i, n in enumerate([69, 74, 76, 77]):
    place(bell_bus, stereo(bell(n + 12, 2.0, 0.12), 0.4), 3.6 + i * 0.5)

# 6-12 PROMPT: tech pulse arp, building
prog = [(Dm, 6.0), (Bb, 7.5), (F, 9.0), (C, 10.5)]
for ch, t0 in prog:
    place(pad_bus, stereo(string_pad(ch[1:], 1.6, 0.32, 0.3, 0.5, 2200), 0, 0.01), t0)
    notes = [ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[2] + 12]
    for i in range(12):
        tt = t0 + i * 0.125
        prog_amt = (tt - 6) / 6
        place(pno_bus, stereo(pluck(notes[i % 4], 0.3, 0.35 + 0.3 * prog_amt, 1500 + 4000 * prog_amt), 0.5 * np.sin(i)), tt)
    place(pno_bus, stereo(piano(ch[0], 1.4, 0.6)), t0)
for i in range(48):
    tt = 6.0 + i * 0.125
    place(perc_bus, stereo(hat(0.05, 0.03 + 0.05 * (i % 2 == 1) + 0.04 * (tt > 9)), 0.3), tt)
for b in np.arange(9.0, 11.9, 0.5):
    drum(perc_bus, b, 0.35 + 0.15 * (b - 9), 50)

# 12-20 VEO CLIMAX: full orchestra
climax = [(Dm, 12.0, 2.0), (Bb, 14.0, 2.0), (F, 16.0, 2.0), (C, 18.0, 1.0), (A, 19.0, 1.0)]
for ch, t0, d in climax:
    place(pad_bus, stereo(string_pad(ch, d + 0.3, 0.75, 0.15, 0.6, 3200), 0, 0.012), t0)
    place(pad_bus, stereo(choir(ch[2:], d + 0.2, 0.55), 0.0, 0.02), t0)
    place(pad_bus, stereo(string_pad([ch[0] - 12, ch[0]], d + 0.3, 0.6, 0.1, 0.5, 700)), t0)
for b in np.arange(12.0, 20.0, 0.625):
    drum(perc_bus, b, 0.75 if (b - 12) % 2.5 < 0.01 else 0.45, 45)
melody = [(74, 0.0), (76, 0.5), (77, 1.0), (81, 1.5), (79, 2.5), (77, 3.0), (76, 3.5), (77, 4.0),
          (72, 5.0), (74, 5.5), (76, 6.0), (73, 6.75), (74, 7.5)]
for n, dt in melody:
    place(bell_bus, stereo(bell(n, 2.5, 0.28, 3.0, 1.6), 0.2), 12.0 + dt)
    place(pno_bus, stereo(piano(n - 12, 0.6, 0.45), -0.2), 12.0 + dt)

# 20-27 CLASSROOM: warm major, pizzicato + piano
warm = [(F, 20.0), (C, 21.75), (Dm, 23.5), (Bb, 25.25)]
for ch, t0 in warm:
    place(pad_bus, stereo(string_pad(ch[1:], 1.9, 0.3, 0.4, 0.6, 2000), 0, 0.01), t0)
    place(pno_bus, stereo(piano(ch[0], 1.6, 0.5)), t0)
    for i, n in enumerate([ch[1], ch[2], ch[3], ch[2], ch[4], ch[3], ch[2]]):
        place(pno_bus, stereo(pizz(n + 12, 0.5), 0.4 * np.sin(i * 1.3)), t0 + i * 0.25)
mel2 = [(72, 20.0), (69, 20.5), (77, 21.0), (76, 21.75), (74, 22.5), (72, 23.0),
        (74, 23.5), (77, 24.25), (76, 25.25), (74, 25.75), (72, 26.25)]
for n, tt in mel2:
    place(pno_bus, stereo(piano(n, 0.7, 0.5), 0.15), tt)

# 27-32 CTA: resolution & outro (fades into wind so the loop restarts naturally)
fin = [(Bb, 27.0, 1.6), (C, 28.6, 1.4), (Dm, 30.0, 2.0)]
for ch, t0, d in fin:
    place(pad_bus, stereo(string_pad(ch, d + 0.4, 0.5, 0.4, 0.8, 2600), 0, 0.012), t0)
    place(pad_bus, stereo(choir(ch[2:], d + 0.3, 0.3), 0, 0.02), t0)
for i, n in enumerate([62, 65, 69, 74, 72, 69, 74, 77, 81]):
    place(bell_bus, stereo(bell(n + 12, 2.2, 0.16), (-1) ** i * 0.5), 27.1 + i * 0.5)
for i, n in enumerate([50, 57, 62, 65, 69]):
    place(pno_bus, stereo(piano(n, 1.5, 0.45)), 30.0 + i * 0.18)

mix = reverb(pad_bus, 3.2, 0.35, bright=5000) * 0.9 + reverb(pno_bus, 2.4, 0.3) * 0.85 \
    + filt(perc_bus, "lp", 9000) * 0.75 + reverb(bell_bus, 3.8, 0.5, bright=9000) * 0.8
mix = mix[: int(DUR * SR)]
# master envelope: soft tail at the end for the loop
tail = np.ones(len(mix))
tail[-int(1.2 * SR):] = np.linspace(1, 0.15, int(1.2 * SR))
mix *= tail[:, None]
mix = np.tanh(norm(mix, 1.0) * 1.3) * 0.85
save("music", mix, 0.85)
print("music done")


# ----------------------------------------------------------------- SFX
def sfx(name, x, peak=0.9):
    save("sfx/" + name, x, peak)


# Cinematic impact: sub sweep + noise slam + long tail
t = t_axis(3.5)
sub = np.sin(2 * np.pi * np.cumsum(30 + 110 * np.exp(-t * 9)) / SR) * np.exp(-t * 1.3)
slam = filt(noise(3.5), "lp", 2500) * np.exp(-t * 14)
crack = filt(noise(3.5), "hp", 3000) * np.exp(-t * 40) * 0.4
imp = np.tanh((sub * 1.2 + slam * 0.8 + crack) * 2)
sfx("impact_big", reverb(imp, 3.0, 0.35, bright=3000))

# Bass drop
t = t_axis(2.5)
f = 90 * np.exp(-t * 1.2) + 28
bd = np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * 2.2) * np.exp(-t * 1.1) * np.minimum(t / 0.01, 1)
sfx("bass_drop", stereo(bd))


def whoosh(dur, f0, f1, peak_pos=0.5, q=1.5):
    t = t_axis(dur)
    x = sweep_filter(noise(dur), f0, f1, "bp", q)
    env = np.where(t < dur * peak_pos, (t / (dur * peak_pos)) ** 2, np.exp(-(t - dur * peak_pos) * 7 / dur))
    l = x * env
    r = np.roll(l, int(0.01 * SR))
    pan = np.linspace(-0.8, 0.8, len(t))
    return np.stack([l * (1 - pan) * 0.7, r * (1 + pan) * 0.7], 1)


sfx("whoosh_fast", whoosh(0.7, 300, 3500, 0.45, 2.0))
sfx("whoosh_soft", reverb(whoosh(1.2, 200, 1600, 0.5, 1.2), 1.5, 0.3))
rw = whoosh(1.4, 4000, 400, 0.85, 1.6)[::-1]  # reversed swell that ends abruptly
rw = whoosh(1.4, 300, 5000, 0.97, 1.8)
sfx("reverse_whoosh", rw)


def wind(dur, strength=1.0, seed=0):
    r = np.random.default_rng(seed)
    t = t_axis(dur)
    base = filt(r.standard_normal(len(t)), "lp", 900)
    lfo = 0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * t + 1) * np.sin(2 * np.pi * 0.11 * t)
    howl_f = 380 + 260 * np.sin(2 * np.pi * 0.17 * t) + 120 * np.sin(2 * np.pi * 0.41 * t + 2)
    howl = sweep_filter(r.standard_normal(len(t)), 1, 1, "bp", 8) if False else None
    # resonant moving band ("howl")
    out = np.zeros(len(t))
    seg = SR // 20
    for i in range(0, len(t), seg):
        fc = howl_f[i]
        out[i:i + seg] = 0
    hw = np.zeros(len(t))
    x = r.standard_normal(len(t))
    g = np.tan(np.pi * howl_f / SR)
    k = 1 / 9.0
    ic1 = ic2 = 0.0
    a1 = 1 / (1 + g * (g + k))
    for i in range(len(t)):
        v3 = x[i] - ic2
        v1 = a1[i] * ic1 + g[i] * a1[i] * v3
        v2 = ic2 + g[i] * v1
        ic1 = 2 * v1 - ic1
        ic2 = 2 * v2 - ic2
        hw[i] = v1
    hiss = filt(r.standard_normal(len(t)), "bp", [2500, 7000]) * 0.08
    y = (base * 0.6 + hw * 1.4 * strength + hiss) * lfo
    return np.stack([y, np.roll(y, int(0.013 * SR))], 1)


sfx("blizzard", wind(3.0, 1.4, 1) * np.minimum(t_axis(3.0) / 0.05, 1)[:, None] * np.clip((3.0 - t_axis(3.0)) / 1.2, 0, 1)[:, None])
wl = wind(9.0, 1.0, 2)
fade = np.minimum(t_axis(9.0) / 0.6, 1) * np.clip((9.0 - t_axis(9.0)) / 1.0, 0, 1)
sfx("winter_wind", wl * fade[:, None], 0.8)

# Book open: leather creak + thud + paper air
t = t_axis(1.3)
creak = sweep_filter(noise(1.3) * (np.sin(2 * np.pi * 38 * t) > 0.7), 900, 400, "bp", 6) * np.exp(-t * 3)
thud = np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-(t - 0.6).clip(0) * 20)) / SR) * np.exp(-(t - 0.6).clip(0) * 9) * (t > 0.6)
air = filt(noise(1.3), "bp", [800, 4000]) * np.exp(-((t - 0.5) ** 2) / 0.03) * 0.5
sfx("book_open", reverb(creak * 0.6 + thud * 0.9 + air, 1.2, 0.2))


def page_flip(seed=0, dur=0.45):
    r = np.random.default_rng(seed)
    t = t_axis(dur)
    x = r.standard_normal(len(t))
    crackle = (r.random(len(t)) > 0.996) * r.standard_normal(len(t)) * 4
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5 * np.exp(-t * 2)
    swish = sweep_filter(x, 1200, 5000, "bp", 0.9) * env
    snap = filt(r.standard_normal(len(t)), "hp", 1500) * np.exp(-np.abs(t - dur * 0.8) * 80) * 0.7
    return swish + filt(crackle, "hp", 2000) * env + snap


sfx("page_flip", stereo(page_flip(3), 0.2))
sfx("page_rustle", stereo(np.concatenate([page_flip(i, 0.28) for i in range(4)]), -0.1, 0.005))

# Pen writing on paper
t = t_axis(1.6)
strokes = (np.sin(2 * np.pi * 6.5 * t + np.sin(2 * np.pi * 1.3 * t) * 2) > -0.2).astype(float)
strokes = filt(strokes, "lp", 40)
scr = filt(noise(1.6), "bp", [2500, 8000]) * (0.6 + 0.4 * np.sin(2 * np.pi * 90 * t))
sfx("pen_write", stereo(scr * strokes * np.clip((1.6 - t) / 0.2, 0, 1), 0.3), 0.6)


def chime(notes, gap=0.07, dur=2.5, vel=0.5):
    out = np.zeros(int((dur + gap * len(notes)) * SR))
    for i, n in enumerate(notes):
        b = bell(n, dur, vel, 3.0 + 0.5 * (i % 2), 1.4)
        out[int(i * gap * SR): int(i * gap * SR) + len(b)] += b
    return reverb(out, 2.8, 0.45, bright=10000)


sfx("magic_chime", chime([86, 89, 93, 98, 101], 0.06))
sfx("sparkle_chime", chime([93, 96, 98, 100, 103, 105, 108], 0.04, 2.0, 0.35))


def click(f=3500, dur=0.03, vel=1.0, seed=0):
    r = np.random.default_rng(seed)
    t = t_axis(dur)
    x = filt(r.standard_normal(len(t)), "bp", [f * 0.5, min(f * 2, 20000)]) * np.exp(-t * 300)
    x += np.sin(2 * np.pi * f * 0.35 * t) * np.exp(-t * 400) * 0.5
    return x * vel


# Keyboard typing: fast, matches the 3.6 s typewriter animation
TYPE_DUR = 3.6
typing = np.zeros(int((TYPE_DUR + 0.2) * SR))
tt = 0.0
i = 0
while tt < TYPE_DUR:
    k = click(2200 + rng.random() * 2200, 0.04, 0.5 + 0.5 * rng.random(), i)
    k[:960] += click(900, 0.02, 0.4, i + 999)  # key bottom-out
    a = int(tt * SR)
    typing[a:a + len(k)] += k[: len(typing) - a]
    tt += 0.045 + rng.random() * 0.05 + (0.08 if rng.random() < 0.08 else 0)
    i += 1
sfx("keyboard_typing", reverb(stereo(typing, 0.1, 0.002), 0.4, 0.1), 0.7)

mc = np.zeros(int(0.25 * SR))
mc[:1440] += click(4500, 0.03, 1.0, 5)
mc[int(0.07 * SR): int(0.07 * SR) + 1440] += click(3800, 0.03, 0.7, 6)
sfx("mouse_click", stereo(mc), 0.8)

# Digital pop
t = t_axis(0.25)
pop = np.sin(2 * np.pi * np.cumsum(1800 * np.exp(-t * 25) + 500) / SR) * np.exp(-t * 22)
sfx("digital_pop", reverb(pop, 0.6, 0.2), 0.7)

# Futuristic processing: granular bleeps + filtered data noise
D = 2.0
proc = np.zeros(int(D * SR))
for j in range(60):
    st = rng.random() * (D - 0.1)
    f0 = 600 + rng.random() * 2600
    tb = t_axis(0.05 + rng.random() * 0.06)
    b = np.sin(2 * np.pi * f0 * tb) * np.exp(-tb * 40) * 0.4
    a = int(st * SR)
    proc[a:a + len(b)] += b
t = t_axis(D)
proc += sweep_filter(noise(D), 400, 6000, "bp", 4) * 0.25 * np.sin(2 * np.pi * 7 * t) ** 2
proc *= np.minimum(t / 0.1, 1) * np.clip((D - t) / 0.3, 0, 1)
sfx("ai_processing", reverb(stereo(proc, 0, 0.004), 1.2, 0.3), 0.7)

# Cinematic riser
D = 2.6
t = t_axis(D)
rs = sweep_filter(noise(D), 200, 9000, "bp", 2.5, 2.0) * (t / D) ** 2
tone = sum(np.sin(2 * np.pi * np.cumsum(f * (1 + (t / D) ** 2 * 1.0)) / SR) for f in (220, 330.5, 440.7)) * (t / D) ** 3 * 0.15
sfx("riser", reverb(rs + tone, 1.5, 0.3), 0.8)

# Generate button: punchy hit + shimmer
t = t_axis(2.5)
g_hit = np.tanh(np.sin(2 * np.pi * np.cumsum(50 + 200 * np.exp(-t * 30)) / SR) * np.exp(-t * 5) * 3)
g_hit += filt(noise(2.5), "hp", 4000) * np.exp(-t * 6) * 0.3
gh = reverb(g_hit, 2.2, 0.35, bright=8000)
ch_ = chime([86, 93, 98], 0.03, 2.0, 0.3)
gh[: len(ch_)] += ch_[: len(gh)] * 0.6
sfx("generate_hit", gh)

# Cinematic reveal impact (brighter, bigger)
t = t_axis(4.0)
rv = np.tanh(np.sin(2 * np.pi * np.cumsum(32 + 90 * np.exp(-t * 7)) / SR) * np.exp(-t * 1.0) * 2.5)
rv += filt(noise(4.0), "lp", 5000) * np.exp(-t * 9) * 0.6
sfx("reveal_impact", reverb(rv, 3.5, 0.4, bright=6000))

# Snow crunch footsteps (cold, creaky "сықыр")
D = 3.0
sc = np.zeros(int(D * SR))
for st in np.arange(0.2, D - 0.3, 0.62):
    g = np.zeros(int(0.28 * SR))
    for j in range(90):
        a = int(rng.random() ** 1.6 * len(g) * 0.9)
        L = 120
        g[a:a + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / 25) * (1 - a / len(g))
    g = filt(g, "bp", [700, 6000])
    a = int(st * SR)
    sc[a:a + len(g)] += g
sfx("snow_crunch", stereo(sc, 0.1), 0.7)

# Notification pop & premium notification
t = t_axis(0.5)
npop = (np.sin(2 * np.pi * 1318 * t) * (t < 0.12) + np.sin(2 * np.pi * 1760 * t) * (t >= 0.09)) * np.exp(-t * 12)
sfx("notification_pop", reverb(npop, 0.8, 0.25), 0.7)
prem = chime([81, 88], 0.12, 1.8, 0.5)
sfx("premium_notification", prem, 0.75)

# Clock tick (single)
tk = click(2600, 0.04, 1.0, 11); tk[:1440] += click(1200, 0.03, 0.5, 12)
sfx("clock_tick", reverb(tk, 0.5, 0.25), 0.6)

# Bookmark click (satisfying UI click + soft thump)
t = t_axis(0.4)
bk = click(3000, 0.05, 1.0, 21)
bk = np.pad(bk, (0, len(t) - len(bk)))
bk += np.sin(2 * np.pi * np.cumsum(180 * np.exp(-t * 20) + 90) / SR) * np.exp(-t * 25) * 0.8
sfx("bookmark_click", reverb(bk, 0.5, 0.15), 0.85)

# Cinematic outro: soft boom + airy pad tail
t = t_axis(3.5)
ob = np.sin(2 * np.pi * np.cumsum(40 + 40 * np.exp(-t * 5)) / SR) * np.exp(-t * 1.2)
air = filt(noise(3.5), "bp", [300, 2000]) * np.exp(-t * 0.8) * np.minimum(t / 0.5, 1) * 0.25
sfx("outro", reverb(ob + air, 3.0, 0.45), 0.8)

# Magic sparkle swirl for portal
sfx("portal_shimmer", chime([88, 91, 95, 98, 100, 103], 0.05, 2.5, 0.3))
print("sfx done")
