"""Render all frames in parallel worker processes -> lossless-ish segments -> concat."""
import os, sys, subprocess, multiprocessing as mp
OUT = os.environ.get("FILM_OUT", "/tmp/claude-0/s/156357019374/scratchpad/render")

def worker(args):
    wid, a, b = args
    import scenes
    from engine import W, H, FPS
    path = f"{OUT}/seg_{wid:02d}.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "12",
                          "-pix_fmt", "yuv444p", path], stdin=subprocess.PIPE)
    for i in range(a, b):
        p.stdin.write(scenes.frame(i).tobytes())
        if (i - a) % 100 == 0:
            print(f"w{wid} {i - a}/{b - a}", flush=True)
    p.stdin.close(); p.wait()
    return path

if __name__ == "__main__":
    import scenes
    os.makedirs(OUT, exist_ok=True)
    n = scenes.NFRAMES; k = int(sys.argv[1]) if len(sys.argv) > 1 else 8
    bounds = [round(n * i / k) for i in range(k + 1)]
    with mp.Pool(4) as pool:
        segs = pool.map(worker, [(i, bounds[i], bounds[i + 1]) for i in range(k)], chunksize=1)
    with open(f"{OUT}/list.txt", "w") as f:
        for s in segs:
            f.write(f"file '{s}'\n")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{OUT}/list.txt",
                    "-c", "copy", f"{OUT}/video_raw.mp4"], check=True)
    print("done", n)
