#!/usr/bin/env python3
"""Generate the synthetic before/after sample images used by the site and skill previews.

Everything is drawn in code, so there are no copyright or privacy concerns.
Run from the repository root:  python tools/make_samples.py
"""
import io
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
W, H = 960, 600
rng = np.random.default_rng(7)


def font(size):
    for name in ("DejaVuSans-Bold.ttf", "Arial Bold.ttf", "arialbd.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def scene() -> Image.Image:
    img = Image.new("RGB", (W, H))
    px = ImageDraw.Draw(img)
    for y in range(H):  # sunset sky
        t = y / (H * 0.62)
        c = (int(255 - 120 * t), int(140 + 40 * t), int(90 + 130 * t)) if t < 1 else (30, 60, 90)
        px.line([(0, y), (W, y)], fill=c)
    px.ellipse([640, 120, 760, 240], fill=(255, 236, 170))
    px.polygon([(0, 380), (180, 210), (340, 340), (520, 170), (760, 360), (960, 250), (960, 400), (0, 400)], fill=(70, 80, 120))
    px.polygon([(0, 420), (220, 300), (420, 400), (640, 290), (960, 410), (960, 440), (0, 440)], fill=(40, 58, 82))
    for y in range(372, H):  # lake
        t = (y - 372) / (H - 372)
        px.line([(0, y), (W, y)], fill=(int(60 - 30 * t), int(100 - 40 * t), int(140 - 50 * t)))
    for i in range(30):
        y = 392 + i * 7
        px.line([(660 - i * 6, y), (740 + i * 6, y)], fill=(250, 220, 150), width=2)
    for x, s in ((80, 1.0), (140, 1.4), (850, 1.2), (900, 0.9)):  # pine trees
        px.polygon([(x, 340 - 120 * s), (x - 38 * s, 400), (x + 38 * s, 400)], fill=(20, 50, 40))
        px.rectangle([x - 5, 400, x + 5, 420], fill=(60, 40, 30))
    px.rectangle([380, 420, 520, 510], fill=(150, 90, 70))  # cabin
    px.polygon([(365, 420), (450, 360), (535, 420)], fill=(90, 50, 45))
    px.rectangle([440, 460, 470, 510], fill=(40, 30, 30))
    px.rectangle([395, 438, 425, 462], fill=(255, 220, 130))
    px.text((40, 40), "ENHANCE", font=font(64), fill=(255, 255, 255))
    px.text((44, 112), "image-enhancement-toolkit", font=font(26), fill=(255, 240, 220))
    return img


def degrade(img: Image.Image) -> Image.Image:
    small = img.resize((int(W * 0.42), int(H * 0.42)), Image.LANCZOS)
    soft = small.resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.1))
    a = np.asarray(soft).astype(np.float32) / 255.0
    a = (a ** 1.45) * 0.72                       # darker, flatter
    a = 0.5 + (a - 0.5) * 0.8
    a += rng.normal(0, 0.045, a.shape)           # noise
    out = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    buf = io.BytesIO()
    out.save(buf, "JPEG", quality=32)
    return Image.open(io.BytesIO(buf.getvalue())).convert("RGB")


def product() -> Image.Image:
    img = Image.new("RGB", (W, H))
    px = ImageDraw.Draw(img)
    for y in range(H):  # uneven grey studio backdrop
        v = int(196 - 22 * y / H)
        px.line([(0, y), (W, y)], fill=(v, v, v + 3))
    sh = Image.new("L", (W, H), 0)
    ImageDraw.Draw(sh).ellipse([330, 470, 640, 520], fill=120)
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    img.paste((70, 70, 75), mask=sh)
    px = ImageDraw.Draw(img)
    px.rounded_rectangle([430, 190, 520, 250], 10, fill=(40, 40, 46))        # cap
    px.rounded_rectangle([420, 245, 530, 500], 26, fill=(32, 110, 160))      # bottle
    px.rounded_rectangle([436, 300, 514, 420], 8, fill=(245, 245, 240))      # label
    px.text((452, 336), "AQUA", font=font(17), fill=(32, 110, 160))
    px.text((452, 362), "250 ml", font=font(13), fill=(80, 80, 80))
    px.rectangle([434, 260, 444, 480], fill=(120, 190, 225))                 # highlight
    return img


def run(*args):
    subprocess.run([sys.executable, *map(str, args)], check=True, stdout=subprocess.DEVNULL)


def side_by_side(a: Image.Image, b: Image.Image, la="Before", lb="After") -> Image.Image:
    """16:9 diagonal split: 'before' top-left, 'after' bottom-right."""
    w, h = 960, 540
    a = a.resize((w, h), Image.LANCZOS)
    b = b.resize((w, h), Image.LANCZOS)
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).polygon([(int(w * 0.58), 0), (w, 0), (w, h), (int(w * 0.42), h)], fill=255)
    out = a.copy()
    out.paste(b, (0, 0), mask)
    d = ImageDraw.Draw(out)
    d.line([(int(w * 0.58), 0), (int(w * 0.42), h)], fill=(255, 255, 255), width=4)
    for (x, y), label in (((16, 16), la), ((w - 24 - 15 * len(lb) - 16, h - 56), lb)):
        d.rounded_rectangle([x, y, x + 24 + 15 * len(label), y + 38], 10, fill=(0, 0, 0))
        d.text((x + 12, y + 6), label, font=font(22), fill=(255, 255, 255))
    return out


def two_panels(a: Image.Image, b: Image.Image, la="Before", lb="After") -> Image.Image:
    """16:9 card: two centre-cropped panels side by side (for centred subjects)."""
    pw, h = 477, 540
    def crop(im):
        im = im.resize((h, h), Image.LANCZOS) if im.width == im.height else im.resize((int(im.width * h / im.height), h), Image.LANCZOS)
        x = (im.width - pw) // 2
        return im.crop((x, 0, x + pw, h))
    out = Image.new("RGB", (960, h), (255, 255, 255))
    out.paste(crop(a), (0, 0))
    out.paste(crop(b), (pw + 6, 0))
    d = ImageDraw.Draw(out)
    for x, label in ((14, la), (pw + 20, lb)):
        d.rounded_rectangle([x, 14, x + 24 + 15 * len(label), 52], 10, fill=(0, 0, 0))
        d.text((x + 12, 20), label, font=font(22), fill=(255, 255, 255))
    return out


def main():
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        before = degrade(scene())
        before.save(tmp / "sample.jpg", quality=92)
        enh = ROOT / "skills/image-enhancer/scripts/enhance.py"
        run(enh, tmp / "sample.jpg", "-o", tmp, "--preset", "lowlight", "--scale", "1")
        after = Image.open(tmp / "sample_enhanced.jpg").convert("RGB")

        assets = ROOT / "site/assets"
        assets.mkdir(parents=True, exist_ok=True)
        before.save(assets / "hero-before.jpg", quality=84, optimize=True)
        after.save(assets / "hero-after.jpg", quality=84, optimize=True)
        side_by_side(before, after).save(ROOT / "skills/image-enhancer/preview.jpg", quality=84, optimize=True)

        prod = product()
        prod.save(tmp / "bottle.jpg", quality=92)
        run(ROOT / "skills/product-photo-prep/scripts/prepare_product.py", tmp / "bottle.jpg", "-o", tmp, "--size", "600", "--padding", "0.16", "--format", "png")
        res = Image.open(tmp / "bottle.png").convert("RGB")
        two_panels(prod, res).save(ROOT / "skills/product-photo-prep/preview.jpg", quality=84, optimize=True)
    print("samples written")


if __name__ == "__main__":
    main()
