"""Small 2.5D/3D compositing engine on top of PIL + numpy.

Everything is rendered at 1080x1920 (9:16).  Photos are drawn either full-bleed
(`view`) or as planes in 3D space (`draw_quad` + `Cam`).  Additive light
(particles, glows, flashes, leaks, burns) is done in float numpy.
"""
import os, json, math
from functools import lru_cache
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

W, H, FPS = 1080, 1920, 30
WORK = os.environ.get("FILM_WORK", "/tmp/claude-0/s/156357019374/scratchpad/work")
META = json.load(open(f"{WORK}/meta.json")) if os.path.exists(f"{WORK}/meta.json") else {}

# ---------------------------------------------------------------- math utils
def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x

def lin(t, t0, t1):
    return clamp((t - t0) / (t1 - t0)) if t1 != t0 else float(t >= t1)

def smooth(x):
    x = clamp(x); return x * x * (3 - 2 * x)

def eio(x):  # cubic ease in-out
    x = clamp(x)
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2

def eout(x):
    x = clamp(x); return 1 - (1 - x) ** 3

def ein(x):
    x = clamp(x); return x ** 3

def mix(a, b, k):
    return a + (b - a) * k

def lmix(a, b, k):  # log-space mix for scales
    return math.exp(mix(math.log(a), math.log(b), k))

def beat(k):  # 90 BPM grid, downbeat at 7.0 s
    return 7.0 + k * (2.0 / 3.0)

# ---------------------------------------------------------------- media
_photo_cache = {}
def photo(key):
    im = _photo_cache.get(key)
    if im is None:
        im = Image.open(f"{WORK}/photos/{key}.jpg").convert("RGB"); im.load()
        _photo_cache[key] = im
    return im

_mip_cache = {}
def photo_mip(key, maxdim):
    k = (key, maxdim)
    if k not in _mip_cache:
        im = photo(key).copy(); im.thumbnail((maxdim, maxdim), Image.LANCZOS)
        _mip_cache[k] = im
    return _mip_cache[k]

@lru_cache(maxsize=96)
def _vload(key, idx):
    im = Image.open(f"{WORK}/v/{key}/{idx:05d}.jpg").convert("RGB"); im.load(); return im

def vframe(key, t):
    m = META[key]
    idx = int(round(t * m["fps"])) + 1
    idx = max(1, min(m["n"], idx))
    return _vload(key, idx)

def vdur(key):
    m = META[key]; return m["n"] / m["fps"]

# ---------------------------------------------------------------- 2D framing
def crop_box(iw, ih, cx, cy, zoom, ow=W, oh=H):
    s = max(ow / iw, oh / ih) * zoom
    cw, ch = ow / s, oh / s
    x0 = clamp(cx * iw - cw / 2, 0, max(0, iw - cw))
    y0 = clamp(cy * ih - ch / 2, 0, max(0, ih - ch))
    return (x0, y0, x0 + cw, y0 + ch)

def view(img, cx=0.5, cy=0.5, zoom=1.0, size=(W, H)):
    """Cover-crop `img` to `size`, centred on normalised focus (cx,cy)."""
    ow, oh = size
    box = crop_box(img.width, img.height, cx, cy, zoom, ow, oh)
    return img.resize((ow, oh), Image.BICUBIC, box=box, reducing_gap=2.5)

def view_box(img, box, size=(W, H)):
    return img.resize(size, Image.BICUBIC, box=box, reducing_gap=2.5)

# ---------------------------------------------------------------- 3D
def persp_coeffs(dst, src):
    A, B = [], []
    for (x, y), (u, v) in zip(dst, src):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); B.append(v)
    return np.linalg.solve(np.array(A, float), np.array(B, float))

_mask_cache = {}
def _mask(w, h):
    k = (w, h)
    if k not in _mask_cache:
        m = Image.new("L", (w, h), 0)
        ImageDraw.Draw(m).rectangle([1, 1, w - 2, h - 2], fill=255)
        _mask_cache[k] = m
    return _mask_cache[k]

def draw_quad(canvas, tex, pts, alpha=1.0, mode="normal"):
    """Map texture `tex` onto the screen quad pts=[TL,TR,BR,BL]."""
    if alpha <= 0.003:
        return
    pts = np.asarray(pts, float)
    if not np.all(np.isfinite(pts)):
        return
    x0 = int(math.floor(pts[:, 0].min())); x1 = int(math.ceil(pts[:, 0].max()))
    y0 = int(math.floor(pts[:, 1].min())); y1 = int(math.ceil(pts[:, 1].max()))
    cx0, cy0 = max(0, x0), max(0, y0)
    cx1, cy1 = min(canvas.width, x1), min(canvas.height, y1)
    if cx1 - cx0 < 2 or cy1 - cy0 < 2:
        return
    # mip: avoid heavy minification aliasing
    edge = max(np.hypot(*(pts[1] - pts[0])), np.hypot(*(pts[2] - pts[3])), 2)
    if tex.width > edge * 1.6:
        nw = max(8, int(edge * 1.25)); nh = max(8, int(tex.height * nw / tex.width))
        tex = tex.resize((nw, nh), Image.BILINEAR, reducing_gap=2.0)
    tw, th = tex.size
    local = pts - [cx0, cy0]
    try:
        c = persp_coeffs(local, [(0, 0), (tw, 0), (tw, th), (0, th)])
    except np.linalg.LinAlgError:
        return
    size = (cx1 - cx0, cy1 - cy0)
    warped = tex.transform(size, Image.PERSPECTIVE, tuple(c), Image.BICUBIC)
    m = _mask(tw, th).transform(size, Image.PERSPECTIVE, tuple(c), Image.BILINEAR)
    if alpha < 0.997:
        a = alpha
        m = m.point([int(i * a) for i in range(256)])
    if mode == "normal":
        canvas.paste(warped, (cx0, cy0), m)
    else:  # additive
        region = canvas.crop((cx0, cy0, cx1, cy1))
        warped = ImageChops.multiply(warped, m.convert("RGB"))
        canvas.paste(ImageChops.add(region, warped), (cx0, cy0))

class Cam:
    def __init__(self, x=0.0, y=0.0, z=0.0, f=1500.0, roll=0.0, yaw=0.0):
        self.x, self.y, self.z, self.f, self.roll, self.yaw = x, y, z, f, roll, yaw

    def project(self, P):
        P = np.asarray(P, float) - [self.x, self.y, self.z]
        if self.yaw:
            c, s = math.cos(self.yaw), math.sin(self.yaw)
            x = P[:, 0] * c - P[:, 2] * s; z = P[:, 0] * s + P[:, 2] * c
            P = np.stack([x, P[:, 1], z], 1)
        z = P[:, 2]
        sx = P[:, 0] * self.f / z; sy = -P[:, 1] * self.f / z
        if self.roll:
            c, s = math.cos(self.roll), math.sin(self.roll)
            sx, sy = sx * c - sy * s, sx * s + sy * c
        return np.stack([sx + W / 2, sy + H / 2], 1), z

def rot(P, yaw=0.0, pitch=0.0, roll=0.0):
    P = np.asarray(P, float)
    if roll:
        c, s = math.cos(roll), math.sin(roll)
        P = np.stack([P[:, 0] * c - P[:, 1] * s, P[:, 0] * s + P[:, 1] * c, P[:, 2]], 1)
    if pitch:
        c, s = math.cos(pitch), math.sin(pitch)
        P = np.stack([P[:, 0], P[:, 1] * c - P[:, 2] * s, P[:, 1] * s + P[:, 2] * c], 1)
    if yaw:
        c, s = math.cos(yaw), math.sin(yaw)
        P = np.stack([P[:, 0] * c + P[:, 2] * s, P[:, 1], -P[:, 0] * s + P[:, 2] * c], 1)
    return P

def card_corners(center, w, h, yaw=0.0, pitch=0.0, roll=0.0):
    loc = np.array([[-w / 2, h / 2, 0], [w / 2, h / 2, 0], [w / 2, -h / 2, 0], [-w / 2, -h / 2, 0]])
    return rot(loc, yaw, pitch, roll) + np.asarray(center, float)

def draw_card(canvas, cam, tex, center, w, h, yaw=0.0, pitch=0.0, roll=0.0, alpha=1.0,
              near=0.12, mode="normal"):
    P = card_corners(center, w, h, yaw, pitch, roll)
    pts, z = cam.project(P)
    if np.any(z < near):
        return None
    draw_quad(canvas, tex, pts, alpha, mode)
    return pts

# ---------------------------------------------------------------- textures
CREAM = (243, 234, 216)

def print_tex(img, maxdim=900, border=0.035, color=CREAM):
    """Photo print with a thin cream border."""
    im = img.copy(); im.thumbnail((maxdim, maxdim), Image.LANCZOS)
    b = max(2, int(max(im.size) * border))
    out = Image.new("RGB", (im.width + 2 * b, im.height + 2 * b), color)
    out.paste(im, (b, b))
    return out

def framed_tex(img, maxdim=800):
    """Gallery frame: dark gilded moulding + cream mat."""
    im = img.copy(); im.thumbnail((maxdim, maxdim), Image.LANCZOS)
    mat = max(3, int(max(im.size) * 0.045)); fr = max(3, int(max(im.size) * 0.05))
    w, h = im.width + 2 * (mat + fr), im.height + 2 * (mat + fr)
    out = Image.new("RGB", (w, h), (0, 0, 0))
    d = ImageDraw.Draw(out)
    for i in range(fr):  # bevelled gold
        k = i / max(1, fr - 1)
        g = 0.55 + 0.45 * math.sin(k * math.pi)
        col = (int(150 * g + 30), int(112 * g + 20), int(55 * g + 10))
        d.rectangle([i, i, w - 1 - i, h - 1 - i], outline=col)
    d.rectangle([fr, fr, w - 1 - fr, h - 1 - fr], fill=(232, 222, 202))
    out.paste(im, (fr + mat, fr + mat))
    return out

def glow_tex(size=256, color=(1.0, 0.72, 0.42), power=2.2):
    y, x = np.mgrid[-1:1:size * 1j, -1:1:size * 1j]
    r = np.sqrt(x * x + y * y)
    g = np.clip(1 - r, 0, 1) ** power
    arr = (g[..., None] * np.array(color) * 255).astype(np.uint8)
    return Image.fromarray(arr)

# ---------------------------------------------------------------- float FX
def to_f(img):
    return np.asarray(img, dtype=np.float32) / 255.0

def to_u8(arr):
    return (np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8)

_SPR = {}
def sprite(r):
    r = int(max(1, min(90, r)))
    if r not in _SPR:
        y, x = np.mgrid[-r:r + 1, -r:r + 1].astype(np.float32)
        d = np.sqrt(x * x + y * y) / r
        _SPR[r] = (np.exp(-d * d * 4.0) * (d <= 1)).astype(np.float32)
    return _SPR[r]

def add_sprites(arr, xs, ys, rs, ints, colors):
    Hh, Ww = arr.shape[:2]
    for x, y, r, k, c in zip(xs, ys, rs, ints, colors):
        if k <= 0.002:
            continue
        ri = int(max(1, min(90, r)))
        xi, yi = int(x), int(y)
        if xi + ri < 0 or yi + ri < 0 or xi - ri >= Ww or yi - ri >= Hh:
            continue
        s = sprite(ri)
        x0, y0 = xi - ri, yi - ri
        sx0, sy0 = max(0, -x0), max(0, -y0)
        dx0, dy0 = max(0, x0), max(0, y0)
        dx1, dy1 = min(Ww, x0 + 2 * ri + 1), min(Hh, y0 + 2 * ri + 1)
        sub = s[sy0:sy0 + dy1 - dy0, sx0:sx0 + dx1 - dx0]
        arr[dy0:dy1, dx0:dx1] += sub[..., None] * (np.asarray(c, np.float32) * k)

def screen(a, b):
    return 1 - (1 - a) * (1 - b)

def flash(arr, k, color=(1.0, 0.97, 0.9)):
    if k <= 0:
        return arr
    return arr + (np.array(color, np.float32) - arr) * clamp(k)

def hblur(arr, px):
    if px < 1.5:
        return arr
    n = 9; acc = np.zeros_like(arr)
    for s in np.linspace(-px / 2, px / 2, n):
        acc += np.roll(arr, int(round(s)), axis=1)
    return acc / n

def vblur(arr, px):
    if px < 1.5:
        return arr
    n = 9; acc = np.zeros_like(arr)
    for s in np.linspace(-px / 2, px / 2, n):
        acc += np.roll(arr, int(round(s)), axis=0)
    return acc / n

def zoomblur(img, amount):
    """Radial (seamless zoom) blur on a PIL image."""
    if amount < 0.004:
        return img
    base = to_f(img); acc = base.copy(); n = 6
    for i in range(1, n):
        z = 1 + amount * i / n
        cw, ch = W / z, H / z
        acc += to_f(img.resize((W, H), Image.BILINEAR, box=((W - cw) / 2, (H - ch) / 2, (W + cw) / 2, (H + ch) / 2)))
    return Image.fromarray(to_u8(acc / n))

_rng = np.random.default_rng(7)
_noise_lo = None
def _lowres_noise():
    global _noise_lo
    if _noise_lo is None:
        acc = np.zeros((120, 68), np.float32)
        r = np.random.default_rng(11)
        for o, wgt in [(4, 1.0), (8, 0.5), (16, 0.25), (32, 0.12)]:
            n = r.random((o * 2, max(2, int(o * 1.13)))).astype(np.float32)
            acc += wgt * np.asarray(Image.fromarray((n * 255).astype(np.uint8)).resize((68, 120), Image.BICUBIC), np.float32) / 255
        acc = (acc - acc.min()) / (acc.max() - acc.min())
        _noise_lo = acc
    return _noise_lo

def upscale(lo):
    """Upscale a small float HxWx3 field to full frame."""
    im = Image.fromarray(to_u8(lo))
    return to_f(im.resize((W, H), Image.BILINEAR))

def light_leak(t, strength, seed=0, hue=(1.0, 0.55, 0.25)):
    """Soft warm organic light leak sweeping across."""
    if strength <= 0.003:
        return None
    h, w = 96, 54
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    x /= w; y /= h
    r = np.random.default_rng(seed)
    acc = np.zeros((h, w), np.float32)
    for i in range(3):
        cx = r.random() * 1.4 - 0.2 + 0.25 * math.sin(t * 0.7 + i * 2.1 + seed)
        cy = r.random() + 0.2 * math.cos(t * 0.5 + i * 1.3)
        rad = 0.25 + 0.25 * r.random()
        acc += np.exp(-(((x - cx) / rad) ** 2 + ((y - cy) / (rad * 1.6)) ** 2))
    acc = np.clip(acc, 0, 1.5)
    col = np.stack([acc * hue[0], acc * hue[1] * (0.6 + 0.4 * acc), acc * hue[2] * acc], -1)
    return upscale(np.clip(col * strength, 0, 1))

def film_burn(p, seed=0):
    """Film burn sweeping diagonally, p in [0,1] (0.5 = peak)."""
    if p <= 0 or p >= 1:
        return None
    n = _lowres_noise()
    if seed % 2:
        n = n[::-1, ::-1]
    h, w = n.shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    g = (x / w * 0.5 + y / h * 0.5) * 0.55 + n * 0.45
    front = mix(-0.3, 1.3, p)
    d = front - g
    core = np.clip(d * 6, 0, 1)
    edge = np.exp(-((d - 0.04) / 0.09) ** 2)
    fade = math.sin(p * math.pi)
    c = np.stack([np.clip(edge * 1.2 + core * 0.9, 0, 1),
                  np.clip(edge * 0.55 + core * 0.75, 0, 1),
                  np.clip(edge * 0.15 + core * 0.55, 0, 1)], -1) * fade
    return upscale(c)

def bg_gradient(c_center=(0.11, 0.07, 0.04), c_edge=(0.01, 0.008, 0.006), cy=0.5):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt(((x - W / 2) / W) ** 2 + ((y - H * cy) / H) ** 2 * 0.6) / 0.6
    k = np.clip(r, 0, 1)[..., None]
    return (np.array(c_center, np.float32) * (1 - k) + np.array(c_edge, np.float32) * k).astype(np.float32)
