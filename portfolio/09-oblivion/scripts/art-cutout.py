"""Cuts a subject lit against pure black out of its background.

    python3 scripts/art-cutout.py art/raw/hero.png art/raw/hero-cut.png [threshold]

Black that is connected to the left, top or right edge of the frame is background; black enclosed by the
subject's lit outline stays opaque. Faint glow around the subject is kept as partial transparency, so the
cut-out sits on any dark backdrop without a visible edge."""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
T = float(sys.argv[3]) if len(sys.argv) > 3 else 4.0
im = Image.open(src).convert('RGB')
rgb = np.asarray(im).astype(np.float32)
lum = rgb.max(axis=2)
# a slightly blurred copy bridges hairline gaps in the lit outline
soft = np.asarray(im.filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32).max(axis=2)
dark = soft < T

reach = np.zeros_like(dark)
reach[0, :] = dark[0, :]
reach[:, 0] = dark[:, 0]
reach[:, -1] = dark[:, -1]
while True:
    grown = reach.copy()
    grown[1:, :] |= reach[:-1, :]
    grown[:-1, :] |= reach[1:, :]
    grown[:, 1:] |= reach[:, :-1]
    grown[:, :-1] |= reach[:, 1:]
    grown &= dark
    if (grown == reach).all():
        break
    reach = grown

# inside: opaque. outside: keep the glow, scaled by its own brightness
hard = Image.fromarray(((~reach) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))
inside = np.asarray(hard).astype(np.float32) / 255
glow = np.clip(lum / 56.0, 0, 1)
alpha = np.maximum(inside, glow * (1 - inside))
# un-premultiply the glow so it keeps its colour when laid over another backdrop
safe = np.maximum(alpha, 1e-3)[..., None]
colour = np.where(inside[..., None] > 0.5, rgb, np.clip(rgb / safe, 0, 255))
out = np.dstack([colour, alpha * 255]).astype(np.uint8)
Image.fromarray(out, 'RGBA').save(dst)
print(dst, im.size, f'subject covers {(~reach).mean() * 100:.1f}% of the frame')
