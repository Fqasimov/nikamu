"""
Takes the burned-in graphics off the house's reel: the Instagram icon and handle
and the "Behind the scene / nikamu" caption.

The graphics are opaque and hold still while the footage moves beneath them, so their exact
strokes can be recovered from many frames at once. Each covered pixel is then filled with
the real cloth, found in the neighbouring frames of the same shot by optical flow (the
graphics stand still, the cloth does not); what no frame shows is inpainted. Every other
pixel is the original.

Usage: python3 scripts/clean-film.py <frames-dir> <out-dir>
  <frames-dir> holds the reel as 0001.png, 0002.png ... (ffmpeg -i reel.mp4 %04d.png)
Needs numpy and opencv-python-headless.
"""

import sys
from multiprocessing import Pool
from pathlib import Path

import cv2
import numpy as np

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
# Footage only: after the opening collage, and before the second logo and the closing flare.
FIRST, LAST = 18, 264

RIGHT = (300, 415, 550, 690)  # y0, y1, x0, x1
CAPTION = (85, 180, 35, 190)


def frame(i):
    return cv2.imread(str(SRC / f"{i:04d}.png"))


def strokes(ids, box, cut):
    """Pixels that stay bright however the footage behind them changes."""
    y0, y1, x0, x1 = box
    low = np.percentile(np.stack([frame(i)[y0:y1, x0:x1].min(2) for i in ids]), 8, axis=0)
    # Judged against the neighbourhood, so a dark serif on near-black still counts.
    low = low.astype(np.float32)
    return ((low - cv2.medianBlur(low.astype(np.uint8), 31)) > cut).astype(np.uint8) * 255


def place(mask, box):
    full = np.zeros((1280, 720), np.uint8)
    y0, y1, x0, x1 = box
    # Wide enough to take the soft shadow around the strokes as well.
    full[y0:y1, x0:x1] = cv2.dilate(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    return full


REACH = (2, 4, 6, 8, 11, 14, 17)
PAD = 60


def fill(i, img, mask, rough, masks, shot, box):
    """Fills mask inside box from the same shot's other frames."""
    y0, y1, x0, x1 = max(box[0] - PAD, 0), box[1] + PAD, max(box[2] - PAD, 0), min(box[3] + PAD, 720)
    here = rough[i][y0:y1, x0:x1]
    m = mask[y0:y1, x0:x1] > 0
    g0 = cv2.cvtColor(here, cv2.COLOR_BGR2GRAY)
    gy, gx = np.mgrid[0 : y1 - y0, 0 : x1 - x0].astype(np.float32)
    total = np.zeros((*m.shape, 3), np.float32)
    weight = np.zeros(m.shape, np.float32)
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    ring = cv2.dilate(m.astype(np.uint8), np.ones((25, 25), np.uint8)).astype(bool) & ~m
    for d in REACH:
        for j in (i - d, i + d):
            if j not in rough or shot[j] != shot[i]:
                continue
            there = rough[j][y0:y1, x0:x1]
            flow = dis.calc(g0, cv2.cvtColor(there, cv2.COLOR_BGR2GRAY), None)
            # Flow under the strokes is unreliable: carry it in from the cloth around them.
            keep = (~m).astype(np.float32)
            den = cv2.GaussianBlur(keep, (0, 0), 9) + 1e-4
            smooth = np.dstack([cv2.GaussianBlur(flow[..., c] * keep, (0, 0), 9) / den for c in (0, 1)])
            flow = np.where(m[..., None], smooth, flow).astype(np.float32)
            mx, my = gx + flow[..., 0], gy + flow[..., 1]
            warped = cv2.remap(there, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
            hidden = cv2.remap(masks[j][y0:y1, x0:x1], mx, my, cv2.INTER_LINEAR, borderValue=255) > 8
            err = np.abs(warped - here).mean(2)
            err = cv2.GaussianBlur(err * ring, (0, 0), 7) / (cv2.GaussianBlur(ring.astype(np.float32), (0, 0), 7) + 1e-3)
            w = np.exp(-((err / 7) ** 2)) * (~hidden) / (1 + d * 0.15)
            total += warped * w[..., None]
            weight += w
    est = total / np.maximum(weight, 1e-4)[..., None]
    trust = np.clip(weight / 0.25, 0, 1)[..., None] * m[..., None]
    out = here * (1 - trust) + est * trust
    img[y0:y1, x0:x1][m] = np.clip(out[m], 0, 255).astype(np.uint8)


def clean(i):
    img = S["rough"][i].copy()
    for box in (CAPTION, RIGHT):
        fill(i, img, S["mask"], S["rough"], S["masks"], S["shot"], box)
    cv2.imwrite(str(OUT / f"{i - FIRST + 1:04d}.png"), img)


S = {}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    mask = place(strokes([*range(22, 60, 3), *range(135, 262, 6)], RIGHT, 40), RIGHT)
    mask |= place(strokes(range(22, 262, 6), CAPTION, 14), CAPTION)
    ids = range(FIRST, LAST + 1)
    raw = {i: frame(i) for i in ids}
    shot, cut, prev = {}, 0, None
    for i in ids:
        small = cv2.resize(raw[i], (36, 64), interpolation=cv2.INTER_AREA).astype(np.float32)
        if prev is not None and np.abs(small - prev).mean() > 16:
            cut += 1
        prev, shot[i] = small, cut
    S.update(mask=mask, masks={i: mask for i in ids}, shot=shot)
    S["rough"] = {i: cv2.inpaint(raw[i], mask, 5, cv2.INPAINT_TELEA) for i in ids}
    cv2.setNumThreads(1)
    with Pool() as pool:  # forked, so the frames are shared
        pool.map(clean, ids, chunksize=8)


if __name__ == "__main__":
    main()
