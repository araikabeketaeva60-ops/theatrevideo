"""Original, procedurally synthesised sound-design elements (no third-party samples).

Writes 48 kHz stereo WAV files into the given directory:
  sfx_wind.wav       winter wind ambience (filtered noise with gust modulation)
  sfx_impact.wav     low cinematic impact (sub drop + soft transient)
  sfx_whoosh.wav     soft whoosh (band-pass sweep)
  sfx_riser.wav      orchestral-style riser / reverse swell
  sfx_boom.wav       final cinematic boom with long tail
  sfx_shimmer.wav    subtle gold shimmer (soft bell partials)
  sfx_rumble.wav     low-frequency rumble bed
"""
import sys, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(35)
out = sys.argv[1] if len(sys.argv) > 1 else "."


def write(name, stereo):
    stereo = np.asarray(stereo, dtype=np.float64)
    peak = np.max(np.abs(stereo)) + 1e-9
    stereo = stereo / peak * 0.89  # -1 dBFS peak per element; mixed down later
    data = (np.clip(stereo, -1, 1) * 32767).astype(np.int16)
    with wave.open(f"{out}/{name}", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(data.T.copy().tobytes())


def onepole_lp(x, fc):
    """Time-varying one-pole low-pass (fc scalar or array)."""
    fc = np.broadcast_to(np.asarray(fc, dtype=np.float64), x.shape)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s
        y[i] = s
    return y


def bandpass(x, fc, q=1.2):
    """Time-varying state-variable band-pass."""
    fc = np.broadcast_to(np.asarray(fc, dtype=np.float64), x.shape)
    y = np.empty_like(x); low = band = 0.0
    damp = 1.0 / q
    for i in range(len(x)):
        f = 2 * np.sin(np.pi * min(fc[i], SR / 6) / SR)
        high = x[i] - low - damp * band
        band += f * high
        low += f * band
        y[i] = band
    return y


def env_adsr(n, a, d_curve):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    return e * np.exp(-np.maximum(0, t - a) / d_curve)


def noise(n):
    return rng.standard_normal(n)


# 1. Winter wind — 12 s loopable-ish bed
n = SR * 12
t = np.arange(n) / SR
gust = 0.55 + 0.25 * np.sin(2 * np.pi * 0.11 * t) + 0.2 * np.sin(2 * np.pi * 0.23 * t + 1.3)
chans = []
for ph in (0.0, 1.7):
    fc = 350 + 500 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t + ph)) * gust
    w = bandpass(noise(n), fc, q=2.5) * gust
    w += 0.25 * onepole_lp(noise(n), 180)
    chans.append(w)
fade = np.minimum(1, t / 1.5) * np.minimum(1, (12 - t) / 1.5)
write("sfx_wind.wav", np.array(chans) * fade)

# 2. Low impact — sub sine drop + filtered noise transient
n = int(SR * 2.5); t = np.arange(n) / SR
f = 58 * np.exp(-t * 1.2) + 32
sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_adsr(n, 0.004, 0.65)
thump = onepole_lp(noise(n), 900) * env_adsr(n, 0.001, 0.06) * 1.5
body = onepole_lp(noise(n), 220) * env_adsr(n, 0.01, 0.5) * 0.6
x = sub + thump + body
write("sfx_impact.wav", np.array([x, x * 0.97]))

# 3. Soft whoosh — 0.9 s band-pass sweep with stereo movement
n = int(SR * 0.9); t = np.arange(n) / SR
shape = np.sin(np.pi * np.clip(t / 0.9, 0, 1)) ** 2
fc = 300 + 2600 * np.sin(np.pi * t / 0.9) ** 1.5
w = bandpass(noise(n), fc, q=1.4) * shape
pan = t / 0.9
write("sfx_whoosh.wav", np.array([w * np.cos(pan * np.pi / 2), w * np.sin(pan * np.pi / 2)]))

# 4. Riser / reverse swell — 2.4 s rising noise + rising tonal cluster, exponential crescendo
n = int(SR * 2.4); t = np.arange(n) / SR
cres = (t / 2.4) ** 2.6
fc = 200 * (1 + 18 * (t / 2.4) ** 2)
r = bandpass(noise(n), fc, q=3) * cres
tone = sum(np.sin(2 * np.pi * np.cumsum(base * (1 + 0.5 * (t / 2.4) ** 2)) / SR) for base in (110, 165, 220, 330)) / 4
r = r + 0.35 * tone * cres
r[-int(SR * 0.02):] *= np.linspace(1, 0, int(SR * 0.02))
write("sfx_riser.wav", np.array([r, np.roll(r, 37)]))

# 5. Final boom — deep, long tail
n = int(SR * 5); t = np.arange(n) / SR
f = 48 * np.exp(-t * 0.6) + 28
sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_adsr(n, 0.005, 1.4)
tail = onepole_lp(noise(n), 140) * env_adsr(n, 0.02, 1.8) * 0.7
crack = onepole_lp(noise(n), 2500) * env_adsr(n, 0.001, 0.05) * 0.8
x = sub + tail + crack
write("sfx_boom.wav", np.array([x, np.roll(x, 53)]))

# 6. Gold shimmer — soft bell partials, slow decay
n = int(SR * 3); t = np.arange(n) / SR
x = np.zeros(n)
for k, (fq, amp, dl) in enumerate([(1568, 1, 0.0), (2093, 0.7, 0.07), (2637, 0.5, 0.14), (3136, 0.35, 0.21), (4186, 0.2, 0.28)]):
    sh = np.clip(t - dl, 0, None)
    x += amp * np.sin(2 * np.pi * fq * sh) * np.exp(-sh / 0.9) * (t >= dl) * np.minimum(1, sh / 0.01)
write("sfx_shimmer.wav", np.array([x, np.roll(x, 240)]))

# 7. Low rumble bed — 6 s
n = SR * 6; t = np.arange(n) / SR
x = onepole_lp(onepole_lp(noise(n), 70), 70)
x *= np.minimum(1, t / 2) * np.minimum(1, (6 - t) / 2)
write("sfx_rumble.wav", np.array([x, np.roll(x, 400)]))
print("sfx written to", out)
