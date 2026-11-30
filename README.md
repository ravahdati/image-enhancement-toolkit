# Image Enhancement Toolkit · کیت بهبود تصویر

[![Deploy](https://github.com/ravahdati/image-enhancement-toolkit/actions/workflows/deploy.yml/badge.svg)](https://github.com/ravahdati/image-enhancement-toolkit/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

🌐 **https://ravahdati.github.io/image-enhancement-toolkit/**

## English

Ready-made **prompts** and **skills** to enhance, upscale, denoise and restore images with AI, plus a bilingual (Persian/English) website to browse them.

- **Prompts** (`prompts/`): 8 copy-ready prompts in English and Persian. Open a prompt and use the Copy button on the code box.
- **Skills** (`skills/`): Claude Skills with Python scripts: `image-enhancer` (denoise, upscale, sharpen, low light, scans) and `product-photo-prep` (store-ready product photos).
- **Website** (`site/`): link-driven showcase with light/dark themes, deployed to GitHub Pages.

## فارسی

**پرامپت** و **اسکیل** آماده برای بهبود، بزرگ‌نمایی، حذف نویز و ترمیم تصاویر با هوش مصنوعی، به‌همراه یک سایت دو زبانه (فارسی/انگلیسی) برای مرور آن‌ها.

- **پرامپت‌ها** (`prompts/`): ۸ پرامپت آماده به دو زبان فارسی و انگلیسی. پرامپت را باز کنید و از دکمه Copy روی باکس کد استفاده کنید.
- **اسکیل‌ها** (`skills/`): اسکیل‌های Claude همراه با اسکریپت پایتون: `image-enhancer` (حذف نویز، بزرگ‌نمایی، شارپ، نور کم، اسکن) و `product-photo-prep` (عکس محصول آماده فروشگاه).
- **سایت** (`site/`): ویترین لینک‌محور با تم روشن و تاریک که روی GitHub Pages منتشر می‌شود.

## Add an item · افزودن مورد جدید

1. Create `prompts/<slug>/` (with `info.json`, `prompt.en.md`, `prompt.fa.md`) or `skills/<slug>/` (with `info.json`, `SKILL.md`, optional `preview.jpg`).
2. `git add . && git commit -m "Add <slug>" && git push` - the GitHub Action rebuilds the site automatically.

`info.json` text fields accept `{ "fa": "...", "en": "..." }`. Preview locally: `node scripts/build.js && npx serve dist`.

## Contact · ارتباط

[Telegram @ra_vahdati](https://t.me/ra_vahdati) · [LinkedIn](https://www.linkedin.com/in/rasoolvahdati/) · [GitHub @ravahdati](https://github.com/ravahdati)

MIT License
