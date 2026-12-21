"""Procedurally composes the original orchestral score and all sound effects.

Everything here is synthesised from scratch (no samples, no third-party music),
so the soundtrack is fully copyright-free.

Grid: 100 BPM -> 1 beat = 0.6 s, 1 bar = 2.4 s. The video's sections are cut on
this grid (see src/timeline.ts), so word cards / impacts land on the music.
"""
import numpy as np, os, sys
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile

SR = 48000
OUT = sys.argv[1] if len(sys.argv) > 1 else "public/audio"
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)
BEAT = 0.6
BAR = 4 * BEAT
DUR = 45.0

def t_arr(d): return np.arange(int(d * SR)) / SR
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
def lp(x, fc, order=2): return sosfilt(butter(order, fc, 'low', fs=SR, output='sos'), x, axis=0)
def hp(x, fc, order=2): return sosfilt(butter(order, fc, 'high', fs=SR, output='sos'), x, axis=0)
def bp(x, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], 'band', fs=SR, output='sos'), x, axis=0)

def add(buf, sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if sig.ndim == 1:
        l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l, sig * r], 1) * 1.414
    n = min(len(sig), len(buf) - i)
    if n > 0: buf[i:i + n] += sig[:n] * gain

def reverb(x, secs=2.8, wet=0.35, damp=3000):
    n = int(secs * SR)
    env = np.exp(-np.arange(n) / SR * (6.9 / secs))
    irs = []
    for _ in range(2):
        ir = rng.standard_normal(n) * env
        ir = lp(ir, damp); ir[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
        irs.append(ir / np.sqrt(np.sum(ir ** 2)))
    out = np.stack([fftconvolve(x[:, c], irs[c])[: len(x)] for c in range(2)], 1)
    return x * (1 - wet) + out * wet

# ---------------------------------------------------------------- instruments
def piano(note, dur=3.0, vel=0.8):
    t = t_arr(dur); f = midi(note); s = np.zeros_like(t)
    for k in range(1, 10):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        if fk > 16000: break
        s += (vel ** (1 + k * 0.15)) / k ** 1.3 * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6)) * np.exp(-t * (0.9 + 0.55 * k) * (1 + (note - 60) / 60))
    s *= np.minimum(1, t / 0.004)
    ham = lp(rng.standard_normal(len(t)) * np.exp(-t * 300), 3000) * 0.05
    s = s + ham
    rel = np.ones_like(t); rl = int(0.25 * SR); rel[-rl:] = np.linspace(1, 0, rl)
    return s * rel * 0.32

def strings(notes, dur, att=1.2, rel=1.5, bright=1800, voices=6):
    t = t_arr(dur + rel); s = np.zeros_like(t)
    for n in notes:
        f = midi(n)
        for v in range(voices):
            det = f * (1 + rng.uniform(-0.006, 0.006))
            vib = 1 + 0.004 * np.sin(2 * np.pi * (5 + rng.uniform(-.5, .5)) * t + rng.uniform(0, 6))
            ph = np.cumsum(det * vib) / SR
            s += (2 * (ph % 1) - 1) / voices
    s = lp(s, bright, 2)
    env = np.minimum(1, t / att) * np.where(t < dur, 1, np.exp(-(t - dur) * (4 / rel)))
    return s * env * 0.18 / max(1, len(notes) ** 0.5)

def brass(notes, dur, att=0.15):
    t = t_arr(dur + 1.0); s = np.zeros_like(t)
    for n in notes:
        f = midi(n)
        for v in range(3):
            ph = np.cumsum(np.full_like(t, f * (1 + rng.uniform(-.003, .003)))) / SR
            s += (2 * (ph % 1) - 1) / 3
    env = np.minimum(1, t / att) * np.where(t < dur, 1, np.exp(-(t - dur) * 4))
    s = lp(s * env, 1400, 2)
    return s * 0.16 / max(1, len(notes) ** 0.5)

def timpani(note=33, dur=2.5, vel=1.0):
    t = t_arr(dur); f = midi(note) * (1 + 0.4 * np.exp(-t * 30))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    s += 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * np.exp(-t * 4)
    s += lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 25) * 0.6
    return s * vel * 0.55

def tom(vel=1.0):
    t = t_arr(0.6); f = 70 + 90 * np.exp(-t * 18)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    s += lp(rng.standard_normal(len(t)), 1500) * np.exp(-t * 40) * 0.4
    return s * vel * 0.5

def swell(dur):  # reverse-cymbal style
    t = t_arr(dur); n = hp(rng.standard_normal(len(t)), 4000)
    return n * (t / dur) ** 3 * 0.18

# ---------------------------------------------------------------- score
mus = np.zeros((int(DUR * SR), 2))
# A minor: Am(add9) - Fmaj7 - C - G(6)  (per bar)
prog = [
    dict(bass=45, arp=[57, 60, 64, 71, 72, 71, 64, 60], pad=[57, 60, 64, 71]),
    dict(bass=41, arp=[53, 57, 60, 64, 69, 64, 60, 57], pad=[53, 57, 60, 64]),
    dict(bass=48, arp=[55, 60, 64, 67, 72, 67, 64, 60], pad=[55, 60, 64, 67]),
    dict(bass=43, arp=[55, 59, 62, 64, 67, 64, 62, 59], pad=[55, 59, 62, 67]),
]
T0 = 3.0
def bar_t(i): return T0 + i * BAR

# 0-3s: dark drone swell
d = t_arr(4.0)
drone = (np.sin(2 * np.pi * midi(33) * d) + 0.4 * np.sin(2 * np.pi * midi(45) * d)) * (d / 4) ** 2 * 0.25
add(mus, lp(drone, 400), 0.0)

for b in range(15):  # bars 0..14 -> 3.0 .. 39.0
    c = prog[b % 4]; t = bar_t(b)
    sect = 'intro' if b < 2 else 'reh' if b < 5 else 'char' if b < 8 else 'work' if b < 12 else 'climax'
    # piano
    if sect in ('intro', 'reh'):
        for i, n in enumerate(c['arp']):
            add(mus, piano(n, 2.2, 0.55 + 0.1 * (i == 0)), t + i * BEAT / 2, 1.0, pan=-0.3 + 0.08 * (i % 4))
        add(mus, piano(c['bass'] - 12, 3.0, 0.7), t, 0.8, pan=-0.2)
    elif sect == 'char':
        for i, n in enumerate(c['pad'][::-1][:2]):
            add(mus, piano(n + 12, 3.0, 0.5), t + i * 2 * BEAT, 0.8, pan=0.2)
        add(mus, piano(c['bass'] - 12, 3.0, 0.6), t, 0.7)
    elif sect == 'work':
        for i, n in enumerate(c['arp']):
            add(mus, piano(n + 12, 1.2, 0.5), t + i * BEAT / 2, 0.55, pan=0.35)
    else:
        for i in range(8):
            add(mus, piano(c['arp'][i] + 12, 1.0, 0.6), t + i * BEAT / 2, 0.5, pan=0.35)
    # strings pad
    if b >= 2:
        g = {'reh': 0.45, 'char': 0.75, 'work': 0.9, 'climax': 1.25}[sect]
        g *= 1 + 0.1 * (b % 4)
        add(mus, strings(c['pad'], BAR + 0.1, att=0.9 if sect != 'climax' else 0.3,
                         bright=1500 + 300 * (sect == 'climax')), t, g)
        add(mus, strings([c['bass'] - 12, c['bass']], BAR + 0.1, att=0.6, bright=700), t, g * 0.9)
    # cello counter line in char section
    if sect == 'char':
        add(mus, strings([c['pad'][-1] - 12 + 2], BAR, att=1.0, bright=1100, voices=4), t + BAR / 2, 0.5)
    # pulse
    if sect == 'work':
        for i in range(4):
            add(mus, tom(0.5 + 0.12 * (b - 8) + 0.15 * (i == 0)), t + i * BEAT, 1.0)
        for i in range(8):  # string ostinato
            add(mus, strings([c['bass'] + 12], BEAT / 2 * 0.8, att=0.02, rel=0.2, bright=2200, voices=3), t + i * BEAT / 2, 0.55 + 0.08 * (b - 8))
    if sect == 'climax':
        add(mus, timpani(c['bass'] - 12, 2.4, 1.0), t, 1.0)
        for i in range(4): add(mus, tom(0.9), t + i * BEAT, 0.9)
        for i in range(8, 16): add(mus, tom(0.3 + 0.05 * (i % 2)), t + i * BEAT / 4 + 0.0, 0.0)
        add(mus, brass(c['pad'][:3], BAR - 0.1, 0.2), t, 1.0 + 0.25 * (b - 12))
        add(mus, strings([n + 12 for n in c['pad']], BAR, att=0.25, bright=3200), t, 0.7)

# swell into climax and into finale
add(mus, swell(2.4), bar_t(12) - 2.4, 0.7)
add(mus, swell(2.6), 39.0 - 2.6, 1.1)
# finale: big Am chord, long tail
add(mus, timpani(33, 4.0, 1.3), 39.0, 1.0)
add(mus, strings([45, 52, 57, 60, 64, 69, 71], 4.2, att=0.05, rel=2.0, bright=2600), 39.0, 1.6)
add(mus, brass([45, 52, 57], 3.0, 0.05), 39.0, 1.2)
for i, n in enumerate([69, 72, 76, 81]):
    add(mus, piano(n, 4.5, 0.6), 40.8 + i * 0.6, 0.6, pan=0.2)
add(mus, piano(57, 5, 0.7), 42.0, 0.5)
mus = reverb(mus, 3.0, 0.38)
# master fade
ft = np.linspace(0, 1, int(1.5 * SR)); mus[-len(ft):] *= (1 - ft)[:, None] ** 2
mus /= np.max(np.abs(mus)) / 0.89

# ---------------------------------------------------------------- SFX
def save(name, x):
    if x.ndim == 1: x = np.stack([x, x], 1)
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    wavfile.write(os.path.join(OUT, name), SR, (x * 32767).astype(np.int16))

def sfx_tick(high=True):
    t = t_arr(0.12)
    s = np.sin(2 * np.pi * (2600 if high else 1900) * t) * np.exp(-t * 90)
    s += hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 400) * 0.8
    s += np.sin(2 * np.pi * 900 * t) * np.exp(-t * 60) * 0.3
    return reverb(np.stack([s, s], 1), 0.6, 0.25, 5000)

def sfx_spotlight():
    t = t_arr(2.5)
    clunk = lp(rng.standard_normal(len(t)), 1800) * np.exp(-t * 60) + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 18)
    hum = (np.sin(2 * np.pi * 100 * t) + 0.3 * np.sin(2 * np.pi * 200 * t)) * np.minimum(1, t / 0.3) * np.exp(-t * 1.4) * 0.12
    ring = np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 4) * 0.02
    s = clunk + hum + ring
    return reverb(np.stack([s, s], 1), 1.6, 0.3)

def sfx_impact():
    t = t_arr(4.0); f = 32 + 90 * np.exp(-t * 9)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.0)
    crack = lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 20) * 0.7
    boom = lp(rng.standard_normal(len(t)), 200) * np.exp(-t * 3) * 0.8
    s = sub + crack + boom
    return reverb(np.stack([s, s * 0.97], 1), 3.5, 0.35, 1500)

def sfx_whoosh(d=0.9):
    t = t_arr(d); n = rng.standard_normal(len(t))
    out = np.zeros_like(n)
    for k, fc in enumerate(np.linspace(300, 3500, 12)):
        seg = slice(int(k / 12 * len(n)), int((k + 1) / 12 * len(n)))
        out[seg] = bp(n, fc * 0.6, fc * 1.4)[seg]
    env = np.sin(np.pi * t / d) ** 2
    s = out * env
    pan = np.linspace(-1, 1, len(t))
    st = np.stack([s * np.cos((pan + 1) * np.pi / 4), s * np.sin((pan + 1) * np.pi / 4)], 1)
    return reverb(st, 0.8, 0.2)

def sfx_paper(d=1.0):
    t = t_arr(d); n = bp(rng.standard_normal(len(t)), 1500, 7000)
    grains = np.zeros_like(t)
    for _ in range(int(60 * d)):
        i = rng.integers(0, len(t) - 2000); L = rng.integers(200, 1800)
        grains[i:i + L] += rng.uniform(0.3, 1) * np.hanning(L)
    env = np.sin(np.pi * t / d) ** 0.7
    s = n * (0.25 + grains) * env
    return reverb(np.stack([s, s], 1), 0.5, 0.18, 6000)

def sfx_curtain(d=3.0):
    t = t_arr(d); n = lp(rng.standard_normal(len(t)), 1400) + 0.3 * bp(rng.standard_normal(len(t)), 2000, 5000)
    flutter = 1 + 0.35 * np.sin(2 * np.pi * 7 * t + 3 * np.sin(2 * np.pi * 0.7 * t))
    env = np.minimum(1, t / 0.4) * np.exp(-np.maximum(0, t - 1.8) * 2.5)
    s = n * flutter * env
    thud = np.sin(2 * np.pi * np.cumsum(55 + 40 * np.exp(-np.maximum(0, t - 2.2) * 12)) / SR) * np.exp(-np.maximum(0, t - 2.2) * 6) * (t > 2.2) * 0.8
    s = s + thud
    return reverb(np.stack([s, s * 0.9], 1), 1.8, 0.3)

def sfx_riser(d=3.0):
    t = t_arr(d); f = 120 * 2 ** (t / d * 4)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * 0.15
    n = hp(rng.standard_normal(len(t)), 2500) * 0.4
    s = (tone + n) * (t / d) ** 2.5
    return reverb(np.stack([s, s], 1), 1.0, 0.3)

def sfx_heartbeat(d=1.2):
    t = t_arr(d); s = np.zeros_like(t)
    for at, g in ((0.0, 1.0), (0.28, 0.7)):
        tt = np.maximum(0, t - at); s += g * np.sin(2 * np.pi * (45 + 30 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14) * (t >= at)
    return lp(s, 200)

def sfx_light_leak():  # soft shimmer
    t = t_arr(2.0); s = np.zeros_like(t)
    for f in (2093, 2637, 3136, 4186):
        s += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t * 2.5) * np.minimum(1, t / 0.05)
    return reverb(np.stack([s, s], 1) * 0.2, 2.0, 0.5)

wavfile.write(os.path.join(OUT, "score.wav"), SR, (mus * 32767).astype(np.int16))
save("tick.wav", sfx_tick(True)); save("tock.wav", sfx_tick(False))
save("spotlight.wav", sfx_spotlight()); save("impact.wav", sfx_impact())
save("whoosh.wav", sfx_whoosh()); save("paper.wav", sfx_paper(1.2)); save("paper_short.wav", sfx_paper(0.5))
save("curtain.wav", sfx_curtain()); save("riser.wav", sfx_riser(3.0)); save("heartbeat.wav", sfx_heartbeat())
save("shimmer.wav", sfx_light_leak())
print("done")
