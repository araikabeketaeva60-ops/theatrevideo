"""Original score + sound design, fully synthesised (no third-party music).

Mysterious piano -> soft violins -> orchestral crescendo -> warm, hopeful
resolution in C major.  90 BPM, bar grid starts at 7.0 s (same as the picture).
Natural sound from the camera-original clips is mixed in where they play.
"""
import os, math
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
TOTAL = 110.333 + 0.4
WORK = os.environ.get("FILM_WORK", "/tmp/claude-0/s/156357019374/scratchpad/work")
OUT = os.environ.get("FILM_OUT", "/tmp/claude-0/s/156357019374/scratchpad/render")
BEAT = 2.0 / 3.0
def B(k): return 7.0 + k * BEAT
N = int(TOTAL * SR)
rng = np.random.default_rng(3)

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def bus(): return np.zeros((N, 2), np.float32)

def place(buf, sig, t0, gain=1.0, pan=0.0):
    i0 = int(t0 * SR)
    if i0 >= N: return
    if sig.ndim == 1:
        l, r = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
        sig = np.stack([sig * l, sig * r], 1)
    if i0 < 0:
        sig = sig[-i0:]; i0 = 0
    n = min(len(sig), N - i0)
    buf[i0:i0 + n] += sig[:n] * gain

def env_adsr(n, a, r, sr=SR):
    e = np.ones(n, np.float32)
    na, nr = max(1, int(a * sr)), max(1, int(r * sr))
    e[:na] = np.linspace(0, 1, na) ** 1.5
    if nr < n: e[-nr:] *= np.linspace(1, 0, nr) ** 1.3
    return e

def lp(x, fc, order=2):
    b, a = signal.butter(order, min(0.99, fc / (SR / 2)), "low"); return signal.lfilter(b, a, x).astype(np.float32)
def hp(x, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), "high"); return signal.lfilter(b, a, x).astype(np.float32)
def bp(x, lo, hi):
    b, a = signal.butter(2, [lo / (SR / 2), hi / (SR / 2)], "band"); return signal.lfilter(b, a, x).astype(np.float32)

# ------------------------------------------------------------- instruments
def piano(m, dur=2.5, vel=0.6):
    f = mtof(m); n = int((dur + 1.5) * SR); t = np.arange(n) / SR
    tau = 2.2 * (261.6 / f) ** 0.45
    out = np.zeros(n, np.float32)
    for k in range(1, 11):
        fk = f * k * math.sqrt(1 + 0.0004 * k * k)
        if fk > 12000: break
        amp = (1 / k ** 1.15) * (vel ** (0.5 + 0.15 * k))
        out += (amp * np.sin(2 * np.pi * fk * t + k) * np.exp(-t / (tau / (1 + 0.55 * (k - 1))))).astype(np.float32)
    out += (np.exp(-t / 0.004) * rng.standard_normal(n) * 0.05 * vel).astype(np.float32)
    rel = np.ones(n, np.float32); i = int(dur * SR)
    if i < n: rel[i:] = np.exp(-(np.arange(n - i) / SR) / 0.25)
    out *= rel * np.minimum(1, t / 0.003)
    return out * 0.35

def saw_bl(f, t, phase=0.0, maxh=40):
    out = np.zeros_like(t)
    for k in range(1, maxh):
        if f * k > 9000: break
        out += np.sin(2 * np.pi * f * k * t + phase * k) / k
    return out

def strings(m, dur, vel=0.5, voices=4, bright=3200, att=0.35, rel=0.6):
    f = mtof(m); n = int((dur + rel) * SR); t = np.arange(n, dtype=np.float32) / SR
    out = np.zeros(n, np.float32)
    for v in range(voices):
        det = 1 + (v - (voices - 1) / 2) * 0.0035
        vib = 1 + 0.0045 * np.sin(2 * np.pi * (5.2 + 0.3 * v) * t + v) * np.minimum(1, t / 0.6)
        ph = np.cumsum(f * det * vib) / SR
        tt = ph / f  # time-warped
        out += saw_bl(f * det, tt, phase=v * 1.3, maxh=24).astype(np.float32)
    out = lp(out / voices, bright)
    return out * env_adsr(n, att, rel) * vel * 0.32

def choir(m, dur, vel=0.4):
    f = mtof(m); n = int((dur + 1.0) * SR); t = np.arange(n) / SR
    out = np.zeros(n, np.float32)
    for v in range(3):
        fd = f * (1 + (v - 1) * 0.004)
        for k in range(1, 16):
            fk = fd * k
            if fk > 5000: break
            w = math.exp(-((fk - 700) / 250) ** 2) + 0.6 * math.exp(-((fk - 1150) / 300) ** 2) + 0.5 / k
            out += (w * np.sin(2 * np.pi * fk * t * (1 + 0.003 * np.sin(2 * np.pi * 4.8 * t + v)) + v * k)).astype(np.float32)
    return out * env_adsr(n, 0.9, 1.0) * vel * 0.05

def timpani(m=45, vel=0.7, dur=1.8):
    f = mtof(m); n = int(dur * SR); t = np.arange(n) / SR
    ff = f * (1 + 0.25 * np.exp(-t / 0.03)); ph = 2 * np.pi * np.cumsum(ff) / SR
    s = np.sin(ph) * np.exp(-t / 0.65) + 0.5 * np.sin(ph * 1.5) * np.exp(-t / 0.35)
    s += lp(rng.standard_normal(n).astype(np.float32), 900) * np.exp(-t / 0.05) * 0.6
    return (s * vel * 0.6).astype(np.float32)

def boom(vel=1.0, dur=4.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 34 + 30 * np.exp(-t / 0.12)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 1.3)
    s += lp(rng.standard_normal(n).astype(np.float32), 300) * np.exp(-t / 0.6) * 0.5
    return (s * vel * 0.7).astype(np.float32)

def swell(dur, vel=0.4, lo=3000):
    n = int(dur * SR); t = np.arange(n) / SR
    s = hp(rng.standard_normal(n).astype(np.float32), lo) * (t / dur) ** 2.5
    return s * vel * 0.25

def riser(dur, vel=0.4):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n).astype(np.float32)
    out = np.zeros(n, np.float32); seg = SR // 20
    for i in range(0, n, seg):
        k = i / n
        out[i:i + seg] = bp(x[max(0, i - 2000):i + seg], 300 + 4000 * k ** 2, 600 + 9000 * k ** 2)[-len(x[i:i + seg]):]
    return out * (t / dur) ** 2 * vel * 0.6

def whoosh(dur=0.35, vel=0.3):
    n = int(dur * SR); t = np.arange(n) / SR
    s = bp(rng.standard_normal(n).astype(np.float32), 500, 5000) * np.sin(np.pi * t / dur) ** 2
    return s * vel

def click(vel=0.5):
    n = int(0.06 * SR); t = np.arange(n) / SR
    s = rng.standard_normal(n) * np.exp(-t / 0.004) + np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.01)
    return hp(s.astype(np.float32), 400) * vel

def projector(t0, t1):
    """Mechanical film projector: motor hum + 24 fps gate clatter."""
    n = int((t1 - t0) * SR); t = np.arange(n) / SR
    spin = np.minimum(1, t / 0.9)
    hum = (np.sin(2 * np.pi * 100 * t) * 0.3 + np.sin(2 * np.pi * 200 * t) * 0.15) * spin
    hiss = lp(rng.standard_normal(n).astype(np.float32), 2500) * 0.25
    gate = np.zeros(n, np.float32)
    rate = 24 * spin
    ph = np.cumsum(rate) / SR
    ticks = np.where(np.diff(np.floor(ph), prepend=0) > 0)[0]
    tk = click(1.0)[:900] * 0.5
    for i in ticks:
        m = min(len(tk), n - i); gate[i:i + m] += tk[:m] * (0.7 + 0.3 * rng.random())
    s = (hum + hiss) * 0.25 + bp(gate, 800, 6000) * 0.9
    return s.astype(np.float32)

# ------------------------------------------------------------- harmony
AM, F_, C_, G_, E_, DM = [57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62], [52, 56, 59], [50, 53, 57]
def chords():
    """(start_bar, chord) list; bar = 4 beats from 7.0 s."""
    seq = []
    prog = [AM, F_, C_, G_]
    for b in range(0, 12):            # S2+S3 (7 -> 39)
        seq.append((b, prog[b % 4]))
    # S3 tail / S4 (soft)
    s4 = [F_, C_, AM, G_, F_, C_, DM, E_]
    for i, c in enumerate(s4):
        seq.append((12 + i, c))         # bars 12..19
    for i in range(8):                  # S5 (bars 19.5 .. 27.5 ~) – crescendo
        seq.append((20 + i, prog[i % 4] if i < 7 else E_))
    s6 = [F_, G_, AM, C_, F_, G_, E_]
    for i, c in enumerate(s6):
        seq.append((28 + i, c))
    seq.append((34, F_)); seq.append((35, G_)); seq.append((36, C_)); seq.append((37, C_)); seq.append((38, C_))
    return seq

def bar_t(b): return B(4 * b)

# ------------------------------------------------------------- compose
def compose():
    pno, strg, pad, perc, sfx, nat = bus(), bus(), bus(), bus(), bus(), bus()
    seq = chords()
    # ---- intro 0-7: projector, lone piano, burst
    place(sfx, click(0.8), 0.35, 0.8)
    place(sfx, projector(0.5, 9.5) * np.minimum(1, np.linspace(3, 0, int(9.0 * SR)))[:, None].T[0], 0.5, 0.9)
    for tt, m, v in [(1.25, 76, 0.45), (2.05, 72, 0.35), (2.75, 69, 0.4)]:
        place(pno, piano(m, 2.5, v), tt, 1.0, 0.2)
    place(pad, choir(45, 6.0, 0.6) + choir(52, 6.0, 0.4), 0.8, 0.8)
    hook0 = 10 / 3
    arp = [57, 64, 69, 72, 76, 72, 69, 64, 69, 72, 76]
    for i in range(11):
        tt = hook0 + i / 3
        place(pno, piano(arp[i], 0.5, 0.5 + 0.03 * i), tt, 0.9, -0.3 + 0.06 * i)
        place(sfx, whoosh(0.25, 0.10), tt - 0.12, 1.0, 0.4 if i % 2 else -0.4)
        place(perc, timpani(33, 0.25 + 0.04 * i, 0.6), tt, 0.6)
    place(sfx, riser(3.6, 0.35), hook0, 1.0)
    place(perc, boom(1.0), 7.0, 1.0)
    place(sfx, swell(1.2, 0.5), 5.8, 1.0)

    # ---- chord bed: piano arpeggios + pads + strings by section
    for b, ch in seq:
        t0 = bar_t(b); dur = 4 * BEAT
        if t0 >= 109.5: continue
        sec_soft = 12 <= b < 20
        big = 20 <= b < 28
        final = b >= 34
        # piano arpeggio (eighths)
        if b < 34 or b == 36:
            pat = [0, 1, 2, 1, 0 + 3, 1 + 3, 2, 1] if not sec_soft else [0, 2, 1 + 3, 2]
            notes = ch + [m + 12 for m in ch]
            step = BEAT / 2 if not sec_soft else BEAT
            for i, p in enumerate(pat):
                v = 0.32 if sec_soft else (0.42 if not big else 0.36)
                place(pno, piano(notes[p] + 12, 1.2, v), t0 + i * step, 0.8, -0.35 + 0.1 * (i % 7))
            place(pno, piano(ch[0] - 12, dur, 0.45), t0, 0.9, 0.0)
        # pad
        for m in ch:
            place(pad, choir(m, dur, 0.5 if not big else 0.7), t0, 0.7 if b < 28 else 1.0, 0.0)
        # strings
        if 4 <= b < 12 or big or b >= 26:
            sv = 0.35 if b < 12 else (0.55 if big else 0.5)
            for j, m in enumerate(ch):
                place(strg, strings(m, dur + 0.1, sv, att=0.5), t0, 1.0, -0.5 + 0.5 * j)
            place(strg, strings(ch[0] - 12, dur + 0.1, sv * 1.1, bright=1500), t0, 1.0, 0.1)  # celli
        if big:  # ostinato + timpani
            for i in range(8):
                place(strg, strings(ch[(i * 2) % 3] + 12, BEAT / 2 * 0.9, 0.22 + 0.03 * (b - 20), voices=3, att=0.02, rel=0.12),
                      t0 + i * BEAT / 2, 1.0, 0.3 if i % 2 else -0.3)
            for i in range(4):
                place(perc, timpani(ch[0] - 24 if ch[0] - 24 > 30 else ch[0] - 12, 0.45 + 0.05 * (b - 20) + (0.2 if i == 0 else 0)), t0 + i * BEAT, 0.9)
        if final:
            for j, m in enumerate(ch):
                place(strg, strings(m + 12, dur + 0.5, 0.45, att=0.8), t0, 1.0, -0.4 + 0.4 * j)

    # ---- melodies (violins): (beat offset from bar start, length beats, midi)
    def melody(bar0, notes, vel, octave=0, voices=5):
        for ob, lb, m in notes:
            place(strg, strings(m + octave, lb * BEAT + 0.05, vel, voices=voices, bright=4500, att=0.18, rel=0.5),
                  B(4 * bar0 + ob), 1.0, 0.15)
    mel3 = [(0, 2, 76), (2, 1, 74), (3, 1, 72), (4, 3, 72), (7, 1, 69), (8, 1, 67), (9, 1, 72), (10, 2, 76),
            (12, 4, 74), (16, 2, 76), (18, 1, 81), (19, 1, 79), (20, 2, 77), (22, 2, 76), (24, 1, 76), (25, 1, 74),
            (26, 2, 72), (28, 4, 71)]
    melody(4, mel3, 0.30)
    melody(8, [(o, l, m) for o, l, m in mel3], 0.34)
    # S4: music-box like high piano, sparse
    for i, (ob, m) in enumerate([(0, 84), (3, 81), (6, 79), (8, 76), (12, 84), (14, 83), (18, 79), (22, 76),
                                 (24, 77), (27, 76), (30, 72)]):
        place(pno, piano(m, 2.0, 0.22), B(4 * 12 + ob), 0.9, 0.35)
    # S5 big melody (octave up), S6 calmer restatement, S7 hopeful resolution
    melody(20, mel3, 0.36, 12, voices=6)
    melody(28, [(0, 3, 77), (3, 1, 76), (4, 3, 79), (7, 1, 77), (8, 4, 76), (12, 4, 72), (16, 3, 77), (19, 1, 79),
                (20, 4, 79), (24, 4, 80)], 0.32)
    melody(34, [(0, 2, 81), (2, 2, 79), (4, 2, 79), (6, 1, 77), (7, 1, 74), (8, 6, 76), (14, 2, 79), (16, 8, 84)], 0.38)
    for m in [48, 55, 60, 64, 67, 72]:  # final ringing chord
        place(pno, piano(m, 6.0, 0.4), B(4 * 36), 0.9, 0.0)
    place(pno, piano(84, 5.0, 0.3), B(4 * 37), 0.8, 0.3)

    # ---- section accents
    place(sfx, riser(2.6, 0.35), B(76) - 2.6, 1.0)          # into S5
    place(perc, boom(0.7), B(78), 0.9)
    place(sfx, riser(4.0, 0.5), B(110) - 4.0, 1.0)          # into S6
    place(sfx, swell(2.0, 0.6), B(110) - 2.0, 1.0)
    place(perc, boom(1.0), B(110), 1.0)
    place(sfx, swell(1.5, 0.4), B(136) - 1.5, 1.0)
    place(perc, boom(0.8, 5.0), B(136), 1.0)
    for k in [82, 96, 100]:  # camera flash / film burn / 3D prints
        place(sfx, whoosh(0.4, 0.14), B(k) - 0.2, 1.0)
    for i in range(12):      # rapid build
        place(sfx, whoosh(0.22, 0.07), B(104) + i / 3 - 0.1, 1.0, 0.3 if i % 2 else -0.3)
    for i in range(14):      # tiles landing in the portrait
        place(sfx, piano(96 - (i % 5) * 2, 0.6, 0.12), 93.0 + 0.11 * i + 2.1, 0.5, -0.5 + i / 14)

    # ---- natural sound from camera-original clips
    def clip(key, src0, t0, dur, gain, fade=0.25):
        sr, x = wavfile.read(f"{WORK}/a/{key}.wav")
        x = x.astype(np.float32) / 32768.0
        seg = x[int(src0 * sr):int((src0 + dur) * sr)]
        n = len(seg); e = np.ones(n, np.float32); nf = int(fade * sr)
        e[:nf] = np.linspace(0, 1, nf); e[-nf:] = np.linspace(1, 0, nf)
        place(nat, seg * e[:, None], t0, gain)
    clip("banquet", 2.5, 16.0, 3.0, 0.55)
    clip("rehearsal", 1.2, B(26), 2.67, 0.30)
    clip("carride", 1.15, B(61) - 0.3, B(66) - B(61) + 0.6, 0.65, 0.4)
    clip("school", 0.5, B(78), 2.67, 0.38)
    clip("banquet", 6.0, B(88), 1.33, 0.30, 0.15)
    # gentle water ambience under the beach / pool / lake moments
    n = int((B(78) - B(55) + 1.5) * SR); t = np.arange(n) / SR
    w = lp(rng.standard_normal(n).astype(np.float32), 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 5.5) ** 2)
    w = np.stack([w, np.roll(w, 3000)], 1) * env_adsr(n, 1.5, 1.5)[:, None]
    place(nat, w, B(55) - 1.5, 0.10)
    n = int(2.0 * SR); t = np.arange(n) / SR  # light breeze for the opening of S4
    return pno, strg, pad, perc, sfx, nat

def reverb(x, secs=2.8, wet=0.28):
    n = int(secs * SR); t = np.arange(n) / SR
    ir = np.stack([rng.standard_normal(n), rng.standard_normal(n)], 1).astype(np.float32) * np.exp(-t / (secs / 6.9))[:, None]
    ir[:, 0] = lp(ir[:, 0], 6000); ir[:, 1] = lp(ir[:, 1], 6000)
    ir /= np.sqrt((ir ** 2).sum(0))
    y = np.stack([signal.fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in range(2)], 1)
    return x * (1 - wet) + y * wet * 2.2

def dynamics(t):
    """Score level automation (soft in S4, natural sound pockets ducked)."""
    g = np.ones_like(t)
    g *= np.interp(t, [0, 40.0, 41.3, 57.5, 59.0, 200], [1, 1, 0.55, 0.62, 1, 1])
    for a, b in [(16.0, 19.0), (B(61) - 0.3, B(66) + 0.3), (B(78), B(82))]:
        g *= 1 - 0.38 * np.clip(np.minimum((t - a) / 0.3, (b - t) / 0.3), 0, 1)
    return g

def main():
    pno, strg, pad, perc, sfx, nat = compose()
    music = pno * 0.9 + strg * 1.0 + pad * 0.8 + perc * 0.8
    music = reverb(music, 3.0, 0.32)
    t = np.arange(N) / SR
    music *= dynamics(t)[:, None]
    mix = music + reverb(sfx, 1.8, 0.2) * 0.9 + nat
    end = np.clip((TOTAL - t) / 2.5, 0, 1) ** 1.5
    mix *= end[:, None]
    mix = np.tanh(mix / max(1e-6, np.percentile(np.abs(mix), 99.95)) * 0.85) * 0.89
    os.makedirs(OUT, exist_ok=True)
    wavfile.write(f"{OUT}/score.wav", SR, (mix * 32767).astype(np.int16))
    print("audio ok", mix.shape)

if __name__ == "__main__":
    main()
