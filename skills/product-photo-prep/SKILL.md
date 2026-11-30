---
name: product-photo-prep
description: Prepare product photos for online stores (WooCommerce, marketplaces) - trim, whiten a flat background, center on a square canvas, resize and export WebP/JPG, in batch. Use when the user wants store-ready, consistent product images.
---

# Product Photo Prep

Turns raw product shots into consistent, store-ready images: product trimmed and centered on a clean square canvas with even margins.

## Workflow

1. Check the photos: this script works best on a roughly uniform background (paper sweep, light box, wall). For busy backgrounds use `--rembg`.
2. Install dependencies once: `pip install pillow numpy opencv-python-headless` (optional AI cut-out: `pip install rembg`).
3. Run:

```bash
python scripts/prepare_product.py INPUT [INPUT ...] -o OUTPUT_DIR --size 1200 --format webp
```

Useful flags: `--size 1000` canvas size, `--padding 0.1` margin (fraction of canvas), `--threshold 14` background tolerance (raise for noisy backgrounds, lower for pale products on white), `--no-whiten` keep the original background colour, `--rembg` AI background removal, `--format webp|jpg|png`, `--quality 90`.

4. Open a few outputs and compare with the originals. Check that the product color, label text and shape are unchanged and that no part of the product was cut off.
5. For WooCommerce, upload the results to the Media Library; a 1200x1200 WebP is a good default.

## Rules

- Never overwrite originals.
- Never recolor or alter the product itself; only the background, crop and size change.
- If detection fails (very low contrast between product and background), say so and suggest `--rembg` or a manual threshold.
