"""Prepare source media: orient + gently enhance photos, extract video frames."""
import os, subprocess, sys, json
from PIL import Image, ImageOps, ImageFilter, ImageEnhance

SRC = os.environ.get("FILM_SRC", "/root/.claude/uploads/810fc9de-5bd6-546c-b281-d8934947c205")
WORK = os.environ.get("FILM_WORK", "/tmp/claude-0/s/156357019374/scratchpad/work")

PHOTOS = {  # key -> file (chronological by camera roll number)
    "seminar": "f938a517-image.jpg",   # IMG_1019
    "diploma": "dc38f2de-image.jpg",   # IMG_6108
    "theatre": "6cfbe7b6-image.jpg",   # IMG_6642
    "bbq":     "d63526d2-image.jpg",   # IMG_7058
    "stage":   "1bc62c39-image.jpg",   # DE918A2B
    "car":     "01244364-image.jpg",   # IMG_7439
    "hotel":   "86d5fce2-image.jpg",   # IMG_7533
    "beach":   "c715cc5e-image.jpg",   # IMG_8010
    "kids":    "621408af-image.jpg",   # IMG_8260
}
VIDEOS = {  # key -> (file, fps to extract)
    "banquet":   ("34a15054-IMG_0710.mov", 30),
    "rehearsal": ("31093da4-IMG_5299.mp4", 60),
    "carride":   ("2d21d034-IMG_5713.mp4", 60),
    "school":    ("a375e9f2-IMG_6979.mov", 60),
    "road":      ("531cef5b-copy_C56DB5B8-793B-4B46-BFB9-716A99F2A4A1.mp4", 30),
    "pool":      ("dc0de1b6-0f4bbacdb05b4339a9bdb15e861fa250.mp4", 30),
}
# slow-motion (motion interpolated) excerpts: key -> (video, start, dur)
SLOWMO = {
    "pool_slow": ("pool", 7.3, 3.2),
    "lake_slow": ("road", 43.6, 3.6),
}

def enhance(im):
    im = ImageOps.exif_transpose(im).convert("RGB")
    ac = ImageOps.autocontrast(im, cutoff=0.4)
    im = Image.blend(im, ac, 0.45)
    im = ImageEnhance.Color(im).enhance(1.04)
    im = im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=55, threshold=3))
    return im

def main():
    os.makedirs(f"{WORK}/photos", exist_ok=True)
    for k, f in PHOTOS.items():
        out = f"{WORK}/photos/{k}.jpg"
        if not os.path.exists(out):
            enhance(Image.open(f"{SRC}/{f}")).save(out, quality=95)
            print("photo", k)
    for k, (f, fps) in VIDEOS.items():
        d = f"{WORK}/v/{k}"
        if os.path.isdir(d) and os.listdir(d):
            continue
        os.makedirs(d, exist_ok=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{SRC}/{f}", "-vf",
            f"fps={fps},scale='if(gt(iw,ih),-2,1080)':'if(gt(iw,ih),1080,-2)':flags=lanczos,unsharp=5:5:0.4",
            "-q:v", "3", f"{d}/%05d.jpg"], check=True)
        print("video", k, len(os.listdir(d)))
    for k, (v, s, dur) in SLOWMO.items():
        d = f"{WORK}/v/{k}"
        if os.path.isdir(d) and os.listdir(d):
            continue
        os.makedirs(d, exist_ok=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(s), "-t", str(dur), "-i", f"{SRC}/{VIDEOS[v][0]}",
            "-vf", "scale=1080:-2:flags=lanczos,minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1",
            "-q:v", "3", f"{d}/%05d.jpg"], check=True)
        print("slowmo", k, len(os.listdir(d)))
    # natural audio of camera-original clips (the edited road/pool clips carry third-party music: not used)
    os.makedirs(f"{WORK}/a", exist_ok=True)
    for k in ["banquet", "rehearsal", "carride", "school"]:
        out = f"{WORK}/a/{k}.wav"
        if not os.path.exists(out):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{SRC}/{VIDEOS[k][0]}", "-map", "0:a:0",
                            "-ac", "2", "-ar", "48000", out], check=True)
    meta = {k: {"fps": VIDEOS[k][1] if k in VIDEOS else 60, "n": len(os.listdir(f"{WORK}/v/{k}"))}
            for k in list(VIDEOS) + list(SLOWMO)}
    json.dump(meta, open(f"{WORK}/meta.json", "w"), indent=1)
    print(meta)

if __name__ == "__main__":
    main()
