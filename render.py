"""QARSAQBAEV THEATRE - «Сахна тілі» Instagram Reel renderer.

Usage:
    python3 render.py <variant A|B|C> <out.mp4> [--preview]

Pipeline
  1. every shot of the edit list is cut from its source clip with FFmpeg
     (auto-rotation, 60->30 fps or true slow motion, crop/scale to 9:16,
     unified colour grade), streamed into Python as raw frames;
  2. Python adds animated punch-ins, typography, fades, the logo finale and
     film grain, and pipes the frames into libx264;
  3. the soundtrack is mixed from the students' and teacher's natural sound
     (denoised, EQ'd, compressed) + the original score + SFX, with automatic
     ducking of the music under voices, loudness-normalised to -14 LUFS.
"""
import json
import math
import os
import subprocess
import sys
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.environ.get("SRC_DIR", "/tmp/claude-0/s/264294535419/scratchpad/src")
WORK = os.environ.get("WORK_DIR", "/tmp/claude-0/s/264294535419/scratchpad/work")
FONTS = os.path.join(ROOT, "assets", "fonts")
LOGO = os.path.join(ROOT, "assets", "logo.jpg")
os.makedirs(WORK, exist_ok=True)

W, H, FPS, SR = 1080, 1920, 30, 48000
NAVY = np.array([0x10, 0x1C, 0x30], np.float32)
GOLD = (0xD6, 0xB5, 0x7A)

TL = json.load(open(os.path.join(ROOT, "build", "timeline.json")))
DUR = TL["duration"]
NF = int(round(DUR * FPS))


def src(n):
    for ext in (".mov", ".mp4", ".MOV", ".MP4"):
        p = os.path.join(SRC, n + ext)
        if os.path.exists(p):
            return p
    raise FileNotFoundError(n)


# --------------------------------------------------------------------------
# EDIT DECISION LIST
#   t0/t1   : position on the reel timeline (s)
#   clip    : source file, sin = source in-point (s)
#   speed   : 1 = real time, 0.5 = true slow motion from 60 fps material
#   z,cx,cy : crop zoom and centre (normalised source coords)
#   z2      : zoom at the end of the shot (slow push-in); punch = quick
#             punch-in amount at the head of the shot
#   ag      : gain of the shot's own (synchronous) sound, 0 = muted
# --------------------------------------------------------------------------
def S(t0, t1, clip, sin, z, cx, cy, z2=None, speed=1.0, ag=1.0, punch=0.0, note=""):
    return dict(t0=t0, t1=t1, clip=clip, sin=sin, z=z, cx=cx, cy=cy,
                z2=z2 if z2 else z * 1.05, speed=speed, ag=ag, punch=punch, note=note)


HOOKS = {
    # A: the strangest-looking exercise - "tongue clock" inside the cheeks
    "A": [S(0.0, 2.2, "IMG_0453", 24.0, 1.55, 0.55, 0.50, 1.68, ag=1.0, punch=0.10,
            note="tongue-clock articulation close-up; teacher: «Мына жақтарын созыңдар»")],
    # B: handheld backstage line-up, teacher: «Деммен, деммен»
    "B": [S(0.0, 2.2, "IMG_0449", 0.40, 1.15, 0.60, 0.55, 1.28, ag=1.0, punch=0.08,
            note="backstage line-up, teacher «Деммен, деммен»")],
    # C: students facing the empty auditorium, chorus «Ра-ро-ру-ры»
    "C": [S(0.0, 2.2, "IMG_0455", 2.30, 1.12, 0.55, 0.50, 1.25, ag=1.0, punch=0.08,
            note="line facing the big hall, chorus «Ра-ро-ру»")],
}
HOOK_TEXT = {
    "A": ["БҰЛ БАЛАЛАР", "НЕ ІСТЕП ЖАТЫР?"],
    "B": ["САХНАНЫҢ", "СІЗ КӨРМЕЙТІН БЕТІ"],
    "C": ["ҮЛКЕН САХНАҒА ДАЙЫНДЫҚ", "ОСЫЛАЙ БАСТАЛАДЫ"],
}

BODY = [
    # ---- 02.2-05.0 intrigue: fast faces & gestures on the beat
    S(2.2, 3.0, "IMG_0455", 12.75, 1.25, 0.60, 0.50, 1.32, punch=0.06, note="chorus «Ра-ру-ро-ре»"),
    S(3.0, 3.5, "IMG_0449", 15.00, 1.30, 0.55, 0.50, 1.36, ag=0.5, note="boy close-up, focused"),
    S(3.5, 4.0, "IMG_0444", 1.25, 1.80, 0.48, 0.48, 1.88, note="«Бір дегенім…»"),
    S(4.0, 4.5, "IMG_0441", 3.85, 2.00, 0.50, 0.55, 2.08, note="«Мен актермін»"),
    S(4.5, 5.0, "IMG_0463", 8.00, 1.60, 0.50, 0.45, 1.68, note="gesture study"),
    # ---- 05.0-09.0 title: chorus to the hall, teacher demonstrates
    S(5.0, 7.5, "IMG_0455", 6.90, 1.12, 0.50, 0.50, 1.24, punch=0.05, note="chorus «Ра-ро-ру-рә»"),
    S(7.5, 9.0, "IMG_0455", 18.70, 1.20, 0.45, 0.42, 1.27, note="teacher «ру-ры»"),
    # ---- 09.0-16.5 dynamic: ТЫНЫС ДИКЦИЯ ДАУЫС ИНТОНАЦИЯ ЭМОЦИЯ
    S(9.0, 9.75, "IMG_0449", 0.45, 1.15, 0.60, 0.55, 1.20, punch=0.06, note="«Деммен» (breath)"),
    S(9.75, 10.5, "IMG_0449", 1.20, 1.45, 0.62, 0.50, 1.52),
    S(10.5, 11.25, "IMG_0445", 0.00, 1.30, 0.45, 0.45, 1.36, punch=0.06, note="fast diction"),
    S(11.25, 12.0, "IMG_0445", 0.75, 1.90, 0.45, 0.36, 1.98),
    S(12.0, 12.75, "IMG_0449", 25.50, 1.20, 0.50, 0.50, 1.26, punch=0.06, note="humming «ұм»"),
    S(12.75, 13.5, "IMG_0449", 26.25, 1.50, 0.55, 0.42, 1.58),
    S(13.5, 14.25, "IMG_0466", 10.40, 1.70, 0.45, 0.45, 1.78, punch=0.06, note="«Келдің бе?»"),
    S(14.25, 15.0, "IMG_0465", 9.05, 1.70, 0.58, 0.50, 1.78, note="«Келдің бе?»"),
    S(15.0, 15.75, "IMG_0441", 6.30, 2.00, 0.50, 0.58, 2.08, punch=0.06, note="«Мен актермін!»"),
    S(15.75, 16.5, "IMG_0464", 6.00, 1.60, 0.50, 0.48, 1.68, note="expressive gesture"),
    # ---- 16.5-22.3 real rehearsal room: voices forward, subtitles
    S(16.5, 18.3, "IMG_0453", 10.40, 1.40, 0.50, 0.55, 1.47, note="teacher instruction"),
    S(18.3, 20.3, "IMG_0453", 22.00, 1.60, 0.55, 0.48, 1.70, ag=0.0, note="tongue-clock"),
    S(20.3, 22.3, "IMG_0449", 28.00, 1.20, 0.50, 0.50, 1.27, note="«Араның ызыңдағанын…»"),
    # ---- 22.3-28.0 emotional rise: close-ups, slow motion
    S(22.3, 23.6, "IMG_0449", 16.40, 1.25, 0.55, 0.48, 1.36, speed=0.5, ag=0.0, note="listening, slow-mo"),
    S(23.6, 24.8, "IMG_0452", 1.20, 1.40, 0.35, 0.55, 1.48, ag=0.35, note="teacher watching"),
    S(24.8, 26.0, "IMG_0449", 44.00, 1.30, 0.42, 0.45, 1.40, speed=0.5, ag=0.0, note="girl close-up"),
    S(26.0, 27.0, "IMG_0446", 3.20, 1.40, 0.45, 0.45, 1.48, speed=0.6, ag=0.0, note="passing the mic"),
    S(27.0, 28.0, "IMG_0449", 40.25, 1.10, 0.50, 0.45, 1.16, ag=0.9, note="laugh «Ойнат!»"),
    # ---- 28.0-34.0 climax
    S(28.0, 29.0, "IMG_0444", 1.20, 1.80, 0.48, 0.48, 1.90, ag=0.0, punch=0.06, note="recitation"),
    S(29.0, 29.5, "IMG_0464", 7.00, 1.60, 0.50, 0.45, 1.68, ag=0.0),
    S(29.5, 30.0, "IMG_0463", 8.30, 1.60, 0.50, 0.45, 1.68, ag=0.0),
    S(30.0, 30.5, "IMG_0446", 5.75, 1.70, 0.50, 0.42, 1.78, ag=0.0),
    S(30.5, 31.6, "IMG_0444", 3.70, 1.90, 0.48, 0.42, 2.00, ag=0.0),
    S(31.6, 34.0, "IMG_0455", 0.00, 1.10, 0.50, 0.50, 1.26, speed=0.5, ag=0.0, note="facing the big hall"),
]

# extra natural-sound clips (J/L-cuts, sound bridges): clip, src in, src out, timeline start, gain
EXTRA_AUDIO = [
    ("IMG_0453", 12.65, 14.75, 18.25, 1.0),   # «Тура солай айналдырамыз, жақтың ішінде»
    ("IMG_0444", 1.20, 4.78, 28.00, 1.0),     # «Бір дегенім — білім … төрт дегенім — талап»
    ("IMG_0455", 7.50, 9.40, 7.50, 0.55),     # chorus tail bridging under the teacher
]

# --------------------------------------------------------------------------
# TEXT EVENTS  (start, end, kind, lines, y-centre)
# --------------------------------------------------------------------------
TEXTS = [
    (2.35, 4.95, "statement", ["ЖОҚ, БҰЛ ЖАЙ ҒАНА", "ОЙЫН ЕМЕС…"], 1330),
    (5.15, 8.90, "title", ["САХНА ТІЛІ"], 1210),
    (5.55, 8.90, "subtitle_small", ["Жас актерлердің дайындық барысы"], 1355),
    (9.00, 10.50, "word", ["ТЫНЫС"], 1330),
    (10.50, 12.00, "word", ["ДИКЦИЯ"], 1330),
    (12.00, 13.50, "word", ["ДАУЫС"], 1330),
    (13.50, 15.00, "word", ["ИНТОНАЦИЯ"], 1330),
    (15.00, 16.50, "word", ["ЭМОЦИЯ"], 1330),
    (16.60, 18.35, "caption", ["— Солдан оңға қарай айналады ғой?"], 1420),
    (18.40, 20.30, "caption", ["— Тура солай айналдырамыз,", "жақтың ішінде."], 1420),
    (20.40, 22.25, "caption", ["— Араның ызыңдағанын", "білесіңдер ме?"], 1420),
    (22.55, 25.00, "statement", ["БІЗ ТЕК СӨЙЛЕУДІ", "ҮЙРЕТПЕЙМІЗ…"], 1330),
    (25.20, 27.95, "statement_gold", ["ӨЗ ДАУЫСЫН ТАБУҒА", "КӨМЕКТЕСЕМІЗ."], 1330),
    (28.90, 31.45, "statement_big", ["БҮГІН — ЖАТТЫҒУ."], 1340),
    (31.60, 33.80, "gold_big", ["ЕРТЕҢ —", "ҮЛКЕН САХНА."], 1300),
]


# --------------------------------------------------------------------------
# helpers
# --------------------------------------------------------------------------
def ease_out(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3


def ease_in_out(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def font(name, size, wght=None):
    f = ImageFont.truetype(os.path.join(FONTS, name), size)
    if wght is not None:
        f.set_variation_by_axes([wght])
    f._name, f._wght = name, wght
    return f


def text_layer(lines, fnt, fill, tracking=0, line_gap=1.18, gradient=None, shadow=True,
               glow=None, max_w=W - 170):
    """Render centred multi-line text into an RGBA float image (premultiplied)."""
    # shrink to fit width
    while True:
        widths = []
        for ln in lines:
            w = sum(fnt.getlength(c) for c in ln) + tracking * (len(ln) - 1)
            widths.append(w)
        if max(widths) <= max_w or fnt.size < 20:
            break
        fnt = font(fnt._name, int(fnt.size * 0.94), fnt._wght)
    asc, desc = fnt.getmetrics()
    lh = int((asc + desc) * line_gap)
    pad = 60
    tw = int(max(widths)) + pad * 2
    th = lh * len(lines) + pad * 2
    mask = Image.new("L", (tw, th), 0)
    d = ImageDraw.Draw(mask)
    for i, ln in enumerate(lines):
        x = (tw - widths[i]) / 2
        y = pad + i * lh
        for c in ln:
            d.text((x, y), c, font=fnt, fill=255)
            x += fnt.getlength(c) + tracking
    m = np.asarray(mask, np.float32) / 255.0
    rgb = np.zeros((th, tw, 3), np.float32)
    if gradient is not None:
        ys = np.linspace(0, 1, th)[:, None]
        stops = gradient
        col = np.zeros((th, 1, 3), np.float32)
        for k in range(len(stops) - 1):
            p0, c0 = stops[k]
            p1, c1 = stops[k + 1]
            sel = (ys >= p0) & (ys <= p1)
            f = np.where(sel, (ys - p0) / max(p1 - p0, 1e-6), 0)
            for ch in range(3):
                col[:, :, ch] = np.where(sel, c0[ch] + (c1[ch] - c0[ch]) * f, col[:, :, ch])
        rgb[:] = col
    else:
        rgb[:] = np.array(fill, np.float32)
    rgb /= 255.0
    out = np.zeros((th, tw, 4), np.float32)
    if shadow:
        sh = np.asarray(mask.filter(ImageFilter.GaussianBlur(10)), np.float32) / 255.0 * 0.65
        sh2 = np.asarray(mask.filter(ImageFilter.GaussianBlur(3)), np.float32) / 255.0 * 0.45
        sh = np.maximum(np.roll(sh, 4, axis=0), np.roll(sh2, 2, axis=0))
        out[..., 3] = sh
    if glow is not None:
        g = np.asarray(mask.filter(ImageFilter.GaussianBlur(18)), np.float32) / 255.0 * glow[1]
        gc = np.array(glow[0], np.float32) / 255.0
        a = out[..., 3]
        out[..., :3] = out[..., :3] * (1 - g[..., None]) + gc * g[..., None]
        out[..., 3] = a + g * (1 - a)
    a = out[..., 3]
    out[..., :3] = out[..., :3] * (1 - m[..., None]) + rgb * m[..., None]
    out[..., 3] = m + a * (1 - m)
    return out


def composite(frame, layer, cx, cy, alpha=1.0, scale=1.0, reveal=None, add=False):
    """Alpha-composite premultiplied RGBA layer onto float frame (0..1)."""
    if alpha <= 0.003:
        return
    L = layer
    if abs(scale - 1.0) > 0.002:
        h, w = L.shape[:2]
        nw, nh = max(2, int(w * scale)), max(2, int(h * scale))
        chans = [np.asarray(Image.fromarray(L[..., c]).resize((nw, nh), Image.BILINEAR)) for c in range(4)]
        L = np.stack(chans, -1)
    h, w = L.shape[:2]
    x0, y0 = int(cx - w / 2), int(cy - h / 2)
    fx0, fy0 = max(0, x0), max(0, y0)
    fx1, fy1 = min(W, x0 + w), min(H, y0 + h)
    if fx1 <= fx0 or fy1 <= fy0:
        return
    sub = L[fy0 - y0:fy1 - y0, fx0 - x0:fx1 - x0]
    a = sub[..., 3] * alpha
    rgb = sub[..., :3] * alpha
    if reveal is not None:
        # soft left->right wipe; reveal in 0..1
        xs = np.linspace(0, 1, sub.shape[1])[None, :]
        edge = 0.18
        m = np.clip((reveal * (1 + edge) - xs) / edge, 0, 1)
        a = a * m
        rgb = rgb * m[..., None]
    region = frame[fy0:fy1, fx0:fx1]
    if add:
        region += rgb
    else:
        region *= (1 - a[..., None])
        region += rgb


# --------------------------------------------------------------------------
# text style factory
# --------------------------------------------------------------------------
GOLD_GRAD = [(0.0, (250, 232, 190)), (0.42, (226, 196, 136)), (0.58, (196, 160, 96)),
             (0.8, (232, 206, 150)), (1.0, (170, 132, 72))]
_cache = {}


def styled(kind, lines):
    key = (kind, tuple(lines))
    if key in _cache:
        return _cache[key]
    if kind in ("statement", "hook"):
        L = text_layer(lines, font("Montserrat.ttf", 74 if kind == "statement" else 88, 800),
                       (255, 255, 255), tracking=3)
    elif kind == "hook_gold":
        L = text_layer(lines, font("Montserrat.ttf", 88, 800), GOLD, tracking=3)
    elif kind == "statement_gold":
        L = text_layer(lines, font("Montserrat.ttf", 74, 800), GOLD, tracking=3, gradient=GOLD_GRAD)
    elif kind == "statement_big":
        L = text_layer(lines, font("Montserrat.ttf", 92, 800), (255, 255, 255), tracking=4)
    elif kind == "gold_big":
        L = text_layer(lines, font("Cormorant.ttf", 150, 700), GOLD, tracking=6, gradient=GOLD_GRAD,
                       line_gap=1.0, glow=((214, 181, 122), 0.35))
    elif kind == "title":
        L = text_layer(lines, font("Cormorant.ttf", 190, 700), GOLD, tracking=14, gradient=GOLD_GRAD,
                       glow=((214, 181, 122), 0.30))
    elif kind == "subtitle_small":
        L = text_layer(lines, font("Montserrat.ttf", 42, 500), (255, 255, 255), tracking=4)
    elif kind == "word":
        L = text_layer(lines, font("Montserrat.ttf", 118, 800), (255, 255, 255), tracking=22)
    elif kind == "caption":
        L = text_layer(lines, font("Montserrat.ttf", 50, 600), (255, 255, 255), tracking=1, line_gap=1.25)
    elif kind == "premiere":
        L = text_layer(lines, font("Cormorant.ttf", 100, 700), GOLD, tracking=10, gradient=GOLD_GRAD,
                       shadow=False, glow=((214, 181, 122), 0.25), max_w=W - 120)
    elif kind == "soon":
        L = soon_layer(lines[0])
    else:
        raise ValueError(kind)
    _cache[key] = L
    return L


def soon_layer(txt):
    """«ЖУЫРДА»: metallic gold with a subtle extruded 3D depth."""
    f = font("Cormorant.ttf", 250, 700)
    face = text_layer([txt], f, GOLD, tracking=18, gradient=GOLD_GRAD, shadow=False,
                      glow=((214, 181, 122), 0.30))
    h, w = face.shape[:2]
    out = np.zeros((h + 24, w + 24, 4), np.float32)
    dark = face.copy()
    dark[..., :3] = dark[..., 3:4] * np.array([92, 66, 30], np.float32) / 255.0
    for k in range(12, 0, -1):          # extrusion
        sl = out[k:k + h, k // 2:k // 2 + w]
        a = dark[..., 3:4] * 0.9
        sl *= (1 - a)
        sl += dark * 0.9
    sl = out[0:h, 0:w]
    a = face[..., 3:4]
    sl *= (1 - a)
    sl += face
    return out


_scrim = {}


def scrim(frame, cy, hh, strength):
    """Soft dark gradient band behind text for legibility on bright shots."""
    key = (int(cy), int(hh))
    if key not in _scrim:
        ys = np.arange(H, dtype=np.float32)
        g = np.exp(-((ys - cy) / hh) ** 2)
        _scrim[key] = g[:, None, None]
    frame *= 1 - strength * _scrim[key]


def draw_text_event(frame, t, ev):
    t0, t1, kind, lines, cy = ev
    if t < t0 - 0.2 or t > t1 + 0.2:
        return
    L = styled(kind, lines)
    sa = min(1.0, (t - t0 + 0.2) / 0.4, (t1 + 0.2 - t) / 0.4)
    if kind != "subtitle_small":
        scrim(frame, cy, max(170, L.shape[0] * 0.75), (0.62 if kind in ('gold_big', 'title') else 0.5) * sa)
    if t < t0 or t > t1:
        return
    dt, rem = t - t0, t1 - t
    fade_out = min(1.0, rem / 0.22)
    if kind in ("hook", "hook_gold"):
        k = ease_out(dt / 0.28)
        composite(frame, L, W / 2, cy, alpha=min(1, dt / 0.12) * fade_out, scale=1.22 - 0.22 * k)
    elif kind == "word":
        k = ease_out(dt / 0.25)
        composite(frame, L, W / 2, cy + 30 * (1 - k), alpha=min(1, dt / 0.12) * min(1, rem / 0.12),
                  scale=1.08 - 0.08 * k + 0.02 * dt)
        # gold rule under the word
        wline = int((L.shape[1] - 120) * ease_out((dt - 0.05) / 0.4))
        if wline > 4:
            y = int(cy + L.shape[0] / 2 - 52)
            a = min(1, rem / 0.12)
            frame[y:y + 4, W // 2 - wline // 2:W // 2 + wline // 2] = (
                frame[y:y + 4, W // 2 - wline // 2:W // 2 + wline // 2] * (1 - a) + np.array(GOLD) / 255 * a)
    elif kind in ("title", "gold_big", "premiere"):
        k = ease_out(dt / 0.9)
        composite(frame, L, W / 2, cy, alpha=fade_out, scale=1.06 - 0.06 * k + 0.012 * dt,
                  reveal=ease_in_out(dt / 0.85))
    elif kind == "caption":
        composite(frame, L, W / 2, cy, alpha=min(1, dt / 0.15) * min(1, rem / 0.15))
    else:  # statement / statement_gold / statement_big / subtitle_small
        k = ease_out(dt / 0.45)
        composite(frame, L, W / 2, cy + 24 * (1 - k), alpha=min(1, dt / 0.3) * fade_out,
                  scale=1.0 + 0.012 * dt)


# --------------------------------------------------------------------------
# video stage 1: shot extraction with FFmpeg (grade + crop)
# --------------------------------------------------------------------------
GRADE = ("eq=contrast=1.07:saturation=0.84:gamma=0.97,"
         "colorbalance=rs=-0.025:gs=-0.005:bs=0.045:rm=0.02:gm=0.0:bm=-0.02:rh=0.05:gh=0.025:bh=-0.04,"
         "curves=all='0/0.025 0.25/0.215 0.5/0.49 0.75/0.775 1/0.97',"
         "hue=s=1:h=0,"
         "unsharp=5:5:0.55:5:5:0.0,"
         "vignette=angle=PI/4.2:mode=forward")


def probe_size(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                   "stream=width,height:stream_side_data=rotation", "-of", "json", path])
    j = json.loads(out)["streams"][0]
    w, h = j["width"], j["height"]
    rot = 0
    for sd in j.get("side_data_list", []):
        if "rotation" in sd:
            rot = int(sd["rotation"])
    if abs(rot) == 90:
        w, h = h, w
    return w, h


def shot_reader(sh):
    """Yield graded RGB frames (uint8 HxWx3) for a shot, cropped at its widest zoom."""
    path = src(sh["clip"])
    sw, sh_ = probe_size(path)
    zmin = min(sh["z"], sh["z2"])
    # crop window (9:16) at zmin, clamped inside the frame
    cw = sw / zmin
    ch = cw * 16 / 9
    if ch > sh_ / zmin * 1.0001 and sh_ * 9 / 16 <= sw:
        ch = sh_ / zmin
        cw = ch * 9 / 16
    cw, ch = min(cw, sw), min(ch, sh_)
    x = min(max(sh["cx"] * sw - cw / 2, 0), sw - cw)
    y = min(max(sh["cy"] * sh_ - ch / 2, 0), sh_ - ch)
    sh["_win"] = (cw, ch)
    n = int(round((sh["t1"] - sh["t0"]) * FPS)) + 2
    dur_src = (sh["t1"] - sh["t0"]) * sh["speed"] + 0.3
    # supersample a bit so punch-ins stay sharp
    ow, oh = int(W * 1.12) // 2 * 2, int(H * 1.12) // 2 * 2
    vf = (f"setpts=PTS/{sh['speed']},fps={FPS},"
          f"crop={int(cw)}:{int(ch)}:{int(x)}:{int(y)},scale={ow}:{oh}:flags=lanczos,{GRADE}")
    cmd = ["ffmpeg", "-v", "quiet", "-ss", f"{sh['sin']:.3f}", "-t", f"{dur_src:.3f}", "-i", path,
           "-vf", vf, "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    fs = ow * oh * 3
    last = None
    for _ in range(n):
        b = p.stdout.read(fs)
        if len(b) < fs:
            break
        last = np.frombuffer(b, np.uint8).reshape(oh, ow, 3)
        yield last
    p.stdout.close()
    p.wait()
    while True:            # pad (should not happen)
        yield last


# --------------------------------------------------------------------------
# finale graphics
# --------------------------------------------------------------------------
def load_logo():
    im = Image.open(LOGO).convert("RGB")
    # frame the artwork (Q + wordmark) - the logo itself is not altered
    W0, H0 = im.size
    im = im.crop((int(W0 * 0.05), int(H0 * 0.03), int(W0 * 0.95), int(H0 * 0.92)))
    lw = 1000
    lh = int(im.height * lw / im.width)
    im = im.resize((lw, lh), Image.LANCZOS)
    a = np.asarray(im, np.float32) / 255.0
    # feathered window: the logo artwork itself stays untouched, only the
    # rectangular edges of the picture dissolve into the navy background
    ys, xs = np.mgrid[0:lh, 0:lw]
    nx = (xs / lw - 0.5) / 0.5
    ny = (ys / lh - 0.5) / 0.5
    r = (np.abs(nx) ** 5.0 + np.abs(ny) ** 5.0) ** 0.2
    alpha = np.clip((1.0 - r) / 0.09, 0, 1) ** 1.5
    out = np.zeros((lh, lw, 4), np.float32)
    out[..., :3] = a * alpha[..., None]
    out[..., 3] = alpha
    # brightness mask of the gold artwork for glow / light sweep
    lum = a.mean(axis=2)
    gold_mask = np.clip((lum - 0.35) / 0.35, 0, 1) * alpha
    return out, gold_mask


def make_bg():
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt(((xs - W / 2) / W) ** 2 + ((ys - H * 0.42) / H) ** 2)
    base = NAVY / 255.0
    bg = np.ones((H, W, 3), np.float32) * base
    bg *= (1.25 - 1.1 * np.clip(r, 0, 1))[..., None] ** 1.2
    # faint top spotlight cone (stage light)
    cone = np.exp(-((xs - W / 2) / (180 + ys * 0.42)) ** 2) * np.clip(1 - ys / (H * 0.95), 0, 1) ** 1.6
    bg += cone[..., None] * np.array([0.10, 0.085, 0.055], np.float32) * 0.55
    return np.clip(bg, 0, 1)


class Particles:
    def __init__(self, n=55, seed=3):
        r = np.random.default_rng(seed)
        self.x = r.uniform(0, W, n)
        self.y = r.uniform(200, H - 200, n)
        self.vx = r.uniform(-6, 6, n)
        self.vy = r.uniform(-18, -6, n)
        self.s = r.uniform(1.2, 3.2, n)
        self.a = r.uniform(0.15, 0.5, n)
        self.ph = r.uniform(0, 6.28, n)

    def draw(self, frame, t, alpha):
        if alpha <= 0:
            return
        for i in range(len(self.x)):
            x = (self.x[i] + self.vx[i] * t) % W
            y = (self.y[i] + self.vy[i] * t) % H
            a = self.a[i] * alpha * (0.6 + 0.4 * math.sin(t * 1.3 + self.ph[i]))
            rr = int(self.s[i] * 3)
            x0, y0 = int(x) - rr, int(y) - rr
            if x0 < 0 or y0 < 0 or x0 + 2 * rr + 1 >= W or y0 + 2 * rr + 1 >= H:
                continue
            yy, xx = np.mgrid[-rr:rr + 1, -rr:rr + 1]
            g = np.exp(-(xx ** 2 + yy ** 2) / (2 * self.s[i] ** 2))[..., None]
            frame[y0:y0 + 2 * rr + 1, x0:x0 + 2 * rr + 1] += g * np.array([1.0, 0.85, 0.55]) * a * 0.5


def finale_frame(t, bg, logo, gmask, parts):
    E = TL["events"]
    L0 = TL["sections"]["logo"][0]
    P0 = TL["sections"]["premiere"][0]
    S0 = E["soon"]
    f = bg.copy()
    tb = t - L0
    # fade in from black
    fin = ease_in_out(tb / 0.7)
    # gold light bloom behind the logo
    parts.draw(f, t, min(1, max(0, (t - L0 - 0.5) / 1.5)) * 0.8)
    # logo motion: centre -> upper centre
    mv = ease_in_out((t - (P0 - 0.35)) / 0.9)
    cy = 900 + (610 - 900) * mv
    sc = (0.93 + 0.07 * ease_out(tb / 1.8)) * (1 - 0.12 * mv)
    la = ease_in_out((tb - 0.15) / 1.1)
    # glow (soft outer light) from the gold artwork only
    if not hasattr(finale_frame, "_glow"):
        gm = Image.fromarray((gmask * 255).astype(np.uint8))
        g1 = np.asarray(gm.filter(ImageFilter.GaussianBlur(28)), np.float32) / 255.0
        glow = np.zeros(gmask.shape + (4,), np.float32)
        glow[..., :3] = g1[..., None] * np.array([0.84, 0.71, 0.48])
        glow[..., 3] = 0
        finale_frame._glow = glow
    pulse = 0.55 + 0.45 * math.exp(-max(0, t - E["logo_boom"]) * 1.6) + 0.08 * math.sin(t * 2.0)
    composite(f, logo, W / 2, cy, alpha=la, scale=sc)
    composite(f, finale_frame._glow, W / 2, cy, alpha=la * pulse * 0.9, scale=sc, add=True)
    # light sweep across the logo artwork (gold parts only)
    for t_sw in (L0 + 0.9, S0 + 1.2):
        ps = (t - t_sw) / 1.3
        if 0 <= ps <= 1:
            h, w = gmask.shape
            ys, xs = np.mgrid[0:h, 0:w]
            band = np.exp(-(((xs + ys * 0.5) / (w + h * 0.5)) - (ps * 1.3 - 0.15)) ** 2 / 0.004)
            sw = np.zeros((h, w, 4), np.float32)
            sw[..., :3] = (band * gmask)[..., None] * np.array([1.0, 0.92, 0.72]) * 0.55
            composite(f, sw, W / 2, cy, alpha=la, scale=sc, add=True)
    # «ПРЕМЬЕРАҒА ДАЙЫНДЫҚ»
    tp = t - (P0 + 0.25)
    if tp > 0:
        Lp = styled("premiere", ["ПРЕМЬЕРАҒА ДАЙЫНДЫҚ"])
        composite(f, Lp, W / 2, 1065, alpha=ease_in_out(tp / 0.6), reveal=ease_in_out(tp / 1.2),
                  scale=1.03 - 0.03 * ease_out(tp / 1.5))
        # thin gold rules
        wl = int(300 * ease_out((tp - 0.4) / 1.0))
        if wl > 2:
            for yy in (1135,):
                a = 0.8 * ease_in_out((tp - 0.4) / 0.6)
                seg = f[yy:yy + 2, W // 2 - wl:W // 2 + wl]
                fade = np.abs(np.linspace(-1, 1, seg.shape[1]))[None, :, None]
                f[yy:yy + 2, W // 2 - wl:W // 2 + wl] = seg * (1 - a * (1 - fade)) + np.array(GOLD) / 255 * a * (1 - fade)
    # «ЖУЫРДА»
    ts = t - S0
    if ts > 0:
        Ls = styled("soon", ["ЖУЫРДА"])
        k = ease_out(ts / 0.55)
        composite(f, Ls, W / 2, 1320, alpha=min(1, ts / 0.25), scale=1.22 - 0.22 * k + 0.008 * ts)
        ps = (ts - 1.0) / 1.4
        if 0 <= ps <= 1:     # metallic light sweep over the letters
            h, w = Ls.shape[:2]
            xs = np.arange(w)[None, :]
            ys = np.arange(h)[:, None]
            band = np.exp(-(((xs + ys * 0.4) / (w + h * 0.4)) - (ps * 1.4 - 0.2)) ** 2 / 0.003)
            sw = np.zeros((h, w, 4), np.float32)
            sw[..., :3] = (band * Ls[..., 3])[..., None] * np.array([1.0, 0.95, 0.8]) * 0.6
            composite(f, sw, W / 2, 1320, scale=1.0 + 0.008 * ts, add=True)
    f *= fin
    return f


# --------------------------------------------------------------------------
# audio
# --------------------------------------------------------------------------
def read_audio(clip, a, b):
    """Mono 48 kHz natural sound, denoised + EQ'd + compressed."""
    path = src(clip)
    af = ("highpass=f=85,lowpass=f=12000,afftdn=nr=12:nf=-42,"
          "equalizer=f=250:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.0:g=3,"
          "acompressor=threshold=-24dB:ratio=3:attack=8:release=120:makeup=2")
    pre = 0.4
    s0 = max(0.0, a - pre)
    cmd = ["ffmpeg", "-v", "error", "-ss", f"{s0:.3f}", "-t", f"{b - s0 + 0.2:.3f}", "-i", path, "-map", "0:a:0",
           "-af", af, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
    x = np.frombuffer(subprocess.check_output(cmd), np.int16).astype(np.float32) / 32768
    off = int((a - s0) * SR)
    return x[off:off + int((b - a) * SR)]


def fade_edges(x, fi=0.02, fo=0.04):
    n = len(x)
    a, b = min(n, int(fi * SR)), min(n, int(fo * SR))
    if a:
        x[:a] *= np.linspace(0, 1, a)
    if b:
        x[n - b:] *= np.linspace(1, 0, b)
    return x


def level(x, target_db=-19.0):
    """Normalise speech to a common loudness (active-speech RMS)."""
    if len(x) == 0:
        return x
    h = 2400
    k = len(x) // h
    if k == 0:
        return x
    rms = np.sqrt(np.mean(x[:k * h].reshape(k, h) ** 2, axis=1) + 1e-12)
    act = rms[rms > np.max(rms) * 0.25]
    cur = 20 * np.log10(np.sqrt(np.mean(act ** 2)) + 1e-9)
    g = 10 ** ((target_db - cur) / 20)
    return x * min(g, 8.0)


def read_wav(p):
    with wave.open(p) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        return x.reshape(-1, w.getnchannels()).T


def build_audio(shots, out_wav):
    n = int(DUR * SR)
    voice = np.zeros(n, np.float32)
    for sh in shots:
        if sh["ag"] <= 0 or sh["speed"] != 1.0:
            continue
        d = sh["t1"] - sh["t0"]
        x = level(read_audio(sh["clip"], sh["sin"], sh["sin"] + d)) * sh["ag"]
        x = fade_edges(x.copy())
        i = int(sh["t0"] * SR)
        voice[i:i + len(x)] += x[: n - i]
    for clip, a, b, t, g in EXTRA_AUDIO:
        x = fade_edges(level(read_audio(clip, a, b)).copy() * g, 0.05, 0.12)
        i = int(t * SR)
        voice[i:i + len(x)] += x[: n - i]
    voice = np.tanh(voice * 1.1) / 1.1
    music = read_wav(TL["out_music"])[:, :n]
    sfx = read_wav(TL["out_sfx"])[:, :n]
    if music.shape[1] < n:
        music = np.pad(music, ((0, 0), (0, n - music.shape[1])))
        sfx = np.pad(sfx, ((0, 0), (0, n - sfx.shape[1])))
    # ducking envelope from voice activity
    h = 480
    k = n // h
    env = np.sqrt(np.mean(voice[:k * h].reshape(k, h) ** 2, axis=1))
    env = np.clip((20 * np.log10(env + 1e-6) + 46) / 16, 0, 1)
    sm = np.zeros_like(env)
    for i in range(k):         # fast attack, slow release
        prev = sm[i - 1] if i else 0
        c = 0.35 if env[i] > prev else 0.012
        sm[i] = prev + (env[i] - prev) * c
    duck = 1 - 0.62 * sm
    duck = np.repeat(duck, h)
    duck = np.pad(duck, (0, n - len(duck)), constant_values=duck[-1])
    # section-level music automation
    tt = np.arange(n) / SR
    sec = TL["sections"]
    auto = np.ones(n, np.float32)
    auto *= np.where(tt < sec["hook"][1], 0.0, 1.0)
    r0, r1 = sec["real"]
    auto *= np.where((tt >= r0) & (tt < r1), 0.42, 1.0)
    mus = music * duck * auto * 0.62
    mix = mus + sfx * 0.55 + voice[None, :] * 1.0
    tmp = out_wav + ".raw.wav"
    y = (np.clip(mix, -1, 1) * 32767).astype("<i2").T.copy()
    with wave.open(tmp, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(y.tobytes())
    # master: gentle glue compression + loudness normalisation for Reels (-14 LUFS)
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af",
                           "acompressor=threshold=-18dB:ratio=2:attack=15:release=200,"
                           "loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000",
                           "-ar", "48000", out_wav])
    os.remove(tmp)


# --------------------------------------------------------------------------
# main render
# --------------------------------------------------------------------------
def render(variant, out_path, preview=False):
    shots = HOOKS[variant] + BODY
    texts = [(0.15, 2.15, "hook", HOOK_TEXT[variant], 1300)] + TEXTS
    if variant == "A":
        texts[0] = (0.15, 2.15, "hook", HOOK_TEXT["A"], 1300)
    audio_path = os.path.join(WORK, f"mix_{variant}.wav")
    build_audio(shots, audio_path)

    bg = make_bg()
    logo, gmask = load_logo()
    parts = Particles()
    rng = np.random.default_rng(11)
    grain = [rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32) for _ in range(6)]
    grain = [np.asarray(Image.fromarray(g).resize((W, H), Image.BILINEAR))[..., None] for g in grain]

    enc = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
           "-r", str(FPS), "-i", "-", "-i", audio_path,
           "-c:v", "libx264", "-preset", "medium" if preview else "slow", "-crf", "24" if preview else "16",
           "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-color_primaries", "bt709",
           "-color_trc", "bt709", "-colorspace", "bt709", "-movflags", "+faststart",
           "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-shortest", out_path]
    p = subprocess.Popen(enc, stdin=subprocess.PIPE)

    fade0, fade1 = 33.2, 34.0
    si = 0
    reader = None
    cur = None
    for fi in range(NF):
        t = fi / FPS
        if t < TL["sections"]["logo"][0]:
            while si < len(shots) and t >= shots[si]["t1"] - 1e-6:
                si += 1
                reader = None
            sh = shots[min(si, len(shots) - 1)]
            if reader is None or cur is not sh:
                reader = shot_reader(sh)
                cur = sh
                lt = None
            raw = next(reader)
            ls = t - sh["t0"]
            d = sh["t1"] - sh["t0"]
            zmin = min(sh["z"], sh["z2"])
            z = sh["z"] + (sh["z2"] - sh["z"]) * ease_in_out(ls / d) * 0.6 + (sh["z2"] - sh["z"]) * 0.4 * (ls / d)
            z += sh["punch"] * zmin * (1 - ease_out(ls / 0.35))
            rel = z / zmin                    # >= 1
            oh, ow = raw.shape[:2]
            cw, ch = ow / rel, oh / rel
            x0 = (ow - cw) / 2
            y0 = (oh - ch) / 2
            img = Image.fromarray(raw).resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + cw, y0 + ch))
            frame = np.asarray(img, np.float32) / 255.0
            # exposure balance between shots
            if lt is None:
                lum = float(frame.mean())
                lt = float(np.clip(0.36 / max(lum, 0.05), 0.85, 1.25))
            frame = frame * lt
            frame = np.clip(frame, 0, 1.0)
            for ev in texts:
                draw_text_event(frame, t, ev)
            if fade0 <= t:
                frame *= 1 - ease_in_out((t - fade0) / (fade1 - fade0))
            gs = 0.022
        else:
            frame = finale_frame(t, bg, logo, gmask, parts)
            gs = 0.014
        frame += grain[fi % 6] * gs
        out = (np.clip(frame, 0, 1) * 255 + 0.5).astype(np.uint8)
        p.stdin.write(out.tobytes())
        if fi % 150 == 0:
            print(f"  frame {fi}/{NF}", flush=True)
    p.stdin.close()
    p.wait()
    print("done", out_path)


if __name__ == "__main__":
    v = sys.argv[1] if len(sys.argv) > 1 else "A"
    o = sys.argv[2] if len(sys.argv) > 2 else os.path.join(WORK, f"reel_{v}.mp4")
    render(v, o, preview="--preview" in sys.argv)
