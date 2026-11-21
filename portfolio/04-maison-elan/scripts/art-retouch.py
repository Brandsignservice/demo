#!/usr/bin/env python3
"""Removes stray lettering from an original in art/raw by in-painting it from its surroundings.

Usage: scripts/art-retouch.py <name> <mode>:<x0>,<y0>,<x1>,<y1>[:<threshold>] ...
  mode  box    fill the whole rectangle
        dark   fill only pixels clearly darker than their surroundings (ink on a pale ground)
        light  fill only pixels clearly lighter than their surroundings (foil on a dark ground)
Coordinates are fractions of the image. The untouched original is kept in art/rejected/<name>-orig.png.
"""
import os, shutil, sys
import numpy as np
from PIL import Image, ImageFilter

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art')
name, jobs = sys.argv[1], sys.argv[2:]
path = os.path.join(root, 'raw', name + '.png')
backup = os.path.join(root, 'rejected', name + '-orig.png')
os.makedirs(os.path.dirname(backup), exist_ok=True)
if not os.path.exists(backup):
    shutil.copy(path, backup)
img = np.asarray(Image.open(backup).convert('RGB')).astype(np.float32)
H, W, _ = img.shape
rng = np.random.default_rng(7)

for job in jobs:
    parts = job.split(':')
    mode = parts[0]
    fx0, fy0, fx1, fy1 = (float(v) for v in parts[1].split(','))
    thr = float(parts[2]) if len(parts) > 2 else 16.0
    m = 28  # context margin
    x0, y0, x1, y1 = int(fx0 * W), int(fy0 * H), int(fx1 * W), int(fy1 * H)
    X0, Y0, X1, Y1 = max(0, x0 - m), max(0, y0 - m), min(W, x1 + m), min(H, y1 + m)
    sub = img[Y0:Y1, X0:X1].copy()
    h, w, _ = sub.shape
    lum = sub @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    inner = np.zeros((h, w), bool)
    inner[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = True
    if mode == 'box':
        mask = inner.copy()
    else:
        small = Image.fromarray(np.clip(lum, 0, 255).astype(np.uint8)).resize((max(1, w // 3), max(1, h // 3)), Image.BILINEAR)
        bg = np.asarray(small.filter(ImageFilter.MedianFilter(17)).resize((w, h), Image.BILINEAR)).astype(np.float32)
        mask = ((lum < bg - thr) if mode == 'dark' else (lum > bg + thr)) & inner
        mask = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0
        mask &= inner
    if not mask.any():
        print(f'{name}: nothing to fill in {job}')
        continue
    blurred = np.asarray(Image.fromarray(np.clip(sub, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)
    resid = sub - blurred
    # robust grain estimate (median absolute deviation), so hard edges nearby do not inflate it
    r = resid[~mask]
    sigma = 1.4826 * np.median(np.abs(r - np.median(r, axis=0)), axis=0)
    work = sub.copy()
    work[mask] = sub[~mask & inner].mean(axis=0) if (~mask & inner).any() else sub[~mask].mean(axis=0)
    iters = 2500 if mode == 'box' else 500
    for _ in range(iters):
        avg = (np.roll(work, 1, 0) + np.roll(work, -1, 0) + np.roll(work, 1, 1) + np.roll(work, -1, 1)) / 4
        work[mask] = avg[mask]
    noise = rng.normal(0, 1, (h, w, 3)).astype(np.float32)
    noise = np.asarray(Image.fromarray(np.clip(noise * 40 + 128, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32) - 128
    noise = noise / max(noise.std(), 1e-3) * sigma
    work[mask] += noise[mask]
    img[Y0:Y1, X0:X1] = work
    print(f'{name}: filled {int(mask.sum())} px ({mode})')

Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(path)
