#!/usr/bin/env python3
"""Usage: scripts/art-sheet.py <out.jpg> <height> <name> [<name> ...]   — review sheet of art/raw originals."""
import sys, os
from PIL import Image
out, H, names = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'raw')
ims = []
for n in names:
    im = Image.open(os.path.join(root, n + '.png')).convert('RGB')
    ims.append(im.resize((round(im.width * H / im.height), H), Image.LANCZOS))
W = sum(i.width for i in ims) + 8 * (len(ims) - 1)
S = Image.new('RGB', (W, H), (24, 24, 24))
x = 0
for i in ims:
    S.paste(i, (x, 0)); x += i.width + 8
S.save(out, quality=86)
print(S.size)
