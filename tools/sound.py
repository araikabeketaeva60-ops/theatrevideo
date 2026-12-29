"""Дауысты өңдеу + музыка мен дыбыс эффектілері. Барлық музыка мен эффект осында синтезделеді (бөгде сэмпл жоқ).
python sound.py src.mp4 out.wav"""
import sys, subprocess, io, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
from edl import *
SRC, OUT = sys.argv[1:3]
SR = 48000; N = TOTAL * SR // FPS; rng = np.random.default_rng(7)
T = lambda t: t2f(t) / FPS                       # бастапқы уақыт -> монтаж уақыты
db = lambda x: 10 ** (x / 20)
def filt(x, f, kind, o=2): return sosfiltfilt(butter(o, f, kind, fs=SR, output="sos"), x, axis=0)
# ---------- ДАУЫС: noise reduction, EQ, de-esser, compressor
AF = ("highpass=f=85,afftdn=nr=18:nf=-50:tn=1,agate=threshold=0.006:ratio=1.8:range=0.25:attack=6:release=180:knee=6,"
      "equalizer=f=170:t=q:w=1:g=1.5,equalizer=f=380:t=q:w=1.1:g=-2.5,equalizer=f=3000:t=q:w=1:g=2.2,"
      "equalizer=f=9500:t=h:w=4000:g=1.5,volume=14dB,deesser=i=0.35:m=0.5:f=0.5,"
      "acompressor=threshold=-21dB:ratio=2.6:attack=10:release=150:knee=6:makeup=2dB")
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-af", AF, "-ac", "1", "-ar", str(SR), "-c:a", "pcm_f32le", "-f", "wav", "-"], capture_output=True).stdout
v, _ = sf.read(io.BytesIO(raw))
voice = np.zeros(N); F = SR // FPS; X = int(.012 * SR)
for s in SEGS:                                   # әр қосылыста 12 мс кроссфейд
    a, n, o = s["src"] * F, s["n"] * F, s["out"] * F
    c = v[a:a + n + X].copy(); r = np.sin(np.linspace(0, np.pi / 2, X))
    c[:X] *= r; c[-X:] *= r[::-1]
    e = min(N, o + len(c)); voice[o:e] += c[:e - o]
meter = pyln.Meter(SR)
voice *= db(-15.5 - meter.integrated_loudness(voice))
# ---------- құралдар
def env(points):                                 # [(уақыт, дБ)...] автоматтандыру
    t, g = zip(*points); return db(np.interp(np.arange(N) / SR, t, g))
def add(bus, x, t, g=0., pan=0.):
    i = int(t * SR); x = x[:max(0, N - i)] * db(g)
    bus[i:i + len(x), 0] += x * np.cos((pan + 1) * np.pi / 4) * 1.414; bus[i:i + len(x), 1] += x * np.sin((pan + 1) * np.pi / 4) * 1.414
def tt(d): return np.arange(int(d * SR)) / SR
def verb(x, d=2.6, wet=.3, lp=4500):
    ir = rng.normal(0, 1, (int(d * SR), 2)) * np.exp(-6.9 * tt(d) / d)[:, None]
    ir = filt(filt(ir, lp, "low"), 180, "high"); ir /= np.sqrt((ir ** 2).sum(0))
    return x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def piano(m, vel=.6, d=4.5):                     # жұмсақ «felt» фортепиано: ангармоникалық обертондар
    f, t, y = hz(m), tt(d), 0
    B = 3e-4 * 2 ** ((m - 60) / 14)
    for k in range(1, 13):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 7000: break
        a = np.exp(-k * (1.02 - .42 * vel)) * (1 + .3 * np.sin(k * 2.1))
        tau = 2.6 * 2 ** (-(m - 60) / 20) / (1 + .28 * k)
        for det, w in ((-.35, .5), (.4, .5)):
            y = y + w * a * np.sin(2 * np.pi * (fk + det * .5) * t + rng.uniform(0, 6)) * (.7 * np.exp(-t / tau * 2.2) + .3 * np.exp(-t / tau * .6))
    h = sosfilt(butter(2, [90, 700], "band", fs=SR, output="sos"), rng.normal(0, 1, len(t))) * np.exp(-t / .018) * .10
    return (y + h) * np.minimum(1, t / .006) * np.minimum(1, (d - t) / .4) * vel
def pad(ms, d, a=1.2, r=1.2, lp=900):
    t = tt(d); x = np.zeros((len(t), 2))
    for m in ms:
        for c in (0, 1):
            for det in (-.10, .0, .12):
                f = hz(m + det * (1 if c else -1)); ph = rng.uniform(0, 6)
                x[:, c] += sum(np.sin(2 * np.pi * f * k * t + ph * k) / k ** 1.6 for k in range(1, 7))
    x = filt(x, lp, "low"); e = np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
    return x * (np.sin(e * np.pi / 2) ** 2)[:, None] / (len(ms) * 3)
def addst(bus, x, t, g=0.):
    i = int(t * SR); x = x[:max(0, N - i)]; bus[i:i + len(x)] += x * db(g)
end = N / SR
# ---------- 1. SUSPENSE (басынан «мынадай» сөзіне дейін)
stop, hit, turn = T(15.98), T(16.60), T(40.45)
sus = np.zeros((N, 2)); L = stop + .3
addst(sus, pad([26, 38, 45], L, 1.0, .25, 420), 0, 0)
sh = pad([74, 81, 76], L, 3, .25, 2600); sh *= (.55 + .45 * np.sin(2 * np.pi * .23 * tt(L)))[:len(sh), None]
addst(sus, sh, 0, -19)
rise = pad([50, 57, 62, 63], T(13.4) - T(10.6), 2.2, .5, 1800); addst(sus, rise, T(10.6), -9)   # «іштей бір күрсініп алады»
sus *= env([(0, -9), (.35, -4), (T(4.30), -2), (T(4.55), -15), (T(5.10), -14), (T(5.9), -3), (T(10), -2), (T(12.8), 2.5), (T(14.3), 0), (stop - .12, 1), (stop + .10, -70), (end, -70)])[:, None]
# ---------- 2. МҰҒАЛІМ ӨМІРІ: сирек, салмақты минор
mid = np.zeros((N, 2)); a0 = T(19.95); D = turn - a0
addst(mid, pad([38, 45, 53], D + .8, 1.5, 1.0, 520), a0, -5)
step = 1.35
for i, m in enumerate([62, 57, 65, 57, 64, 57, 62, 53, 60, 53, 62, 53, 58, 53, 57, 53]):
    if a0 + .6 + i * step < turn - .7: add(mid, piano(m, .34), a0 + .6 + i * step, -9, (-1) ** i * .25)
# ---------- 3. ЖЫЛЫ ФОРТЕПИАНО (бұрылыстан соңына дейін)
warm = np.zeros((N, 2)); bar = (end - turn) / 5
for b, (bass, ch, mel) in enumerate([(41, [57, 60, 64], 72), (40, [55, 60, 64], 71), (38, [57, 60, 65], 69), (34, [53, 58, 62], 74), (36, [55, 58, 65], 72)]):
    t0 = turn + b * bar
    add(warm, piano(bass, .5, 5), t0, -6)
    for j, m in enumerate(ch + [mel, ch[1], ch[2]]): add(warm, piano(m, .50 if m == mel else .36), t0 + .06 + j * bar / 6 + rng.normal(0, .007), -4 if m == mel else -7, (j - 2.5) * .12)
    addst(warm, pad([bass + 12] + ch, bar + 1.0, .9, .9, 800), t0, -9)
warm *= env([(0, 0), (end - .9, 0), (end - .02, -26), (end, -40)])[:, None]
# ---------- 4. ЭФФЕКТІЛЕР
fx = np.zeros((N, 2)); t = tt(2.6)
boom = np.sin(2 * np.pi * np.cumsum(38 + 44 * np.exp(-t / .07)) / SR) * np.exp(-t / .62) + .35 * np.sin(2 * np.pi * np.cumsum(76 + 60 * np.exp(-t / .05)) / SR) * np.exp(-t / .30)
boom += .12 * filt(rng.normal(0, 1, len(t)), 260, "low") * np.exp(-t / .25); boom *= np.minimum(1, t / .008)
add(fx, boom, hit - .03, -9)
bt = tt(1.7); bell = np.zeros(len(bt)); ring = 1.05   # мектеп қоңырауы: 15 Гц соққы
part = [(1180, 1, .5), (1905, .7, .35), (2790, .55, .25), (3620, .35, .18), (4700, .2, .12)]
for k in range(int(ring * 15)):
    i = int(k / 15 * SR); q = bt[:len(bt) - i]
    bell[i:] += sum(a * np.sin(2 * np.pi * f * q + k * f % 6) * np.exp(-q / d) for f, a, d in part) * (.85 + .15 * (k % 2))
bell *= np.minimum(1, bt / .02) * np.where(bt < ring, 1, np.exp(-(bt - ring) / .22)); bell = filt(bell / np.abs(bell).max(), 5200, "low")
add(fx, bell, T(20.24), -23, .3)
def ding(): 
    q = tt(.9); y = np.zeros(len(q))
    for f, o in ((hz(81), 0), (hz(88), .085)):
        i = int(o * SR); r = q[:len(q) - i]; y[i:] += (np.sin(2 * np.pi * f * r) + .25 * np.sin(4 * np.pi * f * r) + .08 * np.sin(2 * np.pi * f * 3.01 * r)) * np.exp(-r / .16) * np.minimum(1, r / .003)
    return y
for tm, g in ((34.62, -19), (35.62, -22), (36.95, -25), (37.50, -27), (38.05, -29)): add(fx, ding(), T(tm), g, .35)
air = np.cumsum(rng.normal(0, 1, (N, 2)), 0); air = filt(filt(air, 60, "high"), 1500, "low"); air /= air.std()
# ---------- МИКС
music = np.zeros((N, 2)); e = np.sqrt(np.maximum(filt(voice ** 2, 4, "low"), 0)); duck = db(-6 * np.clip(e / .08, 0, 1))[:, None]
for bus, target in ((sus, -24), (mid, -26), (warm, -23)):
    x = verb(bus); act = x[np.abs(x).max(1) > 1e-3]; music += x * db(target - meter.integrated_loudness(act))
mix = voice[:, None] + music * duck + verb(fx, 1.8, .18) + air * db(-62)
g = db(-14 - meter.integrated_loudness(mix)); mix *= g
sf.write("/dev/shm/m.wav", mix, SR, subtype="FLOAT")
subprocess.run(f"ffmpeg -v error -y -i /dev/shm/m.wav -af aresample=192000,alimiter=limit=0.84:attack=4:release=60:level=false,aresample=48000 -c:a pcm_s24le {OUT}", shell=True, check=True)
m, _ = sf.read(OUT); vo = voice * g; mu = (music * duck) * g
print("LUFS", round(meter.integrated_loudness(m), 2), "peak dB", round(20 * np.log10(np.abs(m).max()), 2), "voice-only", round(meter.integrated_loudness(vo), 1), "len", len(m) / SR)
rm = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
for i in range(0, int(end)): s = slice(i * SR, (i + 1) * SR); print(i, "voice %.0f music %.0f fx %.0f" % (rm(vo[s]), rm(mu[s]), rm(fx[s] * g)), end=" | ")
