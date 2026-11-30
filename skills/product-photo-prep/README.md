# product-photo-prep

**EN** - A Claude Skill that prepares product photos for online stores: trims, whitens a flat background, centers on a square canvas and exports WebP/JPG in batch. Optional AI cut-out with `rembg`.

**FA** - یک اسکیل Claude که عکس محصول را برای فروشگاه آنلاین آماده می‌کند: برش، سفیدکردن پس‌زمینه ساده، قرار دادن در بوم مربع و خروجی WebP/JPG به‌صورت دسته‌ای. برش هوشمند اختیاری با `rembg`.

```bash
pip install pillow numpy opencv-python-headless
python scripts/prepare_product.py ./photos -o ./store --size 1200
```

Install: copy this folder into your skills directory (or upload the zip from the website).
نصب: این پوشه را در پوشه skills کپی کنید (یا فایل zip را از سایت دانلود و آپلود کنید).
