#!/usr/bin/env python3
"""Usage: scripts/art-grid.py <out.jpg> <height> <name>[:x0,y0,x1,y1] ...   — originals with a 10% grid, to locate retouch areas.
An optional box (fractions of the image) zooms in; grid labels are always fractions of the full image."""
import sys, os
from PIL import Image, ImageDraw
out, H, items = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'raw')
tiles = []
for it in items:
    name, _, box = it.partition(':')
    im = Image.open(os.path.join(root, name + '.png')).convert('RGB')
    x0, y0, x1, y1 = (float(v) for v in box.split(',')) if box else (0, 0, 1, 1)
    crop = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))
    crop = crop.resize((round(crop.width * H / crop.height), H), Image.LANCZOS)
    d = ImageDraw.Draw(crop)
    step = 0.1 if (x1 - x0) > 0.5 else 0.02
    v = round(x0 / step) * step
    while v <= x1 + 1e-6:
        px = (v - x0) / (x1 - x0) * crop.width
        d.line([(px, 0), (px, crop.height)], fill=(0, 255, 255), width=1)
        d.text((px + 2, 2), f'{v:.2f}', fill=(255, 255, 0))
        v += step
    v = round(y0 / step) * step
    while v <= y1 + 1e-6:
        py = (v - y0) / (y1 - y0) * crop.height
        d.line([(0, py), (crop.width, py)], fill=(0, 255, 255), width=1)
        d.text((2, py + 2), f'{v:.2f}', fill=(255, 255, 0))
        v += step
    tiles.append(crop)
W = sum(t.width for t in tiles) + 8 * (len(tiles) - 1)
S = Image.new('RGB', (W, H), (24, 24, 24))
x = 0
for t in tiles:
    S.paste(t, (x, 0)); x += t.width + 8
S.save(out, quality=88)
print(S.size)
