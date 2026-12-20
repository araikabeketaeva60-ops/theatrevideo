"""Original cinematic score for the trailer, synthesised from scratch (no samples).

Piano, cello/strings ensemble, sub-bass impacts, heartbeat, timpani, risers and a
shimmer layer, all in D minor, laid out on the cue times from timeline.json.
Writes public/music.wav (48 kHz stereo).
"""
import json, sys
import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt

SR = 48000
ROOT = sys.argv[1] if len(sys.argv) > 1 else "."
TL = json.load(open(f"{ROOT}/src/timeline.json"))
C = TL["cues"]  # cue times in seconds
DUR = TL["durationSec"]
N = int(DUR * SR) + SR
rng = np.random.default_rng(11)

dry = np.zeros((2, N), np.float32)
send = np.zeros((2, N), np.float32)  # reverb send


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


NOTE = {n: i for i, n in enumerate("C C# D D# E F F# G G# A A# B".split())}


def m(name):  # "D4" -> midi
    return NOTE[name[:-1]] + 12 * (int(name[-1]) + 1)


def lp(x, fc, order=2):
    return sosfilt(butter(order, fc, "low", fs=SR, output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x)


def place(sig, t0, gain=1.0, pan=0.0, rev=0.3):
    i = int(t0 * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    for ch, g in ((0, gl), (1, gr)):
        dry[ch, i:i + len(sig)] += sig * gain * g * (1 - rev * 0.5)
        send[ch, i:i + len(sig)] += sig * gain * g * rev


# ---------------------------------------------------------------- instruments
def piano(midi, dur=3.0, vel=0.7):
    f = mtof(midi)
    t = np.arange(int((dur + 1.5) * SR)) / SR
    s = np.zeros_like(t)
    B = 0.00035
    for n in range(1, 14):
        fn = f * n * np.sqrt(1 + B * n * n)
        if fn > 16000:
            break
        amp = (vel ** (0.6 + 0.12 * n)) / n ** 1.15
        k = 0.55 + 0.42 * n + f / 900
        env = 0.72 * np.exp(-t * k) + 0.28 * np.exp(-t * k / 5)
        ph = rng.uniform(0, 6.28)
        s += amp * env * (np.sin(2 * np.pi * fn * t + ph) + 0.35 * np.sin(2 * np.pi * (fn + 0.35) * t + ph))
    s *= 1 - np.exp(-t * 900)
    ham = lp(rng.normal(0, 1, len(t)), 2500) * np.exp(-t * 70) * 0.05 * vel
    s += ham
    rel = np.clip((dur + 1.5 - t) / 1.2, 0, 1)
    return (s * rel * 0.22).astype(np.float32)


def bowed(midi, dur, vel=0.5, attack=0.6, release=1.2, bright=7.0, vib=0.0045, voices=3):
    f0 = mtof(midi)
    L = int((dur + release) * SR)
    t = np.arange(L) / SR
    out = np.zeros(L)
    for v in range(voices):
        det = 2 ** ((rng.uniform(-7, 7)) / 1200)
        vr = rng.uniform(4.8, 5.8)
        vdepth = vib * np.clip(t / 0.8, 0, 1)
        finst = f0 * det * (1 + vdepth * np.sin(2 * np.pi * vr * t + rng.uniform(0, 6.28)))
        finst *= 1 + 0.0015 * lp(rng.normal(0, 1, L), 3)  # bow wander
        phase = 2 * np.pi * np.cumsum(finst) / SR
        for n in range(1, 40):
            if f0 * n > 9000:
                break
            amp = np.exp(-n / bright) / n
            # body resonance bumps
            fn = f0 * n
            amp *= 1 + 0.6 * np.exp(-((fn - 280) / 120) ** 2) + 0.4 * np.exp(-((fn - 2400) / 700) ** 2)
            out += amp * np.sin(n * phase + rng.uniform(0, 6.28))
    out /= voices
    env = np.clip(t / attack, 0, 1) ** 1.5
    env *= np.clip((dur + release - t) / release, 0, 1) ** 1.2
    noise = hp(lp(rng.normal(0, 1, L), 6000), 1500) * 0.015
    return ((out + noise) * env * vel * 0.25).astype(np.float32)


def boom(dur=5.0, gain=1.0):
    t = np.arange(int(dur * SR)) / SR
    f = 28 + 42 * np.exp(-t * 3.2)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    s = np.tanh(2.2 * s) * np.exp(-t * 0.85) * (1 - np.exp(-t * 300))
    s += lp(rng.normal(0, 1, len(t)), 180, 4) * np.exp(-t * 4) * 0.9
    s += lp(rng.normal(0, 1, len(t)), 3000) * np.exp(-t * 35) * 0.25  # transient
    return (s * 0.55 * gain).astype(np.float32)


def thump(f0=58, gain=1.0):
    t = np.arange(int(0.45 * SR)) / SR
    f = f0 * (0.75 + 0.25 * np.exp(-t * 25))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 13) * (1 - np.exp(-t * 500))
    s += lp(rng.normal(0, 1, len(t)), 150) * np.exp(-t * 30) * 0.6
    return (np.tanh(1.6 * s) * 0.6 * gain).astype(np.float32)


def heartbeat(t0, gain=1.0):
    place(thump(56, 1.0), t0, gain, 0, 0.12)
    place(thump(50, 0.7), t0 + 0.27, gain, 0, 0.12)


def timpani_roll(dur, gain=1.0, midi=m("D2")):
    t = np.arange(int(dur * SR)) / SR
    cres = (t / dur) ** 2
    strokes = np.zeros_like(t)
    rate = 9 + 10 * t / dur
    ph = np.cumsum(rate) / SR
    idx = np.where(np.diff(np.floor(ph)) > 0)[0]
    strokes[idx] = rng.uniform(0.6, 1.0, len(idx))
    ker_t = np.arange(int(0.35 * SR)) / SR
    ker = np.sin(2 * np.pi * mtof(midi) * ker_t) * np.exp(-ker_t * 9) + lp(rng.normal(0, 1, len(ker_t)), 400) * np.exp(-ker_t * 25) * 0.5
    s = fftconvolve(strokes, ker)[: len(t)]
    return (s * cres * 0.35 * gain).astype(np.float32)


def riser(dur, gain=1.0):
    t = np.arange(int(dur * SR)) / SR
    x = t / dur
    nz = hp(rng.normal(0, 1, len(t)), 1800) * x ** 3 * 0.25
    sw = np.sin(2 * np.pi * np.cumsum(180 * 2 ** (3.2 * x)) / SR) * x ** 2 * 0.12
    return ((nz + sw) * gain).astype(np.float32)


def shimmer(midis, dur, gain=1.0):
    t = np.arange(int(dur * SR)) / SR
    s = np.zeros_like(t)
    for k, mm in enumerate(midis):
        f = mtof(mm)
        trem = 0.6 + 0.4 * np.sin(2 * np.pi * (3.1 + k * 0.7) * t + k)
        s += np.sin(2 * np.pi * f * t + k) * trem / len(midis)
    env = np.clip(t / (dur * 0.35), 0, 1) * np.clip((dur - t) / (dur * 0.4), 0, 1)
    return (s * env * 0.08 * gain).astype(np.float32)


def chord_strings(notes, t0, dur, vel=0.4, attack=0.8, release=1.5, bright=7.0, rev=0.45):
    for i, nn in enumerate(notes):
        pan = -0.5 + i / max(1, len(notes) - 1)
        place(bowed(m(nn), dur, vel, attack, release, bright), t0, 1.0, pan * 0.7, rev)


def arp(notes, t0, step, vel=0.55, dur=2.5, pan=0.15):
    for i, nn in enumerate(notes):
        place(piano(m(nn), dur, vel), t0 + i * step, 1.0, pan, 0.4)


# ---------------------------------------------------------------- score
# 1. HOOK: almost silent low drone, then the ӘЗІРГЕ impact
place(bowed(m("D2"), C["hookImpact"] + 0.3, 0.22, attack=0.4, release=0.5, bright=4), 0.0, 1.0, 0, 0.3)
place(boom(6.0, 1.15), C["hookImpact"], 1.0, 0, 0.45)
place(piano(m("D3"), 4, 0.8), C["hookImpact"], 0.8, -0.1, 0.6)
place(piano(m("A3"), 4, 0.6), C["hookImpact"], 0.6, 0.1, 0.6)

# 2. INTRIGUE: heartbeat + high piano drops + sustained low string
s2, s3 = C["intrigue"], C["emotion"]
hb = s2 + 0.1
while hb < s3 - 0.3:
    heartbeat(hb, 0.95)
    hb += 0.82
place(bowed(m("D2"), s3 - s2, 0.28, attack=1.0, release=0.8, bright=5), s2, 1.0, 0, 0.35)
for i, nn in enumerate(["A5", "F5", "D5", "E5"]):
    place(piano(m(nn), 2.0, 0.45), s2 + 0.4 + i * 0.95, 0.7, 0.3, 0.6)

# 3. EMOTION: piano motif, cello melody enters, gradual swell
s4 = C["prep"]
prog = [("D3", ["D4", "F4", "A4", "F4"]), ("A#2", ["D4", "F4", "A#4", "F4"]),
        ("F2", ["C4", "F4", "A4", "F4"]), ("C3", ["C4", "E4", "G4", "E4"])]
step = (s4 - s3) / 4
for k, (bass, ar) in enumerate(prog):
    t = s3 + k * step
    place(piano(m(bass), step + 0.5, 0.65), t, 1.0, -0.2, 0.4)
    arp(ar, t, step / 4, vel=0.5 + 0.05 * k, dur=1.6)
    chord_strings([bass[:-1] + "3", ar[1], ar[2]], t, step, vel=0.12 + 0.06 * k, attack=1.0, release=1.0)
cello = [("A3", 0.0, 1.5), ("D4", 1.5, 1.2), ("F4", 2.7, 1.6), ("E4", 4.3, 1.0), ("D4", 5.3, 1.7)]
for nn, off, d in cello:
    place(bowed(m(nn), d, 0.55, attack=0.25, release=0.6, bright=9, vib=0.006, voices=1), s3 + 0.0 + off, 1.0, -0.15, 0.4)
for w in C["words3"]:
    place(boom(2.5, 0.35), w, 1.0, 0, 0.5)

# 4. PREPARATION: pulsing string ostinato on eighths, building
s5 = C["climax"]
bars = [("D", ["D3", "A3", "D4"]), ("A#", ["A#2", "F3", "D4"]), ("G", ["G2", "D3", "A#3"]), ("A", ["A2", "E3", "C#4"])]
step = (s5 - s4) / 4
for k, (_, notes) in enumerate(bars):
    t0 = s4 + k * step
    n8 = int(step / 0.25)
    for j in range(n8):
        for nn in notes:
            place(bowed(m(nn), 0.16, 0.16 + 0.04 * k, attack=0.02, release=0.1, bright=8, vib=0, voices=2), t0 + j * 0.25, 1.0, rng.uniform(-0.5, 0.5), 0.3)
    place(piano(m(notes[0]) - 12, step, 0.7), t0, 1.0, -0.2, 0.35)
    place(bowed(m(notes[-1]) + 12, step, 0.2, attack=0.6, release=0.6, bright=9, vib=0.005, voices=2), t0, 1.0, 0.3, 0.5)
for w in C["words4"]:
    place(thump(48, 1.1), w, 1.0, 0, 0.25)
    place(piano(m("D6"), 1.5, 0.4), w, 0.5, 0.4, 0.7)

# 5. CLIMAX: full orchestra, timpani, riser, impacts on the two lines
s6 = C["silence"]
climb = [("A#", ["A#2", "F3", "A#3", "D4", "F4", "A#4"]), ("F", ["F2", "C3", "A3", "C4", "F4", "A4"]),
         ("C", ["C3", "G3", "C4", "E4", "G4", "C5"]), ("D", ["D3", "A3", "D4", "F4", "A4", "D5"])]
step = (s6 - s5) / 4
for k, (_, notes) in enumerate(climb):
    t0 = s5 + k * step
    chord_strings(notes, t0, step + 0.1, vel=0.22 + 0.05 * k, attack=0.35, release=0.4, bright=9 + k, rev=0.5)
    place(bowed(m(notes[0]) - 12, step, 0.45, attack=0.2, release=0.3, bright=5, vib=0, voices=2), t0, 1.0, 0, 0.3)
    for j in range(int(step / 0.5)):
        place(piano(m(notes[2 + j % 4]) + 12, 1.0, 0.5), t0 + j * 0.5, 0.6, 0.3, 0.5)
    place(thump(45, 1.0), t0, 1.0, 0, 0.3)
place(timpani_roll(s6 - (s5 + 2 * step), 1.0), s5 + 2 * step, 1.0, 0, 0.35)
place(riser(2.6, 0.45), s6 - 2.6, 1.0, 0, 0.3)
for w in C["climaxLines"]:
    place(boom(4.0, 0.9), w, 1.0, 0, 0.45)

# 6. EMOTIONAL SILENCE: music drops away; one piano note under the last line
place(boom(5.0, 0.5), s6, 1.0, 0, 0.6)
place(piano(m("D4"), 5, 0.35), s6 + 0.6, 0.7, 0, 0.75)
place(piano(m("A4"), 4, 0.25), C["todayLine"], 0.6, 0.2, 0.8)
place(piano(m("F4"), 4, 0.28), C["tomorrowLine"], 0.6, -0.2, 0.8)
place(bowed(m("D3"), C["finale"] - s6, 0.08, attack=2.0, release=1.0, bright=4), s6, 1.0, 0, 0.5)

# 7. FINALE: warm major swell, shimmer under the logo, final impact on ЖУЫРДА
fin = C["finale"]
chord_strings(["A#2", "F3", "D4", "F4", "A4"], fin, 2.2, vel=0.22, attack=1.2, release=1.0, bright=8)
chord_strings(["F2", "C3", "A3", "C4", "F4", "A4"], fin + 2.0, DUR - fin - 2.0, vel=0.24, attack=1.0, release=0.8, bright=8)
place(shimmer([m("A5"), m("C6"), m("F6"), m("A6")], DUR - fin, 1.2), fin, 1.0, 0, 0.6)
arp(["F4", "A4", "C5", "F5"], C["logo"], 0.22, vel=0.45, dur=3.0)
place(boom(4.5, 1.0), C["soon"], 1.0, 0, 0.5)
place(piano(m("F2"), 4, 0.8), C["soon"], 1.0, -0.2, 0.5)
place(piano(m("F3"), 4, 0.6), C["soon"], 1.0, 0.2, 0.5)

# ---------------------------------------------------------------- reverb + master
irL = int(3.2 * SR)
ti = np.arange(irL) / SR
ir = np.stack([lp(rng.normal(0, 1, irL), 7000) * np.exp(-ti / 0.48) for _ in range(2)])
ir[:, : int(0.02 * SR)] = 0
ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True))
wet = np.stack([fftconvolve(send[c], ir[c])[:N] for c in range(2)])
mix = dry + wet * 0.55
mix = hp(mix, 25)
mix = np.tanh(mix / (np.abs(mix).max() + 1e-9) * 1.6) / np.tanh(1.6)
end = int(DUR * SR)
mix = mix[:, :end]
fade = np.clip((end - np.arange(end)) / (0.8 * SR), 0, 1)
mix *= fade
mix = mix / np.abs(mix).max() * 0.89
sf.write(f"{ROOT}/public/music.wav", mix.T, SR, subtype="PCM_24")
print("music written", mix.shape)
