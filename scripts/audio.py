"""Build voice, music and foley stems. The score is original; piano = Salamander Grand (CC BY 3.0)."""
import json, subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt, sosfiltfilt

SR = 48000
T = json.load(open("src/timeline.json"))
FPS = T["fps"]
N = int(T["duration"] / FPS * SR)
rng = np.random.default_rng(2027)

def load(path, af=None, ch=1):
    cmd = ["ffmpeg", "-v", "error", "-i", path] + (["-af", af] if af else []) + ["-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"]
    x = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).astype(float)
    return x.reshape(-1, ch) if ch > 1 else x

def filt(x, f, kind): return sosfilt(butter(2, f, kind, fs=SR, output="sos"), x, axis=0)
def db(v): return 10 ** (v / 20)
def fade(x, a, b):
    x = x.copy(); a, b = int(a * SR), int(b * SR)
    if a: x[:a] = (x[:a].T * np.linspace(0, 1, a)).T
    if b: x[-b:] = (x[-b:].T * np.linspace(1, 0, b)).T
    return x
def add(bus, x, at, gain=1.0):
    i = int(at * SR); n = min(len(x), len(bus) - i)
    if n > 0: bus[i:i + n] += (x[:n] if x.ndim == bus.ndim else np.repeat(x[:n, None], 2, 1)) * gain
def save(name, x):
    print(name, "peak %.1f dB" % (20 * np.log10(np.abs(x).max() + 1e-9)))
    wavfile.write(f"public/audio/{name}.wav", SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))

# --- Voice: gentle clean-up only, the timbre stays the author's own ---
raw = load("assets/source/author.mp4")
clean = load("assets/source/author.mp4",
    "highpass=f=75,afftdn=nr=8:nf=-58,equalizer=f=280:t=q:w=1.1:g=-1.5,equalizer=f=3600:t=q:w=0.9:g=1.5,"
    "acompressor=threshold=-30dB:ratio=2.4:attack=12:release=160:makeup=1")
voice = np.zeros(N)
for v in T["voice"]:
    add(voice, fade(clean[int(v["src"] * SR):int(v["end"] * SR)], .02, .05), v["at"] / FPS)
rms = np.sqrt(np.mean(voice[np.abs(voice) > 0.02 * np.abs(voice).max()] ** 2))
voice *= db(-19) / rms
lim = db(-3); voice = np.where(np.abs(voice) > lim * .7, np.sign(voice) * (lim * .7 + lim * .3 * np.tanh((np.abs(voice) - lim * .7) / (lim * .3))), voice)
save("voice", voice)

# --- Music ---
NAMES = {"C": 0, "D#": 3, "F#": 6, "A": 9}
cache = {}
def piano(m, vel, length):
    best = min(((abs(12 * (o + 1) + s - m), n, o) for n, s in NAMES.items() for o in range(1, 8)))
    _, n, o = best
    key = f"assets/piano/{n}{o}v5.ogg"
    if key not in cache: cache[key] = load(key, ch=2)
    ratio = 2 ** ((m - (12 * (o + 1) + NAMES[n])) / 12)
    src = cache[key]; count = min(int(length * SR), int(len(src) / ratio) - 2)
    pos = np.arange(count) * ratio
    x = np.stack([np.interp(pos, np.arange(len(src)), src[:, c]) for c in (0, 1)], 1)
    return fade(x, 0, min(.6, length / 3)) * vel

def strings(midis, length, gain):
    t = np.arange(int(length * SR)) / SR; out = np.zeros((len(t), 2))
    for m in midis:
        f = 440 * 2 ** ((m - 69) / 12)
        for d, pan in ((-.0035, .2), (-.001, .65), (.0012, .35), (.0038, .8)):
            ph = 2 * np.pi * (f * (1 + d) * t + .0012 * f * np.sin(2 * np.pi * (4.6 + d * 90) * t) / 4.6 / 6.28 + rng.random())
            s = sum(np.sin(k * ph) / k ** 1.7 for k in range(1, 8))
            out += s[:, None] * np.array([1 - pan, pan])
    return fade(filt(out, 1900, "low"), length * .42, length * .42) * gain / len(midis)

dry, pad = np.zeros((N, 2)), np.zeros((N, 2))
E = .625  # eighth note; the sections follow the edit, not a click
def phrase(at, bass, notes, vel, step=E, ring=3.6):
    for b in bass: add(dry, piano(b, vel * .9, ring + 1), at)
    for i, m in enumerate(notes):
        if m: add(dry, piano(m, vel * (1 if i % 2 == 0 else .82) * rng.uniform(.94, 1.04), ring), at + i * step + rng.uniform(0, .012))
f = lambda frame: frame / FPS
# D major. Motif A–D–E–F# opens the film, returns whole at the end.
phrase(0, [38, 50], [69, None, 74, 76, 78], .62)
phrase(f(104), [35, 47], [66, 71, 73, 74], .6);            phrase(f(104) + 4 * E, [43], [71, 74, 78, 76], .62)
phrase(f(253), [43, 55], [71, None, 74, None], .58, .65);  phrase(f(253) + 2.6, [42], [69, None, 74, 76], .58, .65)
phrase(f(408), [40, 52], [67, 71, 74, 78], .66, .55);      phrase(f(466), [45, 52], [69, 74, 76, 81], .72, .5)
phrase(f(466) + 2.02, [43, 50, 55], [78, 83, 81, 78, 76], .95, .4, 2.6)   # "рақмет"
phrase(f(642) + .1, [38, 50], [69, None, 74, 76, 78], .6)
add(pad, strings([50, 57], 4.2, .05), 0)
add(pad, strings([47, 54, 62], 3.6, .07), f(104)); add(pad, strings([43, 55, 62], 3.4, .08), f(104) + 2.2)
add(pad, strings([43, 59, 62], 3.6, .09), f(253)); add(pad, strings([42, 57, 62], 3.6, .10), f(253) + 2.3)
add(pad, strings([40, 55, 59, 66], 3.4, .15), f(408)); add(pad, strings([45, 57, 62, 64], 3.0, .19), f(466) - .3)
add(pad, strings([43, 59, 62, 66, 74], 3.3, .27), f(466) + 1.2)
add(pad, strings([50, 57, 66], 4.6, .09), f(642) - .6)
n = int(2.6 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 2.6)[:, None]
ir = filt(filt(ir, 3200, "low"), 220, "high"); ir /= np.sqrt((ir ** 2).sum(0))
dry = filt(dry, 6500, "low")
dry /= np.abs(dry).max(); pad = pad / np.abs(pad).max() * .42
mix = dry + pad
music = mix + .34 * np.stack([fftconvolve(mix[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
# Breath of silence before "Ал сіз ше?" (spoken at frame ~612), held through the question.
t = np.arange(N) / SR
music *= np.interp(t, [0, 19.55, 20.25, 21.3, 21.42, 24.55, 25.16], [1, 1, .0, .0, 1, 1, .12])[:, None]
print('voice rms', 20*np.log10(rms*0+np.sqrt(np.mean(voice[np.abs(voice)>1e-3]**2))), 'music rms', 20*np.log10(np.sqrt(np.mean((music/np.abs(music).max()*db(-4))**2))))
save("music", music / np.abs(music).max() * db(-4))

# --- Foley: real page sounds from the author's own notebook, plus pencil and a soft low accent ---
fol = np.zeros((N, 2))
def page(a, b, at, g):
    x = filt(raw[int(a * SR):int(b * SR)], 250, "high"); add(fol, fade(x / np.abs(x).max(), .04, .15), at, g)
page(1.42, 2.75, .02, .42)
page(9.18, 9.95, f(253) + .45, .22)
t = np.arange(int(1.45 * SR)) / SR; scratch = filt(filt(rng.standard_normal(len(t)), 1800, "high"), 6000, "low")
env = np.zeros(len(t))
for a, d in ((.02, .16), (.24, .1), (.4, .2), (.68, .12), (.86, .2), (1.14, .22)):
    m = (t > a) & (t < a + d); env[m] = np.sin(np.pi * (t[m] - a) / d) ** .7 * rng.uniform(.7, 1)
add(fol, scratch * env, f(108), .035)
def low(at, g):
    t = np.arange(int(1.6 * SR)) / SR
    add(fol, np.sin(2 * np.pi * (52 * t + 6 * (1 - np.exp(-t * 9)) / 9)) * np.exp(-t * 3.2) * np.minimum(1, t / .02), at, g)
low(0, .12); low(f(82), .22); low(f(106), .15); low(f(255), .11); low(f(410), .18)
room = filt(filt(rng.standard_normal((N, 2)), 900, "low"), 120, "high"); fol += room / np.abs(room).max() * db(-44)
save("foley", fol)
