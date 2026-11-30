#!/usr/bin/env python3
"""Local, non-generative image enhancement: denoise, upscale, contrast, white balance, sharpen.

Usage:
    python enhance.py photo.jpg                      # auto preset, 2x
    python enhance.py ./inbox -o ./out --scale 3     # whole folder
    python enhance.py dark.jpg --preset lowlight
    python enhance.py page.jpg --preset scan

Requires: pip install pillow numpy opencv-python-headless
"""
import argparse
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}

# denoise strength, contrast (CLAHE clip, 0=off), gamma (<1 brightens), white balance, sharpen amount
PRESETS = {
    "auto":     dict(denoise=3.0, clahe=1.6, gamma=1.0,  wb=False, sharpen=0.6),
    "lowlight": dict(denoise=5.0, clahe=1.5, gamma=0.7,  wb=True,  sharpen=0.5),
    "portrait": dict(denoise=3.0, clahe=1.2, gamma=1.0,  wb=False, sharpen=0.35),
    "scan":     dict(denoise=2.0, clahe=0.0, gamma=1.0,  wb=True,  sharpen=0.9),
}


def load(path: Path) -> np.ndarray:
    img = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    return cv2.cvtColor(np.asarray(img), cv2.COLOR_RGB2BGR)


def gray_world(bgr: np.ndarray) -> np.ndarray:
    """Gray-world white balance with a clamp so we never over-correct."""
    f = bgr.astype(np.float32)
    means = f.reshape(-1, 3).mean(axis=0)
    gain = np.clip(means.mean() / np.maximum(means, 1e-6), 0.8, 1.25)
    return np.clip(f * gain, 0, 255).astype(np.uint8)


def apply_gamma(bgr: np.ndarray, gamma: float) -> np.ndarray:
    if abs(gamma - 1.0) < 1e-3:
        return bgr
    lut = np.array([((i / 255.0) ** gamma) * 255 for i in range(256)], dtype=np.uint8)
    return cv2.LUT(bgr, lut)


def apply_clahe(bgr: np.ndarray, clip: float) -> np.ndarray:
    if clip <= 0:
        return bgr
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    l = cv2.createCLAHE(clipLimit=clip, tileGridSize=(8, 8)).apply(l)
    return cv2.cvtColor(cv2.merge((l, a, b)), cv2.COLOR_LAB2BGR)


def denoise(bgr: np.ndarray, strength: float) -> np.ndarray:
    if strength <= 0:
        return bgr
    return cv2.fastNlMeansDenoisingColored(bgr, None, strength, strength, 7, 21)


def upscale(bgr: np.ndarray, scale: float) -> np.ndarray:
    if abs(scale - 1.0) < 1e-3:
        return bgr
    h, w = bgr.shape[:2]
    interp = cv2.INTER_LANCZOS4 if scale > 1 else cv2.INTER_AREA
    return cv2.resize(bgr, (round(w * scale), round(h * scale)), interpolation=interp)


def unsharp(bgr: np.ndarray, amount: float, scale: float) -> np.ndarray:
    if amount <= 0:
        return bgr
    sigma = max(0.8, 0.9 * scale)  # larger radius after upscaling
    blur = cv2.GaussianBlur(bgr, (0, 0), sigma)
    return cv2.addWeighted(bgr, 1 + amount, blur, -amount, 0)


def enhance(bgr: np.ndarray, cfg: dict, scale: float, max_side: int) -> np.ndarray:
    h, w = bgr.shape[:2]
    if max(h, w) * scale > max_side:  # keep memory and file size sane
        scale = max_side / max(h, w)
    out = denoise(bgr, cfg["denoise"])
    if cfg["wb"]:
        out = gray_world(out)
    out = apply_gamma(out, cfg["gamma"])
    out = apply_clahe(out, cfg["clahe"])
    out = upscale(out, scale)
    return unsharp(out, cfg["sharpen"], max(scale, 1.0))


def save(bgr: np.ndarray, dest: Path, quality: int) -> None:
    img = Image.fromarray(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB))
    kw = {}
    if dest.suffix.lower() in {".jpg", ".jpeg", ".webp"}:
        kw = dict(quality=quality)
        if dest.suffix.lower() in {".jpg", ".jpeg"}:
            kw.update(optimize=True, subsampling=0)
    img.save(dest, **kw)


def collect(inputs):
    files = []
    for item in inputs:
        p = Path(item)
        if p.is_dir():
            files += sorted(f for f in p.iterdir() if f.suffix.lower() in EXTS)
        elif p.is_file() and p.suffix.lower() in EXTS:
            files.append(p)
        else:
            print(f"skip (not an image): {item}", file=sys.stderr)
    return files


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("inputs", nargs="+", help="image files and/or folders")
    ap.add_argument("-o", "--output", default="enhanced", help="output folder (default: ./enhanced)")
    ap.add_argument("--preset", choices=PRESETS, default="auto")
    ap.add_argument("--scale", type=float, default=2.0, help="1 = keep size, 2 = double (default)")
    ap.add_argument("--denoise", type=float, help="override denoise strength (0-15)")
    ap.add_argument("--sharpen", type=float, help="override sharpen amount (0-2)")
    ap.add_argument("--max-side", type=int, default=8000, help="cap on the longest output side")
    ap.add_argument("--format", choices=["keep", "jpg", "png", "webp"], default="keep")
    ap.add_argument("--quality", type=int, default=94)
    a = ap.parse_args()

    cfg = dict(PRESETS[a.preset])
    if a.denoise is not None:
        cfg["denoise"] = a.denoise
    if a.sharpen is not None:
        cfg["sharpen"] = a.sharpen

    files = collect(a.inputs)
    if not files:
        sys.exit("No images found.")
    out_dir = Path(a.output)
    out_dir.mkdir(parents=True, exist_ok=True)

    for f in files:
        bgr = load(f)
        res = enhance(bgr, cfg, a.scale, a.max_side)
        ext = f.suffix.lower() if a.format == "keep" else "." + a.format
        if ext in {".bmp", ".tif", ".tiff"}:
            ext = ".png"
        dest = out_dir / f"{f.stem}_enhanced{ext}"
        save(res, dest, a.quality)
        print(f"{f.name}: {bgr.shape[1]}x{bgr.shape[0]} -> {res.shape[1]}x{res.shape[0]}  [{a.preset}]  {dest}")


if __name__ == "__main__":
    main()
