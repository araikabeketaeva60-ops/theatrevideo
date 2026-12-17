#!/usr/bin/env python3
"""Cut, reframe, retime and colour-grade every shot of src/timeline.json with FFmpeg.

Source videos are only read, never modified. Output: public/clips/<id>.mp4,
1080x1920, 30 fps, no audio, exactly `dur` frames each.

usage: prep_clips.py <source_dir> [shot_id ...]
"""
import glob
import json
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(ROOT, "src", "timeline.json")))
OUT = os.path.join(ROOT, "public", "clips")
SRC_DIR = sys.argv[1]
ONLY = set(sys.argv[2:])

# Per-source exposure trims so very different rooms sit in one look.
# (gamma, saturation) — kept gentle so skin stays natural.
TRIM = {
    "0381": (0.90, 0.95), "0378": (1.00, 0.95), "0365": (1.04, 0.95),
    "0366": (1.04, 0.95), "0377": (1.02, 0.95), "0369": (0.95, 0.95),
    "0376": (0.98, 0.95), "0370": (1.0, 0.95), "0367": (0.95, 0.95),
    "0368": (0.97, 0.95), "0371": (1.02, 0.95), "0372": (1.10, 0.97),
    "0373": (1.10, 0.97), "0374": (1.10, 0.97), "0375": (1.0, 0.95),
}

# Shared look: deep burgundy-tinted shadows, warm gold highlights,
# soft contrast with rolled-off highlights and a hint of crushed black.
LOOK = (
    "colorbalance=rs=0.035:gs=-0.015:bs=-0.01:"
    "rm=0.02:gm=0.0:bm=-0.03:"
    "rh=0.03:gh=0.012:bh=-0.05,"
    "curves=master='0/0.012 0.12/0.07 0.5/0.49 0.82/0.84 1/0.95',"
    "vibrance=intensity=0.06"
)


def src_path(n):
    return glob.glob(os.path.join(SRC_DIR, f"*IMG_{n}.*"))[0]


def dims(path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height:stream_side_data=rotation",
        "-of", "json", path])
    s = json.loads(out)["streams"][0]
    w, h = s["width"], s["height"]
    rot = 0
    for sd in s.get("side_data_list", []):
        rot = sd.get("rotation", rot)
    return (h, w) if abs(int(rot)) % 180 == 90 else (w, h)


def build(shot):
    path = src_path(shot["src"])
    W, H = dims(path)
    z = shot.get("zoom", 1.0)
    cw, ch = W / z, H / z
    x = min(max(shot.get("cx", 0.5) * W - cw / 2, 0), W - cw)
    y = min(max(shot.get("cy", 0.5) * H - ch / 2, 0), H - ch)
    crop = f"crop={cw:.1f}:{ch:.1f}:{x:.1f}:{y:.1f}"

    if "ramp" in shot:
        s1, s2, fast_out = shot["ramp"]
        a = fast_out * s1  # source seconds consumed by the fast part
        t = "((PTS-STARTPTS)*TB)"
        setpts = f"setpts='(if(lt({t},{a}),{t}/{s1},{fast_out}+({t}-{a})/{s2}))/TB'"
        src_len = a + (shot["dur"] / 30 - fast_out) * s2
        blur = "tmix=frames=2:weights='1 1',"  # a touch of motion blur on the ramp
    else:
        sp = shot.get("speed", 1.0)
        setpts = f"setpts=(PTS-STARTPTS)/{sp}"
        src_len = shot["dur"] / 30 * sp
        blur = ""

    gamma, sat = TRIM.get(shot["src"], (1.0, 0.95))
    vf = ",".join([
        blur + setpts,
        "fps=30",
        crop,
        "scale=1080:1920:flags=lanczos",
        f"eq=gamma={gamma}:saturation={sat}:contrast=1.04",
        LOOK,
        "noise=alls=4:allf=t",
        "format=yuv420p",
    ])
    out = os.path.join(OUT, f"{shot['id']}.mp4")
    cmd = [
        "ffmpeg", "-v", "error", "-y",
        "-ss", f"{shot['ss']:.3f}", "-t", f"{src_len + 0.5:.3f}", "-i", path,
        "-map", "0:v:0", "-an", "-vf", vf,
        "-frames:v", str(shot["dur"]),
        "-c:v", "libx264", "-preset", "slow", "-crf", "12", "-g", "10",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", out,
    ]
    subprocess.run(cmd, check=True)
    n = int(subprocess.check_output([
        "ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0",
        "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", out]).strip())
    status = "ok" if n == shot["dur"] else f"FRAME MISMATCH {n} != {shot['dur']}"
    return f"{shot['id']} {shot['src']} {status}"


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    shots = [s for s in TL["shots"] if not ONLY or s["id"] in ONLY]
    with ThreadPoolExecutor(4) as ex:
        for line in ex.map(build, shots):
            print(line, flush=True)
