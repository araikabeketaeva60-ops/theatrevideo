"""Print one ffmpeg command per shot (NUL separated) for xargs: trim, clean, grade, 1080x1920@30."""
import json, sys

t = json.load(open("src/timeline.json"))
TAIL = 12
out = "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
# Phone footage: undo the selfie mirror, light denoise, gentle sharpening, warm the green-grey cast.
author = (
    "hflip,hqdn3d=0.8:0.6:2:2,scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:3:3:0,"
    "colorbalance=rs=0.0:gs=-0.02:bs=0.025:rm=0.045:gm=-0.03:bm=0.005:rh=0.03:gh=-0.012:bh=0.0,"
    "curves=all='0/0.012 0.12/0.115 0.4/0.47 0.7/0.8 1/0.975',eq=saturation=1.04"
)
stock = {
    "writing-4953": "crop=460:818:90:330,scale=1080:1920:flags=lanczos,eq=saturation=0.88:gamma=1.04",
    "book-50731": "crop=405:720:170:0,scale=1080:1920:flags=lanczos,curves=all='0/0 0.5/0.36 1/0.8',eq=saturation=0.85",
    "tea-100252": "crop=405:720:330:0,scale=1080:1920:flags=lanczos,eq=saturation=0.85:brightness=-0.02",
    "window-3977": "crop=405:720:700:0,scale=1080:1920:flags=lanczos,eq=saturation=0.72:brightness=-0.03",
}
for s in t["shots"]:
    dur = (s["to"] - s["from"] + TAIL) / t["fps"]
    if s["file"] == "author":
        src, vf = "assets/source/author.mp4", f"fps=30,{author}"
    else:  # 24 fps stock is conformed to 30 so every frame is a real one (no judder)
        src, vf = f"assets/stock/{s['file']}.mp4", f"setpts=N/30/TB,fps=30,{stock[s['file']]}"
    sys.stdout.write(
        f"ffmpeg -v error -y -ss {s['src']} -i {src} -an -vf \"{vf},{out}\" -r 30 -t {dur:.3f} "
        f"-c:v libx264 -preset fast -crf 12 -color_primaries bt709 -color_trc bt709 -colorspace bt709 "
        f"public/shots/{s['id']}.mp4\0"
    )
