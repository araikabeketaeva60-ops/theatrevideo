"""Original, procedurally synthesised sound design for ARAI — QMJ FORMULA.
No third-party samples are used, so there are no copyright issues.
Outputs: public/audio/sfx/*.wav and public/audio/music_bed.wav (48 kHz stereo).
To use a licensed track instead, replace public/audio/music_bed.wav (keep the name)
or change MUSIC_FILE in src/BrandTheme.ts.
"""
import json, pathlib, subprocess, wave
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
SR = 48000
rng = np.random.default_rng(7)
SFX = ROOT / "public/audio/sfx"; SFX.mkdir(parents=True, exist_ok=True)


def t_(d): return np.arange(int(d * SR)) / SR


def save(path, x, peak_db=None):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1: x = np.stack([x, x], 1)
    if peak_db is not None:
        x = x / (np.abs(x).max() + 1e-9) * 10 ** (peak_db / 20)
    fade = min(len(x) // 4, int(0.006 * SR))
    if fade: x[-fade:] *= np.linspace(1, 0, fade)[:, None]
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a) * x[i] + a * s; y[i] = s
    return y


def svf_bp(x, fc_arr, q=2.0):
    """state-variable band-pass with per-sample cutoff (for sweeps)"""
    lp = bp = 0.0; y = np.zeros_like(x)
    fc_arr = np.broadcast_to(fc_arr, x.shape)
    for i in range(len(x)):
        f = 2 * np.sin(np.pi * min(fc_arr[i], SR / 6) / SR)
        hp = x[i] - lp - bp / q
        bp += f * hp; lp += f * bp; y[i] = bp
    return y


def reverb(x, dur=0.9, mix=0.22, seed=3):
    r = np.random.default_rng(seed)
    n = int(dur * SR); ir = r.standard_normal(n) * np.exp(-np.arange(n) / (0.18 * SR))
    ir = onepole_lp(ir, 5000); ir /= np.abs(ir).sum() ** 0.5 * 6
    wetL = np.convolve(x, ir)[: len(x) + n - 1]
    wetR = np.convolve(x, np.roll(ir, 97))[: len(x) + n - 1]
    dry = np.pad(x, (0, n - 1))
    return np.stack([dry * (1 - mix) + wetL * mix, dry * (1 - mix) + wetR * mix], 1)


def bell(f, d, partials=((1, 1), (2.01, .35), (3.0, .12), (4.2, .06)), tau=0.35):
    t = t_(d); y = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (tau / m ** 0.5)) for m, a in partials)
    return y * (1 - np.exp(-t / 0.002))


# ---------------------------------------------------------------- SFX ------------
def impact():
    t = t_(1.6)
    f = 38 + 70 * np.exp(-t / 0.06)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45)
    nz = onepole_lp(rng.standard_normal(len(t)), 900) * np.exp(-t / 0.08) * 2.2
    return reverb(body + nz, 1.4, 0.25)


def whoosh(d=0.8, f0=300, f1=3800, q=1.4):
    t = t_(d); ph = t / d
    env = np.sin(np.pi * ph) ** 2.2
    fc = f0 * (f1 / f0) ** np.sin(np.pi * ph * 0.5) if f1 > f0 else f0 * (f1 / f0) ** ph
    y = svf_bp(rng.standard_normal(len(t)), fc, q) * env
    pan = np.linspace(-0.5, 0.5, len(t))
    return np.stack([y * (1 - pan) / 1.5, y * (1 + pan) / 1.5], 1)


def click(strength=1.0, tone=2600):
    t = t_(0.045)
    n = rng.standard_normal(len(t)) * np.exp(-t / 0.004)
    body = np.sin(2 * np.pi * tone * t) * np.exp(-t / 0.006) * 0.4
    low = np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.012) * 0.5 * strength
    return (n - onepole_lp(n, 1200)) * 0.8 + body + low


def typing(d=2.2, rate=11.0):
    out = np.zeros(int(d * SR) + SR // 10); tpos = 0.05
    while tpos < d - 0.05:
        c = click(rng.uniform(0.5, 1.0), rng.uniform(2100, 3200)) * rng.uniform(0.55, 1.0)
        i = int(tpos * SR); out[i:i + len(c)] += c
        tpos += rng.exponential(1 / rate) + 0.035
    return reverb(out, 0.3, 0.12)


def enter():
    c = click(1.6, 1800); c = np.pad(c, (0, SR // 5))
    return reverb(c * 1.2, 0.4, 0.15)


def pop(f0=880, f1=420):
    t = t_(0.16)
    f = f1 + (f0 - f1) * np.exp(-t / 0.018)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.045) * (1 - np.exp(-t / 0.0015))
    return reverb(y, 0.35, 0.12)


def error_tone():
    a = bell(622, 0.5, tau=0.18); b = bell(466, 0.7, tau=0.25)
    y = np.zeros(int(1.0 * SR)); y[:len(a)] += a; i = int(0.14 * SR); y[i:i + len(b)] += b
    return reverb(onepole_lp(y, 3500), 0.6, 0.2)


def chime_digital():
    a = bell(1318.5, 0.9, tau=0.3); b = bell(1975.5, 0.9, tau=0.3)
    y = np.zeros(int(1.2 * SR)); y[:len(a)] += a * .8; i = int(0.07 * SR); y[i:i + len(b)] += b * .6
    return reverb(y, 0.9, 0.3)


def notify_premium():
    notes = [(659.3, 0.0), (987.8, 0.11)]
    y = np.zeros(int(1.6 * SR))
    for f, st in notes:
        b = bell(f, 1.3, tau=0.5); i = int(st * SR); y[i:i + len(b)] += b
    return reverb(y, 1.2, 0.32)


def success():
    notes = [(1046.5, 0.0), (1318.5, 0.09), (1568.0, 0.18), (2093.0, 0.30)]
    y = np.zeros(int(2.0 * SR))
    for k, (f, st) in enumerate(notes):
        b = bell(f, 1.5, tau=0.55) * (0.9 - 0.12 * k); i = int(st * SR); y[i:i + len(b)] += b
    return reverb(y, 1.4, 0.35)


def ticking(d=2.6, bpm=120):
    out = np.zeros(int(d * SR)); k = 0
    for tp in np.arange(0.0, d - 0.06, 60 / bpm):
        c = click(0.3, 4200 if k % 2 == 0 else 3600) * (0.9 if k % 2 == 0 else 0.7)
        i = int(tp * SR); out[i:i + len(c)] += c; k += 1
    return reverb(out, 0.4, 0.18)


def bookmark():
    p = pop(700, 360); y = np.zeros((int(1.4 * SR), 2)); y[:len(p)] += p
    s = chime_digital() * 0.35; i = int(0.06 * SR); y[i:i + len(s)] += s[: len(y) - i]
    return y


def cursor_blink():
    return reverb(click(0.2, 3400) * 0.6, 0.2, 0.1)


sfx = {
    "impact": (impact(), -6), "whoosh_soft": (whoosh(0.7, 400, 4200), -13),
    "whoosh_transition": (whoosh(0.9, 250, 3200, 1.2), -11), "whoosh_cinematic": (whoosh(1.2, 150, 2600, 1.0), -9),
    "typing": (typing(), -15), "enter": (enter(), -10), "error": (error_tone(), -14), "pop": (pop(), -13),
    "pop_low": (pop(660, 330), -13), "pop_high": (pop(1040, 520), -13), "chime_digital": (chime_digital(), -16),
    "notify_premium": (notify_premium(), -12), "success": (success(), -12), "ticking": (ticking(), -16),
    "bookmark": (bookmark(), -11), "cursor": (cursor_blink(), -20),
}
for name, (x, pk) in sfx.items():
    save(SFX / f"{name}.wav", x, pk)

# -------------------------------------------------------------- MUSIC ------------
tl = json.load(open(ROOT / "src/data/timeline.json"))
fps = tl["fps"]; total = tl["durationInFrames"] / fps
sc = {s["name"]: s["from"] / fps for s in tl["scenes"]}
BPM = 96; beat = 60 / BPM; bar = 4 * beat
N = int((total + 0.5) * SR); L = np.zeros(N); R = np.zeros(N)


def midi(m): return 440 * 2 ** ((m - 69) / 12)


# Am9 – Fmaj7 – Cmaj7(add9) – G6 : calm, warm, "premium tech"
chords = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [48, 55, 59, 62, 64], [55, 59, 62, 64, 67]]
roots = [45, 41, 48, 43]


def add(buf, x, start):
    i = int(start * SR)
    if i >= N: return
    x = x[: N - i]; buf[i:i + len(x)] += x


soft_start, expert_from, cta_from = sc["WrongPrompt"], sc["ExpertPosition"], sc["CTA"]
nbars = int(np.ceil(total / bar)) + 1
for b in range(nbars):
    t0 = b * bar; ch = chords[b % 4]
    # pad: detuned sine pairs, slow attack
    t = t_(bar + 1.2)
    env = (1 - np.exp(-t / 0.5)) * np.exp(-np.maximum(t - bar, 0) / 0.35)
    for k, m in enumerate(ch):
        f = midi(m)
        for det, side in ((-0.12, L), (0.12, R)):
            fd = f * 2 ** (det / 12 / 8)
            x = (np.sin(2 * np.pi * fd * t) + 0.18 * np.sin(2 * np.pi * 2 * fd * t)) * env * 0.05
            add(side, x, t0)
    # sub bass
    tb = t_(bar); xb = np.sin(2 * np.pi * midi(roots[b % 4] - 12) * tb) * (1 - np.exp(-tb / 0.03)) * np.exp(-tb / 2.5) * 0.16
    add(L, xb, t0); add(R, xb, t0)
    # pluck arpeggio (8ths) with ping-pong echo — not in hook's first bar, softer in expert part
    for s in range(8):
        ts = t0 + s * beat / 2
        if ts < 1.2 or ts > total - 1.5: continue
        lvl = 0.5 if expert_from <= ts < cta_from else 1.0
        m = ch[[0, 2, 4, 3, 1, 3, 2, 4][s]] + 12
        tp = t_(0.6); xp = (np.sin(2 * np.pi * midi(m) * tp) + 0.3 * np.sin(2 * np.pi * 2 * midi(m) * tp)) * np.exp(-tp / 0.16) * (1 - np.exp(-tp / 0.003)) * 0.06 * lvl
        add(L, xp, ts); add(R, xp * 0.8, ts)
        add(R, xp * 0.35, ts + beat * 0.75); add(L, xp * 0.2, ts + beat * 1.5)
    # drums: from WrongPrompt, out during ExpertPosition ("tempo softens"), back for CTA
    for s in range(4):
        ts = t0 + s * beat
        if ts < soft_start or expert_from <= ts < cta_from or ts > total - 2.0: continue
        if s in (0, 2):
            tk = t_(0.4); fk = 45 + 80 * np.exp(-tk / 0.03)
            xk = np.sin(2 * np.pi * np.cumsum(fk) / SR) * np.exp(-tk / 0.12) * 0.32
            add(L, xk, ts); add(R, xk, ts)
        th = t_(0.06); xh = rng.standard_normal(len(th)); xh = (xh - onepole_lp(xh, 7000)) * np.exp(-th / 0.012) * 0.05
        add(L, xh * 0.8, ts + beat / 2); add(R, xh, ts + beat / 2)
        if s in (1, 3):  # soft rim / snap
            tr = t_(0.12); xr = rng.standard_normal(len(tr)); xr = svf_bp(xr, np.full(len(tr), 1800.0), 3) * np.exp(-tr / 0.03) * 0.11
            add(L, xr, ts); add(R, xr * 0.9, ts)

mix = np.stack([L, R], 1)
# global envelope: gentle fade-in, ducking for expert section, fade-out at the end (00:54 spec ~ last 2.5 s)
tt = np.arange(N) / SR
g = np.clip(tt / 0.6, 0, 1)
g *= np.where((tt >= expert_from) & (tt < cta_from), 0.7, 1.0)
g *= np.clip((total - tt) / 2.5, 0, 1)
mix *= g[:, None]
raw = ROOT / "scripts/_music_raw.wav"; save(raw, mix, -3)
# music sits ~22 dB under the -16 LUFS voice-over
import re
meas = subprocess.run(["ffmpeg", "-i", str(raw), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", meas)[-1])
TARGET = -38.0
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", f"volume={TARGET - lufs:.2f}dB", "-ar", str(SR),
                str(ROOT / "public/audio/music_bed.wav")], check=True)
print("music", round(total, 2), "s; measured", lufs, "LUFS -> -38; sfx:", ", ".join(sfx))
