"""Mix the soundtrack: the students' own voices (from the source clips) over the score.

Voices are levelled, lightly cleaned and faded at the edges; the music is ducked
under every voice and follows the dynamic plan in timeline.json["musicGain"].
Writes build/audio.wav (48 kHz stereo).
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
ROOT = sys.argv[1] if len(sys.argv) > 1 else "."
SRC = os.environ.get("SRC_DIR", "../footage")
tl = json.load(open(f"{ROOT}/src/timeline.json"))
DUR = tl["durationSec"]
N = int(DUR * SR)
os.makedirs(f"{ROOT}/build/cache", exist_ok=True)


def src_audio(name):
    cache = f"{ROOT}/build/cache/{name}.wav"
    if not os.path.exists(cache):
        path = next(os.path.join(SRC, f) for f in os.listdir(SRC) if name in f)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), cache], check=True)
    a, _ = sf.read(cache, dtype="float32")
    return a


def bandpass(x):
    x = sosfilt(butter(2, 85, "high", fs=SR, output="sos"), x)
    return sosfilt(butter(2, 11000, "low", fs=SR, output="sos"), x)


def compress(x, thr=0.12, ratio=3.0):
    env = np.abs(x)
    a = np.exp(-1 / (0.01 * SR))
    # simple peak follower
    from scipy.signal import lfilter
    env = lfilter([1 - a], [1, -a], env)
    gain = np.where(env > thr, (thr + (env - thr) / ratio) / np.maximum(env, 1e-9), 1.0)
    return x * gain


voice = np.zeros(N, np.float32)
vmask = np.zeros(N, np.float32)
TARGET_RMS = 0.085
for v in tl["audio"]:
    a = src_audio(v["src"])
    i0, i1 = int(v["in"] * SR), int((v["in"] + v["dur"]) * SR)
    seg = bandpass(a[i0:i1].astype(np.float64))
    # level by speech RMS (ignore quiet frames)
    fr = seg[: len(seg) // 480 * 480].reshape(-1, 480)
    r = np.sqrt((fr ** 2).mean(axis=1))
    loud = r[r > np.percentile(r, 60)]
    rms = np.sqrt((loud ** 2).mean()) if len(loud) else 1e-3
    seg = seg * (TARGET_RMS / max(rms, 1e-4)) * v.get("gain", 1.0)
    seg = compress(seg)
    fi, fo = int(v.get("fadeIn", 0.03) * SR), int(v.get("fadeOut", 0.06) * SR)
    env = np.ones(len(seg))
    if fi: env[:fi] = np.linspace(0, 1, fi)
    if fo: env[-fo:] = np.minimum(env[-fo:], np.linspace(1, 0, fo))
    seg *= env
    s0 = int(v["start"] * SR)
    seg = seg[: N - s0]
    voice[s0:s0 + len(seg)] += seg.astype(np.float32)
    vmask[s0:s0 + len(seg)] = np.maximum(vmask[s0:s0 + len(seg)], env[: len(seg)] * v.get("duck", 1.0))

music, msr = sf.read(f"{ROOT}/public/music.wav", dtype="float32")
assert msr == SR
music = music[:N].T
if music.shape[1] < N:
    music = np.pad(music, ((0, 0), (0, N - music.shape[1])))

# dynamic plan: list of [time, dB] points, linear in dB
pts = np.array(tl["musicGain"], dtype=np.float64)
t = np.arange(N) / SR
gdb = np.interp(t, pts[:, 0], pts[:, 1])
# ducking under voices, smoothed
k = int(0.12 * SR)
duck = np.convolve(vmask, np.ones(k) / k, mode="same")
gdb -= duck * tl.get("duckDb", 9.0)
music *= (10 ** (gdb / 20)).astype(np.float32)

mix = music + voice[None, :] * 0.95
peak = np.abs(mix).max()
mix = np.tanh(mix / peak * 1.25) / np.tanh(1.25) * 0.9
sf.write(f"{ROOT}/build/audio_raw.wav", mix.T, SR, subtype="PCM_24")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{ROOT}/build/audio_raw.wav",
                "-af", "loudnorm=I=-14:TP=-1.0:LRA=11", "-ar", str(SR), f"{ROOT}/build/audio.wav"], check=True)
print("audio mixed")
