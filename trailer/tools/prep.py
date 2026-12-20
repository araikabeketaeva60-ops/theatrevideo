"""Cut and colour-grade every shot listed in src/timeline.json with FFmpeg.

Each shot becomes public/clips/<id>.mp4: 1080x1920, 30 fps, silent (audio is mixed
separately by mix.py). The grade rolls off the bright school-hall highlights, warms
the image slightly and keeps skin tones natural.
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

ROOT = sys.argv[1] if len(sys.argv) > 1 else "."
SRC = os.environ.get("SRC_DIR", "../footage")
tl = json.load(open(f"{ROOT}/src/timeline.json"))
os.makedirs(f"{ROOT}/public/clips", exist_ok=True)

GRADE = ",".join([
    "eq=brightness=-0.025:contrast=1.07:saturation=0.9:gamma=0.96",
    "curves=master='0/0.015 0.25/0.21 0.6/0.6 0.85/0.8 1/0.88'",
    "colorbalance=rs=0.05:gs=-0.01:bs=-0.03:rm=0.02:gm=0:bm=-0.03:rh=0.03:gh=0.01:bh=-0.05",
    "unsharp=5:5:0.45:5:5:0",
])


def src_path(name):
    for f in os.listdir(SRC):
        if name in f:
            return os.path.join(SRC, f)
    raise FileNotFoundError(name)


def job(s):
    out = f"{ROOT}/public/clips/{s['id']}.mp4"
    vf = []
    if "crop" in s:  # w:h:x:y in source pixels (after autorotate, 720x1280 space)
        vf.append(f"crop={s['crop']}")
    vf += ["scale=1080:1920:flags=lanczos,setsar=1", GRADE, "fps=30", "format=yuv420p"]
    if s.get("speed"):
        vf.insert(0, f"setpts=PTS/{s['speed']}")
    dur_src = s["dur"] * s.get("speed", 1) + 0.2
    cmd = ["ffmpeg", "-v", "error", "-y", "-ss", str(s["in"]), "-t", f"{dur_src:.3f}", "-i", src_path(s["src"]),
           "-an", "-vf", ",".join(vf), "-c:v", "libx264", "-preset", "medium", "-crf", "14", out]
    subprocess.run(cmd, check=True)
    return s["id"]


with ThreadPoolExecutor(4) as ex:
    for r in ex.map(job, tl["shots"]):
        print("clip", r, flush=True)
