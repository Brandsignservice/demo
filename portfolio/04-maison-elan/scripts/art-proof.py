#!/usr/bin/env python3
"""Usage: scripts/art-proof.py <out.jpg> <height> <name> ...   — proof sheet of processed images in public/images (largest width)."""
import sys, os, glob, re
from PIL import Image
out, H, names = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'images')
ims = []
for n in names:
    files = [f for f in glob.glob(os.path.join(root, n + '-*.webp')) if re.fullmatch(re.escape(n) + r'-\d+\.webp', os.path.basename(f))]
    f = max(files, key=lambda p: int(re.search(r'-(\d+)\.webp$', p).group(1)))
    im = Image.open(f).convert('RGB')
    ims.append(im.resize((round(im.width * H / im.height), H), Image.LANCZOS))
W = sum(i.width for i in ims) + 6 * (len(ims) - 1)
S = Image.new('RGB', (W, H), (255, 0, 255))
x = 0
for i in ims:
    S.paste(i, (x, 0)); x += i.width + 6
S.save(out, quality=85)
print(S.size)
