#!/usr/bin/env python3
"""Новогодний ролик 9:16 из фото: python3 montage.py [папка_с_фото] [результат.mp4]

Берёт файлы 1.*, 2.* ... 6.* (jpg/png/webp). Нужны: ffmpeg, numpy, pillow.
"""
import multiprocessing as mp
import os, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

W, H, FPS, SR = 1080, 1920, 30, 44100
STARTS = [0.0, 1.9, 3.4, 5.3, 7.3, 9.6]   # когда появляется каждое фото, сек
TOTAL = 12.0
FADE = 0.2          # длина перехода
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


# Координаты ниже даны в пикселях исходных фото шириной 941 и подобраны под этот набор.
K = W / 941


def view(im, i, t):
    """Положение камеры для фото i в момент t."""
    if i == 1:      # телефон на фото 1 крупнее: начинаем с того же масштаба и отъезжаем
        e = 1 - smooth((t - STARTS[1] - FADE) / 1.1)
        return crop(im, -18 * K * e, 6.5 * K * e, W / (1 + .047 * e), H / (1 + .069 * e))
    if i == 4:      # наезд к лицу, чтобы оно совпало с крупным планом
        e = smooth((t - 8.5) / (STARTS[5] + FADE - 8.5)) ** 1.6
        z = 1 + 1.7 * e
        fx, fy = 462 * K, 885 * K
        sx, sy = fx + (500 * K - fx) * e, fy + (647 * K - fy) * e
        x = min(max(fx - sx / z, 0), W - W / z)
        y = min(max(fy - sy / z, 0), H - H / z)
        return crop(im, x, y, W / z, H / z)
    if i == 5:
        z = 1 + .05 * smooth((t - STARTS[5]) / (TOTAL - STARTS[5]))
        return crop(im, (W - W / z) / 2, (H - H / z) * .4, W / z, H / z)
    return im


def crop(im, x, y, w, h):
    pad = 40
    if x < 0:       # немного продлеваем серый фон слева
        arr = np.pad(np.asarray(im), ((0, 0), (pad, 0), (0, 0)), "reflect")
        return Image.fromarray(arr).resize((W, H), Image.BICUBIC, box=(x + pad, y, x + pad + w, y + h))
    if w == W and h == H:
        return im
    return im.resize((W, H), Image.BICUBIC, box=(x, y, x + w, y + h))


# Где мерцают огоньки (x0, y0, x1, y1). Лицо и руки сюда не входят, иначе кожа пойдёт пятнами.
RING = [(0, 0, 941, 62), (0, 62, 88, 1672), (790, 62, 941, 1672), (0, 1530, 370, 1672), (580, 1530, 941, 1672)]
LIGHT_ZONES = [
    [(0, 400, 130, 1672), (0, 1600, 300, 1672), (90, 20, 190, 100)],
    [(0, 1500, 670, 1672)],
    [(0, 1500, 735, 1672), (600, 20, 941, 420)],
    RING, RING,
    [(415, 1080, 585, 1215)],
]


def garland(im, zones):
    """Маска тёплых огоньков и фаза мерцания."""
    a = np.asarray(im).astype(np.float32)
    m = np.clip((a[..., 0] - 190) / 50, 0, 1) * np.clip((a[..., 0] - a[..., 2] - 45) / 60, 0, 1)
    m = np.asarray(Image.fromarray((m * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(9)), np.float32) / 255
    z = Image.new("L", (W, H))
    for q in zones:
        ImageDraw.Draw(z).rectangle([v * K for v in q], fill=255)
    m = m * np.asarray(z.filter(ImageFilter.GaussianBlur(10)), np.float32) / 255
    ph = np.random.default_rng(3).integers(0, 255, (24, 14), dtype=np.uint8)
    ph = np.asarray(Image.fromarray(ph).resize((W, H), Image.BICUBIC), np.float32) / 255 * 25
    return m[..., None], ph[..., None]


def twinkle(im, g, t):
    m, ph = g
    glow = m * (.5 + .5 * np.sin(t * 5 + ph)) * np.array([95, 62, 18], np.float32)
    return Image.fromarray(np.clip(np.asarray(im) + glow, 0, 255).astype("uint8"))


TEXT_DX = 2


def split_hat(im4, im5):
    """Отделяет летящую шапку на фото 4, строку под ней берёт с фото 5."""
    k = lambda *v: tuple(int(round(q * K)) for q in v)
    box = k(238, 402, 420, 512)
    hat = im4.crop(box)
    m = Image.new("L", hat.size)
    pts = [(12, 72), (20, 58), (44, 52), (62, 28), (92, 10), (132, 14), (166, 14), (170, 38),
           (150, 72), (112, 100), (90, 98), (66, 84), (44, 90), (22, 88)]
    ImageDraw.Draw(m).polygon([k(*p) for p in pts], fill=255)
    hat.putalpha(m.filter(ImageFilter.GaussianBlur(2.5)))
    # фон под шапкой: плавный переход цвета между её краями
    src = np.asarray(im4).astype(np.float32)
    x0, y0, x1, y1 = k(284, 408, 416, 492)
    x0b, yb = k(240, 440)
    out = src.copy()
    for ya, yz, xa in ((y0, yb, x0), (yb, y1, x0b)):
        left, right = src[ya:yz, xa - 4:xa].mean(1, keepdims=True), src[y0:yb, x1:x1 + 4].mean((0, 1))
        g = np.clip(np.linspace(0, 7, x1 - xa), 0, 1)[None, :, None]
        out[ya:yz, xa:x1] = left * (1 - g) + right * g
    # закрытый кусок строки берём с фото 5 (там она на 13 px выше)
    tx0, ty0, tx1, ty1 = k(249, 490, 358, 519)
    dx, dy = k(TEXT_DX, 13)
    t = np.asarray(im5).astype(np.float32)[ty0 - dy:ty1 - dy, tx0 + dx:tx1 + dx]
    paper = src[ty0:ty1, k(520)[0]:k(560)[0]].mean((0, 1))
    out[ty0:ty1, tx0:tx1] = np.clip(t * paper / np.percentile(t, 80, axis=(0, 1)), 0, 255)
    clean = Image.fromarray(out.astype("uint8"))
    return clean, hat


def put_hat(fr, hat, t):
    """Шапка взлетает из руки и летит к аватарке."""
    p = min(max((t - STARTS[3] - .15) / 1.75, 0), 1)
    p = 1 - (1 - p) ** 1.8
    q = lambda a, b, c: (1 - p) ** 2 * a + 2 * p * (1 - p) * b + p * p * c
    x, y = q(345, 390, 172), q(665, 250, 335)
    s = hat.rotate(-35 + 62 * p, Image.BICUBIC, expand=True)
    fr.paste(s, (int(x * K - s.width / 2), int(y * K - s.height / 2)), s)


def glow_sprite(r):
    y, x = np.mgrid[-r:r, -r:r] / r
    d = np.clip(1 - np.hypot(x, y), 0, 1)
    return (d ** 3)[..., None] * np.array([255, 205, 110], np.float32) + (d ** 9)[..., None] * 255


def add_glow(a, spr, x, y, v):
    r = spr.shape[0] // 2
    x, y = int(x), int(y)
    x0, y0, x1, y1 = max(x - r, 0), max(y - r, 0), min(x + r, W), min(y + r, H)
    if x1 > x0 and y1 > y0:
        a[y0:y1, x0:x1] += spr[y0 - y + r:y1 - y + r, x0 - x + r:x1 - x + r] * v


def spark(a, big, small, t, t0, dur, p0, p1, p2):
    """Огонёк со шлейфом по дуге p0-p1-p2 и вспышкой в конце."""
    for j in range(26):
        p = (t - t0) / dur - j * .022
        if not 0 <= p <= 1:
            continue
        e = smooth(p)
        x, y = ((1 - e) ** 2 * p0[c] + 2 * e * (1 - e) * p1[c] + e * e * p2[c] for c in (0, 1))
        add_glow(a, small if j else big, (x + 9 * np.sin(j * 2.4)) * K, (y + j * 1.5) * K, 1 if not j else .8 * (1 - j / 26))
    u = (t - t0 - dur) / .5
    if 0 <= u <= 1:
        add_glow(a, big, p2[0] * K, p2[1] * K, (1 - u) * .9)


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


def call(n):
    return frame(n)


def main():
    folder = Path(sys.argv[1] if len(sys.argv) > 1 else "photos")
    out = sys.argv[2] if len(sys.argv) > 2 else "video.mp4"
    imgs = load(folder)
    lights = [garland(im, z) for im, z in zip(imgs, LIGHT_ZONES)]
    imgs[3], hat = split_hat(imgs[3], imgs[4])
    big, small = glow_sprite(130), glow_sprite(34)

    def shot(i, t):
        im = twinkle(imgs[i], lights[i], t)
        if i == 3:
            put_hat(im, hat, t)
        return view(im, i, t)
    rng = np.random.default_rng(7)
    sprites = {r: flake(r) for r in (3, 5, 8, 12)}
    flakes = [(rng.uniform(0, W), rng.uniform(0, H + 200), int(rng.choice([3, 3, 5, 5, 8, 12])),
               rng.uniform(0, 6.28)) for _ in range(150)]
    global frame

    def _frame(n):
        t = n / FPS
        i = max(k for k, s in enumerate(STARTS) if t >= s)
        fr = shot(i, t)
        if i and t < STARTS[i] + FADE:
            fr = Image.blend(shot(i - 1, t), fr, smooth((t - STARTS[i]) / FADE))
        a = np.asarray(fr).astype(np.float32)
        spark(a, big, small, t, STARTS[1] - .55, .8, (250, 390), (620, 300), (820, 1000))
        spark(a, big, small, t, STARTS[4] + .1, .8, (205, 400), (560, 520), (470, 1005))
        a += 55 * max(0, 1 - abs(t - STARTS[5] - FADE / 2) / .3) * np.array([1, .8, .5], np.float32)
        fr = Image.fromarray(np.clip(a, 0, 255).astype("uint8"))
        if t > SNOW_FROM:
            shown = int(len(flakes) * smooth((t - SNOW_FROM) / 1.5))
            for x, y, r, p in flakes[:shown]:
                s = sprites[r]
                yy = (y + (t - SNOW_FROM) * (90 + r * 22)) % (H + 200) - 100
                xx = x + 25 * np.sin(t * 1.3 + p)
                fr.paste((255, 255, 255), (int(xx), int(yy)), s)
        return fr.tobytes()

    frame = _frame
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
        with mp.get_context("fork").Pool(min(os.cpu_count(), 8)) as pool:
            for data in pool.imap(call, range(int(TOTAL * FPS)), chunksize=4):
                ff.stdin.write(data)
        ff.stdin.close()
        if ff.wait():
            sys.exit("ffmpeg завершился с ошибкой")
    print("Готово:", out)


if __name__ == "__main__":
    main()
