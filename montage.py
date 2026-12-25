#!/usr/bin/env python3
"""Новогодний ролик 9:16 из фото: python3 montage.py [папка_с_фото] [результат.mp4]

Берёт файлы 1.*, 2.* ... 6.* (jpg/png/webp). Нужны: ffmpeg, numpy, pillow.
"""
import subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

W, H, FPS, SR = 1080, 1920, 30, 44100
STARTS = [0.0, 2.0, 3.5, 5.5, 7.5, 9.8]   # когда появляется каждое фото, сек
TOTAL = 12.0
FADE = 0.3          # длина перехода
SNOW_FROM = 7.0     # когда начинается снег


def smooth(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def load(folder):
    out = []
    for i in range(1, len(STARTS) + 1):
        found = [p for p in sorted(folder.glob(f"{i}.*"))
                 if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}]
        if not found:
            sys.exit(f"Нет фото {i} в папке {folder}")
        im = ImageOps.exif_transpose(Image.open(found[0])).convert("RGB")
        out.append(ImageOps.fit(im, (W, H), Image.LANCZOS))
    return out


def zoom_at(i, t):
    """Фото 1-4 стоят на месте, на 5 камера наезжает, 6 мягко продолжает наезд."""
    if i == 4:
        return 1 + 0.45 * smooth((t - 8.3) / (STARTS[5] + FADE - 8.3))
    if i == 5:
        return 1 + 0.07 * smooth((t - STARTS[5]) / (TOTAL - STARTS[5]))
    return 1.0


def zoomed(im, z):
    if z <= 1.0001:
        return im
    w, h = W / z, H / z
    x, y = (W - w) / 2, (H - h) * 0.5
    return im.resize((W, H), Image.BICUBIC, box=(x, y, x + w, y + h))


def flake(r):
    s = r * 6
    im = Image.new("L", (s, s))
    ImageDraw.Draw(im).ellipse((s/2 - r, s/2 - r, s/2 + r, s/2 + r), fill=230)
    return im.filter(ImageFilter.GaussianBlur(r * 0.5))


def make_audio(path):
    n = int(TOTAL * SR)
    a = np.zeros(n)
    rng = np.random.default_rng(1)

    def add(t0, s):
        k = int(t0 * SR)
        s = s[:max(0, n - k)]
        a[k:k + len(s)] += s

    def bell(f, d, v):
        t = np.arange(int(d * SR)) / SR
        return v * np.exp(-4 * t / d) * (np.sin(2*np.pi*f*t) + .4*np.sin(2*np.pi*2.76*f*t)*np.exp(-6*t)
                                         + .25*np.sin(2*np.pi*2*f*t)) * np.minimum(t / .004, 1)

    # собственная простая мелодия, без чужих авторских прав
    chords = [(60, 64, 67, 72), (57, 60, 64, 69), (53, 57, 60, 65), (55, 59, 62, 67)]
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    for b in range(6):
        c = chords[b % 4] if b < 5 else chords[0]
        t = np.arange(int(2.2 * SR)) / SR
        env = np.sin(np.pi * np.minimum(t / 2.2, 1)) ** .7
        add(b * 2, sum(np.sin(2*np.pi*hz(m - 12)*t) for m in c) * env * .035)
        for k, j in enumerate([0, 2, 3, 2, 1, 2, 3, 1]):
            add(b * 2 + k * .25, bell(hz(c[j] + 12), 1.1, .10))
    for t0 in STARTS[1:]:                       # «вжух» на переходах
        m = int(.45 * SR)
        s = np.convolve(rng.normal(size=m), np.ones(12) / 12, "same")
        add(t0 - .1, s * np.sin(np.pi * np.arange(m) / m) ** 2 * .22)
    for k in range(10):                         # волшебный перезвон
        add(STARTS[4] + k * .06, bell(hz(84 + [0, 2, 4, 7, 9][k % 5] + 12 * (k // 5)), .9, .05))
    a[-int(.8 * SR):] *= np.linspace(1, 0, int(.8 * SR))
    a *= .8 / np.abs(a).max()
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((a * 32767).astype("<i2").tobytes())


def main():
    folder = Path(sys.argv[1] if len(sys.argv) > 1 else "photos")
    out = sys.argv[2] if len(sys.argv) > 2 else "video.mp4"
    imgs = load(folder)
    rng = np.random.default_rng(7)
    sprites = {r: flake(r) for r in (3, 5, 8, 12)}
    flakes = [(rng.uniform(0, W), rng.uniform(0, H + 200), int(rng.choice([3, 3, 5, 5, 8, 12])),
               rng.uniform(0, 6.28)) for _ in range(150)]
    with tempfile.TemporaryDirectory() as d:
        wav = Path(d) / "a.wav"
        make_audio(wav)
        ff = subprocess.Popen(
            ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
             "-r", str(FPS), "-i", "-", "-i", str(wav), "-vf", "scale=out_color_matrix=bt709:out_range=tv",
             "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p",
             "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
             "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", str(TOTAL), out],
            stdin=subprocess.PIPE)
        for n in range(int(TOTAL * FPS)):
            t = n / FPS
            i = max(k for k, s in enumerate(STARTS) if t >= s)
            fr = zoomed(imgs[i], zoom_at(i, t))
            if i and t < STARTS[i] + FADE:
                prev = zoomed(imgs[i - 1], zoom_at(i - 1, t))
                fr = Image.blend(prev, fr, smooth((t - STARTS[i]) / FADE))
            fr = fr.copy()
            if t > SNOW_FROM:
                shown = int(len(flakes) * smooth((t - SNOW_FROM) / 1.5))
                for x, y, r, p in flakes[:shown]:
                    s = sprites[r]
                    yy = (y + (t - SNOW_FROM) * (90 + r * 22)) % (H + 200) - 100
                    xx = x + 25 * np.sin(t * 1.3 + p)
                    fr.paste((255, 255, 255), (int(xx), int(yy)), s)
            ff.stdin.write(fr.tobytes())
        ff.stdin.close()
        if ff.wait():
            sys.exit("ffmpeg завершился с ошибкой")
    print("Готово:", out)


if __name__ == "__main__":
    main()
