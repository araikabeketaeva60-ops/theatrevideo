"""Cut the storyboard panels, poster silhouette and logo into
public/assets/images. Run once:  python3 scripts/prepare-images.py <storyboard> <poster> <logo>
(The prepared images are committed, so this is only needed for new source art.)"""
import sys
from PIL import Image, ImageFilter, ImageDraw

storyboard, poster, logo = sys.argv[1:4]
OUT = "public/assets/images/"

sb = Image.open(storyboard).convert("RGB")
W, H = 376, 668
INSET = 20
panels = {
    "scene1-curtains": (72, 131), "scene2-chair": (472, 131), "scene3-script": (872, 131),
    "scene4-child": (72, 1085), "scene6-stage": (872, 1085),
}
for name, (x, y) in panels.items():
    box = (x + INSET, y + INSET, x + W - INSET, y + H - INSET)
    p = sb.crop(box)
    pw, ph = p.size  # trim to exact 9:16
    th = round(pw * 16 / 9)
    if th <= ph:
        top = (ph - th) // 2
        p = p.crop((0, top, pw, top + th))
    else:
        tw = round(ph * 9 / 16)
        left = (pw - tw) // 2
        p = p.crop((left, 0, left + tw, ph))
    p = p.resize((1080, 1920), Image.LANCZOS)
    p = p.filter(ImageFilter.UnsharpMask(radius=2.2, percent=60, threshold=2))
    p.save(OUT + name + ".jpg", quality=92)

# Mother & child silhouette from the poster (no baked-in lettering)
po = Image.open(poster).convert("RGB")
crop = po.crop((110, 285, 850, 765))
crop = crop.resize((crop.width * 2, crop.height * 2), Image.LANCZOS)
crop = crop.filter(ImageFilter.UnsharpMask(radius=2, percent=50, threshold=2))
crop.save(OUT + "mother-child.jpg", quality=92)

# Logo: cut out the circle with a transparent background
lg = Image.open(logo).convert("RGBA")
s = min(lg.size)
mask = Image.new("L", (s * 4, s * 4), 0)
ImageDraw.Draw(mask).ellipse((10, 10, s * 4 - 10, s * 4 - 10), fill=255)
mask = mask.resize((s, s), Image.LANCZOS)
lg = lg.crop((0, 0, s, s))
lg.putalpha(mask)
lg = lg.resize((800, 800), Image.LANCZOS)
lg.save(OUT + "logo.png", optimize=True)
print("done")
