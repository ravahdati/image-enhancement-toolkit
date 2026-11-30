# Image Enhancement Toolkit

## English

A bilingual directory of image enhancement websites, copyable prompts, and downloadable agent skills. Browse service features and pricing, find a prompt for your model, or download a skill.

- Catalog data lives in [websites](data/websites.json), [prompts](data/prompts.json), and [skills](data/skills.json). Skill files belong in [skills/](skills/). Each entry has Persian and English content and can point to an image in `assets/images/`.
- Run `node scripts/build.js` with Node.js 22 or later. To preview, run `python -m http.server 8000 --directory dist` and open [localhost:8000](http://localhost:8000/). The GitHub Actions workflow publishes `dist/` when GitHub Pages uses **GitHub Actions** as its source.

<div dir="rtl" lang="fa">

## فارسی

فهرست دوزبانهٔ وب‌سایت‌های بهبود تصویر، پرامپت‌های قابل کپی و اسکیل‌های قابل دانلود. قابلیت‌ها و قیمت‌گذاری سرویس‌ها را بررسی کنید، پرامپت مناسب مدل خود را پیدا کنید یا یک اسکیل دانلود کنید.

- داده‌ها در سه فایل [وب‌سایت‌ها](data/websites.json)، [پرامپت‌ها](data/prompts.json) و [اسکیل‌ها](data/skills.json) قرار دارند. فایل‌های دانلودی در پوشهٔ [skills](skills/) هستند. هر مورد محتوای فارسی و انگلیسی دارد و می‌تواند به تصویری در پوشهٔ `assets/images/` اشاره کند.
- برای ساخت، دستور `node scripts/build.js` را با Node.js نسخهٔ ۲۲ یا جدیدتر اجرا کنید. برای پیش‌نمایش، دستور `python -m http.server 8000 --directory dist` را اجرا کنید و [localhost:8000](http://localhost:8000/) را باز کنید. برای انتشار، منبع GitHub Pages را روی **GitHub Actions** قرار دهید.

</div>

**GitHub topics / موضوعات گیت‌هاب**  
`image-enhancement` · `image-processing` · `curated-list` · `prompts` · `agent-skills` · `bilingual`
