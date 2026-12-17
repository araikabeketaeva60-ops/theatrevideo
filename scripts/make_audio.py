#!/usr/bin/env python3
"""Original score + sound design for the trailer, synthesised from scratch.

Everything is generated here (no third-party samples), so there is nothing to
license. The only recorded sound used is the rehearsal's own location audio.

usage: make_audio.py <source_dir>
writes public/audio/master.wav (48 kHz stereo, loudness-normalised for Reels)
"""
import glob
import json
import os
import subprocess
import sys

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(ROOT, "src", "timeline.json")))
SRC_DIR = sys.argv[1]
SR = 48000
FPS = TL["fps"]
LEN = TL["durationInFrames"] / FPS
N = int(LEN * SR)
BEAT = TL["beatFrames"] / FPS          # 0.4667 s  (128.57 BPM)
rng = np.random.default_rng(7)


def f2s(frame):
    return frame / FPS


def sec(name, i=0):
    return f2s(TL["sections"][name][i])


def bus():
    return np.zeros((2, N))


def add(b, sig, t, gain=1.0, pan=0.0):
    """Mix mono/stereo `sig` into bus `b` at time t (seconds)."""
    i = int(round(t * SR))
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.vstack([sig * l * 1.414, sig * r * 1.414])
    j0, j1 = max(i, 0), min(i + sig.shape[1], N)
    if j1 > j0:
        b[:, j0:j1] += gain * sig[:, j0 - i:j1 - i]


def filt(x, kind, f, order=4):
    sos = butter(order, f, btype=kind, fs=SR, output="sos")
    return sosfilt(sos, x, axis=-1)


def tt(d):
    return np.arange(int(d * SR)) / SR


def hz(note):
    names = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6,
             "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
    n, o = note[:-1], int(note[-1])
    return 440.0 * 2 ** ((names[n] + 12 * (o + 1) - 69) / 12)


def make_ir(dur=3.2, decay=0.75, bright=6000):
    t = tt(dur)
    ir = rng.standard_normal((2, len(t))) * np.exp(-t / decay * 3)
    ir = filt(ir, "lowpass", bright, 2)
    ir[:, : int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
    return ir / np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True))


def reverb(x, ir, wet):
    y = np.vstack([fftconvolve(x[0], ir[0])[:N], fftconvolve(x[1], ir[1])[:N]])
    return x * (1 - wet * 0.5) + y * wet


# ---------------------------------------------------------------- instruments
def piano(f, dur=2.5, vel=0.5):
    t = tt(dur)
    B = 0.00035
    out = np.zeros_like(t)
    life = 2.4 * (220 / f) ** 0.35
    for k in range(1, 16):
        fk = k * f * np.sqrt(1 + B * k * k)
        if fk > 16000:
            break
        a = (1 / k ** 1.15) * (0.6 + 0.4 * vel) ** k
        out += a * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28)) * np.exp(-t * (1 + 0.45 * k) / life)
    att = np.minimum(t / 0.004, 1)
    hammer = filt(rng.standard_normal(len(t)) * np.exp(-t / 0.006), "bandpass", [800, 5000], 2) * 0.15
    rel = np.ones_like(t)
    rel[-int(0.15 * SR):] = np.linspace(1, 0, int(0.15 * SR))
    return (out * att + hammer) * rel * vel * 0.25


def saw(f, t, vib=0.0, det=0.0):
    ph = np.cumsum(f * 2 ** (det / 1200) * (1 + vib * np.sin(2 * np.pi * 5.1 * t + rng.uniform(0, 6))) / SR)
    return 2 * (ph % 1.0) - 1


def strings(notes, dur, amp=0.1, attack=1.2, release=1.5, cutoff=2600):
    t = tt(dur)
    out = np.zeros((2, len(t)))
    for n in notes:
        f = hz(n) if isinstance(n, str) else n
        for v, d in enumerate([-9, -4, 0, 4, 9]):
            s = saw(f, t, vib=0.0025, det=d)
            out[v % 2] += s
            out[(v + 1) % 2] += 0.4 * s
    out = filt(out, "lowpass", cutoff, 4)
    out = filt(out, "highpass", 70, 2)
    env = np.minimum(t / attack, 1) * np.clip((dur - t) / release, 0, 1)
    return out * env * amp / (len(notes) * 5)


def stab(notes, dur=0.18, amp=0.12, cutoff=3200):
    """Short staccato string/brass stab for the climax ostinato."""
    t = tt(dur)
    out = np.zeros(len(t))
    for n in notes:
        for d in (-6, 0, 6):
            out += saw(hz(n), t, det=d)
    out = filt(out, "lowpass", cutoff, 2)
    env = np.minimum(t / 0.008, 1) * np.exp(-t / (dur * 0.45))
    return out * env * amp / len(notes)


def taiko(amp=1.0, f0=150, f1=48, decay=0.55):
    t = tt(decay * 4)
    f = f1 + (f0 - f1) * np.exp(-t / 0.035)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / decay)
    skin = filt(rng.standard_normal(len(t)), "lowpass", 1400, 2) * np.exp(-t / 0.03) * 0.5
    return np.tanh((body + skin) * 1.6) * amp * 0.5


def tom(amp=0.5):
    return taiko(amp, f0=260, f1=110, decay=0.22)


def rim(amp=0.3):
    t = tt(0.25)
    x = filt(rng.standard_normal(len(t)), "bandpass", [1500, 6000], 2) * np.exp(-t / 0.04)
    x += 0.4 * np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.05)
    return x * amp


def impact(amp=1.0, length=5.0):
    t = tt(length)
    f = 26 + 50 * np.exp(-t / 0.35)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 1.6)
    crack = filt(rng.standard_normal(len(t)), "lowpass", 3000, 2) * np.exp(-t / 0.08)
    boom = filt(rng.standard_normal(len(t)), "lowpass", 180, 2) * np.exp(-t / 0.9) * 2.5
    return np.tanh((sub * 1.4 + crack * 0.6 + boom) * 1.3) * amp * 0.6


def whoosh(dur=0.9, amp=0.25, rise=0.65):
    t = tt(dur)
    n = rng.standard_normal(len(t))
    lo, hi = filt(n, "bandpass", [200, 900], 2), filt(n, "bandpass", [1200, 6000], 2)
    p = t / dur
    sweep = np.clip(p / rise, 0, 1)
    env = np.sin(np.pi * np.clip(p, 0, 1)) ** 1.5
    return (lo * (1 - sweep) + hi * sweep * 0.7) * env * amp


def reverse_riser(dur=1.8, amp=0.4):
    t = tt(dur)
    n = filt(rng.standard_normal(len(t)), "bandpass", [300, 7000], 2)
    tail = n * np.exp(-t / (dur * 0.3))
    tone = np.sin(2 * np.pi * hz("D3") * t) * np.exp(-t / (dur * 0.35)) * 0.5
    x = (tail + tone)[::-1]
    x[-int(0.01 * SR):] *= np.linspace(1, 0, int(0.01 * SR))
    return x * amp


def tick(hi=True, amp=0.18):
    t = tt(0.06)
    x = filt(rng.standard_normal(len(t)), "highpass", 2500, 2) * np.exp(-t / 0.002)
    x += np.sin(2 * np.pi * (3300 if hi else 2700) * t) * np.exp(-t / 0.008) * 0.6
    x += np.sin(2 * np.pi * 900 * t) * np.exp(-t / 0.012) * 0.3
    return x * amp


def heartbeat(amp=0.9):
    def thump(f, a):
        t = tt(0.35)
        return np.sin(2 * np.pi * f * t) * np.minimum(t / 0.012, 1) * np.exp(-t / 0.07) * a
    x = np.zeros(int(0.7 * SR))
    lub, dub = thump(52, 1.0), thump(46, 0.7)
    x[: len(lub)] += lub
    o = int(0.27 * SR)
    x[o:o + len(dub)] += dub[: len(x) - o]
    return np.tanh(filt(x, "lowpass", 140, 2) * 2.2) * amp * 0.6


def breath(dur=1.3, amp=0.07):
    t = tt(dur)
    n = filt(rng.standard_normal(len(t)), "bandpass", [350, 2200], 2)
    return n * np.sin(np.pi * t / dur) ** 2 * amp


def footstep(amp=0.25):
    t = tt(0.3)
    x = np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.04)
    x += filt(rng.standard_normal(len(t)), "lowpass", 1100, 2) * np.exp(-t / 0.025) * 0.6
    return x * amp


def paper(dur=0.7, amp=0.12):
    t = tt(dur)
    n = filt(rng.standard_normal(len(t)), "highpass", 1400, 2)
    crinkle = np.zeros(len(t))
    for _ in range(int(dur * 45)):
        i = rng.integers(0, len(t) - 400)
        crinkle[i:i + 400] += rng.uniform(0.3, 1) * np.exp(-np.arange(400) / 80)
    env = np.sin(np.pi * t / dur) ** 0.7
    return n * (0.25 + crinkle) * env * amp


def drone(dur, notes=("D2", "A2"), amp=0.12):
    t = tt(dur)
    out = np.zeros(len(t))
    for i, n in enumerate(notes):
        f = hz(n)
        out += np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t + 1)
        out += 0.2 * np.sin(2 * np.pi * f * 1.003 * t)
    lfo = 0.75 + 0.25 * np.sin(2 * np.pi * 0.17 * t)
    env = np.minimum(t / 2.0, 1) * np.clip((dur - t) / 1.5, 0, 1)
    return out * lfo * env * amp / len(notes)


def shimmer(notes, dur=4.0, amp=0.05):
    t = tt(dur)
    out = np.zeros(len(t))
    for i, n in enumerate(notes):
        f = hz(n)
        out += np.sin(2 * np.pi * f * t) * np.exp(-t / 2.2) * (1 + 0.3 * np.sin(2 * np.pi * (3 + i) * t))
        out += 0.3 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.8)
    return out * np.minimum(t / 0.02, 1) * amp / len(notes)


# ---------------------------------------------------------------- score
music, perc, sfx = bus(), bus(), bus()

HOOK, SECRET, LABOR = sec("hook"), sec("secret"), sec("labor")
EMO, CLIMAX, INTR, FINAL = sec("emotion"), sec("climax"), sec("intrigue"), sec("final")
EMO_END_ = CLIMAX
CLIMAX_END = sec("climax", 1)

# 00-08 mysterious atmosphere: drone, clock, breath, footsteps, paper
add(music, drone(LABOR + 1.5, ("D2", "A2"), 0.11), 0.0)
for k, t0 in enumerate(np.arange(0.12, LABOR, BEAT * 2)):
    fade = min(1.0, 0.45 + t0 / 3) * (1 - max(0, t0 - 5.5) / 3.0)
    add(sfx, tick(k % 2 == 0, 0.16 * fade), t0, pan=0.25)
add(sfx, breath(1.25, 0.08), 0.05)
add(sfx, whoosh(0.7, 0.16, 0.8), f2s(18) - 0.55)
for t0, p in [(1.55, -0.2), (2.1, 0.15), (2.62, -0.1)]:
    add(sfx, footstep(0.22), t0, pan=p)
add(sfx, paper(0.7, 0.1), f2s(90) - 0.05, pan=-0.2)
add(sfx, paper(0.55, 0.09), f2s(135), pan=0.2)
add(sfx, paper(0.5, 0.07), f2s(210), pan=0.0)
add(sfx, whoosh(0.8, 0.12, 0.7), f2s(100) - 0.3)
for t0, n in [(3.0, "A4"), (4.4, "F4"), (5.8, "E4"), (6.9, "D4")]:
    add(music, piano(hz(n), 3.0, 0.35), t0, pan=0.1)
add(music, strings(["D3", "A3", "F4"], LABOR - 4.5 + 0.6, 0.07, attack=2.5, release=0.8), 4.5)
add(music, reverse_riser(1.2, 0.18), LABOR - 1.2)

# 08-15 labour: piano ostinato on the beat grid, strings build, hits on each word
chords_labor = [("D", ["D3", "A3", "D4", "F4"], ["D4", "A4", "F5", "A4", "D5", "A4", "F5", "A4"]),
                ("Bb", ["Bb2", "F3", "Bb3", "D4"], ["D4", "Bb4", "F5", "Bb4", "D5", "Bb4", "F5", "Bb4"]),
                ("A", ["A2", "E3", "A3", "C#4"], ["C#4", "A4", "E5", "A4", "C#5", "A4", "E5", "A4"])]
seg = 5 * BEAT
for i, (_, pad, arp) in enumerate(chords_labor):
    t0 = LABOR + i * seg
    for j in range(10):
        add(music, piano(hz(arp[j % 8]), 1.2, 0.30 + 0.03 * i + 0.02 * (j % 2 == 0)), t0 + j * BEAT / 2,
            pan=-0.3 + 0.6 * ((j % 8) / 7))
    add(music, strings(pad, seg + 0.6, 0.10 + 0.04 * i, attack=0.6, release=0.6), t0)
    add(perc, taiko(0.55 + 0.12 * i, decay=0.7), t0)
    add(sfx, whoosh(0.5, 0.08, 0.7), t0 - 0.35)
    for b in range(1, 5):
        add(perc, tom(0.10 + 0.05 * i), t0 + b * BEAT, pan=0.2 * (-1) ** b)

# 15-22.9 emotion: piano melody + strings, music dips for the original voice
prog = [(["D3", "A3", "D4", "F4"], "D2"), (["Bb2", "F3", "Bb3", "D4"], "Bb1"),
        (["F2", "C3", "A3", "C4"], "F2"), (["C3", "G3", "C4", "E4"], "C2"),
        (["A2", "E3", "A3", "C#4"], "A1")]
cl = [4, 4, 4, 3, 2]
t0 = EMO
for (pad, bass), nb in zip(prog, cl):
    d = nb * BEAT
    add(music, strings(pad, d + 0.8, 0.15, attack=0.5, release=0.8), t0)
    add(music, strings([bass], d + 0.6, 0.12, attack=0.3, release=0.6, cutoff=800), t0)
    for b in range(nb * 2):
        add(music, piano(hz(pad[b % 4]) * 2, 1.0, 0.18), t0 + b * BEAT / 2, pan=0.3)
    t0 += d
melody = [("A5", 2), ("F5", 1), ("E5", 1), ("D5", 2), ("F5", 2), ("C5", 2), ("A4", 1), ("C5", 1),
          ("E5", 2), ("G5", 1), ("E5", 1), ("C#5", 2)]
t0 = EMO
for n, b in melody:
    add(music, piano(hz(n), b * BEAT + 1.2, 0.55), t0, pan=-0.1)
    t0 += b * BEAT
add(music, reverse_riser(1.9, 0.42), CLIMAX - 1.9)
add(sfx, whoosh(0.9, 0.12, 0.6), f2s(466) - 0.4)

# 22.9-31.8 climax: orchestral percussion + string ostinato, hits on the cuts
climax_chords = [["D3", "A3", "D4"], ["Bb2", "F3", "D4"], ["F2", "C3", "A3"], ["C3", "G3", "E4"],
                 ["D3", "A3", "F4"]]
nbeats = int(round((CLIMAX_END - CLIMAX) / BEAT))
for b in range(nbeats):
    tb = CLIMAX + b * BEAT
    ch = climax_chords[min(b // 4, 4)]
    bar_pos = b % 4
    if b % 4 == 0:
        add(music, strings(ch + [ch[0][:-1] + str(int(ch[0][-1]) + 2)], 4 * BEAT + 0.3, 0.22,
                           attack=0.08, release=0.4, cutoff=3800), tb)
    for s in range(4):  # 16th string ostinato
        add(music, stab([ch[0], ch[1]], 0.14, 0.10 + 0.04 * (s == 0)), tb + s * BEAT / 4,
            pan=-0.4 if s % 2 else 0.4)
    if bar_pos in (0, 2):
        add(perc, taiko(1.0 if bar_pos == 0 else 0.8, decay=0.6), tb)
        add(perc, taiko(0.6, f0=90, f1=36, decay=0.9), tb)
    if bar_pos in (1, 3):
        add(perc, tom(0.35), tb + BEAT / 2, pan=0.3)
    if bar_pos == 3:
        add(perc, tom(0.45), tb, pan=-0.3)
    if b >= nbeats - 3:  # final roll
        for s in range(4):
            add(perc, tom(0.25 + 0.12 * s + 0.15 * (b - nbeats + 3)), tb + s * BEAT / 4,
                pan=0.3 * (-1) ** s)
# accents on every cut
for s in TL["shots"]:
    t = f2s(s["from"])
    if CLIMAX < t < CLIMAX_END - 0.01:
        add(perc, rim(0.18), t, pan=0.2)
    if s.get("whip"):
        add(sfx, whoosh(0.4, 0.14, 0.7), t - 0.22)
add(sfx, whoosh(0.8, 0.10, 0.6), f2s(826) - 0.4)
add(music, reverse_riser(1.4, 0.35), CLIMAX_END - 1.4)

# hard stop: everything musical is choked at CLIMAX_END (a short reverb tail is added later)
cut = int(CLIMAX_END * SR)
for b in (music, perc):
    b[:, cut:cut + 240] *= np.linspace(1, 0, 240)
    b[:, cut + 240:] = 0

# 31.8-37 intrigue: silence, heartbeat, a thread of high string
for k, t0 in enumerate(np.arange(INTR + 0.45, FINAL - 0.4, 60 / 64)):
    add(sfx, heartbeat(0.75 + 0.06 * min(k, 3)), t0)
add(sfx, strings(["D6", "A6"], FINAL - INTR - 0.4, 0.035, attack=2.0, release=1.0, cutoff=7000), INTR + 0.4)

# 37-42 finale: riser -> title impact, gold shimmer, deep final impact on "ЖУЫРДА"
T_TITLE, T_SOON = f2s(1125), f2s(1185)
add(sfx, reverse_riser(1.6, 0.4), T_TITLE - 1.6)
add(sfx, impact(0.75, 4.0), T_TITLE)
add(sfx, shimmer(["D5", "A5", "F6", "D7"], 4.5, 0.06), T_TITLE + 0.05)
add(sfx, drone(LEN - T_TITLE + 0.2, ("D1", "D2", "A2"), 0.10), T_TITLE)
add(sfx, whoosh(0.7, 0.08, 0.7), f2s(1160) - 0.35)
add(sfx, impact(1.0, 4.0), T_SOON)
add(sfx, taiko(0.8, f0=90, f1=32, decay=1.2), T_SOON)
add(sfx, shimmer(["D4", "A4", "D5"], 3.0, 0.05), T_SOON)

# theatre ambience bed (room tone) under everything but the finale
amb = filt(rng.standard_normal((2, N)), "lowpass", 380, 2) * 0.022
amb += filt(rng.standard_normal((2, N)), "bandpass", [600, 2500], 2) * 0.003
amb_env = np.ones(N)
amb_env[int(FINAL * SR):] = np.linspace(1, 0.2, N - int(FINAL * SR))
sfx += amb * amb_env

# ---------------------------------------------------------------- original rehearsal sound
orig = bus()
for s in TL["shots"]:
    if not s.get("origAudio"):
        continue
    path = glob.glob(os.path.join(SRC_DIR, f"*IMG_{s['src']}.*"))[0]
    d = s["dur"] / FPS
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-ss", str(s["ss"]), "-t", str(d), "-i", path,
                                   "-map", "0:a:0", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"])
    a = np.frombuffer(raw, np.float32).reshape(-1, 2).T.astype(np.float64)
    a = filt(a, "highpass", 90, 2)
    a *= 10 ** (-17 / 20) / (np.sqrt(np.mean(a ** 2)) + 1e-9)
    fl = int(0.2 * SR)
    a[:, :fl] *= np.linspace(0, 1, fl)
    a[:, -fl:] *= np.linspace(1, 0, fl)
    add(orig, a, f2s(s["from"]))
    # duck the score around it (−17 dB), with smooth ramps
    t = np.arange(N) / SR
    t0, t1 = f2s(s["from"]), f2s(s["from"]) + d
    duck = np.ones(N)
    g = 10 ** (-17 / 20)
    m = (t > t0 - 0.35) & (t < t1 + 0.3)
    duck[m] = g
    ramp_in = (t > t0 - 0.7) & (t <= t0 - 0.35)
    duck[ramp_in] = 1 + (g - 1) * (t[ramp_in] - (t0 - 0.7)) / 0.35
    ramp_out = (t >= t1 + 0.3) & (t < t1 + 0.8)
    duck[ramp_out] = g + (1 - g) * (t[ramp_out] - (t1 + 0.3)) / 0.5
    music *= duck
    perc *= duck

# ---------------------------------------------------------------- mix & master
hall = make_ir(3.4, 0.9, 5500)
room = make_ir(1.4, 0.35, 7000)
music = reverb(music, hall, 0.45)
perc = reverb(perc, hall, 0.30)
sfx = reverb(sfx, room, 0.25)
orig = reverb(orig, room, 0.08)
mix = music * 0.9 + perc * 0.85 + sfx * 0.9 + orig * 1.0
mix = filt(mix, "highpass", 25, 2)
mix = np.tanh(mix * 1.15) / 1.15
fo = int(0.25 * SR)
mix[:, -fo:] *= np.linspace(1, 0, fo)

os.makedirs(os.path.join(ROOT, "public", "audio"), exist_ok=True)
pre = os.path.join(ROOT, "public", "audio", "premaster.f32")
mix.T.astype(np.float32).tofile(pre)
out = os.path.join(ROOT, "public", "audio", "master.wav")
inp = ["-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", pre]
meas = subprocess.run(["ffmpeg", "-hide_banner", *inp, "-af", "ebur128", "-f", "null", "-"],
                      capture_output=True, text=True).stderr
I = float(meas[meas.rindex("I:"):].split()[1])
gain = -14.0 - I  # static gain keeps the dynamics of the cut; the limiter only catches peaks
subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-af",
                f"volume={gain:.2f}dB,alimiter=limit=0.84:attack=3:release=60:level=false,aresample=48000",
                "-c:a", "pcm_s16le", out], check=True)
js = {"input_i": I, "gain_db": round(gain, 2)}
os.remove(pre)
print("measured", js, "->", out)
