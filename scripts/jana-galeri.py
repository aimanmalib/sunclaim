#!/usr/bin/env python3
"""Build docs/gallery/*.png from production screenshots already in the repo (docs/gallery/sources.json).

Only crops and pads: each image keeps its pixels and is centred on a plain background at the ratio in sources.json.
Usage: python3 scripts/jana-galeri.py   (needs Pillow; run from anywhere)
"""
import json
import pathlib

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SPEC = json.loads((ROOT / 'docs/gallery/sources.json').read_text())
rw, rh = SPEC['ratio']

for item in SPEC['images']:
    img = Image.open(ROOT / item['from']).convert('RGB')
    if 'crop' in item:
        img = img.crop(tuple(item['crop']))
    w, h = img.size
    W, H = (w, -(-w * rh // rw)) if w * rh >= h * rw else (-(-h * rw // rh), h)
    canvas = Image.new('RGB', (W, H), SPEC['pad'])
    canvas.paste(img, ((W - w) // 2, (H - h) // 2))
    out = ROOT / 'docs/gallery' / item['file']
    canvas.save(out, optimize=True)
    print(f"{out.relative_to(ROOT)} {W}x{H} {out.stat().st_size} B")
