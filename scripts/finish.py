"""Сборка: кадры + мастер-звук -> reels_final.mp4 / reels_clean.mp4 (−14 LUFS, TP ≤ −1 dBTP)."""
import json, os, re, subprocess as sp
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
D = json.load(open(".cache/timeline.json"))["DURATION"]
R, K = ".cache/frames/Reel", ".cache/frames/ReelClean"
for i in range(D):                       # в clean недостающие кадры идентичны версии с субтитрами
    a, b = f"{R}/{i:04}.jpeg", f"{K}/{i:04}.jpeg"
    assert os.path.exists(a), a
    if not os.path.exists(b): os.link(a, b)
pre = "acompressor=threshold=-16dB:ratio=1.6:attack=20:release=200"
m = sp.run(["ffmpeg", "-i", ".cache/mix.wav", "-af", pre + ",loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
j = json.loads(re.search(r"\{[^{}]+\}\s*$", m).group())
# линейное усиление + истинно-пиковый лимитер на 192 кГц
gain = -14 - float(j["input_i"])
def master(g): sp.run(["ffmpeg", "-v", "error", "-y", "-i", ".cache/mix.wav", "-af", f"{pre},volume={g}dB,aresample=192000,alimiter=limit=0.82:attack=3:release=60:level=0,aresample=48000", "-ar", "48000", "-c:a", "pcm_s24le", ".cache/master.wav"], check=True)
def lufs():
    e = sp.run(["ffmpeg", "-i", ".cache/master.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1])
master(gain); gain += -14 - lufs(); master(gain); print("LUFS", lufs())
ps = [sp.Popen(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{d}/%04d.jpeg", "-i", ".cache/master.wav",
    "-vf", "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-profile:v", "high", "-b:v", "15M", "-minrate", "12M", "-maxrate", "20M", "-bufsize", "20M",
    "-x264-params", "nal-hrd=vbr", "-g", "60", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-t", str(D / 30), "-movflags", "+faststart", o])
    for d, o in ((R, "out/reels_final.mp4"), (K, "out/reels_clean.mp4"))]
assert all(p.wait() == 0 for p in ps)
