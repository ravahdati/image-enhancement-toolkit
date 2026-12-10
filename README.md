# Image Enhancement Toolkit · کیت بهبود تصویر

[![Deploy](https://github.com/ravahdati/image-enhancement-toolkit/actions/workflows/deploy.yml/badge.svg)](https://github.com/ravahdati/image-enhancement-toolkit/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

🌐 **https://ravahdati.github.io/image-enhancement-toolkit/**

## English

Browse **prompts**, **skills**, and **websites** for enhancing, upscaling, denoising, and restoring images. The catalog is available in Persian and English.

- **Prompts** (`prompts/`): Text to copy into AI image-editing tools.
- **Skills** (`skills/`): `image-enhancer`, a Claude Skill with a Python script for denoising, upscaling, sharpening, low-light photos, and scans.
- **Websites** (`sites/`): A directory of online tools for image enhancement.

## فارسی

مجموعه‌ای از **پرامپت‌ها**، **اسکیل‌ها** و **سایت‌ها** برای بهبود، بزرگ‌نمایی، حذف نویز و ترمیم تصاویر. فهرست به فارسی و انگلیسی در دسترس است.

- **پرامپت‌ها** (`prompts/`): متن‌های آماده برای کپی در ابزارهای ویرایش تصویر با هوش مصنوعی.
- **اسکیل‌ها** (`skills/`): اسکیل `image-enhancer` برای Claude همراه با اسکریپت پایتون برای حذف نویز، بزرگ‌نمایی، شارپ، عکس‌های کم‌نور و اسکن‌ها.
- **سایت‌ها** (`sites/`): فهرست ابزارهای آنلاین بهبود تصویر.

## Add an item · افزودن مورد جدید

Create an item folder using a lowercase English slug with hyphens, such as `image-enhancer`. Put `info.json` and any related files inside that folder. Each `info.json` needs a `title`. Fields such as `summary`, `description`, `tags`, and `image` are optional.

| Folder | Required content | Optional detail panel |
| --- | --- | --- |
| `skills/<slug>/` | `SKILL.md` or a relative file path in `entry` | `installation` as text or a list of steps |
| `prompts/<slug>/` | One `prompt` string, or `promptFile` pointing to one UTF-8 text file | `description` as a short explanation |
| `sites/<slug>/` | `url` with an absolute `https://` or `http://` address | `features` as text or a list |

Optional metadata and `title` can be localized with `{ "fa": "...", "en": "..." }`. Localized lists use arrays under the language keys. The prompt body is shared across both interface languages. File paths in `info.json` are relative to the item folder and use `/` between folders.

برای افزودن هر مورد، در پوشهٔ نوع محتوا یک پوشه با اسلاگ انگلیسی بسازید و `info.json` و فایل‌های مرتبط را درون آن بگذارید. متن پرامپت را یک‌بار در `prompt` بنویسید یا مسیر فایل آن را در `promptFile` بدهید. آدرس سایت را در `url`، ویژگی‌ها را در `features` و راهنمای نصب اسکیل را در `installation` قرار دهید. ویژگی‌ها، توضیحات و راهنمای نصب اختیاری‌اند.

Build with `node scripts/build.js` using Node.js 20 or newer, then preview `dist/` with a local HTTP server. The build uses `tar.exe` on Windows and `zip` on other platforms to package skills. The GitHub Actions workflow rebuilds the catalog when changes are pushed to `main`.

## Contact · ارتباط

[Telegram @ra_vahdati](https://t.me/ra_vahdati) · [LinkedIn](https://www.linkedin.com/in/rasoolvahdati/) · [GitHub @ravahdati](https://github.com/ravahdati)

MIT License
