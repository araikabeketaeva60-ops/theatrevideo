"""
Original procedural soundtrack + sound design for the QARSAQBAEV THEATRE trailer.

Everything is synthesised from scratch with numpy/scipy (no samples, no
existing compositions), so the audio is 100% original and free to use.
The output is deterministic (fixed random seed).

    pip install numpy scipy
    python3 scripts/generate-audio.py

Writes WAV stems to public/assets/audio/. Sync points come from src/timing.json.
"""
import json
import os

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "assets", "audio")
T = json.load(open(os.path.join(ROOT, "src", "timing.json")))
EV = T["events"]
DUR = T["duration"]
rng = np.random.default_rng(77)

# ───────────────────────── helpers ─────────────────────────


def n(sec):
    return int(round(sec * SR))


def tt(sec):
    return np.arange(n(sec)) / SR


def midi(name):
    names = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
    base = names[name[0]]
    i = 1
    if name[i:i + 1] == "#":
        base += 1
        i += 1
    elif name[i:i + 1] == "b":
        base -= 1
        i += 1
    return base + 12 * (int(name[i:]) + 1)


def hz(name):
    return 440.0 * 2 ** ((midi(name) - 69) / 12)


def filt(x, kind, fc, order=2):
    if kind == "band":
        wn = [max(20, fc[0]) / (SR / 2), min(fc[1], SR / 2 - 100) / (SR / 2)]
    else:
        wn = min(fc, SR / 2 - 100) / (SR / 2)
    return sosfilt(butter(order, wn, kind, output="sos"), x, axis=-1)


def noise(sec):
    return rng.standard_normal(n(sec))


def brown(sec):
    x = np.cumsum(rng.standard_normal(n(sec)))
    x -= np.linspace(x[0], x[-1], len(x))
    return x / (np.abs(x).max() + 1e-9)


def pink(sec):
    w = rng.standard_normal(n(sec))
    f = np.fft.rfft(w)
    k = np.arange(len(f))
    k[0] = 1
    return np.fft.irfft(f / np.sqrt(k), len(w))


def fade(x, fin=0.0, fout=0.0):
    x = x.copy()
    if fin > 0:
        k = min(n(fin), x.shape[-1])
        x[..., :k] *= np.sin(np.linspace(0, np.pi / 2, k)) ** 2
    if fout > 0:
        k = min(n(fout), x.shape[-1])
        x[..., -k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    return x


def stereo(x, pan=0.0, width=0.0):
    """mono -> stereo, constant-power pan in [-1,1]."""
    a = (pan + 1) * np.pi / 4
    st = np.stack([x * np.cos(a), x * np.sin(a)])
    if width > 0:  # tiny Haas delay for width
        d = n(0.012 * width)
        st[1] = np.concatenate([np.zeros(d), st[1][:-d]]) if d else st[1]
    return st


def place(buf, sig, at):
    """add stereo sig into stereo buf at time `at` (seconds)."""
    i = n(at)
    if i >= buf.shape[1]:
        return
    j = min(buf.shape[1], i + sig.shape[1])
    buf[:, i:j] += sig[:, : j - i]


def make_ir(seconds, bright=5000, predelay=0.03, density=1.0):
    t = tt(seconds)
    env = np.exp(-6.9 * t / seconds)
    ir = []
    for _ in range(2):
        x = rng.standard_normal(len(t)) * env
        lo = filt(x, "low", 900)
        hi = filt(x, "low", bright)
        mix = np.linspace(1, 0.15, len(t))  # high frequencies die first
        ir.append(hi * mix + lo * (1 - mix) * density)
    ir = np.stack(ir)
    ir = np.concatenate([np.zeros((2, n(predelay))), ir], axis=1)
    return ir / np.sqrt((ir ** 2).sum(axis=1, keepdims=True))


def reverb(st, ir, wet=0.3, dry=1.0, tail=True):
    out = np.stack([fftconvolve(st[c], ir[c]) for c in range(2)])
    if not tail:
        out = out[:, : st.shape[1]]
    res = np.zeros_like(out)
    res[:, : st.shape[1]] += st * dry
    res += out * wet
    return res


def write(name, st, peak_db=-1.0, normalize=True):
    st = np.nan_to_num(st)
    if st.ndim == 1:
        st = stereo(st)
    if normalize:
        st = st / (np.abs(st).max() + 1e-12) * 10 ** (peak_db / 20)
    st = np.clip(st, -1, 1)
    wavfile.write(os.path.join(OUT, name + ".wav"), SR, (st.T * 32767).astype(np.int16))
    print(f"  {name}.wav  {st.shape[1] / SR:5.2f}s")


HALL = None  # created in main()

# ───────────────────────── instruments ─────────────────────────


def piano(name, dur, vel=0.5):
    f = hz(name)
    t = tt(dur + 0.25)
    out = np.zeros_like(t)
    B = 0.00035
    base_tau = np.clip(2.8 * (262 / f) ** 0.6, 0.6, 7.0)
    bright = 0.35 + vel
    for k in range(1, 16):
        fk = k * f * np.sqrt(1 + B * k * k)
        if fk > 12000:
            break
        amp = (1 / k ** (1.6 - 0.6 * bright)) * (0.85 if k % 7 else 0.3)
        tau = base_tau / (1 + 0.45 * (k - 1))
        for det in (-0.6, 0.6):  # two slightly detuned strings
            ph = rng.uniform(0, 2 * np.pi)
            w = fk * 2 ** (det / 1200)
            out += 0.5 * amp * np.sin(2 * np.pi * w * t + ph) * (
                0.7 * np.exp(-t / (tau * 0.25)) + 0.3 * np.exp(-t / tau))
    hammer = filt(noise(0.03), "low", 2500 + 3000 * vel) * np.exp(-tt(0.03) / 0.006) * 0.15
    out[: len(hammer)] += hammer
    out *= np.minimum(1, t / 0.004)
    rel = n(0.25)  # damper
    out[-rel:] *= np.linspace(1, 0, rel) ** 2
    return out * vel


def bowed(name, dur, amp=0.3, att=0.6, rel=0.8, glide_to=None, crescendo=1.0,
          vib=0.0045, bright=1.0, voices=3, seed_pan=0.0):
    """Bowed string (cello / violin / section) by additive sawtooth synthesis."""
    f0 = hz(name)
    f1 = hz(glide_to) if glide_to else f0
    total = dur + rel
    t = tt(total)
    st = np.zeros((2, len(t)))
    prog = np.clip(t / dur, 0, 1)
    freq_curve = f0 * (f1 / f0) ** (prog ** 1.5)
    for v in range(voices):
        det = 2 ** (rng.uniform(-5, 5) / 1200)
        vrate = 5.0 + rng.uniform(-0.4, 0.4)
        vdepth = vib * np.clip((t - 0.35) / 0.6, 0, 1)
        fm = freq_curve * det * (1 + vdepth * np.sin(2 * np.pi * vrate * t + rng.uniform(0, 6)))
        phase = 2 * np.pi * np.cumsum(fm) / SR
        sig = np.zeros_like(t)
        kmax = int(min(40, 9000 / f1, 9000 / f0))
        for k in range(1, kmax + 1):
            sig += np.sin(k * phase) / k * (1.0 if k < 6 else bright)
        st += stereo(sig, pan=seed_pan + (v - (voices - 1) / 2) * 0.35)
    st = filt(st, "low", min(7000, max(f0, f1) * 7 * bright))
    st += 0.25 * filt(st, "band", (250, 600))  # wooden body
    bow = filt(noise(total), "band", (1500, 6000)) * 0.03
    st += stereo(bow)
    env = np.minimum(1, (t / att)) ** 1.5
    env *= 1 + (crescendo - 1) * prog ** 2
    r = n(rel)
    env[-r:] *= np.linspace(1, 0, r) ** 2
    st *= env
    return st / voices * amp


def pad(notes, dur, amp=0.2, cutoff=1400, att=1.5, rel=1.5):
    t = tt(dur + rel)
    st = np.zeros((2, len(t)))
    for nm in notes:
        f = hz(nm)
        for v in range(5):
            det = 2 ** (rng.uniform(-12, 12) / 1200)
            ph = rng.uniform(0, 2 * np.pi)
            saw = np.zeros_like(t)
            for k in range(1, int(min(24, cutoff * 2 / f)) + 1):
                saw += np.sin(2 * np.pi * f * det * k * t + ph * k) / k
            st += stereo(saw, pan=rng.uniform(-0.8, 0.8))
    st = filt(st, "low", cutoff)
    lfo = 1 + 0.12 * np.sin(2 * np.pi * 0.18 * t)
    env = np.minimum(1, t / att) * lfo
    r = n(rel)
    env[-r:] *= np.linspace(1, 0, r) ** 2
    return st * env * amp / (len(notes) * 5)


def drum(f_hi, f_lo, decay, amp=1.0, noise_amt=0.4, body=180):
    t = tt(decay * 4)
    f = f_lo + (f_hi - f_lo) * np.exp(-t / 0.045)
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.35 * np.sin(2 * ph + 0.5)
    sig = tone * np.exp(-t / decay)
    nz = filt(noise(decay * 4), "low", 1800) * np.exp(-t / 0.05) * noise_amt
    mid = filt(noise(decay * 4), "band", (body * 0.7, body * 1.6)) * np.exp(-t / (decay * 0.5)) * 0.6
    out = np.tanh(1.6 * (sig + nz + mid))
    return out * amp


# ───────────────────────── sound effects ─────────────────────────


def sfx_tick(high=True):
    t = tt(0.12)
    click = filt(noise(0.12), "high", 2500) * np.exp(-t / 0.002)
    f = 3300 if high else 2500
    ring = (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.48 * t)) * np.exp(-t / 0.018)
    wood = np.sin(2 * np.pi * (900 if high else 700) * t) * np.exp(-t / 0.01)
    return 0.6 * click + 0.35 * ring + 0.5 * wood


def make_clock(sec=5.4):
    buf = np.zeros((2, n(sec)))
    for i, at in enumerate(np.arange(0.0, sec - 0.2, 0.5)):
        place(buf, stereo(sfx_tick(i % 2 == 0), pan=0.15 if i % 2 else -0.15), at)
    small = make_ir(1.4, bright=7000)
    buf = reverb(buf, small, wet=0.35, tail=False)
    return fade(buf, 0, 0.6)


def make_heartbeat():
    def thump(f, d, a):
        t = tt(0.45)
        fr = f * (1 + 0.6 * np.exp(-t / 0.02))
        ph = 2 * np.pi * np.cumsum(fr) / SR
        s = np.sin(ph) * np.exp(-t / d)
        s += 0.5 * filt(noise(0.45), "low", 300) * np.exp(-t / 0.03)
        s = np.tanh(2.2 * s)  # harmonics so phones can hear it
        return s * a
    buf = np.zeros(n(0.95))
    lub, dub = thump(52, 0.09, 1.0), thump(62, 0.07, 0.7)
    buf[: len(lub)] += lub
    i = n(0.28)
    buf[i: i + len(dub)] += dub[: len(buf) - i]
    buf = filt(buf, "low", 700)
    return reverb(stereo(buf), make_ir(1.0, bright=1500), wet=0.15, tail=False)


def make_boom(sec=5.0):
    t = tt(sec)
    f = 26 + 70 * np.exp(-t / 0.25)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * np.exp(-t / 1.4)
    body = filt(noise(sec), "low", 400) * np.exp(-t / 0.35) * 0.8
    crack = filt(noise(sec), "band", (800, 5000)) * np.exp(-t / 0.03) * 0.5
    s = np.tanh(1.8 * (sub + body)) + crack
    st = stereo(s, width=0.6)
    st = reverb(st, make_ir(4.5, bright=2500), wet=0.35, tail=False)
    return fade(st, 0, 1.2)


def make_bass_impact(sec=3.0):
    t = tt(sec)
    f = 38 + 55 * np.exp(-t / 0.08)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t / 0.7)
    s += 0.6 * filt(noise(sec), "low", 220) * np.exp(-t / 0.12)
    s += 0.35 * filt(noise(sec), "band", (2000, 8000)) * np.exp(-t / 0.008)
    s = np.tanh(2.0 * s)
    st = reverb(stereo(s, width=0.4), make_ir(3.0, bright=3000), wet=0.3, tail=False)
    return fade(st, 0, 0.8)


def band_sweep(src, cut_from, cut_to, curve, steps=28, q=0.6):
    """time-varying band filter: crossfade between fixed bands."""
    L = src.shape[-1]
    cuts = np.geomspace(cut_from, cut_to, steps) if cut_from < cut_to else np.geomspace(cut_to, cut_from, steps)[::-1]
    pos = curve * (steps - 1)
    out = np.zeros(L)
    for i, c in enumerate(cuts):
        w = np.clip(1 - np.abs(pos - i), 0, 1)
        if not w.any():
            continue
        out += filt(src, "band", (c * (1 - q / 2), c * (1 + q))) * w
    return out


def make_riser(sec):
    t = tt(sec)
    p = t / sec
    nz = band_sweep(noise(sec), 300, 9000, p ** 1.4)
    f = 180 * (1200 / 180) ** (p ** 1.8)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    trem = 0.75 + 0.25 * np.sin(2 * np.pi * np.cumsum(3 + 18 * p ** 2) / SR)
    s = (nz + tone) * trem * p ** 2.2
    st = stereo(s, width=1.0)
    st = reverb(st, make_ir(1.8, bright=8000), wet=0.4, tail=False)
    return fade(st, 0.2, 0.02)


def make_reverse_riser(sec=1.2):
    # big reverberant hit, reversed: swells into the downbeat
    hit = np.zeros(n(0.05))
    hit[0] = 1
    chord = sum(piano(x, 1.0, 0.6) for x in ("D3", "A3", "D4", "F4"))
    sig = np.zeros(n(sec + 2))
    sig[: len(chord)] += chord * 0.6
    sig[: n(0.6)] += filt(noise(0.6), "band", (500, 6000)) * np.exp(-tt(0.6) / 0.1)
    st = reverb(stereo(sig), make_ir(sec + 0.5, bright=6000), wet=1.0, dry=0.0)
    st = st[:, : n(sec)][:, ::-1]
    return fade(st, 0.3, 0.0)


def make_whoosh(sec=1.1):
    t = tt(sec)
    p = t / sec
    bell = np.sin(np.pi * p) ** 2.5
    curve = np.sin(np.pi * p) ** 1.2
    s = band_sweep(noise(sec), 250, 4500, curve) * bell
    left = s * (1 - p) ** 0.5
    right = s * p ** 0.5
    st = np.stack([left, right])
    return reverb(st, make_ir(1.2), wet=0.25, tail=False)


def make_ambience(sec=12.0):
    room = filt(pink(sec), "low", 350) * 0.6
    air = filt(noise(sec), "high", 5000) * 0.02
    st = np.stack([room + air, filt(pink(sec), "low", 350) * 0.6 + air])
    # a few faint wooden creaks of an empty hall
    for at in (2.3, 6.8, 9.9):
        t = tt(0.5)
        cr = np.sin(2 * np.pi * (220 + 40 * np.sin(2 * np.pi * 7 * t)) * t) * np.exp(-((t - 0.25) / 0.12) ** 2)
        cr = filt(cr * (1 + 0.5 * rng.standard_normal(len(t))), "band", (200, 1200)) * 0.25
        place(st, stereo(cr, pan=rng.uniform(-0.7, 0.7)), at)
    st = reverb(st, make_ir(2.5, bright=2500), wet=0.4, tail=False)
    return fade(st, 1.0, 1.0)


def make_spotlight(sec=1.6):
    t = tt(sec)
    clunk = filt(noise(sec), "low", 900) * np.exp(-t / 0.025) * 1.2
    thump = np.sin(2 * np.pi * 85 * t) * np.exp(-t / 0.08)
    click = filt(noise(sec), "high", 3000) * np.exp(-t / 0.003) * 0.8
    hum = sum(np.sin(2 * np.pi * 100 * k * t) / k for k in (1, 2, 3, 5)) * 0.12
    hum *= np.minimum(1, t / 0.05) * np.exp(-t / 0.7)
    buzz = filt(noise(sec), "band", (3000, 7000)) * 0.03 * np.exp(-t / 0.5)
    s = clunk + thump + click + hum + buzz
    return reverb(stereo(s), make_ir(2.0, bright=4000), wet=0.35, tail=False)


def crackle(sec, rate, decay=0.004):
    out = np.zeros(n(sec))
    k = rng.poisson(rate * sec)
    for at in rng.uniform(0, sec, k):
        i = n(at)
        L = n(0.03)
        seg = np.exp(-tt(0.03) / decay) * rng.uniform(0.2, 1.0)
        out[i: i + L] += seg[: len(out) - i]
    return out


def make_paper_rustle(sec=4.5):
    nz = filt(noise(sec), "band", (1800, 9000))
    env = crackle(sec, 45, 0.006) + 0.15 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * tt(sec)))
    s = nz * filt(env, "low", 60)
    st = np.stack([s, np.roll(s, n(0.004))])
    st = reverb(st, make_ir(0.8, bright=6000), wet=0.2, tail=False)
    return fade(st, 0.5, 0.8)


def make_page_turn(sec=0.8):
    t = tt(sec)
    p = np.clip(t / 0.55, 0, 1)
    swish = band_sweep(noise(sec), 1200, 6000, p) * np.sin(np.pi * p) ** 1.5
    swish *= 0.8 + filt(crackle(sec, 80, 0.003), "low", 200) * 6
    flap = filt(noise(sec), "low", 400) * np.exp(-np.maximum(0, t - 0.5) / 0.03) * (t > 0.5) * 0.9
    s = swish + flap
    return reverb(stereo(s, pan=0.25, width=0.3), make_ir(0.7, bright=6000), wet=0.18, tail=False)


def make_shimmer(sec=3.0):
    buf = np.zeros(n(sec))
    notes = ["D6", "F6", "A6", "D7", "E7", "A7", "F7", "D8"]
    for i, nm in enumerate(notes):
        at = i * 0.07 + rng.uniform(0, 0.03)
        f = hz(nm)
        t = tt(sec - at)
        s = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t / 0.9)
        buf[n(at): n(at) + len(s)] += s[: len(buf) - n(at)] * (0.8 - i * 0.06)
    buf += filt(noise(sec), "high", 7000) * np.exp(-tt(sec) / 0.6) * 0.15
    st = reverb(stereo(buf, width=1.0), make_ir(2.8, bright=12000), wet=0.6, tail=False)
    return fade(st, 0.005, 0.6)


def make_curtain(sec=3.4):
    t = tt(sec)
    p = t / sec
    env = np.sin(np.pi * np.clip(p / 0.9, 0, 1)) ** 1.2
    fabric = filt(noise(sec), "band", (300, 3500)) * (0.7 + 0.3 * filt(crackle(sec, 25, 0.03), "low", 30) * 20)
    whoosh = band_sweep(noise(sec), 300, 1500, p) * 0.6
    rumble = filt(brown(sec), "low", 120) * 0.6
    s = (fabric + whoosh) * env + rumble * env
    st = np.stack([s, np.roll(s, n(0.009))])
    return reverb(st, make_ir(2.2, bright=4000), wet=0.3, tail=False)


def make_reverb_tail(sec=8.0):
    chord = sum(bowed(x, 0.4, amp=1.0, att=0.02, rel=0.2) for x in ("D2", "A2", "D3", "F3", "A3", "D4"))
    st = reverb(chord, make_ir(sec, bright=3500, predelay=0.06), wet=1.0, dry=0.0)
    return fade(st[:, : n(sec)], 0.08, 2.5)


# ───────────────────────── music ─────────────────────────


def music_piano():
    buf = np.zeros((2, n(DUR + 1)))

    def p(at, nm, d, v, pan=0.0):
        place(buf, stereo(piano(nm, d, v), pan=pan), at)

    s1 = EV["s1Text"]
    for at, nm, d, v in [(s1, "A4", 3, .42), (s1, "D2", 3.4, .26), (s1 + 1.1, "F4", 2.4, .34),
                         (s1 + 2.0, "E4", 1.8, .32), (s1 + 2.8, "D4", 2.6, .36)]:
        p(at, nm, d, v, -0.1)
    # scene 2 — lament motif over B-flat
    for at, nm, d, v in [(5.2, "Bb2", 3.5, .3), (5.2, "F3", 3.5, .22), (5.9, "D5", 1.0, .44), (6.6, "C5", 1.0, .4),
                         (7.3, "Bb4", 1.1, .42), (8.0, "A4", 2.0, .45), (8.6, "G2", 2.0, .26), (9.0, "F4", 1.4, .34)]:
        p(at, nm, d, v)
    # scene 3 — arpeggios, G minor → A
    seq_g = ["G3", "Bb3", "D4", "G4", "D4", "Bb3"]
    seq_a = ["A3", "C#4", "E4", "A4", "E4", "C#4"]
    for i in range(10):
        p(10.0 + i * 0.25 * 2, seq_g[i % 6], 0.9, .24 + .01 * i, 0.2)
    for i in range(10):
        p(12.5 + i * 0.5, seq_a[i % 6], 0.9, .28 + .012 * i, 0.2)
    p(11.2, "Bb4", 1.3, .38)
    p(12.5, "A4", 2.4, .4)
    # scene 4 — fragile solo, stops dead for the silence
    stop = EV["silenceFrom"]
    for at, nm, v in [(15.2, "A4", .38), (15.9, "D5", .42), (16.7, "F5", .45), (17.5, "E5", .4)]:
        p(at, nm, min(1.2, stop - at - 0.25), v)
    hit = EV["titleHit"]
    for nm, v in [("D1", .7), ("D2", .65), ("A2", .45), ("D3", .4)]:
        p(hit, nm, 3.0, v)
    for at, nm, v in [(hit + 1.2, "F5", .4), (hit + 1.9, "E5", .36), (hit + 2.4, "D5", .4)]:
        p(at, nm, 1.0, v, 0.15)
    # scene 5 — ostinato in eighths (beat = 0.6 s)
    t77, beat = EV["number77"], EV["beat"]
    plan = [(t77, ["D4", "A4", "D5", "A4"]), (EV["phrases"][0], ["Bb3", "F4", "Bb4", "F4"]),
            (EV["phrases"][1], ["F3", "C4", "F4", "C4"]), (EV["phrases"][2], ["C4", "G4", "C5", "G4"]),
            (30.2, ["A3", "E4", "A4", "C#5"]), (32.0, None)]
    for (a, notes), (b, _) in zip(plan, plan[1:]):
        k = 0
        at = a
        while at < b - 0.01:
            prog = (at - t77) / (32 - t77)
            p(at, notes[k % 4], 0.35, .22 + .18 * prog, 0.25 if k % 2 else -0.25)
            k += 1
            at += beat / 2
    # scene 6 — final chords
    for nm in ("Bb1", "Bb2", "F3", "D4"):
        p(EV["theatreName"], nm, 2.3, .5)
    for nm in ("D1", "D2", "A2", "D3", "F3", "A3", "D4"):
        p(EV["comingSoon"], nm, 3.4, .55)
    for at, nm, v in [(37.6, "A5", .3), (38.4, "F5", .26), (39.0, "D5", .22)]:
        p(at, nm, 1.0, v)
    buf = reverb(buf, HALL, wet=0.35, tail=False)
    return buf[:, : n(DUR)]


def music_strings():
    buf = np.zeros((2, n(DUR + 1)))

    def s(at, nm, d, **kw):
        place(buf, bowed(nm, d, **kw), at)

    # scene 2 — cello enters
    s(7.0, "Bb2", 1.8, amp=.32, att=1.2, rel=.6)
    s(8.8, "G2", 1.7, amp=.34, att=.5, rel=.6)
    # scene 3 — tension
    s(10.4, "G2", 2.1, amp=.38, att=.6, rel=.4)
    s(12.5, "A2", 2.6, amp=.42, att=.4, rel=.4, crescendo=1.6)
    s(12.5, "E3", 2.6, amp=.22, att=1.0, rel=.4, crescendo=1.8)
    # scene 4 — cello + rising violin, cut for silence
    stop = EV["silenceFrom"]
    s(15.0, "D3", stop - 15.0 - 0.15, amp=.3, att=.8, rel=.15)
    s(16.4, "A4", stop - 16.4 - 0.12, amp=.16, att=1.2, rel=.12, glide_to="D5", crescendo=2.6, bright=.8)
    hit = EV["titleHit"]
    for nm, a in [("D2", .5), ("A2", .42), ("D3", .4), ("F3", .34), ("A3", .3), ("D4", .25)]:
        s(hit, nm, 3.2, amp=a, att=.06, rel=.8)
    for nm in ("A4", "D5", "F5"):
        s(hit + 0.3, nm, 3.0, amp=.12, att=.8, rel=.8, bright=.7)
    # scene 5 — swelling chords, violin crescendo
    chords = [(EV["number77"], ["D2", "A2", "D3", "F3"]), (EV["phrases"][0], ["Bb1", "F2", "Bb2", "D3"]),
              (EV["phrases"][1], ["F2", "C3", "F3", "A3"]), (EV["phrases"][2], ["C2", "G2", "C3", "E3"]),
              (30.2, ["A1", "E2", "A2", "C#3"]), (32.0, None)]
    for idx, ((a, notes), (b, _)) in enumerate(zip(chords, chords[1:])):
        for nm in notes:
            s(a, nm, b - a, amp=.26 + .05 * idx, att=.15, rel=.35, crescendo=1.3)
    vline = [(EV["phrases"][0], "F5", .1), (EV["phrases"][1], "A5", .14), (EV["phrases"][2], "G5", .18), (30.2, "A5", .22)]
    for (a, nm, amp), nxt in zip(vline, vline[1:] + [(32.0, None, 0)]):
        s(a, nm, nxt[0] - a, amp=amp, att=.4, rel=.3, crescendo=1.5, bright=.75, voices=4)
    # scene 6 — curtain swell, theatre name, climax
    for nm in ("A2", "E3", "A3", "C#4"):
        s(32.0, nm, 2.0, amp=.3, att=1.5, rel=.3, crescendo=1.8)
    for nm in ("Bb1", "F2", "Bb2", "D3", "F3", "Bb3", "D4"):
        s(EV["theatreName"], nm, EV["comingSoon"] - EV["theatreName"], amp=.36, att=.08, rel=.3, crescendo=1.4)
    for nm in ("D2", "A2", "D3", "F3", "A3", "D4", "F4", "A4", "D5"):
        s(EV["comingSoon"], nm, 40 - EV["comingSoon"] - 0.6, amp=.42, att=.05, rel=1.2)
    s(EV["comingSoon"], "D6", 2.8, amp=.07, att=.3, rel=.8, bright=.6, voices=4)
    buf = reverb(buf, HALL, wet=0.4, tail=False)
    return buf[:, : n(DUR)]


def music_pads():
    buf = np.zeros((2, n(DUR + 1)))
    stop = EV["silenceFrom"]
    # deep D drone + sub rumble through the first act
    drone = pad(["D1", "A1", "D2"], stop - 0.4, amp=.6, cutoff=350, att=3.0, rel=.4)
    place(buf, drone, 0.0)
    rum = filt(brown(stop), "low", 70)
    rum *= np.interp(tt(stop), [0, 1, 4.5, 6, 11, 15, stop - 0.3, stop], [0, .9, .9, .4, .4, 1, .8, 0])
    place(buf, stereo(rum, width=0.6) * .3, 0.0)
    chords = [(0.0, 5.2, ["D3", "F3", "A3"]), (5.0, 10.2, ["Bb2", "D3", "F3"]), (10.0, 12.7, ["G2", "Bb2", "D3"]),
              (12.5, 15.2, ["A2", "C#3", "E3"]), (15.0, stop, ["D3", "F3", "A3"]),
              (EV["titleHit"], 22.6, ["D3", "F3", "A3", "D4"]), (22.4, 32.2, ["D3", "A3", "D4"]),
              (32.0, 36.6, ["Bb2", "D3", "F3"]), (36.4, 40.0, ["D3", "F3", "A3", "D4"])]
    for a, b, notes in chords:
        rel = 0.1 if b == stop else 0.4
        place(buf, pad(notes, b - a - rel, amp=.35, cutoff=1600, att=1.2, rel=rel), a)
    # a rumble under the riser into 77 and into the curtain
    for a, b in [(20.8, EV["number77"]), (30.4, 32.0)]:
        r = filt(brown(b - a), "low", 90) * np.linspace(0, 1, n(b - a)) ** 2
        place(buf, stereo(r) * .9, a)
    buf = reverb(buf, HALL, wet=0.3, tail=False)
    return buf[:, : n(DUR)]


def music_percussion():
    buf = np.zeros((2, n(DUR + 1)))
    big = lambda a=1.0: stereo(drum(110, 42, 0.55, a, body=120), width=.5)
    taiko = lambda a=1.0: stereo(drum(200, 85, 0.22, a, body=220), width=.3)
    tom = lambda a=1.0, pan=0: stereo(drum(300, 140, 0.12, a, noise_amt=.6, body=320), pan=pan)

    def timp_roll(a, b, f="D2"):
        out = np.zeros(n(b - a + 1.5))
        i = 0
        for at in np.arange(0, b - a, 1 / 16):
            prog = at / (b - a)
            t = tt(1.2)
            s = sum(np.sin(2 * np.pi * hz(f) * r * t) * w for r, w in ((1, 1), (1.5, .4), (2, .3)))
            s = s * np.exp(-t / 0.5) * (0.15 + 0.85 * prog ** 2) * (0.85 + 0.3 * (i % 2))
            out[n(at): n(at) + len(s)] += s
            i += 1
        return stereo(np.tanh(out * .5))

    hit = EV["titleHit"]
    place(buf, big(1.0), hit)
    t77, beat = EV["number77"], EV["beat"]
    place(buf, big(1.0), t77)
    place(buf, taiko(.9), t77)
    for k in range(1, 16):
        at = t77 + k * beat
        prog = k / 16
        place(buf, taiko(.35 + .45 * prog), at)
        if k >= 6:
            place(buf, tom(.25 + .35 * prog, pan=.3), at + beat / 2)
        if k >= 11:
            place(buf, tom(.3 + .3 * prog, pan=-.3), at + beat * 0.75)
    for ph in EV["phrases"]:
        place(buf, big(.9), ph)
    place(buf, timp_roll(30.2, 32.0, "A1"), 30.2)
    place(buf, big(.8), EV["curtainOpen"])
    place(buf, big(1.0), EV["theatreName"])
    place(buf, timp_roll(35.4, EV["comingSoon"]), 35.4)
    place(buf, big(1.0), EV["comingSoon"])
    place(buf, taiko(.8), EV["comingSoon"])
    # suspended-cymbal swells
    for a, b in [(30.4, 32.0), (35.4, EV["comingSoon"])]:
        d = b - a
        sw = filt(noise(d), "high", 4000) * np.linspace(0, 1, n(d)) ** 3
        sw += sum(np.sin(2 * np.pi * f * tt(d)) for f in (5200, 6900, 8300)) * 0.05 * np.linspace(0, 1, n(d)) ** 3
        place(buf, stereo(sw, width=1) * .5, a)
    buf = reverb(buf, HALL, wet=0.3, tail=False)
    return buf[:, : n(DUR)]


def main():
    global HALL
    os.makedirs(OUT, exist_ok=True)
    HALL = make_ir(3.8, bright=5000, predelay=0.04)
    print("Music stems:")
    stems = {"music-piano": music_piano(), "music-strings": music_strings(),
             "music-pads": music_pads(), "music-percussion": music_percussion()}
    # common gain so the stems keep their relative balance
    g = 0.89 / max(np.abs(s).max() for s in stems.values())
    for name, s in stems.items():
        write(name, fade(s * g, 0, 1.6), normalize=False)
    print("Sound effects:")
    write("clock-ticking", make_clock())
    write("heartbeat", make_heartbeat())
    write("boom", make_boom())
    write("bass-impact", make_bass_impact())
    write("riser-2s", make_riser(2.0))
    write("riser-1-4s", make_riser(1.4))
    write("reverse-riser", make_reverse_riser(1.2))
    write("whoosh", make_whoosh())
    write("theatre-ambience", make_ambience())
    write("spotlight", make_spotlight())
    write("paper-rustle", make_paper_rustle())
    write("page-turn", make_page_turn())
    write("shimmer", make_shimmer())
    write("curtain", make_curtain())
    write("reverb-tail", make_reverb_tail())


if __name__ == "__main__":
    main()
