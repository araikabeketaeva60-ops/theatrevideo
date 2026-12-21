# -*- coding: utf-8 -*-
"""Procedurally synthesised, copyright-free sound design + background music.

Usage: python3 tools/make_audio.py  -> public/sfx/*.wav, public/media/music.wav
Everything here is generated from oscillators and noise, so there are no licensing issues.
"""
import os
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SFX = os.path.join(ROOT, "public/sfx")
os.makedirs(SFX, exist_ok=True)
rng = np.random.default_rng(7)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.002, d=0.2, curve=1.0):
    t = np.arange(n) / SR
    e = np.minimum(1.0, t / max(a, 1e-6)) * np.exp(-np.maximum(0, t - a) / d) ** curve
    return e


def filt(x, kind, f, order=2):
    if isinstance(f, (list, tuple)):
        sos = butter(order, [f[0] / (SR / 2), f[1] / (SR / 2)], btype=kind, output="sos")
    else:
        sos = butter(order, f / (SR / 2), btype=kind, output="sos")
    return sosfilt(sos, x)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * peak


def fade(x, fi=0.002, fo=0.01):
    n = len(x)
    a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x


def save(name, x, peak=0.9, stereo_width=0.0):
    x = fade(norm(np.asarray(x, dtype=np.float64), peak))
    if stereo_width:
        d = int(0.011 * SR)
        r = np.concatenate([np.zeros(d), x[:-d]])
        st = np.stack([x, x * (1 - stereo_width) + r * stereo_width], axis=1)
    else:
        st = np.stack([x, x], axis=1)
    wavfile.write(os.path.join(SFX, name), SR, (st * 32767).astype(np.int16))


def bell(f, d, decay=0.6, partials=((1, 1), (2.01, .35), (3.0, .18), (4.2, .08))):
    t = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (decay / m ** 0.6)) for m, a in partials)
    return x * np.minimum(1, t / 0.003)


def place(buf, x, at):
    i = int(at * SR)
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i]


# ---------------- SFX ----------------
# Bass impact (hook)
t = t_(1.4)
f = 30 + 70 * np.exp(-t / 0.09)
sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45)
click = filt(rng.standard_normal(len(t)), "lowpass", 2500) * np.exp(-t / 0.012) * 0.6
boom = filt(rng.standard_normal(len(t)), "lowpass", 180) * np.exp(-t / 0.25) * 0.8
save("bass_impact.wav", np.tanh(1.6 * (sub + click + boom)), 0.95)

# Glitch (for ҚАТЕ)
d = 0.42
x = np.zeros(int(d * SR))
for k in range(9):
    st = rng.uniform(0, d - 0.05)
    ln = rng.uniform(0.015, 0.05)
    seg = t_(ln)
    tone = np.sign(np.sin(2 * np.pi * rng.uniform(180, 1400) * seg)) * 0.35
    nz = filt(rng.standard_normal(len(seg)), "bandpass", (800, 6000)) * 0.6
    place(x, (tone + nz) * np.hanning(len(seg)), st)
x = np.round(x * 6) / 6  # bit-crush
save("glitch.wav", filt(x, "highpass", 150), 0.7)

# Keyboard: single keystrokes + typing bed (16 keys/s with human jitter)
def key(seed):
    r = np.random.default_rng(seed)
    t = t_(0.06)
    n = filt(r.standard_normal(len(t)), "bandpass", (1800 + r.uniform(-300, 300), 7000)) * np.exp(-t / 0.006)
    thock = np.sin(2 * np.pi * r.uniform(170, 240) * t) * np.exp(-t / 0.012) * 0.5
    click2 = np.zeros_like(t)
    o = int(r.uniform(0.018, 0.028) * SR)
    click2[o:] = n[: len(t) - o] * 0.35
    return n + thock + click2


bed = np.zeros(int(6.0 * SR))
tt = 0.02
i = 0
while tt < 5.9:
    place(bed, key(i) * rng.uniform(0.6, 1.0), tt)
    tt += 1 / 16 + rng.normal(0, 0.012)
    if rng.random() < 0.08:
        tt += 0.06
    i += 1
save("typing.wav", bed, 0.6)
save("key.wav", key(99), 0.6)

# Mouse click
t = t_(0.08)
mc = filt(rng.standard_normal(len(t)), "bandpass", (2000, 9000)) * np.exp(-t / 0.004)
mc += np.sin(2 * np.pi * 1600 * t) * np.exp(-t / 0.008) * 0.4
mc2 = np.zeros(int(0.12 * SR)); place(mc2, mc, 0); place(mc2, mc * 0.5, 0.055)
save("mouse_click.wav", mc2, 0.7)

# Message send (soft upward "bloop")
t = t_(0.28)
f = 420 + 900 * (t / 0.28) ** 0.7
send = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.005, 0.09)
save("send.wav", send + 0.3 * bell(1320, 0.28, 0.12), 0.7)

# Soft error (descending minor third, muted)
er = np.zeros(int(0.6 * SR))
place(er, bell(523, 0.5, 0.18, ((1, 1), (2, .2))), 0)
place(er, bell(415, 0.5, 0.22, ((1, 1), (2, .2))), 0.13)
save("error.wav", filt(er, "lowpass", 3000), 0.6)

# Pop (bubbly)
def pop(f0, seed):
    t = t_(0.16)
    f = f0 * (1 + 1.4 * np.exp(-t / 0.018))
    p = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.001, 0.045)
    n = filt(np.random.default_rng(seed).standard_normal(len(t)), "bandpass", (1500, 5000)) * np.exp(-t / 0.004) * 0.3
    return p + n


save("pop1.wav", pop(520, 1), 0.75)
save("pop2.wav", pop(620, 2), 0.75)
save("pop3.wav", pop(740, 3), 0.75)

# Whoosh (filtered noise sweep)
def whoosh(d=0.7, lo=300, hi=5000, seed=5):
    n = int(d * SR)
    x = np.random.default_rng(seed).standard_normal(n)
    out = np.zeros(n)
    blocks = 40
    for b in range(blocks):
        a, z = b * n // blocks, (b + 1) * n // blocks
        p = b / blocks
        fc = lo * (hi / lo) ** (np.sin(np.pi * p) ** 1.5)
        out[a:z] = filt(x[a:z], "bandpass", (fc * 0.6, min(fc * 1.6, 20000)))
    shape = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    return out * shape


save("whoosh.wav", whoosh(), 0.8, stereo_width=0.6)
save("whoosh_short.wav", whoosh(0.35, 500, 7000, 9), 0.7, stereo_width=0.6)

# Magic chime (rising arpeggio with shimmer)
ch = np.zeros(int(2.0 * SR))
for k, nte in enumerate([1046.5, 1318.5, 1568, 2093, 2637]):
    place(ch, bell(nte, 1.6, 0.7) * (0.9 - k * 0.1), k * 0.055)
sh = filt(rng.standard_normal(len(ch)), "highpass", 7000) * np.exp(-t_(2.0) / 0.5) * 0.05
save("magic_chime.wav", ch + sh, 0.6, stereo_width=0.7)

# Card flip / tick
t = t_(0.12)
flip = filt(rng.standard_normal(len(t)), "bandpass", (900, 4000)) * np.sin(np.pi * t / 0.12) ** 2 * 0.6
flip += np.sin(2 * np.pi * 900 * t) * np.exp(-t / 0.01) * 0.3
save("flip.wav", flip, 0.6)
tick = bell(1760, 0.25, 0.06) + bell(2637, 0.25, 0.05) * 0.5
save("check.wav", tick, 0.55)

# Success (bright major arpeggio + soft pad)
su = np.zeros(int(1.8 * SR))
for k, nte in enumerate([523.25, 659.25, 783.99, 1046.5]):
    place(su, bell(nte, 1.4, 0.5), k * 0.07)
pad = sum(np.sin(2 * np.pi * f * t_(1.8)) for f in (261.6, 329.6, 392.0)) * np.exp(-t_(1.8) / 0.6) * 0.15
save("success.wav", su + pad, 0.65, stereo_width=0.5)

# Tactile click (bookmark press)
t = t_(0.1)
tc = np.sin(2 * np.pi * 2400 * t) * np.exp(-t / 0.006) + filt(rng.standard_normal(len(t)), "bandpass", (3000, 9000)) * np.exp(-t / 0.003) * 0.6
tc += np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.02) * 0.6
save("tactile_click.wav", tc, 0.75)

# Premium notification ding (two soft bells)
dg = np.zeros(int(1.6 * SR))
place(dg, bell(1318.5, 1.4, 0.55), 0)
place(dg, bell(1975.5, 1.2, 0.5) * 0.8, 0.11)
save("ding.wav", dg, 0.6, stereo_width=0.4)

# Sparkle
sp = np.zeros(int(1.4 * SR))
for k in range(22):
    place(sp, bell(rng.uniform(3000, 7000), 0.3, 0.05, ((1, 1),)) * rng.uniform(0.2, 0.8), rng.uniform(0, 0.9) ** 1.4)
save("sparkle.wav", sp, 0.45, stereo_width=0.9)

# Soft "shine" for golden light sweep
save("shine.wav", filt(whoosh(0.6, 2000, 9000, 11), "highpass", 1500) + bell(3135, 0.6, 0.25) * 0.2, 0.4, stereo_width=0.8)

# ---------------- MUSIC ----------------
BPM = 118
beat = 60 / BPM
DUR = 40.0
N = int(DUR * SR)
L = np.zeros(N); R = np.zeros(N)


def add(x, at, pan=0.0, gain=1.0):
    i = int(at * SR)
    if i >= N: return
    j = min(N, i + len(x))
    L[i:j] += x[: j - i] * gain * (1 - max(0, pan))
    R[i:j] += x[: j - i] * gain * (1 + min(0, pan))


def kick():
    t = t_(0.45)
    f = 45 + 110 * np.exp(-t / 0.035)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)


def hat(open_=False):
    t = t_(0.25 if open_ else 0.06)
    return filt(rng.standard_normal(len(t)), "highpass", 8000) * np.exp(-t / (0.06 if open_ else 0.012))


def clap():
    t = t_(0.25)
    n = filt(rng.standard_normal(len(t)), "bandpass", (900, 5000))
    e = np.zeros(len(t))
    for o in (0, 0.01, 0.02):
        e += np.exp(-np.maximum(0, t - o) / 0.03) * (t >= o)
    return n * e * 0.5


def saw_pad(freqs, d):
    t = t_(d)
    x = np.zeros(len(t))
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):
            ph = (f * 2 ** (det / 12) * t + rng.random()) % 1
            x += (2 * ph - 1)
    x = filt(x, "lowpass", 1400, 2)
    a = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6)
    return x * a / (len(freqs) * 3)


def pluck(f, d=0.35):
    t = t_(d)
    x = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t) + 0.15 * np.sin(2 * np.pi * 3 * f * t)
    return x * env(len(t), 0.003, 0.12)


def bass(f, d):
    t = t_(d)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    return x * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.03)


# A minor-ish, premium/tech: Am9 - Fmaj7 - C(add9) - G6
chords = [
    ([220.0, 261.63, 329.63, 392.0, 493.88], 55.0),
    ([174.61, 220.0, 261.63, 329.63], 43.65),
    ([196.0, 261.63, 329.63, 392.0, 293.66], 65.41),
    ([196.0, 246.94, 293.66, 329.63], 49.0),
]
bar = 4 * beat
nbars = int(DUR / bar) + 1
arp_pattern = [0, 2, 1, 3, 2, 4, 1, 3]
for b in range(nbars):
    t0 = b * bar
    ch, root = chords[b % 4]
    add(saw_pad(ch, bar + 0.4), t0, gain=0.55)
    full = b >= 1  # drums from bar 2 (first bar carries the hook impact)
    for q in range(4):
        tb = t0 + q * beat
        if full or q >= 2:
            add(kick(), tb, gain=0.9)
        if full and q in (1, 3):
            add(clap(), tb, gain=0.35, pan=0.05)
        add(hat(), tb + beat / 2, gain=0.22, pan=0.25)
        if full:
            add(hat(), tb + beat / 4 * 3, gain=0.08, pan=-0.25)
        add(bass(root, beat * 0.45), tb + beat / 2, gain=0.55)
    for s in range(8):
        f = ch[arp_pattern[s] % len(ch)] * 2
        add(pluck(f), t0 + s * beat / 2, pan=(-0.35 if s % 2 else 0.35), gain=0.22)

mix = np.stack([L, R], axis=1)
mix = filt(mix.T, "highpass", 30).T
# end: gentle fade over last 2.5 s of the 40 s bed (trimmed in Remotion)
fo = int(2.5 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
mix = np.tanh(mix / (np.max(np.abs(mix)) + 1e-9) * 1.2) * 0.8
wavfile.write(os.path.join(ROOT, "public/media/music.wav"), SR, (mix * 32767).astype(np.int16))
print("sfx:", sorted(os.listdir(SFX)))
