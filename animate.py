#!/usr/bin/env python3
"""Шаг 2: ролик, где фигура выпрыгивает из аватарки и всё движется.

python3 animate.py [результат.mp4]          полный ролик
python3 animate.py --still 1.5 2.0 out.jpg  отдельные кадры для проверки
Координаты в пикселях исходных фото (ширина 941).
"""
import multiprocessing as mp
import os, subprocess, sys, tempfile
from math import cos, pi, sin
from pathlib import Path
import cv2
import numpy as np
from audio import make_audio

W, H, FPS, TOTAL = 1080, 1920, 30, 14.0
K = W / 941
D = Path("photos/cut")
FLOOR = 1606

# события, сек
JUMP, LAND = 1.45, 2.45
HOP_R, HOP_L, HOP_C = 3.0, 4.55, 6.1      # начало прыжков вправо, влево, в центр (по 0.5 с)
HOP = .5
THROW, HAT_ON = 6.95, 7.9
SPARK, CATCH = 8.2, 9.0
SNOW, PUSH, CLOSE = 8.4, 9.7, 11.0


def clamp(x): return min(max(x, 0.), 1.)
def smooth(x): x = clamp(x); return x * x * (3 - 2 * x)
def lerp(a, b, p): return a + (b - a) * p
def after(t, t0, f=9, d=5): return 0 if t < t0 else np.exp(-d * (t - t0)) * sin(f * (t - t0))


def read(n):
    a = cv2.imread(str(D / n), -1).astype(np.float32) / 255
    a[..., :3] *= a[..., 3:]            # предумноженная альфа
    return a


class Fig:
    """Вырезанная фигура: anchor - точка опоры, bends - гибкие части (pivot, вес)."""
    def __init__(self, name, origin, anchor, scale, bends):
        a = cv2.copyMakeBorder(read(name), 70, 70, 70, 70, cv2.BORDER_CONSTANT)
        self.a, self.o = a, (origin[0] - 70, origin[1] - 70)
        h, w = a.shape[:2]
        y, x = np.mgrid[0:h, 0:w].astype(np.float32)
        self.x, self.y = x + self.o[0], y + self.o[1]
        self.anchor, self.scale = anchor, scale
        self.bends = [(p, np.clip(f(self.x, self.y), 0, 1).astype(np.float32)) for p, f in bends]

    def draw(self, dst, x, y, s=1, sx=1, sy=1, rot=0, ang=(), sway=0, cam=None):
        mx, my = self.x.copy(), self.y.copy()
        for ((px, py), w), deg in zip(self.bends, ang):
            r = np.deg2rad(deg) * w
            c, n = np.cos(r), np.sin(r)
            dx, dy = mx - px, my - py
            mx, my = px + c * dx + n * dy, py - n * dx + c * dy
        if sway:
            u = np.clip((self.anchor[1] - self.y) / 800, 0, 1.3)
            mx = mx - sway * u * u
        src = cv2.remap(self.a, (mx - self.o[0]).astype(np.float32), (my - self.o[1]).astype(np.float32),
                        cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
        s *= self.scale
        r = np.deg2rad(rot)
        A = np.array([[cos(r), -sin(r)], [sin(r), cos(r)]]) @ np.diag([s * sx, s * sy])
        ax, ay = self.anchor[0] - self.o[0], self.anchor[1] - self.o[1]
        M = np.array([[*A[0], x - A[0] @ (ax, ay)], [*A[1], y - A[1] @ (ax, ay)], [0, 0, 1]])
        paste(dst, src, (cam @ M)[:2])


def paste(dst, src, M):
    """Накладывает предумноженную картинку, считая только нужную область."""
    h, w = src.shape[:2]
    c = M @ np.array([[0, w, 0, w], [0, 0, h, h], [1, 1, 1, 1.]])
    x0, y0 = np.maximum(np.floor(c.min(1)).astype(int) - 1, 0)
    x1, y1 = np.ceil(c.max(1)).astype(int) + 1
    x1, y1 = min(x1, dst.shape[1]), min(y1, dst.shape[0])
    if x1 <= x0 or y1 <= y0:
        return
    N = M.copy(); N[0, 2] -= x0; N[1, 2] -= y0
    det = abs(np.linalg.det(N[:, :2]))
    if det < .25:                       # сглаживание при сильном уменьшении
        src = cv2.GaussianBlur(src, (0, 0), .5 / max(det ** .5, .12))
    q = cv2.warpAffine(src, N, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR)
    z = dst[y0:y1, x0:x1]
    z[:] = z * (1 - q[..., 3:]) + q[..., :3]


def ss(e0, e1): return lambda v: (lambda u: u * u * (3 - 2 * u))(np.clip((v - e0) / (e1 - e0), 0, 1))


def dot(r, col, core=1.):
    y, x = np.mgrid[-r:r, -r:r] / r
    d = np.clip(1 - np.hypot(x, y), 0, 1)
    return ((d ** 3)[..., None] * np.array(col, np.float32) + core * (d ** 9)[..., None]).astype(np.float32)


def glow(a, spr, x, y, v=1.):
    r = spr.shape[0] // 2
    x, y = int(x), int(y)
    x0, y0, x1, y1 = max(x - r, 0), max(y - r, 0), min(x + r, W), min(y + r, H)
    if x1 > x0 and y1 > y0:
        a[y0:y1, x0:x1] += spr[y0 - y + r:y1 - y + r, x0 - x + r:x1 - x + r] * v


def soft(a, x, y, r, col, v):
    glow_a = np.clip(1 - DISC[int(r)], 0, 1)
    k = int(r); x, y = int(x), int(y)
    x0, y0, x1, y1 = max(x - k, 0), max(y - k, 0), min(x + k, W), min(y + k, H)
    if x1 > x0 and y1 > y0:
        m = (1 - glow_a[y0 - y + k:y1 - y + k, x0 - x + k:x1 - x + k])[..., None] * v
        z = a[y0:y1, x0:x1]
        z[:] = z * (1 - m) + np.array(col, np.float32) * m


class _Disc(dict):
    def __missing__(self, r):
        y, x = np.mgrid[-r:r, -r:r] / r
        self[r] = ((np.clip(1 - np.hypot(x, y), 0, 1)) ** .8).astype(np.float32)
        return self[r]


DISC = _Disc()


def setup():
    global plate, figs, hat, pile, disc, photo, path, bulbs, circles, flakes, caps, G, bg6, badge
    plate = cv2.imread(str(D / "plate.png")).astype(np.float32) / 255
    y, x = np.mgrid[0:plate.shape[0], 0:plate.shape[1]].astype(np.float32)
    paper = lambda q: np.median(q.reshape(-1, 3), 0)

    # аватарка с облачком - отдельный слой, под ней чистая бумага
    x0, y0, x1, y1 = 122, 240, 296, 446
    reg = plate[y0:y1, x0:x1].copy()
    yy, xx = y[y0:y1, x0:x1], x[y0:y1, x0:x1]
    m = np.maximum(np.clip(68.5 - np.hypot(xx - 204, yy - 370), 0, 1), np.clip(22 - np.hypot(xx - 260, yy - 416), 0, 1))
    box = (xx > 134) & (xx < 262) & (yy > 251) & (yy < 322)
    m = np.maximum(m, box.astype(np.float32))[..., None]
    photo = np.dstack([reg * m, m]).astype(np.float32), (x0, y0)
    side = plate[y0:y1, 284:294].mean(1, keepdims=True)
    plate[y0:y1, x0:x1 - 8] = side

    s = 240                                 # тёмный круг, в котором она сидит
    q, p = np.mgrid[-s:s, -s:s] / (s / 80)
    r = np.hypot(p, q)
    a = np.clip(78 - r, 0, 1); inn = np.clip(69 - r, 0, 1)[..., None]
    col = np.array([.93, .94, .96]) * (1 - inn) + np.array([.30, .10, .06]) * (1.25 - r[..., None] / 120) * inn
    disc = np.dstack([col * a[..., None], a]).astype(np.float32)

    # кружки актуального подпрыгивают
    circles = []
    for cx, cy in ((185, 894), (314, 893), (444, 893), (574, 893), (702, 892)):
        c = plate[cy - 56:cy + 56, cx - 56:cx + 56].copy()
        rr = np.hypot(*(np.mgrid[-56:56, -56:56]))
        a = np.clip(53 - rr, 0, 1)[..., None]
        bgc = plate[cy - 70:cy - 60, cx - 20:cx + 20].mean((0, 1))
        b = np.clip(55 - rr, 0, 1)[..., None]
        plate[cy - 56:cy + 56, cx - 56:cx + 56] = c * (1 - b) + bgc * b
        circles.append((np.dstack([c * a, a]).astype(np.float32), cx, cy))

    up = lambda e0, e1: lambda X, Y: ss(e0, e1)(-Y)     # вес растёт вверх
    figs = {
        1: Fig("p1.png", (75, 205), (250, 440), 1, [
            ((250, 478), lambda X, Y: ss(480, 560)(Y)),
            ((160, 283), lambda X, Y: ss(-172, -150)(-X) * ss(276, 296)(Y)),
            ((255, 300), up(-318, -285))]),
        2: Fig("p2.png", (640, 770), (770, 1586), 1, [((812, 905), up(-918, -880))]),
        3: Fig("p3.png", (690, 420), (842, 1548), .84, [
            ((850, 640), up(-650, -560)), ((880, 700), lambda X, Y: ss(700, 800)(Y) * ss(870, 900)(X) * ss(-900, -850)(-Y))]),
        4: Fig("p4.png", (290, 670), (470, 1608), 1, [
            ((398, 925), lambda X, Y: ss(-945, -850)(-Y) * ss(-440, -412)(-X)),
            ((545, 1070), lambda X, Y: ss(530, 565)(X) * ss(1050, 1120)(Y) * ss(-1260, -1230)(-Y)),
            ((497, 945), lambda X, Y: ss(-945, -905)(-Y) * ss(440, 462)(X))]),
        5: Fig("p5.png", (340, 810), (462, 1614), 1, [((462, 945), up(-950, -915))]),
    }
    hat = read("hat.png")
    pile = cv2.imread(str(D / "pile.png")).astype(np.float32) / 255
    h, w = pile.shape[:2]                   # растушёвка, чтобы не было видно краёв
    q, p = np.mgrid[0:h, 0:w].astype(np.float32)
    e = np.hypot((p - 82) / 92, (q - 68) / 66)
    pile *= (1 - ss(.72, 1.0)(e))[..., None]

    # гирлянда по контуру телефона
    pts = np.array([(786, 1440), (806, 1000), (808, 600), (806, 140), (794, 82), (752, 54), (450, 46), (150, 38),
                    (92, 62), (64, 125), (60, 700), (66, 1420), (84, 1492), (132, 1528), (450, 1524), (715, 1512),
                    (768, 1484), (786, 1440)], np.float32)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    n = np.arange(0, d[-1], 6)
    path = np.c_[np.interp(n, d, pts[:, 0]), np.interp(n, d, pts[:, 1])]
    for j in (0, 1):
        path[:, j] = cv2.GaussianBlur(np.pad(path[:, j], 9, "edge").reshape(-1, 1), (1, 9), 0)[9:-9, 0]
    path[:, 0] += 4 * np.sin(n / 21); path[:, 1] += 4 * np.sin(n / 17 + 1)
    rng = np.random.default_rng(5)
    bulbs = [(k, rng.uniform(0, 6.3), rng.normal(0, 4), rng.normal(0, 4)) for k in range(3, len(path), 6)]
    G = {"b": dot(34, (.22, .62, 1.)), "s": dot(38, (.35, .75, 1.)), "B": dot(170, (.35, .72, 1.)), "k": dot(75, (.1, .3, .5), 0)}
    flakes = [(rng.uniform(0, W), rng.uniform(0, H + 200), int(rng.choice([4, 4, 6, 6, 9, 14])), rng.uniform(0, 6.3)) for _ in range(170)]

    # снежные шапки на кнопках: (x0, x1, y)
    caps = []
    for a, b, yc in ((150, 345, 620), (378, 525, 620), (146, 752, 678), (146, 342, 772), (366, 554, 772), (578, 752, 772), (155, 705, 1378)):
        for _ in range(int((b - a) * .9)):
            u = rng.uniform(0, 1)
            caps.append((a + (b - a) * u, yc + rng.uniform(-7, 5), rng.uniform(4, 9) * (sin(pi * u) ** .35 + .1), rng.uniform(0, .6), rng.uniform(.9, 1)))

    im6 = cv2.imread("photos/6.png").astype(np.float32) / 255
    p6 = read("p6.png")
    # фон крупного плана без человека: размытая заливка по открытым местам
    fr = (cv2.dilate(p6[..., 3], np.ones((25, 25))) < .02).astype(np.float32)[..., None]
    fill = cv2.GaussianBlur(im6 * fr, (0, 0), 60) / (cv2.GaussianBlur(fr, (0, 0), 60)[..., None] + 1e-3)
    fr = cv2.GaussianBlur(fr, (0, 0), 5)[..., None]
    bg6 = im6 * fr + fill * (1 - fr)
    figs[6] = Fig("p6.png", (0, 0), (545, 1448), 1, [((560, 740), lambda X, Y: ss(-790, -690)(-Y))])


def hop(t, t0, x0, x1, h):
    """Прыжок по дуге: x, высота, сжатие и доля пути."""
    p = clamp((t - t0) / HOP)
    return lerp(x0, x1, smooth(p) * .5 + p * .5), h * 4 * p * (1 - p), p


def squash(t):
    """Сжатие при приземлениях и перед толчком."""
    v = 0
    for t0 in (LAND, HOP_R + HOP, HOP_L + HOP, HOP_C + HOP):
        if t >= t0:
            v += -.16 * np.exp(-9 * (t - t0)) * cos(17 * (t - t0))
    for t0 in (HOP_R, HOP_L, HOP_C, THROW):
        v += -.09 * smooth(1 - abs(t - t0 + .06) / .13)
    return v


def actor(t):
    """Возвращает список параметров фигуры в момент t."""
    br = sin(t * 3.2)
    if t < LAND:
        if t < JUMP:
            c = smooth((t - JUMP + .35) / .3)
            wig = sin(t * 7)
            return dict(f=1, x=204, y=392 + 10 * c - 5 * abs(sin(t * 5.2)), s=.66, sx=1 + .12 * c, sy=1 - .2 * c,
                        rot=2.5 * sin(t * 5.2), ang=(9 * wig, 12 * sin(t * 7 + 1), 4 * sin(t * 3.5)), sh=0)
        p = (t - JUMP) / (LAND - JUMP)
        x = lerp(204, 465, p)
        yb = lerp(420, FLOOR, p) - 4 * 330 * p * (1 - p) * (1 - .25 * p)
        phi = 2 * pi * smooth((p - .12) / .7)
        c = cos(phi)
        if phi < pi / 2:
            return dict(f=1, x=x, y=yb, s=lerp(.66, .9, p * 2), sx=c, sy=1.1, rot=8 * p, ang=(20, 25, 0), sh=p)
        return dict(f=4, x=x, y=yb, s=lerp(.45, 1, smooth((p - .1) / .8)), sx=c if abs(c) > .06 else .06, sy=1.05,
                    rot=-6 * (1 - p), ang=(10 * sin(p * 12), -14 * (1 - p), 0), sh=p)
    q = squash(t)
    sx, sy = 1 - q * .7, 1 + q
    turn = lambda p: cos(pi * clamp(p))      # поворот вокруг оси: 1 -> -1
    if t < HOP_R + HOP * .5:
        x, h, p = hop(t, HOP_R, 465, 842, 120)
        return dict(f=4, x=x, y=FLOOR - h, sx=sx * max(turn(p), .06), sy=sy, ang=(9 * sin(t * 9), 8 * sin(t * 8), 3 * br), sway=5 * sin(t * 6), sh=1, h=h)
    if t < HOP_L + HOP * .5:
        if t < HOP_L:
            x, h, p = hop(t, HOP_R, 465, 842, 120)
            f = max(-turn(p), .06)
        else:
            x, h, p = hop(t, HOP_L, 842, 98, 170)
            f = max(turn(p), .06)
        w = sin(t * 11)
        return dict(f=3, x=x, y=FLOOR - h - 7 * abs(sin(t * 5.5)) * (h == 0), sx=sx * f, sy=sy, ang=(5 * w, 7 * sin(t * 6)), sway=5 * br, sh=1, h=h)
    if t < HOP_C + HOP * .5:
        if t < HOP_C:
            x, h, p = hop(t, HOP_L, 842, 98, 170)
            f = min(turn(p), -.06)
        else:
            x, h, p = hop(t, HOP_C, 98, 465, 130)
            f = -max(turn(p), .06)
        w = sin(t * 11)
        return dict(f=3, x=x, y=FLOOR - h - 7 * abs(sin(t * 5.5)) * (h == 0), sx=sx * f, sy=sy, ang=(5 * w, 7 * sin(t * 6)), sway=5 * br, sh=1, h=h)
    tn = CATCH - .14                         # поворот лицом в камеру
    if t < tn:
        x, h, p = hop(t, HOP_C, 98, 465, 130)
        f = max(-turn(p), .06) * max(cos(pi / 2 * clamp((t - tn + .14) / .14)), .06)
        lift = lerp(38, -6, smooth((t - THROW + .05) / .22))     # замах и бросок
        if t > THROW + .3:
            lift = 6 * sin((t - THROW) * 6)
        jump = 45 * sin(pi * clamp((t - THROW) / .4))
        return dict(f=4, x=x, y=FLOOR - h - jump, sx=sx * f, sy=sy, ang=(-lift, 6 * sin(t * 5), 4 * sin(t * 3)), sway=4 * sin(t * 4), sh=1, h=h + jump)
    f = max(sin(pi / 2 * clamp((t - tn) / .16)), .06)
    pop = .05 * after(t, CATCH, 16, 6)
    return dict(f=5, x=465, y=FLOOR + 3, sx=f * (1 - pop), sy=1 + pop + .004 * br, ang=(2.5 * sin(t * 2.1),), sway=5 * sin(t * 1.8), sh=1, h=0)


def hat_at(t):
    """x, y, угол, масштаб летящей шапки; None пока она в руке."""
    t0 = JUMP + .3
    if t < t0:
        return None
    u = (t - t0) / 1.0
    if u < 1:                                # падает рядом
        return lerp(200, 300, u), lerp(330, 1580, u * u) - 160 * sin(pi * u), 400 * (1 - u), 1.1
    if t < THROW - .35:
        b = 60 * abs(sin(pi * clamp((t - t0 - 1) / .35))) * np.exp(-3 * (t - t0 - 1))
        wob = 6 * after(t, HOP_R + HOP) + 5 * after(t, HOP_L + HOP)
        return 300, 1580 - b - abs(wob) * 3, wob * 2, 1.1
    if t < THROW + .08:                      # прыгает в руку
        u = smooth((t - THROW + .35) / .43)
        return lerp(300, 345, u), lerp(1580, 672, u), 360 * u, 1.05
    u = clamp((t - THROW - .08) / (HAT_ON - THROW - .08))
    q = 1 - (1 - u) ** 1.5
    x = (1 - q) ** 2 * 345 + 2 * q * (1 - q) * 430 + q * q * 178
    y = (1 - q) ** 2 * 672 + 2 * q * (1 - q) * 90 + q * q * 322
    a = 360 * smooth(u) + 27
    return x, y - 14 * after(t, HAT_ON, 14, 5), a + 9 * after(t, HAT_ON, 13, 4) - 360, lerp(1.05, .92, u)


def camera(t):
    """Лёгкое дыхание камеры, тряска от приземлений, наезд."""
    z = 1.012 + .006 * sin(t * .9)
    x, y = 4 * sin(t * .8), 4 * sin(t * 1.1)
    y += 16 * after(t, LAND, 32, 8) + 7 * (after(t, HOP_R + HOP, 32, 9) + after(t, HOP_L + HOP, 32, 9) + after(t, HOP_C + HOP, 32, 9))
    e = smooth((t - PUSH) / (CLOSE + .25 - PUSH)) ** 1.5
    z *= 1 + 1.9 * e
    fx, fy = 465, 885
    tx, ty = lerp(fx, 436, e) + x, lerp(fy, 563, e) + y
    ox = min(max(tx - z * fx, 941 - 941 * z), 0)
    oy = min(max(ty - z * fy, 1672 - 1669 * z), 0)
    return np.array([[z * K, 0, ox * K], [0, z * K, oy * K], [0, 0, 1.]])


def lit(t):
    """Сколько гирлянды уже висит (0..1): сначала правая сторона и верх, потом левая и низ."""
    return .47 * smooth((t - HOP_R - HOP) / 1.1) + .53 * smooth((t - HOP_L - HOP + .05) / 1.05)


def layer(dst, spr, cx, cy, s, cam, rot=0, sx=1, sy=1, px=None, py=None):
    h, w = spr.shape[:2]
    px, py = w / 2 if px is None else px, h / 2 if py is None else py
    r = np.deg2rad(rot)
    A = np.array([[cos(r), -sin(r)], [sin(r), cos(r)]]) @ np.diag([s * sx, s * sy])
    M = np.array([[*A[0], cx - A[0] @ (px, py)], [*A[1], cy - A[1] @ (px, py)], [0, 0, 1]])
    paste(dst, spr, (cam @ M)[:2])


def scene(t):
    cam = camera(t)
    a = cv2.warpAffine(plate, cam[:2], (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    P = lambda x, y: (cam[0, 0] * x + cam[0, 2], cam[1, 1] * y + cam[1, 2])
    z = cam[0, 0]

    # кружки подпрыгивают волной после каждого приземления
    for j, (c, cx, cy) in enumerate(circles):
        d = 0
        for t0, order in ((LAND, abs(j - 2)), (HOP_R + HOP, 4 - j), (HOP_L + HOP, j), (HOP_C + HOP, abs(j - 2))):
            u = (t - t0 - .07 * order) / .38
            if 0 < u < 1:
                d = max(d, sin(pi * u))
        layer(a, c, cx, cy - 26 * d, 1, cam, rot=8 * d * (-1) ** j)

    # аватарка: тёмный круг, потом прыгающая фотография
    b = 1 + .05 * after(t, JUMP, 20, 5)
    if t < JUMP + .5:
        layer(a, disc, 204, 372, .333 * b * (1 + .03 * sin(t * 10.4) * (t < JUMP)), cam)
    pop = clamp((t - JUMP - .18) / .3)
    if pop > 0:
        s = 1 - (1 - pop) ** 3 + .22 * after(t, JUMP + .3, 14, 5) + .12 * after(t, HAT_ON, 16, 6)
        beat = sum(20 * sin(pi * clamp((t - q) / .35)) for q in (LAND + .1, HOP_R + HOP, HOP_L + HOP, HOP_C + HOP))
        layer(a, photo[0], 204, 370 - beat, max(s, .01), cam, px=204 - photo[1][0], py=370 - photo[1][1], rot=3 * sin(t * 3))

    # снег на кнопках
    g = smooth((t - SNOW - .2) / 1.6)
    if g > 0:
        for x, y, r, d, v in caps:
            k = clamp((g - d) / .4)
            if k > 0:
                X, Y = P(x, y - 2)
                if -40 < X < W + 40 and -40 < Y < H + 40:
                    cv2.circle(a, (int(X * 8), int(Y * 8)), int(r * k * z * 8), (v, v * .985, v * .975), -1, cv2.LINE_AA, 3)

    # гирлянда
    n = int(lit(t) * len(path))
    if n > 2:
        q = np.array([P(*p) for p in path[:n]])
        cv2.polylines(a, [np.int32(q * 8)], False, (.16, .34, .46), max(1, int(1.6 * z)), cv2.LINE_AA, 3)
        for k, ph, dx, dy in bulbs:
            if k < n:
                X, Y = P(path[k][0] + dx, path[k][1] + dy + 2 * sin(t * 4 + ph))
                glow(a, G["b"], X, Y, .75 + .45 * sin(t * 5.5 + ph))
        if lit(t) < .995:
            glow(a, G["B"], *P(*path[n - 1]), .5)
        # тёплый отсвет на полу
        fl = np.zeros((1, 1, 3), np.float32) + np.array([.03, .10, .17], np.float32) * (n / len(path)) * (1 + .15 * sin(t * 5))
        y0 = int(np.clip(P(0, 1530)[1], 0, H))
        ramp = np.linspace(1, .4, max(H - y0, 1))[:, None, None]
        a[y0:] += fl * ramp

    A = actor(t)
    # тени
    if A["sh"] and t > JUMP + .3:
        k = 1 / (1 + A.get("h", (1 - A["sh"]) * 900) / 160)
        X, Y = P(A["x"], FLOOR + 2)
        o = np.zeros((90, 200), np.float32)
        cv2.ellipse(o, (100, 45), (62, 13), 0, 0, 360, .5 * k, -1)
        o = cv2.GaussianBlur(o, (0, 0), 9)
        layer(a, np.dstack([np.zeros((90, 200, 3), np.float32), o]), A["x"], FLOOR + 2, 1.7 * (.6 + .4 * k), cam)

    # клубок лампочек: вылетает из руки, потом разматывается
    left = 1 - lit(t)
    t0 = JUMP + .35
    if t > t0 and left > .02:
        u = clamp((t - t0) / .95)
        px, py = lerp(290, 640, u), lerp(420, 1548, u * u) - 190 * sin(pi * u)
        s = (.45 + .55 * u) * (.35 + .65 * left)
        ph, pw = pile.shape[:2]
        M = np.array([[s, 0, px - s * pw / 2], [0, s, py - s * ph / 2 + (1 - s) * 30], [0, 0, 1]])
        a += cv2.warpAffine(pile, (cam @ M)[:2], (W, H)) * (1 + .15 * sin(t * 9))

    h = hat_at(t)
    behind = h is not None and t < THROW - .35
    if behind:
        layer(a, hat, h[0], h[1], h[3], cam, rot=h[2])
    ex = {k: v for k, v in A.items() if k not in ("f", "sh", "h")}
    figs[A["f"]].draw(a, cam=cam, **ex)
    if h is not None and not behind:
        layer(a, hat, h[0], h[1], h[3], cam, rot=h[2])

    # пыль и искры при приземлениях
    for i, (t0, x) in enumerate(((LAND, 465), (HOP_R + HOP, 842), (HOP_L + HOP, 98), (HOP_C + HOP, 465))):
        u = (t - t0) / .55
        if 0 < u < 1:
            r = np.random.default_rng(i)
            for _ in range(16):
                an, sp = r.uniform(0, pi), r.uniform(60, 190)
                X, Y = P(x + cos(an) * sp * (1 - (1 - u) ** 2) * 1.3, FLOOR - sin(an) * sp * .35 * u)
                soft(a, X, Y, 26 + 34 * u, (.93, .92, .92), .4 * (1 - u))
    u = (t - JUMP) / .7                       # искры из аватарки
    if 0 < u < 1:
        r = np.random.default_rng(9)
        for _ in range(34):
            an, sp = r.uniform(0, 2 * pi), r.uniform(70, 260)
            X, Y = P(204 + cos(an) * sp * (1 - (1 - u) ** 2), 372 + sin(an) * sp * (1 - (1 - u) ** 2) + 120 * u * u)
            glow(a, G["s"], X, Y, 1.2 * (1 - u))

    # огонёк из аватарки в ладони
    for j in range(26):
        p = (t - SPARK) / (CATCH - SPARK) - j * .022
        if 0 <= p <= 1:
            e = smooth(p)
            x, y = ((1 - e) ** 2 * q0 + 2 * e * (1 - e) * q1 + e * e * q2 for q0, q1, q2 in ((205, 680, 466), (400, 480, 1012)))
            glow(a, G["B"] if j == 0 else G["s"], *P(x + 9 * sin(j * 2.4), y + j * 1.5), 1 if j == 0 else 1 - j / 26)
    if t > CATCH:
        glow(a, G["B"], *P(466, 1012), .35 + .12 * sin(t * 6) + .8 * np.exp(-5 * (t - CATCH)))
    return a


def close(t):
    """Крупный план: человек и фон движутся отдельно."""
    u = t - CLOSE
    s0 = 1672 / 1448
    e = smooth(u / 3.2)
    zb, zf = s0 * (1.05 + .03 * e), s0 * (1.0 + .06 * e)
    M = np.array([[zb * K, 0, W / 2 - 545 * zb * K + 10 * sin(t * .9)], [0, zb * K, H * .45 - 1448 * .45 * zb * K]])
    a = cv2.warpAffine(bg6, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    r = np.random.default_rng(2)              # дрожащее боке
    for _ in range(26):
        x, y, p = r.uniform(0, W), r.uniform(0, H * .75), r.uniform(0, 6.3)
        glow(a, G["k"], x + 14 * sin(t + p), y + 14 * cos(t * .8 + p), .55 + .45 * sin(t * 3 + p))
    cam = np.array([[K, 0, 0], [0, K, 0], [0, 0, 1.]])
    figs[6].draw(a, x=941 / 2, y=1676 + 4 * sin(t * 2), s=zf, sx=1 + .003 * sin(t * 2), sy=1 + .006 * sin(t * 2),
                 ang=(1.8 * sin(t * 1.7),), sway=0, cam=cam)
    bx, by = W / 2 + (568 - 545) * zf * K, 1676 * K - (1448 - 1030) * zf * K
    glow(a, G["B"], bx, by, .22 + .16 * sin(t * 5))
    for j in range(16):                       # искры кружат в шаре
        an, rr = t * 1.6 + j * 2.4, (j % 5 + 1.5) / 6.5 * 100 * zf * K
        glow(a, G["s"], bx + cos(an) * rr, by - 10 + sin(an * 1.3) * rr * .8, .3 + .25 * sin(t * 8 + j))
    return a


def render(t):
    F = .28
    if t < CLOSE:
        a = scene(t)
        fast = JUMP < t < LAND + .02 or any(q < t < q + HOP for q in (HOP_R, HOP_L, HOP_C))
        if fast:                              # размытие движения
            a = (a + scene(t + 1 / FPS / 5) + scene(t + 2 / FPS / 5)) / 3
    elif t < CLOSE + F:
        p = smooth((t - CLOSE) / F)
        a = scene(t) * (1 - p) + close(t) * p
    else:
        a = close(t)
    a = a + .28 * max(0, 1 - abs(t - CLOSE - F / 2) / .28) * np.array([.55, .8, 1.], np.float32)
    k = smooth((t - SNOW) / 1.3)
    if k > 0:
        for x, y, r, p in flakes[:int(len(flakes) * k)]:
            Y = (y + (t - SNOW) * (90 + r * 22)) % (H + 200) - 100
            X, v = x + 25 * sin(t * 1.3 + p), .95
            if t > CLOSE:                     # не закрывать лицо на крупном плане
                v *= smooth((np.hypot((X - 545) / 250, (Y - 640) / 330) - .9) / .3)
            if v > .01:
                soft(a, X, Y, r * 2, (1, 1, 1), v)
    return (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)


def frame(n):
    return render(n / FPS).tobytes()


def init():
    cv2.setNumThreads(1)


def main():
    cv2.setNumThreads(1)      # до fork, иначе процессы блокируются
    setup()
    if sys.argv[1:2] == ["--still"]:
        ts = [float(v) for v in sys.argv[2:-1]]
        with mp.get_context("fork").Pool(os.cpu_count(), init) as pool:
            im = pool.map(render, ts)
        im = [cv2.resize(i, (360, 640), interpolation=cv2.INTER_AREA) for i in im]
        im += [np.zeros_like(im[0])] * (-len(im) % 6)
        cv2.imwrite(sys.argv[-1], np.vstack([np.hstack(im[k:k + 6]) for k in range(0, len(im), 6)]))
        return
    out = sys.argv[1] if len(sys.argv) > 1 else "video.mp4"
    with tempfile.TemporaryDirectory() as d:
        wav = Path(d) / "a.wav"
        make_audio(wav, TOTAL, dict(jump=[JUMP, HOP_R, HOP_L, HOP_C], land=[LAND, HOP_R + HOP, HOP_L + HOP, HOP_C + HOP],
                                    whoosh=[THROW, CLOSE - .3], chime=[HOP_R + HOP, HOP_L + HOP, HAT_ON, CATCH, CLOSE]))
        with mp.get_context("fork").Pool(os.cpu_count(), init) as pool:
            ff = subprocess.Popen(
                ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                 "-i", str(wav), "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-crf", "18",
                 "-preset", "veryfast", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709",
                 "-color_trc", "bt709", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", str(TOTAL), out],
                stdin=subprocess.PIPE)
            for data in pool.imap(frame, range(int(TOTAL * FPS)), chunksize=3):
                ff.stdin.write(data)
            ff.stdin.close()
            if ff.wait():
                sys.exit("ffmpeg завершился с ошибкой")
    print("Готово:", out)


if __name__ == "__main__":
    main()
