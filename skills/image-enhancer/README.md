# image-enhancer

**EN** - A Claude Skill that enhances photos locally: denoise, upscale, contrast, white balance and sharpening, with presets for low light, portraits and document scans. Non-generative and batch-friendly.

**FA** - یک اسکیل Claude که عکس‌ها را به‌صورت محلی بهبود می‌دهد: حذف نویز، بزرگ‌نمایی، کنتراست، تعادل رنگ و شارپ، با پریست‌های نور کم، پرتره و اسکن سند. بدون تولید محتوای ساختگی و مناسب پردازش دسته‌ای.

```bash
pip install pillow numpy opencv-python-headless
python scripts/enhance.py photo.jpg -o out --preset auto --scale 2
```

Install: copy this folder into your skills directory (or upload the zip from the website).
نصب: این پوشه را در پوشه skills کپی کنید (یا فایل zip را از سایت دانلود و آپلود کنید).
