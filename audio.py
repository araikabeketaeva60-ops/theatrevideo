"""Собственная мелодия и звуки, без чужих авторских прав."""
import wave
import numpy as np

SR = 44100


def make_audio(path, total, ev):
    n = int(total * SR)
    a = np.zeros(n)
    rng = np.random.default_rng(1)

    def add(t0, s):
        k = int(t0 * SR)
        s = s[:max(0, n - k)]
        a[k:k + len(s)] += s

    hz = lambda m: 440 * 2 ** ((m - 69) / 12)

    def bell(f, d, v):
        t = np.arange(int(d * SR)) / SR
        return v * np.exp(-4 * t / d) * np.minimum(t / .004, 1) * (
            np.sin(2*np.pi*f*t) + .4*np.sin(2*np.pi*2.76*f*t)*np.exp(-6*t) + .25*np.sin(4*np.pi*f*t))

    chords = [(60, 64, 67, 72), (57, 60, 64, 69), (53, 57, 60, 65), (55, 59, 62, 67)]
    bars = int(np.ceil(total / 2))
    for b in range(bars):
        c = chords[b % 4] if b < bars - 1 else chords[0]
        t = np.arange(int(2.2 * SR)) / SR
        env = np.sin(np.pi * np.minimum(t / 2.2, 1)) ** .7
        add(b * 2, sum(np.sin(2*np.pi*hz(m - 12)*t) for m in c) * env * .03)
        for k, j in enumerate([0, 2, 3, 2, 1, 2, 3, 1]):
            add(b * 2 + k * .25, bell(hz(c[j] + 12), 1.1, .085))
    for t0 in ev["jump"]:                       # «прыг» - тон вверх
        t = np.arange(int(.28 * SR)) / SR
        add(t0, .22 * np.sin(2*np.pi*(260*t + 1100*t*t)) * np.exp(-7*t) * np.minimum(t/.01, 1))
    for t0 in ev["land"]:                       # мягкий удар
        t = np.arange(int(.3 * SR)) / SR
        add(t0, .4 * np.sin(2*np.pi*(95*t - 90*t*t)) * np.exp(-14*t) * np.minimum(t/.003, 1))
    for t0 in ev["whoosh"]:
        m = int(.5 * SR)
        add(t0, np.convolve(rng.normal(size=m), np.ones(12)/12, "same") * np.sin(np.pi*np.arange(m)/m)**2 * .22)
    for t0 in ev["chime"]:
        for k in range(9):
            add(t0 + k * .055, bell(hz(84 + [0, 2, 4, 7, 9][k % 5] + 12 * (k // 5)), .8, .04))
    a[-int(SR):] *= np.linspace(1, 0, int(SR))
    a *= .8 / np.abs(a).max()
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((a * 32767).astype("<i2").tobytes())
