#!/usr/bin/env python3
"""Шаг 1: вырезает фигуру из фото и собирает чистый фон. python3 cutout.py модель.onnx

Модель: https://huggingface.co/briaai/RMBG-1.4 (onnx/model.onnx, только некоммерческое использование).
Нужны: opencv-python-headless, onnxruntime, pymatting, numpy. Результат: photos/cut/*.png
"""
import sys
from pathlib import Path
import cv2
import numpy as np
import onnxruntime as ort
from pymatting import estimate_foreground_ml

P = Path("photos")
OUT = P / "cut"
CROPS = {1: (75, 205, 400, 690), 2: (640, 770, 941, 1610), 3: (690, 420, 941, 1570),
         4: (290, 670, 670, 1630), 5: (340, 810, 590, 1630), 6: (0, 0, 1086, 1448)}
net = ort.InferenceSession(sys.argv[1])


def alpha(im):
    x = cv2.resize(im, (1024, 1024)).astype(np.float32) / 255 - .5
    y = net.run(None, {net.get_inputs()[0].name: x[..., ::-1].transpose(2, 0, 1)[None].astype(np.float32)})[0].squeeze()
    y = (y - y.min()) / (y.max() - y.min())
    return np.clip((cv2.resize(y, im.shape[1::-1]) - .04) / .92, 0, 1)


def save(name, im, a):
    fg = estimate_foreground_ml(im.astype(np.float64) / 255, a.astype(np.float64))
    cv2.imwrite(str(OUT / name), np.dstack([np.clip(fg, 0, 1) * 255, a * 255]).round().astype(np.uint8))


def main():
    OUT.mkdir(exist_ok=True)
    im = {i: cv2.imread(str(P / f"{i}.png")) for i in range(1, 7)}
    al = {}
    for i, (x0, y0, x1, y1) in CROPS.items():
        c = im[i][y0:y1, x0:x1]
        a = alpha(c)
        if i == 1:      # убрать белое кольцо аватарки: светлое и вне тела
            yy, xx = np.mgrid[y0:y1, x0:x1]
            r = np.hypot(xx - 250, yy - 372)
            hsv = cv2.cvtColor(c, cv2.COLOR_BGR2HSV)
            ring = (r > 86) & (r < 122) & (yy > 395) & (hsv[..., 1] < 95) & (hsv[..., 2] > 60) & ((xx < 205) | ((xx > 295) & (yy > 442)))
            a[cv2.dilate(ring.astype(np.uint8), np.ones((5, 5))) > 0] = 0
            for q in ((146, 386, 161, 398), (316, 433, 337, 446), (200, 468, 213, 484)):
                a[q[1] - y0:q[3] - y0, q[0] - x0:q[2] - x0] = 0
        if i == 4:      # кусочек иконки у шеи
            a[903 - y0:934 - y0, 428 - x0:457 - x0] = 0
        n, lab, st, _ = cv2.connectedComponentsWithStats((a > .35).astype(np.uint8))
        a[cv2.dilate((lab > 0).astype(np.uint8), np.ones((9, 9))) == 0] = 0
        for k in range(1, n):
            if st[k, 4] < 400:
                a[lab == k] = 0
        al[i] = a
        save(f"p{i}.png", c, a)
    c = im[4][390:530, 225:440]
    save("hat.png", c, alpha(c))

    # чистый фон: фото 2, закрытые места берём с фото 1 (там справа пусто)
    sift = cv2.SIFT_create(8000)
    g = [cv2.cvtColor(im[k], cv2.COLOR_BGR2GRAY) for k in (1, 2)]
    m1 = np.zeros_like(g[0]); m1[690:1600, 140:835] = 255; m1[60:680, 340:835] = 255
    k1, d1 = sift.detectAndCompute(g[0], m1)
    k2, d2 = sift.detectAndCompute(g[1], None)
    good = [a for a, b in cv2.BFMatcher().knnMatch(d1, d2, k=2) if a.distance < .7 * b.distance]
    H, inl = cv2.findHomography(np.float32([k1[m.queryIdx].pt for m in good]),
                                np.float32([k2[m.trainIdx].pt for m in good]), cv2.RANSAC, 4)
    print("совпадений", int(inl.sum()))
    h, w = im[2].shape[:2]
    warp = cv2.warpPerspective(im[1], H, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    base = im[2].astype(np.float32)
    x0, y0, x1, y1 = CROPS[2]
    m = np.zeros((h, w), np.float32)
    m[y0:y1, x0:x1] = al[2] > .02
    m[1480:1640, 235:745] = 1
    m = cv2.GaussianBlur(cv2.dilate(m, np.ones((25, 25))), (0, 0), 4)[..., None]
    # рамка телефона: строки фото 1 сдвигаем до совпадения с фото 2
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    shift = np.interp(yy, [780, 1350], [40, 22]).astype(np.float32)
    shift = np.where(yy > 1495, 22 * np.clip((xx - 500) / 250, 0, 1), shift).astype(np.float32)
    shift += (7 * np.clip((xx - 780) / 24, 0, 1) * np.clip((1490 - yy) / 120, 0, 1)).astype(np.float32)
    edge = cv2.remap(warp, xx - shift, yy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    # экран: фото 3, там правый нижний угол открыт
    scr = im[3].astype(np.float32)[:h, :w].copy()
    paper = np.median(base[758:768, 764:774], axis=(0, 1))
    z = scr[945:1061, 690:785]      # убрать отсвет гирлянды с белого
    z[:] = z / cv2.dilate(z, np.ones((41, 41))) * paper
    scr[775:1061, 761:785] = paper
    scr[840:1061, 756:785] = paper
    col = cv2.blur(scr[:, 748:752].mean(1).reshape(h, 1, 3), (1, 21)).reshape(h, 1, 3)
    scr[1066:1480, 755:785] = col[1066:1480]
    scr[945:1061, 743:785] = paper
    z = scr[775:1061, 742:785]
    z[z.min(2) > 120] = paper
    k = np.clip((xx - np.where(yy < 1062, 774, 776)) / 6 + .5, 0, 1)
    k = np.maximum(k, np.clip((yy - 1455) / 12, 0, 1) * (xx > 752))
    k = np.maximum(k, yy > 1495)[..., None]
    patch = scr * (1 - k) + edge * k
    # стена справа: плавная заливка по открытым местам
    free = ((m[..., 0] < .01) & (xx > 822)).astype(np.float32)
    blur = lambda q: cv2.GaussianBlur(q, (0, 0), sigmaX=60, sigmaY=5)
    wall = blur(base * free[..., None]) / (blur(free)[..., None] + 1e-4)
    k = np.clip((xx - np.interp(yy, [780, 1350], [816, 810])) / np.interp(yy, [1380, 1450], [12, 70]), 0, 1)[..., None]
    patch = patch * (1 - k) + wall * k
    plate = base * (1 - m) + patch * m
    for a, b, c, d in ((757, 775, 774, 1060), (743, 950, 774, 1060), (713, 978, 774, 1060)):
        plate[b:d, a:c] = paper
    q = plate[770:1062, 706:776]            # снять желтизну с белого
    q[:] = np.where(q.min(2, keepdims=True) > 140, paper * q.max(2, keepdims=True) / paper.max(), q)
    row = base[:, 905:938].mean(1, keepdims=True)
    row = cv2.blur(row.reshape(h, 1, 3), (1, 9)).reshape(h, 1, 3)
    floor = np.repeat(row, w, 1) + np.random.default_rng(0).normal(0, 1.5, (h, w, 1))
    f = np.clip((np.arange(h) - 1530) / 34, 0, 1)[:, None, None]
    plate = plate * (1 - f) + floor * f
    pile = np.clip(base - plate, 0, 255)[1500:1640, 540:745]
    pile[:, 150:] *= np.linspace(1, 0, 55)[None, :, None]
    pile *= np.clip((pile.max(2, keepdims=True) - 45) / 60, 0, 1)
    cv2.imwrite(str(OUT / "plate.png"), np.clip(plate, 0, 255).astype(np.uint8))
    cv2.imwrite(str(OUT / "pile.png"), pile.astype(np.uint8))


main()
