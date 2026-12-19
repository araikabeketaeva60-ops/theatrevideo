"""Original instrumental score + cinematic SFX for the QARSAQBAEV THEATRE reel.

Everything is synthesized from scratch with numpy/scipy (no samples, no
third-party music), so the result is free to use on Instagram.

Writes two stereo 48 kHz WAV stems:
  music.wav  - score (strings, piano, pulse, percussion, orchestral build)
  sfx.wav    - impacts, whooshes, risers, heartbeat, light sweeps, logo boom
"""
import json
import sys

import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
BPM = 120
BEAT = 60 / BPM
cfg = json.load(open(sys.argv[1]))
DUR = cfg["duration"]
N = int(SR * (DUR + 0.5))
rng = np.random.default_rng(7)

music = np.zeros((2, N))
sfx = np.zeros((2, N))


# ---------------------------------------------------------------- helpers
def t_arr(d):
    return np.arange(int(d * SR)) / SR


def hz(note):
    """MIDI note -> Hz."""
    return 440.0 * 2 ** ((note - 69) / 12)


def lp(x, f, order=2):
    return sosfilt(butter(order, min(f, SR / 2 - 100), "low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)


def bp(x, f1, f2, order=2):
    return sosfilt(butter(order, [f1, f2], "band", fs=SR, output="sos"), x)


def env_adsr(n, a, r, sustain_shape=None):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    na, nr = min(na, n), min(nr, n)
    if na:
        e[:na] = np.linspace(0, 1, na) ** 1.5
    if nr:
        e[n - nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e


def put(buf, x, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N:
        return
    if x.ndim == 1:
        l = np.cos((pan + 1) * np.pi / 4)
        r = np.sin((pan + 1) * np.pi / 4)
        x = np.vstack([x * l * 1.414, x * r * 1.414])
    j = min(N, i + x.shape[1])
    buf[:, i:j] += gain * x[:, : j - i]


def saw(f, t, phase=0.0):
    return 2 * ((f * t + phase) % 1.0) - 1


def make_ir(length, decay, bright=6000, seed=1):
    r = np.random.default_rng(seed)
    n = int(length * SR)
    tt = np.arange(n) / SR
    irs = []
    for _ in range(2):
        noise = r.standard_normal(n)
        noise = lp(noise, bright)
        irs.append(noise * np.exp(-tt * 6.9 / decay))
    ir = np.vstack(irs)
    ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True))
    return ir


def reverb(x, ir, wet=0.3):
    if x.ndim == 1:
        x = np.vstack([x, x])
    out = np.zeros((2, x.shape[1] + ir.shape[1] - 1))
    for c in range(2):
        out[c] = fftconvolve(x[c], ir[c])
    dry = np.zeros_like(out)
    dry[:, : x.shape[1]] = x
    return dry * (1 - wet) + out * wet


HALL = make_ir(3.2, 2.8, 5000, 3)
BIG = make_ir(5.5, 5.0, 3500, 4)


# ---------------------------------------------------------------- instruments
def string_section(notes, d, bright=2200, attack=0.8, release=1.2, vib=5.0):
    tt = t_arr(d)
    out = np.zeros((2, len(tt)))
    for k, n in enumerate(notes):
        f0 = hz(n)
        for v in range(6):
            det = (v - 2.5) * 0.0035
            vibr = 1 + 0.003 * np.sin(2 * np.pi * (vib + v * 0.13) * tt + v)
            ph = np.cumsum(f0 * (1 + det) * vibr) / SR
            s = 2 * (ph % 1.0) - 1
            pan = (v / 5 - 0.5) * 0.9
            out[0] += s * np.cos((pan + 1) * np.pi / 4)
            out[1] += s * np.sin((pan + 1) * np.pi / 4)
    out = np.vstack([lp(out[0], bright, 4), lp(out[1], bright, 4)])
    out *= env_adsr(len(tt), attack, release) / (6 * len(notes)) ** 0.5 * 0.35
    return out


def piano(note, d=3.0, vel=1.0):
    tt = t_arr(d)
    f0 = hz(note)
    x = np.zeros(len(tt))
    B = 0.0004
    for k in range(1, 9):
        fk = f0 * k * np.sqrt(1 + B * k * k)
        if fk > 12000:
            break
        dec = 1.2 + 2.5 / k + (220 / f0)
        x += (1 / k ** 1.3) * np.sin(2 * np.pi * fk * tt) * np.exp(-tt * (k * 0.9) / dec)
    ham = lp(rng.standard_normal(len(tt)), 3000) * np.exp(-tt * 60) * 0.05
    x = (x + ham) * vel
    x *= env_adsr(len(tt), 0.003, 0.4)
    return x * 0.25


def pluck(note, d=0.45, bright=1800):
    tt = t_arr(d)
    f = hz(note)
    x = 0.6 * saw(f, tt) + 0.4 * saw(f * 1.004, tt, 0.3)
    cutoff = bright
    x = lp(x, cutoff, 2) * np.exp(-tt * 9)
    x += 0.5 * np.sin(2 * np.pi * f / 2 * tt) * np.exp(-tt * 7)
    return x * env_adsr(len(tt), 0.002, 0.05) * 0.3


def kick(d=0.5, f1=110, f2=42):
    tt = t_arr(d)
    f = f2 + (f1 - f2) * np.exp(-tt * 30)
    ph = np.cumsum(f) / SR
    x = np.sin(2 * np.pi * ph) * np.exp(-tt * 7)
    x += lp(rng.standard_normal(len(tt)), 4000) * np.exp(-tt * 200) * 0.3
    return x * 0.9


def taiko(d=1.2, f1=160, f2=62):
    tt = t_arr(d)
    f = f2 + (f1 - f2) * np.exp(-tt * 18)
    ph = np.cumsum(f) / SR
    x = np.sin(2 * np.pi * ph) * np.exp(-tt * 4.0)
    x += bp(rng.standard_normal(len(tt)), 80, 900) * np.exp(-tt * 14) * 0.7
    return x * 0.8


def hat(d=0.08, open_=False):
    tt = t_arr(0.35 if open_ else d)
    x = hp(rng.standard_normal(len(tt)), 7000, 4)
    return x * np.exp(-tt * (12 if open_ else 60)) * 0.15


def clap(d=0.4):
    tt = t_arr(d)
    x = bp(rng.standard_normal(len(tt)), 900, 5000)
    e = np.exp(-tt * 18)
    for k in (0.0, 0.011, 0.022):
        e += np.where(tt >= k, np.exp(-(tt - k) * 120), 0) * 0.6
    return x * e * 0.25


def brass(notes, d, bright=1400):
    tt = t_arr(d)
    x = np.zeros(len(tt))
    for n in notes:
        for v in range(3):
            x += saw(hz(n) * (1 + (v - 1) * 0.004), tt, v * 0.2)
    fenv = bright * (0.35 + 0.65 * np.exp(-tt * 3) + 0.3 * np.minimum(tt / 0.08, 1))
    # time-varying lowpass approximated by blocks
    out = np.zeros_like(x)
    blk = 2400
    for i in range(0, len(x), blk):
        c = float(np.mean(fenv[i:i + blk]))
        out[i:i + blk] = lp(x[max(0, i - 4800):i + blk], c, 2)[-len(x[i:i + blk]):]
    return out * env_adsr(len(tt), 0.04, 0.5) / (3 * len(notes)) ** 0.5 * 0.4


def sub_boom(d=3.0, f1=70, f2=28):
    tt = t_arr(d)
    f = f2 + (f1 - f2) * np.exp(-tt * 4)
    ph = np.cumsum(f) / SR
    x = np.sin(2 * np.pi * ph) * np.exp(-tt * 1.6)
    x += lp(rng.standard_normal(len(tt)), 300, 4) * np.exp(-tt * 3) * 0.8
    x += lp(rng.standard_normal(len(tt)), 5000) * np.exp(-tt * 40) * 0.25
    return x * env_adsr(len(tt), 0.002, 0.3)


def impact(big=1.0):
    k = kick(1.0, 150, 38) * 1.0
    b = sub_boom(3.5)
    n = len(b)
    x = np.zeros(n)
    x[: len(k)] += k
    x += b * 0.9
    return reverb(x * big, BIG, 0.35)


def whoosh(d=0.7, up=True):
    tt = t_arr(d)
    x = rng.standard_normal(len(tt))
    out = np.zeros_like(x)
    blk = 1200
    for i in range(0, len(x), blk):
        p = i / len(x)
        c = 300 + 5000 * (p if up else 1 - p) ** 2
        seg = x[max(0, i - 2400):i + blk]
        out[i:i + blk] = bp(seg, c * 0.6, c * 1.6)[-len(x[i:i + blk]):]
    e = np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 2
    if up:
        e = e * np.clip(tt / d * 1.4, 0, 1)
    return np.vstack([out * e, np.roll(out, 300) * e]) * 0.5


def riser(d=3.0):
    tt = t_arr(d)
    x = rng.standard_normal(len(tt))
    out = np.zeros_like(x)
    blk = 1200
    for i in range(0, len(x), blk):
        p = i / len(x)
        c = 400 + 7000 * p ** 2
        seg = x[max(0, i - 2400):i + blk]
        out[i:i + blk] = bp(seg, c * 0.7, c * 1.4)[-len(x[i:i + blk]):]
    f = 110 * 2 ** (2.5 * tt / d)
    ph = np.cumsum(f) / SR
    tone = (2 * (ph % 1) - 1)
    tone = lp(tone, 3000) * 0.25
    e = (tt / d) ** 2.2
    return (out * 0.6 + tone) * e * 0.6


def heartbeat():
    x = np.zeros(int(0.9 * SR))
    a = kick(0.35, 70, 38) * 0.9
    b = kick(0.35, 65, 36) * 0.6
    x[: len(a)] += a
    i = int(0.24 * SR)
    x[i:i + len(b)] += b
    return lp(x, 180)


def light_sweep(d=1.6):
    tt = t_arr(d)
    x = np.zeros(len(tt))
    for k, base in enumerate([hz(86), hz(90), hz(93), hz(98)]):
        f = base * (1 + 0.06 * tt / d)
        ph = np.cumsum(f) / SR
        x += np.sin(2 * np.pi * ph + k) * 0.25
    x += hp(rng.standard_normal(len(tt)), 6000) * 0.25
    e = np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 2
    return reverb(x * e * 0.25, HALL, 0.5)


def shimmer(d=4.0):
    tt = t_arr(d)
    x = np.zeros(len(tt))
    for k, n in enumerate([74, 81, 86, 89, 93]):
        x += np.sin(2 * np.pi * hz(n) * tt + k) * (0.5 + 0.5 * np.sin(2 * np.pi * (0.7 + k * 0.23) * tt))
    return x * env_adsr(len(tt), 1.0, 1.5) * 0.05


# ---------------------------------------------------------------- score
S = cfg["sections"]          # name -> [start, end]
EV = cfg["events"]           # sfx cue times

# chords: Dm  Bb  F  C  (i VI III VII) and Gm A for tension
CH = {
    "Dm": [50, 57, 62, 65], "Bb": [46, 53, 58, 62], "F": [41, 53, 57, 60],
    "C": [48, 55, 60, 64], "Gm": [43, 55, 58, 62], "A": [45, 52, 57, 61],
}
prog = ["Dm", "Bb", "F", "C"]

# --- intrigue pulse (low pluck ostinato, 8ths)
t0, t1 = S["intrigue"][0], S["real"][0]
t = t0
step = BEAT / 2
i = 0
while t < t1 - 0.01:
    bar = int((t - t0) / (BEAT * 4)) % 4
    root = CH[prog[bar]][0]
    pattern = [0, 12, 7, 12, 0, 12, 10, 7]
    n = root + pattern[i % 8]
    g = min(1.0, 0.35 + (t - t0) / 3.0)
    put(music, pluck(n, 0.4, 1200 + 1500 * min(1, (t - t0) / 6)), t, 0.55 * g, pan=0.25 if i % 2 else -0.25)
    t += step
    i += 1

# --- low drone under hook/intrigue
d0 = S["intrigue"][0] - 0.8
d = S["title"][0] - d0
tt = t_arr(d)
drone = (np.sin(2 * np.pi * hz(26) * tt) + 0.5 * np.sin(2 * np.pi * hz(38) * tt)) * env_adsr(len(tt), 1.5, 1.0)
put(music, drone * 0.14, d0)

# --- pad / strings through title + dynamic sections
t = S["title"][0]
k = 0
while t < S["real"][0] - 0.01:
    c = CH[prog[k % 4]]
    seg = min(BEAT * 4, S["real"][0] - t)
    put(music, string_section([n + 12 for n in c[1:]], seg + 0.8, 1800, 0.5, 0.8), t, 0.55)
    t += BEAT * 4
    k += 1

# --- percussion: title (kick on 1/3) and dynamic (full groove)
t = S["title"][0]
while t < S["dynamic"][0] - 0.01:
    put(music, kick(), t, 0.7)
    t += BEAT * 2
beats = np.arange(S["dynamic"][0], S["real"][0] - 0.01, BEAT)
for j, b in enumerate(beats):
    put(music, kick(), b, 0.85 if j % 2 == 0 else 0.6)
    if j % 2 == 1:
        put(music, clap(), b, 0.55)
    put(music, hat(), b + BEAT / 2, 0.8, pan=0.3)
    put(music, hat(), b, 0.5, pan=-0.3)
    if j % 4 == 0:
        put(music, taiko(), b, 0.55, pan=-0.2)
# taiko fill into the "real" section
for j, dt in enumerate([-1.0, -0.75, -0.5, -0.25]):
    put(music, taiko(0.8, 180 - j * 15, 70), S["real"][0] + dt, 0.45 + 0.1 * j, pan=(-0.4 + 0.27 * j))

# --- REAL atmosphere: soft piano + very low pad (voices forward)
t = S["real"][0]
pnotes = [62, 69, 65, 69, 58, 65, 62, 65, 57, 65, 60, 65, 60, 67, 64, 67]
j = 0
while t < S["rise"][0] - 0.01:
    put(music, piano(pnotes[j % len(pnotes)], 2.5, 0.8), t, 0.55, pan=0.15 * ((j % 3) - 1))
    t += BEAT
    j += 1
seg = S["rise"][0] - S["real"][0]
put(music, string_section([50, 57, 62], seg + 1.0, 900, 1.0, 1.0), S["real"][0], 0.35)

# --- RISE: strings swell, piano arps 8ths, heartbeat
t = S["rise"][0]
rp = ["Dm", "Bb", "F", "A"]
k = 0
while t < S["climax"][0] - 0.01:
    c = CH[rp[k % 4]]
    seg = min(BEAT * 3, S["climax"][0] - t)
    bright = 1500 + 2500 * (t - S["rise"][0]) / (S["climax"][0] - S["rise"][0])
    put(music, string_section([n + 12 for n in c], seg + 1.0, bright, 0.4, 0.9), t, 0.7)
    arp = [c[0] + 24, c[1] + 12, c[2] + 12, c[3] + 12, c[2] + 12, c[1] + 12]
    for q in range(6):
        put(music, piano(arp[q], 1.6, 0.6), t + q * BEAT / 2, 0.45, pan=0.3 * (q % 2 * 2 - 1))
    t += BEAT * 3
    k += 1
for hb in EV.get("heartbeat", []):
    put(sfx, heartbeat(), hb, 0.9)

# --- CLIMAX: orchestral build, taiko 8ths, brass stabs, peak at "ЕРТЕҢ"
c0, c1 = S["climax"]
peak = EV["peak"]
t = c0
k = 0
cp = ["Dm", "Bb", "Gm", "A"]
while t < peak - 0.01:
    c = CH[cp[k % 4]]
    seg = min(BEAT * 3, peak - t)
    put(music, string_section([n + 12 for n in c] + [c[0] + 24], seg + 0.8, 4000, 0.15, 0.6), t, 0.8)
    put(music, string_section([c[0] - 12, c[0]], seg + 0.6, 600, 0.1, 0.5), t, 0.9)
    put(music, brass([n for n in c[1:]], BEAT * 1.4), t, 0.7)
    t += BEAT * 3
    k += 1
for j, b in enumerate(np.arange(c0, peak - 0.01, BEAT / 2)):
    acc = 0.4 + 0.5 * (b - c0) / (peak - c0)
    put(music, taiko(0.9), b, acc * (1.0 if j % 2 == 0 else 0.6), pan=0.25 * (j % 2 * 2 - 1))
    put(music, hat(), b, 0.5)
# peak chord: big D major-ish resolution (Picardy) with long tail
peak_chord = [38, 50, 57, 62, 66, 69, 74]
pk = string_section(peak_chord, (c1 - peak) + 1.5, 3800, 0.03, 1.6)
br = brass([50, 57, 62, 66], (c1 - peak) + 1.0, 2000)
pk[:, : len(br)] += np.vstack([br, br]) * 0.8
put(music, reverb(pk, BIG, 0.4), peak, 1.0)

# --- LOGO / PREMIERE / SOON: dark pad, shimmer, final chord
L0 = S["logo"][0]
end = DUR
tail = end - L0
put(music, string_section([38, 45, 50], tail, 700, 1.0, 2.5), L0, 0.55)
put(music, reverb(np.vstack([shimmer(end - L0)] * 2), HALL, 0.6), L0 + 0.3, 1.0)
soon = EV["soon"]
fin = string_section([38, 50, 57, 62, 65, 69], end - soon + 0.2, 2200, 0.05, 3.0)
put(music, reverb(fin, BIG, 0.5), soon, 0.8)
put(music, reverb(piano(74, 4, 0.9) + piano(62, 4, 0.7), BIG, 0.6), soon, 0.7)

# ---------------------------------------------------------------- SFX cues
for tm in EV.get("impact_small", []):
    put(sfx, impact(0.55), tm, 0.6)
for tm in EV.get("impact", []):
    put(sfx, impact(1.0), tm, 0.9)
for tm in EV.get("whoosh", []):
    w = whoosh(0.6)
    put(sfx, w, tm - 0.45, 0.6)
for tm in EV.get("riser", []):
    a, b = tm
    put(sfx, np.vstack([riser(b - a)] * 2), a, 0.7)
for tm in EV.get("sweep", []):
    put(sfx, light_sweep(), tm, 0.9)
put(sfx, impact(1.3), EV["logo_boom"], 1.0)
put(sfx, impact(1.1), soon, 0.95)


# ---------------------------------------------------------------- master
def norm_peak(x, p):
    m = np.max(np.abs(x)) + 1e-9
    return x * (p / m)


def write(name, x):
    import wave
    x = x[:, : int(SR * DUR)]
    fade = int(SR * 1.2)
    x[:, -fade:] *= np.linspace(1, 0, fade) ** 2
    y = (np.clip(x, -1, 1) * 32767).astype("<i2").T.copy()
    with wave.open(name, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(y.tobytes())


music = np.tanh(norm_peak(music, 1.2)) * 0.85
sfx = np.tanh(norm_peak(sfx, 1.1)) * 0.9
write(cfg["out_music"], music)
write(cfg["out_sfx"], sfx)
print("ok")
