"""Render a contact sheet of frames at given times (for checking)."""
import sys, time
from PIL import Image
import scenes
from engine import FPS
times = [float(x) for x in sys.argv[2:]]
out = sys.argv[1]
ims = []
for t in times:
    t0 = time.time(); a = scenes.frame(int(round(t * FPS))); dt = time.time() - t0
    print(f"t={t:.2f} {dt*1000:.0f}ms", flush=True)
    ims.append(Image.fromarray(a).resize((270, 480)))
cols = min(8, len(ims)); rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * 270, rows * 480))
for i, im in enumerate(ims):
    sheet.paste(im, ((i % cols) * 270, (i // cols) * 480))
sheet.save(out, quality=88)
