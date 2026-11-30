#!/usr/bin/env python3
"""Prepare product photos for an online store: trim, whiten flat background, square canvas, resize.

Usage:
    python prepare_product.py shoe.jpg                       # 1200x1200 white, WebP
    python prepare_product.py ./photos -o ./store --size 1000 --format jpg
    python prepare_product.py shoe.jpg --rembg               # AI cut-out (needs: pip install rembg)

Works best on a roughly uniform background. For busy backgrounds use --rembg.
Requires: pip install pillow numpy opencv-python-headless
"""
import argparse
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}


def load(path: Path) -> np.ndarray:
    return np.asarray(ImageOps.exif_transpose(Image.open(path)).convert("RGB"))


def border_color(rgb: np.ndarray) -> np.ndarray:
    h, w = rgb.shape[:2]
    t = max(2, min(h, w) // 50)
    border = np.concatenate([
        rgb[:t].reshape(-1, 3), rgb[-t:].reshape(-1, 3),
        rgb[:, :t].reshape(-1, 3), rgb[:, -t:].reshape(-1, 3),
    ])
    return np.median(border, axis=0)


def foreground_mask(rgb: np.ndarray, threshold: float) -> np.ndarray:
    """Soft 0..1 mask of pixels that differ from the border colour."""
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32)
    bg = cv2.cvtColor(border_color(rgb).reshape(1, 1, 3).astype(np.uint8), cv2.COLOR_RGB2LAB).astype(np.float32)
    dist = np.linalg.norm(lab - bg, axis=2)
    hard = (dist > threshold).astype(np.uint8)
    k = max(3, min(rgb.shape[:2]) // 200 | 1)
    hard = cv2.morphologyEx(hard, cv2.MORPH_OPEN, np.ones((k, k), np.uint8))
    hard = cv2.morphologyEx(hard, cv2.MORPH_CLOSE, np.ones((k * 3, k * 3), np.uint8))
    # keep only the biggest connected blob (the product)
    n, labels, stats, _ = cv2.connectedComponentsWithStats(hard, 8)
    if n > 1:
        biggest = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        hard = (labels == biggest).astype(np.uint8)
    soft = cv2.GaussianBlur(hard.astype(np.float32), (0, 0), max(1.0, k / 2))
    return np.clip(soft, 0, 1)


def rembg_mask(rgb: np.ndarray) -> np.ndarray:
    try:
        from rembg import remove
    except ImportError:
        sys.exit("--rembg needs: pip install rembg")
    out = np.asarray(remove(Image.fromarray(rgb)))
    return out[..., 3].astype(np.float32) / 255.0


def process(rgb, size, padding, threshold, whiten, use_rembg):
    mask = rembg_mask(rgb) if use_rembg else foreground_mask(rgb, threshold)
    ys, xs = np.where(mask > 0.5)
    if len(xs) < 50:  # nothing detected: keep whole image
        ys, xs = np.array([0, rgb.shape[0] - 1]), np.array([0, rgb.shape[1] - 1])
        mask = np.ones(mask.shape, np.float32)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1

    white = np.full_like(rgb, 255)
    if whiten or use_rembg:
        a = mask[..., None]
        rgb = (rgb * a + white * (1 - a)).astype(np.uint8)
        fill = 255
    else:
        fill = tuple(int(c) for c in border_color(rgb))

    crop = rgb[y0:y1, x0:x1]
    ch, cw = crop.shape[:2]
    inner = int(size * (1 - 2 * padding))
    s = inner / max(ch, cw)
    crop = cv2.resize(crop, (max(1, round(cw * s)), max(1, round(ch * s))),
                      interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_LANCZOS4)
    canvas = np.empty((size, size, 3), np.uint8)
    canvas[:] = fill
    ch, cw = crop.shape[:2]
    oy, ox = (size - ch) // 2, (size - cw) // 2
    canvas[oy:oy + ch, ox:ox + cw] = crop
    return canvas


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("inputs", nargs="+")
    ap.add_argument("-o", "--output", default="product-ready")
    ap.add_argument("--size", type=int, default=1200, help="square canvas size in px")
    ap.add_argument("--padding", type=float, default=0.08, help="margin as fraction of canvas (0-0.3)")
    ap.add_argument("--threshold", type=float, default=14.0, help="background tolerance (LAB distance)")
    ap.add_argument("--no-whiten", action="store_true", help="keep original background colour")
    ap.add_argument("--rembg", action="store_true", help="AI background removal (optional dependency)")
    ap.add_argument("--format", choices=["webp", "jpg", "png"], default="webp")
    ap.add_argument("--quality", type=int, default=90)
    a = ap.parse_args()

    files = []
    for item in a.inputs:
        p = Path(item)
        files += sorted(f for f in p.iterdir() if f.suffix.lower() in EXTS) if p.is_dir() else [p]
    files = [f for f in files if f.is_file() and f.suffix.lower() in EXTS]
    if not files:
        sys.exit("No images found.")
    out = Path(a.output)
    out.mkdir(parents=True, exist_ok=True)

    for f in files:
        res = process(load(f), a.size, min(max(a.padding, 0), 0.3), a.threshold, not a.no_whiten, a.rembg)
        dest = out / f"{f.stem}.{a.format}"
        kw = {} if a.format == "png" else dict(quality=a.quality)
        Image.fromarray(res).save(dest, **kw)
        print(f"{f.name} -> {dest} ({a.size}x{a.size})")


if __name__ == "__main__":
    main()
