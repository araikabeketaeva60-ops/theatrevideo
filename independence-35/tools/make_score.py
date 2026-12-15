"""Original procedural score + sound-design generator for «35 жыл. Бір ел. Бір рух.»

Everything here is synthesized from scratch with numpy/scipy (no samples, no third-party music),
so the soundtrack is 100% original and license-free. Instruments are physical/additive models:
  strings & low strings (detuned saw ensemble), brass (filtered saw), choir (formant-filtered saw),
  piano (inharmonic additive), dombra (Karplus-Strong, two-string gallop), kobyz (bowed saw + nasal
  formants + bow noise), taiko / timpani / toms / boom / sub-drops, risers, whooshes, shimmer,
  clock, heartbeat, applause, hall ambience.

Outputs (48 kHz, 16-bit):
  public/audio/music_score.wav        – the continuous score (stereo, full 90 s)
  public/audio/sfx/<name>.wav         – individual SFX, placed in Remotion by src/config/timeline.ts
Run:  python3 tools/make_score.py
"""
import json, os
import numpy as np
from scipy import signal
import scipy.io.wavfile as W

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUES = json.load(open(os.path.join(ROOT, "src/config/audio_cues.json")))
SR = 48000
DUR = 90.0
N = int(SR * DUR)
rng = np.random.default_rng(35)
BEAT = 60.0 / CUES["bpm"]          # 0.6 s
BAR = 4 * BEAT                       # 2.4 s


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def t_arr(dur):
    return np.arange(int(dur * SR)) / SR


def lp(x, fc, order=2):
    sos = signal.butter(order, min(fc, SR / 2 * 0.95), "low", fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def hp(x, fc, order=2):
    sos = signal.butter(order, fc, "high", fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], "band", fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def env_ar(n, a, r, hold=None):
    """attack a sec, release r sec at the end; n samples."""
    e = np.ones(n)
    na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    na = min(na, n); nr = min(nr, n - na) if n - na > 0 else 0
    e[:na] = np.linspace(0, 1, na) ** 1.6
    if nr > 0:
        e[n - nr:] *= np.linspace(1, 0, nr) ** 1.4
    return e


def saw(freq, n, phase=None, vib_rate=0.0, vib_depth=0.0):
    t = np.arange(n) / SR
    f = freq * (1 + vib_depth * np.sin(2 * np.pi * vib_rate * t + rng.uniform(0, 6.28)))
    ph = np.cumsum(f) / SR + (rng.uniform() if phase is None else phase)
    return 2.0 * (ph % 1.0) - 1.0


def pan(x, p):
    """p in [-1,1] -> stereo array"""
    l = np.cos((p + 1) * np.pi / 4); r = np.sin((p + 1) * np.pi / 4)
    return np.stack([x * l, x * r], axis=1)


class Bus:
    def __init__(self):
        self.dry = np.zeros((N, 2)); self.rev = np.zeros((N, 2))

    def add(self, x, t0, gain=1.0, send=0.25):
        if x.ndim == 1:
            x = pan(x, 0.0)
        i0 = int(t0 * SR)
        if i0 >= N:
            return
        if i0 < 0:
            x = x[-i0:]; i0 = 0
        n = min(len(x), N - i0)
        self.dry[i0:i0 + n] += x[:n] * gain * (1 - send * 0.5)
        self.rev[i0:i0 + n] += x[:n] * gain * send


def make_ir(rt60=2.8, pre=0.02, bright=6000, seed=1):
    r = np.random.default_rng(seed)
    n = int(rt60 * SR)
    t = np.arange(n) / SR
    decay = np.exp(-6.9 * t / rt60)
    ir = r.standard_normal((n, 2)) * decay[:, None]
    # darker tail: blend a lowpassed copy increasingly over time
    dark = lp(ir, 1800)
    mix = np.clip(t / (rt60 * 0.6), 0, 1)[:, None]
    ir = ir * (1 - mix) + dark * mix
    ir = lp(ir, bright)
    ir = np.concatenate([np.zeros((int(pre * SR), 2)), ir])
    # early reflections
    for d, g in [(0.011, 0.5), (0.019, 0.35), (0.031, 0.3), (0.047, 0.22)]:
        k = int(d * SR); ir[k, 0] += g; ir[k + 37, 1] += g
    return ir / np.sqrt((ir ** 2).sum()) * 0.9


IR_HALL = make_ir(3.2, 0.025, 7000, 1)


def render_bus(b, ir=IR_HALL, wet=1.0):
    wetsig = np.stack([signal.fftconvolve(b.rev[:, c], ir[:, c])[:N] for c in range(2)], axis=1)
    return b.dry + wetsig * wet


# ───────────────────────────── instruments ─────────────────────────────

def strings_note(m, dur, amp=0.12, attack=0.5, release=1.2, bright=2600, voices=6, width=0.7):
    n = int((dur + release) * SR)
    out = np.zeros((n, 2))
    f = mtof(m)
    for v in range(voices):
        det = 2 ** (rng.uniform(-9, 9) / 1200)
        x = saw(f * det, n, vib_rate=rng.uniform(4.6, 5.6), vib_depth=0.0018)
        out += pan(x, rng.uniform(-width, width))
    out = lp(out, bright, 2)
    out = hp(out, 70)
    e = env_ar(n, attack, release)
    return out * e[:, None] * amp / voices


def brass_note(m, dur, amp=0.12, bright=1800, attack=0.06, release=0.5):
    n = int((dur + release) * SR)
    f = mtof(m)
    x = sum(saw(f * 2 ** (d / 1200), n, vib_rate=5.0, vib_depth=0.002) for d in (-6, 0, 7)) / 3
    # filter "blat": bright at attack then darker
    a = lp(x, bright * 1.8); b_ = lp(x, bright * 0.6)
    k = np.exp(-np.arange(n) / SR / 0.25)
    y = a * k + b_ * (1 - k)
    y = np.tanh(y * 1.6) / 1.2
    return y * env_ar(n, attack, release) * amp


def choir_note(m, dur, amp=0.07, attack=0.9, release=1.6, vowel="a"):
    n = int((dur + release) * SR)
    f = mtof(m)
    x = sum(saw(f * 2 ** (rng.uniform(-12, 12) / 1200), n, vib_rate=rng.uniform(4.5, 6), vib_depth=0.004) for _ in range(5)) / 5
    forms = {"a": [(800, 1.0), (1150, 0.6), (2900, 0.25)], "o": [(500, 1.0), (850, 0.5), (2800, 0.15)]}[vowel]
    y = sum(g * bp(x, fc * 0.88, fc * 1.12) for fc, g in forms)
    y = lp(y, 5000)
    st = np.stack([y, np.roll(y, 300)], axis=1)
    return st * env_ar(n, attack, release)[:, None] * amp * 2.2


def piano_note(m, dur=3.0, amp=0.16, vel=1.0):
    f0 = mtof(m)
    n = int(max(dur, 2.5) * SR)
    t = np.arange(n) / SR
    B = 0.00035
    y = np.zeros(n)
    for k in range(1, 13):
        fk = f0 * k * np.sqrt(1 + B * k * k)
        if fk > SR / 2.2:
            break
        a = (1.0 / k ** 1.25) * (0.6 + 0.4 * vel)
        dec = np.exp(-t * (0.9 + 0.55 * k) * (1 + (m - 60) / 60))
        y += a * dec * (np.sin(2 * np.pi * fk * t) + 0.5 * np.sin(2 * np.pi * fk * 1.0012 * t))
    ham = lp(rng.standard_normal(n) * np.exp(-t / 0.004), 3000) * 0.3
    y = y + ham
    y *= np.minimum(1, t / 0.003)
    rel = env_ar(n, 0.001, 0.35)
    y = lp(y, 3500 + 3000 * vel)
    return y * rel * amp


def dombra_pluck(m, dur=1.2, amp=0.22, bright=0.55):
    """Karplus-Strong, block-vectorized."""
    f = mtof(m)
    L = int(SR / f)
    n = int(dur * SR)
    y = np.zeros(n + L)
    burst = rng.uniform(-1, 1, L)
    burst = lp(burst, 1500 + 5000 * bright)
    y[:L] = burst
    decay = 0.9965 if m < 60 else 0.9945
    for s in range(L, n + L, L):
        e = min(s + L, n + L)
        prev = y[s - L:e - L]
        prev2 = y[s - L - 1:e - L - 1] if s - L - 1 >= 0 else np.concatenate([[0], y[s - L:e - L - 1]])
        y[s:e] = decay * 0.5 * (prev + prev2[:len(prev)])
    y = y[:n]
    body = bp(y, 180, 4200) + 0.3 * lp(y, 300)
    return body * env_ar(n, 0.001, 0.15) * amp


def kobyz_note(m, dur, amp=0.09, attack=0.35, release=0.8, slide=True):
    n = int((dur + release) * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    fenv = f * (1 - (0.03 * np.exp(-t / 0.12) if slide else 0))
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.4 * t) * np.clip((t - 0.3) / 0.6, 0, 1)
    ph = np.cumsum(fenv * vib) / SR
    x = 2 * (ph % 1) - 1
    x = x + 0.25 * (2 * ((ph * 0.5) % 1) - 1)  # slight subharmonic growl
    bow = hp(rng.standard_normal(n), 2000) * 0.12
    x = x + bow
    y = 1.0 * bp(x, 520, 760) + 0.8 * bp(x, 1250, 1600) + 0.35 * bp(x, 2600, 3300) + 0.3 * lp(x, 400)
    y = np.tanh(y * 2.2) * 0.6
    y = lp(y, 5200)
    return y * env_ar(n, attack, release) * amp


def taiko(amp=0.5, f0=115, f1=52, dec=0.55):
    n = int(1.6 * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.05)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / dec)
    slap = lp(rng.standard_normal(n), 1400) * np.exp(-t / 0.04) * 0.5
    return np.tanh((body + slap) * 1.4) * amp


def tom(amp=0.3, f0=190, f1=130):
    n = int(0.8 * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.04)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22) + lp(rng.standard_normal(n), 2500) * np.exp(-t / 0.03) * 0.3
    return y * amp


def snare_ens(amp=0.22):
    n = int(0.6 * SR); t = np.arange(n) / SR
    y = bp(rng.standard_normal(n), 300, 6000) * np.exp(-t / 0.11) + np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.06) * 0.6
    return y * amp


def shaker(amp=0.05):
    n = int(0.12 * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 6500) * np.exp(-t / 0.025) * amp


def boom(amp=0.9, f0=70, f1=27, length=3.5):
    n = int(length * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.35)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 1.1)
    y = np.tanh(y * 1.8)
    rum = lp(rng.standard_normal(n), 220) * np.exp(-t / 0.9) * 0.9
    crack = bp(rng.standard_normal(n), 800, 7000) * np.exp(-t / 0.05) * 0.35
    return (y + rum + crack) * amp


def timpani_roll(dur, m=38, amp=0.25):
    n = int((dur + 1.0) * SR)
    out = np.zeros(n)
    k = 0.0
    step = 0.055
    while k < dur:
        g = (k / dur) ** 1.6
        hit = tom(amp=1.0, f0=mtof(m) * 1.6, f1=mtof(m))
        i = int(k * SR)
        out[i:i + len(hit)] += hit[:n - i] * (0.15 + 0.85 * g) * rng.uniform(0.8, 1)
        k += step
    return out * amp


def riser(dur, amp=0.25, f0=180, f1=2400):
    n = int(dur * SR); t = np.arange(n) / SR
    p = (t / dur) ** 2
    f = f0 * (f1 / f0) ** p
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35 + np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * 0.2
    noise = rng.standard_normal(n)
    # sweeping band of noise (processed in chunks)
    nz = np.zeros(n); ch = 4800
    for s in range(0, n, ch):
        fc = f[min(s, n - 1)] * 2.2
        nz[s:s + ch] = bp(noise[s:s + ch], max(80, fc * 0.6), min(SR / 2.2, fc * 1.4), 1)
    trem = 1 + 0.25 * np.sin(2 * np.pi * (2 + 14 * p) * t)
    y = (tone + nz * 0.8) * trem * (p ** 1.3)
    y *= env_ar(n, 0.01, 0.02)
    return np.stack([y, np.roll(y, 220)], axis=1) * amp


def whoosh(dur=0.9, amp=0.35, rev=False):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    c = np.sin(np.pi * t / dur) ** 2
    y = np.zeros(n); ch = 1200
    for s in range(0, n, ch):
        fc = 300 + 3500 * c[min(s, n - 1)]
        y[s:s + ch] = bp(x[s:s + ch], fc * 0.5, min(fc * 1.6, SR / 2.2), 1)
    y *= c
    if rev:
        y = np.concatenate([np.zeros(int(0.05 * SR)), y])
        ir = make_ir(1.6, 0.0, 5000, 7)[:, 0]
        y = signal.fftconvolve(y, ir)[: int((dur + 1.4) * SR)]
        y = y[::-1]
        y /= np.abs(y).max() + 1e-9
    st = np.stack([y * np.linspace(1, 0.4, len(y)), y * np.linspace(0.4, 1, len(y))], axis=1)
    return st * amp


def shimmer(dur=2.5, amp=0.12):
    n = int(dur * SR); out = np.zeros((n, 2))
    notes = [86, 89, 93, 98, 101, 105, 93, 98]
    for i in range(26):
        m = notes[rng.integers(len(notes))]
        t0 = rng.uniform(0, dur * 0.6); ln = int(1.2 * SR)
        tt = np.arange(ln) / SR
        tone = np.sin(2 * np.pi * mtof(m) * tt) * np.exp(-tt / 0.35) * rng.uniform(0.3, 1)
        i0 = int(t0 * SR)
        e = min(n, i0 + ln)
        out[i0:e] += pan(tone[:e - i0], rng.uniform(-0.8, 0.8))
    return out * amp


def orch_hit(chord, amp=0.5):
    """chord: list of midi notes"""
    ln = 3.0
    n = int(ln * SR)
    out = np.zeros((n, 2))
    for m in chord:
        s = strings_note(m, 0.25, amp=0.35, attack=0.005, release=1.6, bright=5000, voices=4)
        b = brass_note(m - 12, 0.25, amp=0.25, bright=2600, attack=0.004, release=1.2)
        out[:len(s)] += s[:n]
        out[:len(b)] += pan(b, 0)[:n]
    out[:, 0] += taiko(0.6, 120, 48, 0.8)[:n] if n <= int(1.6 * SR) else np.pad(taiko(0.6, 120, 48, 0.8), (0, n - int(1.6 * SR)))
    out[:, 1] += np.pad(taiko(0.6, 118, 47, 0.8), (0, n - int(1.6 * SR)))
    return out * amp


# ───────────────────────────── score ─────────────────────────────
music = Bus()
C = CUES
PROG = {"Dm": [50, 53, 57], "Bb": [46, 50, 53], "F": [41, 45, 48], "C": [48, 52, 55], "Gm": [43, 46, 50], "A": [45, 49, 52], "D": [50, 54, 57]}


def pad_chord(name, t0, dur, amp=0.1, octave=12, bright=2400, attack=0.6, release=1.4, low=True):
    notes = PROG[name]
    for m in notes:
        music.add(strings_note(m + octave, dur, amp=amp, attack=attack, release=release, bright=bright), t0, send=0.45)
    if low:
        music.add(strings_note(notes[0] - 12 + octave, dur, amp=amp * 1.1, attack=attack, release=release, bright=900, voices=4, width=0.2), t0, send=0.3)


# B/C: title reveal swell 11.0 -> 15.6 (no music under anthem 7-11)
pad_chord("Dm", C["titleHit1991"] - 0.05, 3.2, amp=0.11, octave=12, bright=3200, attack=0.05, release=2.2)
music.add(choir_note(62, 3.0, amp=0.05, attack=0.6), C["titleHit35"], send=0.6)
music.add(choir_note(69, 3.0, amp=0.04, attack=0.6), C["titleHit35"], send=0.6)

# D: gentle section 15.0 -> 30.0  (dombra gallop + pads + kobyz + piano)
t = C["gentleStart"]
prog_d = ["Dm", "Bb", "F", "C", "Dm", "Bb", "Gm"]
for bi, ch in enumerate(prog_d):
    t0 = t + bi * BAR
    if t0 >= C["breathStart"]:
        break
    dur = min(BAR, C["breathStart"] - t0)
    pad_chord(ch, t0, dur, amp=0.05 + 0.012 * bi, octave=12, bright=1800 + 250 * bi, attack=0.9)
# dombra gallop: beat = 8th + two 16ths, root+fifth double-stop
for k in range(int((C["breathStart"] - t - 0.2) / BEAT)):
    tb = t + k * BEAT
    bi = int((tb - t) // BAR)
    root = {"Dm": 62, "Bb": 58, "F": 65, "C": 60, "Gm": 55}[prog_d[min(bi, len(prog_d) - 1)]]
    g = 0.5 + 0.5 * min(1, k / 12)
    for off, vel in [(0, 1.0), (BEAT / 2, 0.6), (BEAT * 3 / 4, 0.7)]:
        music.add(pan(dombra_pluck(root - 12, 0.9, amp=0.12 * vel * g), -0.25), tb + off + rng.uniform(-0.006, 0.006), send=0.25)
        music.add(pan(dombra_pluck(root - 5, 0.9, amp=0.09 * vel * g), 0.25), tb + off + 0.008, send=0.25)
# kobyz melody (D minor pentatonic flavour)
mel = [(69, 2), (67, 1), (65, 1), (64, 2), (62, 2), (65, 1), (67, 1), (69, 2), (72, 2), (69, 4)]
tk = t + 2 * BAR
for m, beats in mel:
    if tk + beats * BEAT > C["breathStart"] + 0.4:
        break
    music.add(pan(kobyz_note(m - 12, beats * BEAT * 0.95, amp=0.075), 0.1), tk, send=0.45)
    tk += beats * BEAT
# piano sparkles from bar 3
pn = [74, 77, 81, 79, 77, 74, 72, 69]
for i in range(16):
    tp = t + 3 * BAR + i * BEAT
    if tp > C["breathStart"] - 0.3:
        break
    music.add(pan(piano_note(pn[i % len(pn)], 2.5, amp=0.06, vel=0.5), 0.35), tp, send=0.55)
# build: timpani roll + riser into the breath
music.add(pan(timpani_roll(2.2, 38, amp=0.18), 0), C["breathStart"] - 2.2, send=0.3)

# breath 30.0 -> drop: low drone only
music.add(strings_note(38, C["dropTime"] - C["breathStart"] + 0.2, amp=0.09, attack=0.3, release=0.4, bright=600, voices=4), C["breathStart"], send=0.4)

# E: epic performance section dropTime -> 50.0
def epic_bars(t_start, t_end, intensity=1.0, prog=("Dm", "Bb", "F", "C"), choir=False, hi_strings=False):
    nb = int(round((t_end - t_start) / BAR + 0.49))
    for b in range(nb):
        t0 = t_start + b * BAR
        if t0 >= t_end - 0.05:
            break
        ch = prog[b % len(prog)]
        bar_len = min(BAR, t_end - t0)
        root = PROG[ch][0]
        # pads + low strings
        pad_chord(ch, t0, bar_len, amp=0.07 * intensity, octave=12, bright=3000, attack=0.08, release=0.6)
        music.add(strings_note(root - 12, bar_len, amp=0.11 * intensity, attack=0.02, release=0.5, bright=700, voices=4, width=0.1), t0, send=0.2)
        if hi_strings:
            for m in PROG[ch]:
                music.add(strings_note(m + 24, bar_len, amp=0.035 * intensity, attack=0.3, release=0.8, bright=6000), t0, send=0.6)
        if choir:
            for m in PROG[ch]:
                music.add(choir_note(m + 12, bar_len, amp=0.035 * intensity, attack=0.25, release=0.9), t0, send=0.6)
        # brass stab on downbeat and the "and" of 3
        for off, ln in [(0, 0.45), (2.5 * BEAT, 0.3)]:
            if off < bar_len:
                for m in PROG[ch]:
                    music.add(pan(brass_note(m, ln, amp=0.06 * intensity), rng.uniform(-0.3, 0.3)), t0 + off, send=0.35)
        # 16th string ostinato
        pat = [0, 0, 12, 0, 7, 0, 12, 7, 0, 0, 12, 0, 7, 12, 7, 5]
        for s in range(16):
            ts = t0 + s * BEAT / 4
            if ts >= t0 + bar_len:
                break
            m = root + 12 + pat[s]
            acc = 1.0 if s % 4 == 0 else 0.65
            music.add(strings_note(m, 0.11, amp=0.05 * intensity * acc, attack=0.005, release=0.09, bright=4200, voices=3, width=0.5), ts, send=0.2)
        # dombra gallop on top
        for k in range(4):
            tb = t0 + k * BEAT
            if tb >= t0 + bar_len:
                break
            for off, vel in [(0, 1.0), (BEAT / 2, 0.6), (BEAT * 3 / 4, 0.75)]:
                music.add(pan(dombra_pluck(root + 12, 0.6, amp=0.09 * vel * intensity, bright=0.8), -0.4), tb + off, send=0.2)
                music.add(pan(dombra_pluck(root + 19, 0.6, amp=0.07 * vel * intensity, bright=0.8), 0.4), tb + off + 0.007, send=0.2)
        # drums (16-step)
        tk_steps = {0: 1.0, 6: 0.6, 8: 0.85, 11: 0.5, 14: 0.7}
        for s, v in tk_steps.items():
            ts = t0 + s * BEAT / 4
            if ts < t0 + bar_len:
                music.add(pan(taiko(0.42 * v * intensity), rng.uniform(-0.2, 0.2)), ts, send=0.3)
        for s in (4, 12):
            ts = t0 + s * BEAT / 4
            if ts < t0 + bar_len:
                music.add(pan(snare_ens(0.2 * intensity), 0.1), ts, send=0.35)
        for s in range(16):
            ts = t0 + s * BEAT / 4
            if ts < t0 + bar_len:
                music.add(pan(shaker(0.035 * intensity * (1.0 if s % 2 else 0.6)), 0.5), ts, send=0.1)
        if b % 2 == 1:  # tom fill on the last beat of every second bar
            for s in range(12, 16):
                ts = t0 + s * BEAT / 4
                if ts < t0 + bar_len:
                    music.add(pan(tom(0.26 * intensity, 210 - 15 * (s - 12), 140 - 10 * (s - 12)), -0.3 + 0.2 * (s - 12)), ts, send=0.3)


epic_bars(C["dropTime"], C["performanceEndHit"], intensity=1.0, choir=False)
# E ending hit + tail into piano
music.add(orch_hit([62, 65, 69], amp=0.5), C["performanceEndHit"], send=0.55)

# F: emotional piano section 50.0 -> 65.0
tF = C["performanceEndHit"] + 0.6
prog_f = ["Dm", "Bb", "F", "C", "Gm", "Bb", "C"]
for bi, ch in enumerate(prog_f):
    t0 = tF + bi * BAR
    if t0 > C["climaxHits"][0] - 2.0:
        break
    notes = PROG[ch]
    arp = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[1] + 24, notes[2] + 12, notes[1] + 12, notes[0] + 24, notes[2] + 12]
    loud = 0.55 if t0 < C["speechEnd"] else 0.8
    for i, m in enumerate(arp):
        music.add(pan(piano_note(m, 2.6, amp=0.075 * loud, vel=0.6), -0.1 + 0.05 * (i % 3)), t0 + i * BEAT / 2, send=0.5)
    music.add(pan(piano_note(notes[0], 3.0, amp=0.09 * loud, vel=0.5), 0), t0, send=0.5)
    if t0 >= C["speechEnd"] - 0.5:
        pad_chord(ch, t0, BAR, amp=0.05 + 0.006 * bi, octave=12, bright=2000, attack=0.8)
# soft kobyz answer
for m, tt, d in [(69, 57.4, 1.6), (67, 59.0, 1.0), (65, 60.0, 1.2), (62, 61.2, 2.2)]:
    music.add(pan(kobyz_note(m - 12, d, amp=0.05), -0.15), tt, send=0.55)
# riser + timpani into the climax
music.add(riser(C["climaxHits"][0] - C["climaxRiserStart"], amp=0.16), C["climaxRiserStart"], send=0.3)
music.add(pan(timpani_roll(2.4, 38, amp=0.22), 0), C["climaxHits"][0] - 2.4, send=0.3)

# G: climax 66.2 -> 80.0
h1, h2, h3 = C["climaxHits"]
epic_bars(h1, C["climaxEnd"] - 1.2, intensity=1.15, prog=("Dm", "Bb", "F", "C", "Gm", "Bb", "C", "Dm"), choir=True, hi_strings=True)
for h, ch in zip(C["climaxHits"], (["Dm", 62, 65, 69], ["Bb", 58, 62, 65], ["F", 65, 69, 72])):
    music.add(orch_hit(ch[1:], amp=0.55), h, send=0.5)
# final climax chord, sustained, decays into the finale
music.add(orch_hit([62, 65, 69, 74], amp=0.55), C["climaxEnd"] - 1.2, send=0.55)
pad_chord("Dm", C["climaxEnd"] - 1.2, 2.0, amp=0.1, octave=12, bright=3500, attack=0.02, release=2.5)

# H: finale 80.0 -> 89.6
pad_chord("Dm", C["climaxEnd"] + 0.2, C["finalTitleHit"] - C["climaxEnd"] - 0.1, amp=0.07, octave=12, bright=1800, attack=1.2, release=1.0)
pad_chord("D", C["finalTitleHit"], C["musicEnd"] - C["finalTitleHit"] - 1.8, amp=0.075, octave=12, bright=2200, attack=0.4, release=1.8)
music.add(choir_note(62 + 12, 4.0, amp=0.03, attack=0.8, release=2.0, vowel="o"), C["finalTitleHit"], send=0.7)
music.add(choir_note(66 + 12, 4.0, amp=0.025, attack=0.8, release=2.0, vowel="o"), C["finalTitleHit"] + 0.1, send=0.7)

mix = render_bus(music)
# global fade at the very end
fe = int(C["musicEnd"] * SR)
fade = np.ones(N); fs = int(2.6 * SR)
fade[fe - fs:fe] = np.linspace(1, 0, fs) ** 2; fade[fe:] = 0
mix *= fade[:, None]
mix = hp(mix, 28)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix /= np.abs(mix).max() + 1e-9
mix *= 10 ** (-1.5 / 20)
os.makedirs(os.path.join(ROOT, "public/audio/sfx"), exist_ok=True)
W.write(os.path.join(ROOT, "public/audio/music_score.wav"), SR, (mix * 32767).astype(np.int16))
print("music_score.wav written")

# ───────────────────────────── SFX library ─────────────────────────────

def write_sfx(name, x, rev_send=0.0, ir=IR_HALL, norm=0.9):
    if x.ndim == 1:
        x = pan(x, 0)
    if rev_send > 0:
        wet = np.stack([signal.fftconvolve(x[:, c], ir[:, c]) for c in range(2)], axis=1)
        x = np.pad(x, ((0, len(wet) - len(x)), (0, 0))) + wet * rev_send
    x = x / (np.abs(x).max() + 1e-9) * norm
    # trim trailing silence
    thr = np.where(np.abs(x).max(axis=1) > 1e-4)[0]
    x = x[: thr[-1] + 1] if len(thr) else x
    W.write(os.path.join(ROOT, f"public/audio/sfx/{name}.wav"), SR, (x * 32767).astype(np.int16))
    print("sfx", name, round(len(x) / SR, 2))


def clock_tick(tock=False):
    n = int(0.25 * SR); t = np.arange(n) / SR
    f = 3200 if not tock else 2500
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.012) + bp(rng.standard_normal(n), 1500, 9000) * np.exp(-t / 0.006) * 0.8
    y += np.sin(2 * np.pi * 900 * t) * np.exp(-t / 0.03) * 0.3
    return y


def clock_seq(dur=7.0, period=1.0):
    n = int(dur * SR); out = np.zeros(n)
    k = 0
    while k * period < dur:
        tk = clock_tick(k % 2 == 1); i = int(k * period * SR)
        out[i:i + len(tk)] += tk[:n - i]; k += 1
    return out


def heartbeat_seq(dur=6.0, bpm=62):
    n = int(dur * SR); out = np.zeros(n); per = 60 / bpm
    def thump(a, f0):
        m = int(0.4 * SR); t = np.arange(m) / SR
        f = 38 + (f0 - 38) * np.exp(-t / 0.03)
        return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11) * 2.0) * a
    k = 0
    while k * per < dur:
        i = int(k * per * SR)
        g = min(1, 0.4 + k * 0.15)
        for off, a, f0 in [(0, 1.0, 90), (0.2, 0.7, 75)]:
            th = thump(a * g, f0); j = i + int(off * SR)
            if j < n:
                out[j:j + len(th)] += th[:n - j]
        k += 1
    return lp(out, 500)


def rumble(dur=8.0):
    n = int(dur * SR); t = np.arange(n) / SR
    brown = np.cumsum(rng.standard_normal(n)); brown = hp(brown, 15); brown /= np.abs(brown).max()
    y = lp(brown, 160) * 0.8 + np.sin(2 * np.pi * 36.7 * t) * 0.35 + np.sin(2 * np.pi * 55 * t) * 0.12
    return y * env_ar(n, 2.5, 2.0)


def sub_drop(dur=2.5):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 25 + 70 * np.exp(-t / 0.4)
    return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * 1.5) * np.exp(-t / 0.9)


def applause(dur=7.0, density=55):
    n = int(dur * SR); out = np.zeros((n, 2))
    t = np.arange(n) / SR
    env = np.clip(t / 0.8, 0, 1) * np.clip((dur - t) / 2.5, 0, 1)
    clap_len = int(0.03 * SR)
    for _ in range(int(density * dur)):
        tt = rng.uniform(0, dur); i = int(tt * SR)
        if i + clap_len >= n:
            continue
        c = bp(rng.standard_normal(clap_len), rng.uniform(700, 1200), rng.uniform(2500, 5000), 1) * np.exp(-np.arange(clap_len) / SR / 0.007)
        out[i:i + clap_len] += pan(c * rng.uniform(0.3, 1.0), rng.uniform(-0.9, 0.9))
    crowd = lp(rng.standard_normal((n, 2)), 1200) * 0.04
    return (out + crowd) * env[:, None]


def footsteps(dur=4.0, period=0.55):
    n = int(dur * SR); out = np.zeros(n); k = 0
    while k * period < dur:
        m = int(0.25 * SR); t = np.arange(m) / SR
        st = lp(rng.standard_normal(m), 900) * np.exp(-t / 0.03) + np.sin(2 * np.pi * (60 + 80 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.06)
        i = int(k * period * SR)
        out[i:i + m] += st[:n - i] * (0.8 if k % 2 else 1.0)
        k += 1
    return out


def hall_ambience(dur=8.0):
    n = int(dur * SR)
    x = lp(rng.standard_normal((n, 2)), 700) * 0.5 + lp(rng.standard_normal((n, 2)), 3000) * 0.08
    return x * env_ar(n, 1.0, 1.0)[:, None]


write_sfx("clock_ticks", clock_seq(7.0, 0.6 * 1.0), rev_send=0.25)
write_sfx("heartbeat", heartbeat_seq(6.0, 66), rev_send=0.1)
write_sfx("rumble", rumble(9.0), norm=0.8)
write_sfx("footsteps", footsteps(3.0, 0.5), rev_send=0.35)
write_sfx("boom", boom(1.0), rev_send=0.35)
write_sfx("sub_drop", sub_drop(2.8))
write_sfx("whoosh", whoosh(0.8), rev_send=0.2)
write_sfx("whoosh_fast", whoosh(0.45), rev_send=0.15)
write_sfx("reverse_whoosh", whoosh(1.0, rev=True))
write_sfx("riser_2s", riser(2.0, 1.0))
write_sfx("riser_3s", riser(3.0, 1.0))
write_sfx("orch_hit", orch_hit([62, 65, 69, 74], 1.0), rev_send=0.3)
write_sfx("shimmer", shimmer(2.6), rev_send=0.6)
write_sfx("applause", applause(7.5), rev_send=0.35)
write_sfx("hall_ambience", hall_ambience(10.0), norm=0.6)
write_sfx("kobyz_sustain", kobyz_note(50, 6.5, amp=1.0, attack=1.2, release=2.2), rev_send=0.55)
write_sfx("flash_hit", np.concatenate([taiko(1.0, 140, 60, 0.3)]), rev_send=0.3)
