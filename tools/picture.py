"""Кесу + қызыл шамды теңестіру + түс коррекциясы + 1080x1920. python picture.py src.mp4 out.mp4"""
import sys, subprocess, numpy as np, cv2
from multiprocessing import Pool
from edl import *
SRC, OUT = sys.argv[1:3]
W, H, SW, SH = 1080, 1920, 90, 160
WARM = t2f(40.57)
cv2.setNumThreads(1)
def lut(gain, gamma, black):
    x = np.arange(256) / 255.0
    y = np.clip(x * gain, 0, None) ** gamma
    s = y * y * (3 - 2 * np.clip(y, 0, 1)); y = y * .72 + np.clip(s, 0, 1) * .28     # жұмсақ контраст
    y = np.where(y > .8, .8 + .2 * np.tanh((y - .8) / .2), y)                        # жарықты күйдірмеу
    return np.clip((black + (1 - black) * y) * 255, 0, 255)
def grade(a):  # a: 0 салқын-бейтарап .. 1 жылы
    r, g, b = (1.05 + .035 * a), 1.0, (.955 - .055 * a)
    e = 1.13 + .03 * a
    return [np.uint8(lut(e * c, .87, k)) for c, k in ((b, .016), (g, .012), (r, .010))]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = 1 - .26 * np.clip(np.hypot((xx - 610) / 900, (yy - 1010) / 1250) - .45, 0, 1) ** 1.3
VIG = np.repeat(VIG[..., None], 3, 2).astype(np.float32)
_m = np.ones((SH, SW), np.float32); _m[92:, :37] = 0; _m[116:] = 0   # қол мен киімге тиіспеу
MASK = cv2.GaussianBlur(_m, (0, 0), 2)
GR = [cv2.GaussianBlur(np.random.default_rng(i).normal(0, 1, (H, W)).astype(np.float32), (0, 0), .9) * 4.2 for i in range(5)]
def work(j):
    fr, gm, a, i = j
    g = cv2.resize(gm, (720, 1280), interpolation=cv2.INTER_CUBIC)
    m = cv2.resize(MASK, (720, 1280))
    f = fr.astype(np.float32); f[..., 2] *= g
    lim = 1.5 * f[..., 1] + 4; ex = np.maximum(f[..., 2] - lim, 0); f[..., 2] -= .65 * ex * m * (g < .97)
    f = cv2.resize(np.uint8(np.clip(f, 0, 255)), (W, H), interpolation=cv2.INTER_LANCZOS4)
    f = cv2.addWeighted(f, 1.35, cv2.GaussianBlur(f, (0, 0), 1.6), -.35, 0)
    f = cv2.merge([cv2.LUT(c, l) for c, l in zip(cv2.split(f), grade(a))]).astype(np.float32) * VIG
    n = GR[i % 5]; f += (n if i % 2 else n[::-1])[..., None]
    return np.uint8(np.clip(f, 0, 255)).tobytes()
def main():
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-vf", "fps=30,scale=720:1280", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True).stdout
    v = np.frombuffer(raw, np.uint8).reshape(-1, 1280, 720, 3)
    # R/G қатынасының жергілікті картасы; таза кадрлармен салыстырып, артық қызылды ғана азайту
    def ratio(f):
        s = cv2.resize(f, (SW, SH), interpolation=cv2.INTER_AREA).astype(np.float32)
        s = cv2.GaussianBlur(s, (0, 0), 2.2); return (s[..., 2] + 4) / (s[..., 1] + 4)
    R = np.stack([ratio(f) for f in v])
    ref = np.percentile(np.concatenate([R[90:400:6], R[1300:1410:6]]), 60, axis=0)
    ref = cv2.GaussianBlur(cv2.dilate(ref.astype(np.float32), np.ones((7, 7))), (0, 0), 3)
    G = np.clip(ref / R, .5, 1); G = 1 - (1 - G) * MASK
    k = np.array([1, 2, 3, 2, 1.]) / 9
    P = np.pad(G, ((2, 2), (0, 0), (0, 0)), mode="edge")
    G = sum(k[i] * P[i:len(P) - 4 + i] for i in range(5)).astype(np.float32)
    seq = [s["src"] + i for s in SEGS for i in range(s["n"])]
    def jobs():
        for o, n in enumerate(seq):
            f, g = v[n], G[n]
            left = TOTAL - 1 - o
            a = float(np.clip((o - WARM) / 36, 0, 1)); a *= float(np.clip(left / 20, 0, 1))
            yield f, g, a, o
    enc = subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset veryfast -crf 13 -g 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv {OUT}".split(), stdin=subprocess.PIPE)
    with Pool(3) as p:
        for b in p.imap(work, jobs(), chunksize=4): enc.stdin.write(b)
    enc.stdin.close(); sys.exit(enc.wait())
if __name__ == "__main__": main()
