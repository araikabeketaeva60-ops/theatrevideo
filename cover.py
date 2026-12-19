"""4:5 Reels cover (1080x1350) from a real frame of the footage."""
import subprocess, sys, numpy as np
from PIL import Image
import render as R
CW, CH = 1080, 1350
clip, t = "IMG_0449", 44.4          # focused student, cinematic close-up
path = R.src(clip)
vf = f"crop=iw:iw*1.25:0:0,scale={CW}:{CH}:flags=lanczos,{R.GRADE}"
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-ss", str(t), "-i", path, "-frames:v", "1",
                               "-vf", vf, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
f = np.frombuffer(raw, np.uint8).reshape(CH, CW, 3).astype(np.float32) / 255
ys = np.arange(CH, dtype=np.float32)[:, None, None]
f *= 1 - 0.78 * np.clip((ys - CH * 0.55) / (CH * 0.45), 0, 1) ** 1.3       # cinematic bottom gradient
f = f * (1 - 0.25 * np.clip((ys - CH * 0.55) / (CH * 0.45), 0, 1)) + R.NAVY / 255 * 0.25 * np.clip((ys - CH * 0.55) / (CH * 0.45), 0, 1)
R.W, R.H = CW, CH
main = R.text_layer(["САХНАНЫҢ", "СІЗ КӨРМЕЙТІН БЕТІ"], R.font("Cormorant.ttf", 118, 700), R.GOLD,
                    tracking=4, gradient=R.GOLD_GRAD, line_gap=1.0, glow=((214, 181, 122), 0.3), max_w=CW - 110)
R.composite(f, main, CW / 2, 1040)
sub = R.text_layer(["QARSAQBAEV THEATRE"], R.font("Montserrat.ttf", 36, 600), (255, 255, 255), tracking=10)
R.composite(f, sub, CW / 2, 1225)
y = 1186
f[y:y + 2, CW // 2 - 150:CW // 2 + 150] = np.array(R.GOLD) / 255
Image.fromarray((np.clip(f, 0, 1) * 255).astype(np.uint8)).save(sys.argv[1], quality=95)
