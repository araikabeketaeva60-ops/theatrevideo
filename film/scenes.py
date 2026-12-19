"""The film: seven scenes, every frame computed from the uploaded photos/videos.

No text, titles or logos are drawn anywhere.  Timeline is locked to a 90 BPM
grid (see engine.beat) that the score in audio.py shares.
"""
import math
import numpy as np
from PIL import Image, ImageFilter
from engine import *

TOTAL = 110.333
NFRAMES = int(round(TOTAL * FPS))

# ------------------------------------------------------------------ helpers
def src_img(spec, t_local=0.0, size=(W, H)):
    """spec: ('p', key, cx, cy, z0, z1) or ('v', key, t0, speed, zoom)."""
    if spec[0] == "p":
        _, key, cx, cy, z0, z1 = spec
        return view(photo(key), cx, cy, mix(z0, z1, t_local), size)
    _, key, t0, speed, zoom = spec
    fr = vframe(key, t0 + t_local * speed)
    return view(fr, 0.5, 0.5, zoom, size) if (zoom != 1.0 or size != (W, H)) else fr

def blank():
    return Image.new("RGB", (W, H), (0, 0, 0))

_BG = {}
def warm_bg(kind="space"):
    if kind not in _BG:
        if kind == "space":
            _BG[kind] = bg_gradient((0.075, 0.048, 0.03), (0.006, 0.004, 0.003), 0.5)
        else:
            _BG[kind] = bg_gradient((0.05, 0.032, 0.02), (0.004, 0.003, 0.002), 0.45)
    return _BG[kind]

class Particles:
    def __init__(self, n, box, seed=1):
        r = np.random.default_rng(seed)
        lo, hi = np.array(box[0], float), np.array(box[1], float)
        self.p = lo + r.random((n, 3)) * (hi - lo)
        self.ph = r.random(n) * 6.28
        self.sz = 0.5 + r.random(n)
        warm = np.array([[1.0, 0.78, 0.45], [1.0, 0.66, 0.34], [1.0, 0.88, 0.62]])
        self.col = warm[r.integers(0, 3, n)]

    def draw(self, arr, cam, t, k=1.0, size=0.010, far=30.0, drift=(0.0, 0.05, 0.0)):
        P = self.p + np.array(drift) * t + np.stack([0.06 * np.sin(t * 0.7 + self.ph),
                                                     0.05 * np.cos(t * 0.5 + self.ph * 1.3),
                                                     np.zeros_like(self.ph)], 1)
        pts, z = cam.project(P)
        ok = z > 0.25
        r = cam.f * size * self.sz / np.maximum(z, 0.25)
        tw = 0.65 + 0.35 * np.sin(t * 2.3 + self.ph * 3)
        inten = k * tw * np.clip(1 - z / far, 0, 1) * np.clip(z - 0.25, 0, 1) * 0.55 / np.maximum(1, r / 6)
        idx = np.where(ok)[0]
        add_sprites(arr, pts[idx, 0], pts[idx, 1], r[idx] + 1, inten[idx], self.col[idx])

# ================================================================== SCENE 1
# 0 – 7 s : projector, beam of light, the hero frame, then a burst of the year
HOOK_T0 = 10.0 / 3.0  # burst starts at 3.333 s (half-beat grid)
BURST = [("p", "seminar", 0.80, 0.42, 1.12, 1.2), ("p", "bbq", 0.76, 0.33, 1.25, 1.33),
         ("p", "theatre", 0.48, 0.5, 1.0, 1.08), ("p", "diploma", 0.52, 0.33, 1.1, 1.18),
         ("v", "rehearsal", 3.0, 1.0, 1.0), ("p", "hotel", 0.5, 0.45, 1.05, 1.12),
         ("v", "road", 0.6, 1.0, 1.0), ("v", "lake_slow", 1.0, 1.0, 1.0),
         ("v", "pool_slow", 0.6, 1.0, 1.0), ("p", "kids", 0.55, 0.55, 1.0, 1.06),
         ("p", "beach", 0.73, 0.5, 1.0, 1.06)]
_beam = None
def _beam_field():
    global _beam
    if _beam is None:
        y, x = np.mgrid[0:H, 0:W].astype(np.float32)
        ax, ay = W / 2, -260.0
        wdt = np.maximum(1, (y - ay)) * 0.36
        k = np.clip(1 - np.abs(x - ax) / wdt, 0, 1) ** 1.6
        k *= np.clip((y - ay) / 900, 0, 1) * np.exp(-np.maximum(0, y - 1500) / 500)
        _beam = k
    return _beam
_dust = Particles(160, ((-1.2, -2.2, 1.5), (1.2, 2.2, 6.0)), seed=3)

def scene1(t):
    if t >= HOOK_T0:
        i = min(10, int((t - HOOK_T0) * 3))
        tl = (t - HOOK_T0) * 3 - i
        img = src_img(BURST[i], tl)
        if i % 2 == 1:  # subtle push variety
            img = img.transform((W, H), Image.AFFINE, (1, 0, -12 * (1 - tl), 0, 1, 0), Image.BICUBIC)
        arr = to_f(img)
        fl = 0.75 * math.exp(-tl * 0.333 * 30 / 1.6)
        if i == 10:
            fl = max(fl, ein(lin(t, 6.82, 7.0)))  # white-out into the portal
        return flash(arr, fl)
    # --- projector beam on the hero frame
    on = 0.0
    if t > 0.62:
        on = smooth(lin(t, 0.62, 1.3))
        if t < 1.35:  # lamp sputter
            on *= 0.55 + 0.45 * (math.sin(t * 97) > -0.3)
    flick = 1 + 0.035 * math.sin(t * 2 * math.pi * 24) + 0.02 * math.sin(t * 37)
    u = eio(lin(t, 0.9, HOOK_T0))
    hd = lmix(1080, 2560, u)  # displayed height of the frame
    car = photo("car")
    wd = hd * car.width / car.height
    fx, fy = mix(0.5, 0.47, u), mix(0.5, 0.55, u)
    cx, cy = W / 2 - (fx - 0.5) * wd, mix(1000, 960, u) - (fy - 0.5) * hd
    canvas = blank()
    pts = [(cx - wd / 2, cy - hd / 2), (cx + wd / 2, cy - hd / 2), (cx + wd / 2, cy + hd / 2), (cx - wd / 2, cy + hd / 2)]
    draw_quad(canvas, car, pts)
    arr = to_f(canvas)
    # spotlight falloff on the frame (projected light)
    y, x = np.ogrid[0:H, 0:W]
    rr = np.sqrt(((x - W / 2) / (wd * 0.62)) ** 2 + ((y - cy) / (hd * 0.62)) ** 2)
    spot = np.clip(1.15 - rr ** 2 * 0.55, 0.0, 1.0).astype(np.float32)
    lit = on * flick * mix(spot, np.ones_like(spot), u * 0.8)
    arr *= lit[..., None]
    beam = _beam_field() * on * flick * (1 - 0.8 * u)
    arr += beam[..., None] * np.array([0.20, 0.15, 0.09], np.float32)
    cam = Cam(0, 0, 0)
    _dust.draw(arr, cam, t, k=on * (1 - u) * 0.9, size=0.004, far=7)
    return arr

# ================================================================== SCENE 2
# 7 – 19 s : time portal – floating memories, flight back to January
S2_CARDS = [("v", "pool", 8.0), ("p", "kids"), ("p", "beach"), ("v", "road", 20.0), ("p", "hotel"),
            ("p", "bbq"), ("p", "stage"), ("v", "school", 1.0), ("p", "theatre"), ("p", "diploma"),
            ("v", "rehearsal", 2.0), ("v", "carride", 1.0), ("p", "seminar")]
ZT, HT = 25.0, 2.4
Z_END = ZT - 1500.0 * HT / H
_s2_layout = None
_s2_parts = Particles(300, ((-3.5, -5, -2), (3.5, 5, 30)), seed=5)
_tex_cache = {}

def _ptex(key, maxdim=900, kind="print"):
    k = (key, maxdim, kind)
    if k not in _tex_cache:
        base = photo_mip(key, 1400)
        _tex_cache[k] = print_tex(base, maxdim) if kind == "print" else framed_tex(base, maxdim)
    return _tex_cache[k]

def _s2():
    global _s2_layout
    if _s2_layout is None:
        L = []
        for i, c in enumerate(S2_CARDS):
            ang = i * 2.39996 + 0.6
            r = 0.95 + 0.3 * ((i * 7) % 3) / 2
            asp = (16 / 9) if c[0] == "v" else photo(c[1]).height / photo(c[1]).width
            h = 1.25 if asp < 1 else 1.6
            L.append(dict(spec=c, pos=np.array([r * math.cos(ang), r * math.sin(ang) * 1.25, 2.4 + i * 1.62]),
                          w=h / asp, h=h, roll=0.12 * math.sin(i * 1.7), yaw=-0.25 * math.cos(ang)))
        _s2_layout = L
    return _s2_layout

def _s2_cam(t):
    u = lin(t, 7.0, 16.0)
    k = eio(u) * 0.8 + u * 0.2
    z = mix(-1.2, Z_END, k)
    damp = 1 - smooth(lin(t, 13.0, 16.0))
    return Cam(0.18 * math.sin(t * 0.55) * damp, 0.12 * math.cos(t * 0.4) * damp, z,
               roll=0.05 * math.sin(t * 0.45) * damp)

def scene2(t):
    if t >= 16.0:  # inside the first memory of the year
        tl = t - 16.0
        img = view(vframe("banquet", 2.5 + tl), 0.5, 0.5, 1.0 + 0.04 * tl / 3)
        return to_f(img)
    cam = _s2_cam(t)
    canvas = Image.fromarray(to_u8(warm_bg("space")))
    items = []
    for i, c in enumerate(_s2()):
        dz = c["pos"][2] - cam.z
        items.append((dz, i, c))
    # target card (January banquet)
    items.append((ZT - cam.z, -1, None))
    items.sort(key=lambda a: -a[0])
    for dz, i, c in items:
        if dz < 0.3:
            continue
        if c is None:
            alive = t > 13.2
            fr = vframe("banquet", max(0.0, t - 13.5) if alive else 0.0)
            a = smooth(lin(dz, 24, 12))
            draw_card(canvas, cam, fr, (0, 0, ZT), HT * 9 / 16, HT, alpha=a)
            continue
        spec = c["spec"]
        if spec[0] == "p":
            tex = _ptex(spec[1])
        else:
            play = dz < 7.0
            fr = vframe(spec[1], spec[2] + (max(0, 7.0 - dz) * 0.5 if play else 0))
            fr = fr.copy(); fr.thumbnail((520, 520), Image.BILINEAR)
            tex = print_tex(fr, 520)
        a = smooth(lin(dz, 22, 11)) * smooth(lin(dz, 0.35, 1.3))
        p = c["pos"] + np.array([0, 0.05 * math.sin(t * 0.9 + i), 0])
        draw_card(canvas, cam, tex, p, c["w"], c["h"], yaw=c["yaw"], roll=c["roll"] + 0.03 * math.sin(t + i), alpha=a)
    # speed blur (portal)
    speed = abs(_s2_cam(t + 0.05).z - cam.z) / 0.05
    if speed > 1.5:
        canvas = zoomblur(canvas, min(0.05, speed * 0.0075))
    arr = to_f(canvas)
    _s2_parts.draw(arr, cam, t, k=1.0, size=0.008, far=20)
    arr = flash(arr, 1 - eout(lin(t, 7.0, 7.45)))
    return arr

# ================================================================== SCENE 3
# 19 – 40.33 s : two people, one road (parallel montage, split screen, merge)
PANEL = (W, 958)
def _split(top, bot, tk=0.0, bk=0.0, line=1.0, under=None):
    """top/bot are PANEL-size images; tk/bk in [0,1] slide-in progress offsets."""
    canvas = under.copy() if under is not None else blank()
    canvas.paste(top, (int(-W * tk), 0))
    canvas.paste(bot, (int(W * bk), 962))
    arr = to_f(canvas)
    if line > 0:
        y = np.arange(H, dtype=np.float32)
        g = np.exp(-((y - 960) / 2.2) ** 2) * 0.9 + np.exp(-((y - 960) / 26) ** 2) * 0.16
        arr += (g * line)[:, None, None] * np.array([1.0, 0.78, 0.45], np.float32)
    return arr

def _beach_boxes():
    b = photo("beach")
    C = crop_box(b.width, b.height, 0.73, 0.5, 1.0)
    ym = (C[1] + C[3]) / 2
    return b, (930, 190, 1690, 864), (1290, 570, 2010, 1209), (C[0], C[1], C[2], ym), (C[0], ym, C[2], C[3]), C

def beach_hold(t):
    b, A, B, Ct, Cb, C = _beach_boxes()
    return to_f(view_box(b, _shrink(C, 0.06 * lin(t, beat(47.25), beat(55) + 0.3))))

def _boxmix(a, b, k):
    ca = ((a[0] + a[2]) / 2, (a[1] + a[3]) / 2); cb = ((b[0] + b[2]) / 2, (b[1] + b[3]) / 2)
    wa, ha = a[2] - a[0], a[3] - a[1]; wb, hb = b[2] - b[0], b[3] - b[1]
    cx, cy = mix(ca[0], cb[0], k), mix(ca[1], cb[1], k)
    w, h = lmix(wa, wb, k), lmix(ha, hb, k)
    return (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)

def _shrink(box, k):
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    w, h = (box[2] - box[0]) * (1 - k), (box[3] - box[1]) * (1 - k)
    return (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)

def scene3(t):
    b1, b2, b3, b4 = beat(18), beat(22), beat(26), beat(34)  # 19.0, 21.67, 24.33, 29.67
    if t < b2:  # her: teaching seminar – pan from the board to her
        u = eio(lin(t, b1, b2))
        img = view(photo("seminar"), mix(0.77, 0.84, u), 0.44, mix(1.28, 1.4, u))
        arr = to_f(img)
        whip = lin(t, b2 - 0.17, b2)
        if whip > 0:
            arr = hblur(np.roll(arr, int(-260 * ein(whip)), axis=1), 140 * whip)
        return arr
    if t < b3:  # him: friends, the grill – push to him
        u = eio(lin(t, b2, b3))
        img = view(photo("bbq"), mix(0.6, 0.74, u), mix(0.42, 0.36, u), mix(1.0, 1.45, u))
        arr = to_f(img)
        whip = 1 - lin(t, b2, b2 + 0.17)
        if whip > 0:
            arr = hblur(np.roll(arr, int(260 * ein(whip)), axis=1), 140 * whip)
        return arr
    if t < beat(30):  # her: theatre rehearsal (slow motion)
        tl = t - b3
        return to_f(view(vframe("rehearsal", 1.2 + tl * 0.55), 0.52, 0.5, 1.0 + 0.05 * tl / 2.67))
    if t < b4:  # him: beside the new car (tight, the car is revealed later)
        u = eio(lin(t, beat(30), b4))
        return to_f(view(photo("car"), 0.66, mix(0.5, 0.47, u), mix(2.3, 2.1, u)))
    # ---- split screen: top = him, bottom = her
    m0, m1 = beat(44.25), beat(47.25)  # merge 36.5 -> 38.5
    b, A, B, Ct, Cb, C = _beach_boxes()
    if t < beat(38):  # 29.67 – 32.33
        tl = lin(t, b4, beat(38))
        top = view(photo("bbq"), 0.77, 0.27, mix(2.2, 2.35, tl), PANEL)
        bot = view(photo("diploma"), 0.6, 0.3, mix(2.0, 2.12, tl), PANEL)
        k = 1 - eout(lin(t, b4, b4 + 0.5))
        under = view(photo("car"), 0.66, 0.47, 2.1)
        return _split(top, bot, k, k, line=1 - k, under=under)
    if t < m0:  # 32.33 – 36.5 : the beach – him with the baby / her smile
        tl = lin(t, beat(38), m0)
        top = view_box(b, _shrink(A, 0.06 * tl), PANEL)
        bot = view_box(b, _shrink(B, 0.06 * tl), PANEL)
        k = eio(lin(t, beat(38), beat(38) + 0.55))
        if k < 1:  # push transition (mirrored)
            otop = view(photo("bbq"), 0.77, 0.27, 2.35, PANEL)
            obot = view(photo("diploma"), 0.6, 0.3, 2.12, PANEL)
            ct = blank().crop((0, 0) + PANEL); ct.paste(otop, (int(W * k), 0)); ct.paste(top, (int(W * k) - W, 0))
            cb = blank().crop((0, 0) + PANEL); cb.paste(obot, (-int(W * k), 0)); cb.paste(bot, (W - int(W * k), 0))
            top, bot = ct, cb
        return _split(top, bot)
    if t < m1:  # seamless merge into one family frame
        k = eio(lin(t, m0, m1))
        tb = _boxmix(_shrink(A, 0.06), Ct, k)
        bb = _boxmix(_shrink(B, 0.06), Cb, k)
        th = int(round(mix(958, 960, k)))
        top = view_box(b, tb, (W, th))
        bot = view_box(b, bb, (W, H - th - int(round(mix(4, 0, k)))))
        canvas = blank(); canvas.paste(top, (0, 0)); canvas.paste(bot, (0, H - bot.height))
        arr = to_f(canvas)
        line = 1 - smooth(lin(t, m0 + 0.3, m1 - 0.3))
        y = np.arange(H, dtype=np.float32)
        g = np.exp(-((y - 960) / 2.2) ** 2) * 0.9 + np.exp(-((y - 960) / 26) ** 2) * 0.16
        arr += (g * line)[:, None, None] * np.array([1.0, 0.78, 0.45], np.float32)
        return arr
    # 38.5 – 40.33 : the merged frame breathes
    return beach_hold(t)

# ================================================================== SCENE 4
# 40.33 – 59 s : our happiness – the children, water, slow motion, soft light
S4_CUTS = [beat(55), beat(61), beat(66), beat(72)]
def _s4_shot(t, idx=None):
    B = beat
    if idx is None:
        idx = sum(t >= c for c in S4_CUTS)
    if idx == 0:
        return beach_hold(t)
    if idx == 1:  # kids – tilt from the sky down to them
        u = eio(lin(t, B(55) - 0.3, B(61) + 0.3))
        return to_f(view(photo("kids"), 0.55, mix(0.26, 0.5, u), mix(1.5, 1.0, u)))
    if idx == 2:  # an everyday moment in the car (slow motion, natural sound)
        tl = t - B(61) + 0.3
        return to_f(view(vframe("carride", 1.0 + tl * 0.5), 0.55, 0.45, 1.06 + 0.03 * tl / 3))
    if idx == 3:  # pool, slow motion
        tl = t - B(66) + 0.3
        return to_f(view(vframe("pool_slow", tl * 0.5), 0.5, 0.5, 1.04))
    tl = t - B(72) + 0.3  # the lake – calm water before the rise
    return to_f(view(vframe("lake_slow", tl * 0.5), 0.5, 0.5, 1.03 + 0.03 * tl / 3.3))

def scene4(t):
    arr = None
    for n, c in enumerate(S4_CUTS):  # soft cross dissolves
        if abs(t - c) < 0.3:
            k = smooth((t - (c - 0.3)) / 0.6)
            arr = _s4_shot(t, n) * (1 - k) + _s4_shot(t, n + 1) * k
            break
    if arr is None:
        arr = _s4_shot(t)
    leak = light_leak(t, 0.10 + 0.08 * math.sin(t * 0.6) ** 2, seed=4)
    if leak is not None:
        arr = screen(arr, leak)
    return arr

# ================================================================== SCENE 5
# 59 – 80.33 s : milestones – beat-synced, crescendo
RAPID = [("p", "diploma", 0.5, 0.4, 1.3, 1.4), ("p", "bbq", 0.74, 0.35, 1.4, 1.5),
         ("p", "stage", 0.5, 0.4, 1.05, 1.15), ("p", "kids", 0.45, 0.55, 1.1, 1.2),
         ("p", "beach", 0.62, 0.45, 1.3, 1.4), ("p", "theatre", 0.42, 0.55, 1.2, 1.3),
         ("p", "hotel", 0.5, 0.42, 1.2, 1.3), ("p", "seminar", 0.82, 0.42, 1.25, 1.35),
         ("v", "rehearsal", 9.0, 1.0, 1.1), ("v", "pool", 8.6, 1.0, 1.05),
         ("v", "banquet", 8.0, 1.0, 1.05), ("v", "school", 3.5, 1.0, 1.1)]

def _card_shot(key, t, t0, t1, yaw0, yaw1, d0, d1, w=1.5):
    u = eio(lin(t, t0, t1))
    canvas = Image.fromarray(to_u8(warm_bg("space")))
    tex = _ptex(key, 1200)
    asp = tex.height / tex.width
    cam = Cam(0, 0, 0)
    draw_card(canvas, cam, tex, (0, 0, mix(d0, d1, u)), w, w * asp, yaw=mix(yaw0, yaw1, u), roll=mix(-0.02, 0.02, u))
    arr = to_f(canvas)
    leak = light_leak(t, 0.12, seed=9)
    return screen(arr, leak) if leak is not None else arr

def scene5(t):
    B = beat
    if t < B(82):  # school celebration, speed ramp
        u = t - B(78)
        ts = 0.5 + (u if u < 0.8 else 0.8 + (u - 0.8) * 0.35)
        arr = to_f(view(vframe("school", ts), 0.45, 0.5, 1.08))
        return flash(arr, 0.6 * math.exp(-u * 8))
    if t < B(86):  # theatre victory – 3D print with camera flash
        arr = _card_shot("theatre", t, B(82), B(86), -0.42, 0.12, 2.3, 1.65)
        u = t - B(82)
        return flash(arr, 0.95 * math.exp(-u * 6))
    if t < B(88):  # the stage – seamless zoom in …
        u = lin(t, B(86), B(88))
        img = view(photo("stage"), 0.5, 0.42, mix(1.0, 1.45, ein(u)))
        return to_f(zoomblur(img, 0.12 * ein(lin(u, 0.6, 1.0))))
    if t < B(90):  # … out of the celebration
        u = lin(t, B(88), B(90))
        img = view(vframe("banquet", 6.0 + u * 1.33), 0.5, 0.45, mix(1.45, 1.0, eout(u)))
        return to_f(zoomblur(img, 0.12 * (1 - eout(lin(u, 0, 0.4)))))
    if t < B(94):  # the road – speed ramp
        u = t - B(90)
        ts = 21.0 + (3.0 * u if u < 1.2 else 3.6 + 0.6 * (u - 1.2))
        img = view(vframe("road", ts), 0.5, 0.5, 1.05)
        return to_f(zoomblur(img, 0.06 if u < 1.2 else 0.06 * (1 - lin(u, 1.2, 1.6))))
    if t < B(96):  # splash
        u = t - B(94)
        arr = to_f(view(vframe("pool", 8.2 + u), 0.5, 0.5, 1.1))
        return flash(arr, 0.7 * math.exp(-u * 9))
    if t < B(100):  # the new car – film burn reveal
        u = lin(t, B(96), B(100))
        arr = to_f(view(photo("car"), 0.47, 0.5, mix(1.9, 1.55, eio(u))))
        burn = film_burn(lin(t, B(96) - 0.35, B(96) + 0.45), seed=1)
        return screen(arr, burn) if burn is not None else arr
    if t < B(102):  # her conference – 3D print
        return _card_shot("hotel", t, B(100), B(102), 0.32, -0.04, 2.0, 1.7, w=1.3)
    if t < B(104):  # the theatre team on stage
        u = t - B(102)
        return to_f(view(vframe("rehearsal", 9.5 + u * 0.8), 0.5, 0.5, 1.12))
    # rapid build: half-beat cuts into white
    i = min(11, int((t - B(104)) * 3))
    tl = (t - B(104)) * 3 - i
    arr = to_f(src_img(RAPID[i], tl))
    fl = 0.65 * math.exp(-tl * 3.5) + 0.75 * ein(lin(t, B(108.5), B(110)))
    return flash(arr, fl)

# ================================================================== SCENE 6
# 80.33 – 97.67 s : museum of memories, frames come alive, assemble the portrait
S6_FRAMES = [("v", "banquet", 1.0), ("p", "seminar"), ("v", "rehearsal", 4.0), ("p", "diploma"),
             ("p", "theatre"), ("v", "school", 2.0), ("p", "stage"), ("p", "bbq"), ("p", "hotel"),
             ("v", "road", 44.0), ("p", "beach"), ("p", "kids"), ("v", "pool", 9.0), ("v", "carride", 4.0)]
HALL_X, FLOOR_Y, CEIL_Y = 1.0, -1.45, 2.3
S6_T0, S6_STOP, S6_END = beat(110), beat(129), beat(136)  # 80.33, 93.0, 97.67
CAM_END = 16.0
D_GRID = 3.0
def _hall_bg(yaw=0.0):
    """Ray-cast corridor (walls/floor/ceiling) at half resolution."""
    f = 1500.0 / 2
    h2, w2 = H // 2, W // 2
    y, x = np.mgrid[0:h2, 0:w2].astype(np.float32)
    rx = (x - w2 / 2) / f; ry = -(y - h2 / 2) / f
    c, s_ = math.cos(yaw), math.sin(yaw)
    dx = rx * c + s_; dz = -rx * s_ + c  # inverse of Cam yaw
    dx = dx / np.maximum(dz, 1e-3); dy = ry / np.maximum(dz, 1e-3)
    tw = HALL_X / np.maximum(np.abs(dx), 1e-4)
    tf = np.where(dy < 0, FLOOR_Y / np.minimum(dy, -1e-4), 1e9)
    tc = np.where(dy > 0, CEIL_Y / np.maximum(dy, 1e-4), 1e9)
    t = np.minimum(tw, np.minimum(tf, tc))
    wall = (tw <= tf) & (tw <= tc)
    floor = (tf < tw) & (tf <= tc)
    hy = dy * t
    wc = np.array([0.21, 0.13, 0.078], np.float32)
    shade = 0.5 + 0.5 * np.clip((hy - FLOOR_Y) / (CEIL_Y - FLOOR_Y), 0, 1)
    wcol = wc * shade[..., None]
    wcol = np.where((hy < -0.75)[..., None], wcol * 0.6, wcol)
    wcol = wcol + np.exp(-((hy + 0.73) / 0.015) ** 2)[..., None] * np.array([0.28, 0.2, 0.09], np.float32)
    fcol = np.array([0.06, 0.04, 0.027], np.float32) * np.ones_like(wcol)
    ccol = np.array([0.03, 0.021, 0.016], np.float32) * np.ones_like(wcol)
    col = np.where(wall[..., None], wcol, np.where(floor[..., None], fcol, ccol))
    col = col * np.exp(-np.clip(t, 0, 60) / 9.0)[..., None]
    vx, vy = w2 / 2 - math.tan(yaw) * f, h2 / 2
    r = np.sqrt(((x - vx) / 120) ** 2 + ((y - vy) / 160) ** 2)
    col += (np.exp(-r * r) * 0.06)[..., None] * np.array([1.0, 0.75, 0.45], np.float32)
    return upscale(np.clip(col, 0, 1))

_glow = None
def _glowtex():
    global _glow
    if _glow is None:
        _glow = glow_tex(256, (0.9, 0.62, 0.34), 1.8)
    return _glow

def _frame_geom(j):
    spec = S6_FRAMES[j]
    side = -1 if j % 2 == 0 else 1
    asp = 16 / 9 if spec[0] == "v" else photo(spec[1]).height / photo(spec[1]).width
    h = 0.95 if asp < 1 else 1.05
    w = h / asp
    z = 3.4 + 1.45 * j
    return spec, side, w, h, z

def _frame_content(spec, t, size=None):
    if spec[0] == "p":
        if size is None:
            return _ptex(spec[1], 700, "frame")
        return view(photo_mip(spec[1], 1100), 0.5, 0.5, 1.0, size)
    fr = vframe(spec[1], (spec[2] + max(0.0, t - S6_T0) * 0.9) % (vdur(spec[1]) - 0.1))
    if size is None:
        f2 = fr.copy(); f2.thumbnail((560, 560), Image.BILINEAR)
        return framed_tex(f2, 560)
    return view(fr, 0.5, 0.5, 1.0, size)

_car_full = None
def _car_target():
    global _car_full
    if _car_full is None:
        _car_full = view(photo("car"), 0.47, 0.55, 1.25)
    return _car_full

CELL_ORDER = [0, 2, 1, 3, 5, 4, 6, 8, 9, 11, 10, 12, 14, 13]  # 14 frames -> cells (7 is the heart)

def _s6_cam(t):
    u = lin(t, S6_T0, S6_STOP)
    z = mix(0.0, CAM_END, eio(u) * 0.75 + u * 0.25)
    sway = 0.30 * math.sin((t - S6_T0) * 0.75) * (1 - smooth(lin(t, S6_STOP - 1.5, S6_STOP)))
    return Cam(0.03 * math.sin(t * 0.4), 0.15, z, yaw=sway)

def scene6(t):
    cam = _s6_cam(t)
    canvas = Image.fromarray(to_u8(_hall_bg(cam.yaw)))
    glow = _glowtex()
    asm = t >= S6_STOP - 0.05
    order = sorted(range(len(S6_FRAMES)), key=lambda j: -(_frame_geom(j)[4] - cam.z))
    if not asm:
        for j in order:  # reflections, light pools
            spec, side, w, h, z = _frame_geom(j)
            if z - cam.z < 0.3:
                continue
            x = side * (HALL_X - 0.01)
            yaw = -side * math.pi / 2
            draw_card(canvas, cam, glow, (x, 0.6, z), w * 2.0, 2.6, yaw=yaw, alpha=0.6, mode="add")
            draw_card(canvas, cam, glow, (side * (HALL_X - 0.4), FLOOR_Y + 0.002, z), 0.8, w * 1.8,
                      pitch=-math.pi / 2, alpha=0.30, mode="add")
        for j in order:
            spec, side, w, h, z = _frame_geom(j)
            if z - cam.z < 0.3:
                continue
            tex = _frame_content(spec, t)
            x = side * (HALL_X - 0.015)
            yaw = -side * math.pi / 2
            refl = tex.transpose(Image.FLIP_TOP_BOTTOM)
            draw_card(canvas, cam, refl, (x, 2 * FLOOR_Y - 0.25, z), w * 1.12, h * 1.12, yaw=yaw, alpha=0.16)
            draw_card(canvas, cam, tex, (x, 0.25, z), w * 1.12, h * 1.12, yaw=yaw)
        arr = to_f(canvas)
        _s6_parts.draw(arr, cam, t, k=0.55, size=0.005, far=14)
        return flash(arr, 1 - eout(lin(t, S6_T0, S6_T0 + 0.7)))
    # ---------- assembly: every memory flies into one family portrait
    car = _car_target()
    zc = cam.z
    cw3, ch3 = 360 * D_GRID / cam.f, 384 * D_GRID / cam.f
    gap = mix(0.9, 1.0, smooth(lin(t, S6_END - 1.3, S6_END - 0.25)))
    draws = []
    for j in range(len(S6_FRAMES)):
        spec, side, w, h, z = _frame_geom(j)
        cell = CELL_ORDER[j]
        r, c = divmod(cell, 3)
        tgt = np.array([cam.x + ((c + 0.5) * 360 - W / 2) * D_GRID / cam.f, cam.y - ((r + 0.5) * 384 - H / 2) * D_GRID / cam.f, zc + D_GRID])
        start = np.array([side * (HALL_X - 0.015), 0.25, max(z, zc + 0.9)])
        t_go = S6_STOP + 0.11 * j
        p = eio(lin(t, t_go, t_go + 2.1))
        q = smooth(lin(t, t_go + 1.7, t_go + 2.6))
        pos = start + (tgt - start) * p
        yaw = -side * math.pi / 2 * (1 - p)
        ww, hh = mix(w * 1.12, cw3 * gap, p * 0.0 + q), mix(h * 1.12, ch3 * gap, q)
        a = 1.0 if z >= zc + 0.9 else smooth(lin(t, t_go, t_go + 0.6))
        tw = 360; th = max(16, int(tw * hh / ww))
        kb = smooth(lin(p, 0.1, 0.4))
        if kb <= 0:
            tex = _frame_content(spec, t)
        elif kb >= 1:
            tex = _frame_content(spec, t, (tw, th))
        else:
            tex = Image.blend(_frame_content(spec, t).resize((tw, th), Image.BILINEAR),
                              _frame_content(spec, t, (tw, th)), kb)
        if q > 0:
            piece = car.crop((c * 360, r * 384, c * 360 + 360, r * 384 + 384)).resize((tw, th), Image.BILINEAR)
            tex = Image.blend(tex.resize((tw, th)), piece, q)
        draws.append((pos[2] - zc, tex, pos, ww, hh, yaw, a))
    # the heart of the picture appears first
    hk = smooth(lin(t, S6_STOP + 0.2, S6_STOP + 1.2))
    piece = car.crop((360, 2 * 384, 720, 3 * 384))
    tgt = np.array([cam.x, cam.y - ((2.5) * 384 - H / 2) * D_GRID / cam.f, zc + D_GRID])
    draws.append((D_GRID + 0.001, piece, tgt, cw3 * gap, ch3 * gap, 0.0, hk))
    draws.sort(key=lambda d: -d[0])
    for dz, tex, pos, ww, hh, yaw, a in draws:
        draw_card(canvas, cam, tex, pos, ww, hh, yaw=yaw, alpha=a)
    arr = to_f(canvas)
    fin = smooth(lin(t, S6_END - 0.45, S6_END))
    if fin > 0:
        arr = arr * (1 - fin) + to_f(car) * fin
    _s6_parts.draw(arr, cam, t, k=0.5 * (1 - fin), size=0.005, far=14)
    return arr
_s6_parts = Particles(220, ((-0.95, -1.4, 0), (0.95, 2.2, 26)), seed=8)

# ================================================================== SCENE 7
# 97.67 – 110.33 s : the finale – pull back, memories become golden light
S7_T0 = beat(136)
S7_MEM = [("seminar", -330, -770, -0.10), ("diploma", 330, -800, 0.08), ("theatre", -470, -430, 0.06),
          ("bbq", 470, -400, -0.07), ("stage", -470, 430, -0.05), ("hotel", 460, 470, 0.07),
          ("beach", -300, 800, 0.05), ("kids", 330, 780, -0.08)]
_s7_pts = None
def _s7_particles():
    global _s7_pts
    if _s7_pts is None:
        r = np.random.default_rng(21)
        L = []
        for j, (key, ox, oy, rot_) in enumerate(S7_MEM):
            thumb = photo_mip(key, 64)
            n = 110
            u, v = r.random(n), r.random(n)
            cols = np.array([np.asarray(thumb.getpixel((int(a * (thumb.width - 1)), int(b * (thumb.height - 1)))), np.float32) / 255
                             for a, b in zip(u, v)])
            L.append(dict(u=u, v=v, col=cols, vel=np.stack([(r.random(n) - 0.5) * 90, -40 - r.random(n) * 110], 1),
                          ph=r.random(n) * 6.28, sz=1.5 + r.random(n) * 3.0))
        _s7_pts = L
    return _s7_pts
_s7_amb = Particles(200, ((-1.6, -2.6, 2.0), (1.6, 2.6, 6.0)), seed=12)

def scene7(t):
    car = photo("car")
    u = eio(lin(t, S7_T0, 104.6))
    z = lmix(1.25, 0.62, u) * (1 - 0.06 * lin(t, 104.6, TOTAL))
    hd = 1920 * z; wd = hd * car.width / car.height
    fx, fy = mix(0.47, 0.5, u), mix(0.55, 0.5, u)
    cx = W / 2 - (fx - 0.5) * wd
    cy = mix(960, 930, u) - (fy - 0.5) * hd
    s_rel = hd / 1190.0
    canvas = blank()
    arr0 = to_f(canvas)
    # warm halo behind the main print
    hk = smooth(lin(z, 1.05, 0.7))
    if hk > 0:
        yy, xx = np.ogrid[0:H, 0:W]
        rr = np.sqrt(((xx - cx) / (wd * 0.75)) ** 2 + ((yy - cy) / (hd * 0.72)) ** 2)
        arr0 += (np.exp(-rr ** 2 * 1.6) * 0.22 * hk)[..., None] * np.array([1.0, 0.7, 0.4], np.float32)
    canvas = Image.fromarray(to_u8(arr0))
    # surrounding memories (in the same plane, revealed by the pull-back)
    for j, (key, ox, oy, rr_) in enumerate(S7_MEM):
        td = 101.6 + 0.42 * j
        a = (1 - smooth(lin(t, td, td + 1.3))) * smooth(lin(z, 1.0, 0.8))
        if a <= 0:
            continue
        tex = _ptex(key, 420)
        m = 250 * s_rel
        sw, sh = (m, m * tex.height / tex.width) if tex.width >= tex.height else (m * tex.width / tex.height, m)
        px, py = cx + ox * s_rel, cy + oy * s_rel
        c, s = math.cos(rr_), math.sin(rr_)
        pts = [(px + (-sw / 2) * c - (-sh / 2) * s, py + (-sw / 2) * s + (-sh / 2) * c),
               (px + (sw / 2) * c - (-sh / 2) * s, py + (sw / 2) * s + (-sh / 2) * c),
               (px + (sw / 2) * c - (sh / 2) * s, py + (sw / 2) * s + (sh / 2) * c),
               (px + (-sw / 2) * c - (sh / 2) * s, py + (-sw / 2) * s + (sh / 2) * c)]
        draw_quad(canvas, tex, pts, alpha=a * 0.85)
    # cream border appears once the print is smaller than the frame
    bk = smooth(lin(z, 1.0, 0.85))
    if bk > 0:
        b = 0.03 * hd
        draw_quad(canvas, Image.new("RGB", (8, 8), CREAM),
                  [(cx - wd / 2 - b, cy - hd / 2 - b), (cx + wd / 2 + b, cy - hd / 2 - b),
                   (cx + wd / 2 + b, cy + hd / 2 + b), (cx - wd / 2 - b, cy + hd / 2 + b)], alpha=bk)
    draw_quad(canvas, car, [(cx - wd / 2, cy - hd / 2), (cx + wd / 2, cy - hd / 2),
                            (cx + wd / 2, cy + hd / 2), (cx - wd / 2, cy + hd / 2)])
    arr = to_f(canvas)
    # memories dissolve into golden light
    for j, (key, ox, oy, rr_) in enumerate(S7_MEM):
        td = 101.6 + 0.42 * j
        e = t - td
        if e < 0 or e > 4.0:
            continue
        P = _s7_particles()[j]
        m = 250 * s_rel
        tex = _ptex(key, 420)
        sw, sh = (m, m * tex.height / tex.width) if tex.width >= tex.height else (m * tex.width / tex.height, m)
        lx, ly = (P["u"] - 0.5) * sw, (P["v"] - 0.5) * sh
        c, s = math.cos(rr_), math.sin(rr_)
        px = cx + ox * s_rel + lx * c - ly * s + P["vel"][:, 0] * e + 18 * np.sin(e * 2 + P["ph"])
        py = cy + oy * s_rel + lx * s + ly * c + P["vel"][:, 1] * e - 12 * e * e
        g = lin(e, 0.2, 1.6)
        col = P["col"] * (1 - g) + np.array([1.0, 0.78, 0.42]) * g
        inten = smooth(lin(e, 0.0, 0.5)) * (1 - smooth(lin(e, 1.0, 3.6))) * 0.9
        add_sprites(arr, px, py, P["sz"] * (1 + e * 0.4), np.full(len(px), inten), col)
    amb_k = smooth(lin(t, 100.0, 102.5)) * (1 - smooth(lin(t, 107.0, 109.5)))
    _s7_amb.draw(arr, Cam(0, 0, 0), t, k=amb_k * 0.8, size=0.004, far=7, drift=(0, 0.12, 0))
    fade = 1 - smooth(lin(t, 106.8, 110.0))
    return arr * fade

# ================================================================== master
SCENES = [(0.0, 7.0, scene1), (7.0, 19.0, scene2), (19.0, beat(50), scene3),
          (beat(50), beat(78), scene4), (beat(78), beat(110), scene5),
          (beat(110), beat(136), scene6), (beat(136), TOTAL + 1, scene7)]

def frame(i):
    t = i / FPS
    for t0, t1, fn in SCENES:
        if t0 - 1e-6 <= t < t1 - 1e-6:
            arr = fn(t)
            break
    if isinstance(arr, Image.Image):
        arr = to_f(arr)
    return to_u8(arr)
