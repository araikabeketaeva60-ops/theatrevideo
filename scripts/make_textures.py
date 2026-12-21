"""Procedurally generate textures (wood, paper, leather, film grain) - no external images."""
import numpy as np
from PIL import Image, ImageFilter
rng = np.random.default_rng(7)
OUT = "public/tex/"

def fbm(h, w, octaves=6, seed=0, base=4):
    r = np.random.default_rng(seed)
    acc = np.zeros((h, w)); amp = 1.0; tot = 0
    for o in range(octaves):
        s = base * 2**o
        g = r.random((s + 1, int(s * w / h) + 2))
        im = Image.fromarray((g * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        acc += amp * np.asarray(im, float) / 255; tot += amp; amp *= 0.5
    return acc / tot

# --- Wood table (planks running vertically, anisotropic grain) ---
H, W = 2400, 1800
def aniso(h, w, seed, sy, sx, oct=5):
    small = fbm(sy, sx, oct, seed, base=3)
    return np.asarray(Image.fromarray((small*255).astype(np.uint8)).resize((w, h), Image.BICUBIC), float)/255
y, x = np.mgrid[0:H, 0:W].astype(float)
planks = 5
pw = W / planks
img = np.zeros((H, W, 3))
for p in range(planks):
    sl = (x >= p * pw) & (x < (p + 1) * pw)
    n = aniso(H, W, 20 + p, 60, 900)
    lx = x - p * pw
    rings = np.sin(lx * 0.09 + n * 9 + p * 3)
    streak = aniso(H, W, 40 + p, 30, 1800, 3)
    t = 0.55 + 0.18 * rings + 0.45 * (streak - 0.5)
    tone = 0.85 + 0.3 * rng.random()
    c0 = np.array([52, 30, 18]) * tone; c1 = np.array([132, 84, 48]) * tone
    for k in range(3):
        img[..., k] = np.where(sl, c0[k] + (c1[k] - c0[k]) * np.clip(t, 0, 1), img[..., k])
for p in range(1, planks):
    g = np.exp(-((x - p * pw) ** 2) / 5.0)
    img *= (1 - 0.8 * g)[..., None]
img = np.clip(img, 0, 255)
Image.fromarray(img.astype(np.uint8)).save(OUT + "wood.jpg", quality=90)

# --- Paper (aged warm) ---
H, W = 1200, 900
n1 = fbm(H, W, 7, 3, base=6); n2 = fbm(H, W, 3, 4, base=150)
base = np.array([245, 238, 222], float)
img = base[None, None, :] * (0.93 + 0.08 * n1[..., None] + 0.03 * (n2[..., None] - 0.5))
yy, xx = np.mgrid[0:H, 0:W]
d = np.minimum.reduce([xx, yy, W - xx, H - yy]).astype(float)
edge = np.clip(d / 90, 0, 1) ** 0.5
img *= (0.86 + 0.14 * edge)[..., None]
img[..., 2] *= (0.96 + 0.04 * edge)
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(OUT + "paper.jpg", quality=92)

# --- Navy leather ---
H, W = 1200, 900
cells = fbm(H, W, 2, 5, base=120)
n = fbm(H, W, 6, 6, base=8)
crack = np.abs(np.sin(cells * 60)) ** 0.25
v = 0.75 + 0.25 * n + 0.08 * (crack - 0.8)
base = np.array([16, 28, 48], float) * 1.25
img = base[None, None, :] * v[..., None]
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(OUT + "leather.jpg", quality=92)

# --- Film grain tile (RGBA) ---
S = 512
g = rng.normal(0.5, 0.18, (S, S))
a = np.clip(np.abs(g - 0.5) * 2, 0, 1) * 70
rgb = np.clip(g * 255, 0, 255)
im = np.dstack([rgb, rgb, rgb, a]).astype(np.uint8)
Image.fromarray(im, "RGBA").save(OUT + "grain.png")

# --- Blurred veo bg for board sides / CTA ---
for name in ["veo_face", "veo_first"]:
    im = Image.open(f"public/{name}.jpg").filter(ImageFilter.GaussianBlur(28))
    im.save(f"public/tex/{name}_blur.jpg", quality=90)
print("ok")
