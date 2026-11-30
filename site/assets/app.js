(() => {
  'use strict';

  /* ---------- translations (UI text) ---------- */
  const I18N = {
    fa: {
      siteName: 'کیت بهبود تصویر',
      skip: 'پرش به محتوا',
      eyebrow: 'پرامپت · اسکیل · رایگان و متن‌باز',
      heroTitle: 'عکس‌هایتان را <span class="grad-text">واضح‌تر و باکیفیت‌تر</span> کنید',
      heroText: 'مجموعه‌ای از پرامپت‌های آماده و اسکیل‌های کاربردی برای بهبود، بزرگ‌نمایی و ترمیم تصاویر با هوش مصنوعی.',
      before: 'قبل', after: 'بعد', slider: 'مقایسه قبل و بعد',
      statPrompts: 'پرامپت', statSkills: 'اسکیل', statLangs: 'زبان',
      tabAll: 'همه', tabPrompt: 'پرامپت‌ها', tabSkill: 'اسکیل‌ها',
      search: 'جستجوی پرامپت یا اسکیل…',
      all: 'همه تگ‌ها',
      empty: 'موردی پیدا نشد.',
      back: 'بازگشت به لیست',
      typePrompt: 'پرامپت', typeSkill: 'اسکیل',
      featured: 'ویژه',
      view: 'مشاهده',
      about: 'توضیحات',
      howTo: 'نحوه استفاده',
      files: 'فایل‌ها',
      preview: 'تصویر نمونه',
      includes: 'شامل',
      openFa: 'باز کردن پرامپت فارسی', openEn: 'باز کردن پرامپت انگلیسی',
      folder: 'مشاهده در گیت‌هاب',
      download: 'دانلود اسکیل (zip)', entry: 'مشاهده SKILL.md',
      fileFa: 'پرامپت فارسی', fileEn: 'پرامپت انگلیسی', fileSkill: 'فایل SKILL.md', fileZip: 'پوشه کامل (zip)',
      p1: 'پرامپت را در {link} باز کنید.',
      p2: 'با دکمه Copy روی باکس کد، متن را کپی کنید.',
      p3: 'عکس خود را در ابزار هوش مصنوعی (ChatGPT، Gemini، Claude و …) بارگذاری و پرامپت را پیست کنید.',
      s1: 'فایل zip اسکیل را از دکمه بالا دانلود و از حالت فشرده خارج کنید.',
      s2: 'پوشه را در مسیر skills ابزارتان کپی کنید (یا در Claude از بخش Skills آپلود کنید).',
      s3: 'از Claude بخواهید عکس شما را بهبود دهد؛ اسکیل خودکار فعال می‌شود. جزئیات در {link}.',
      notFound: 'این مورد پیدا نشد.',
      loadError: 'خطا در بارگذاری لیست.',
      footer: 'کیت بهبود تصویر · لایسنس MIT',
      contactTitle: 'ارتباط با من',
      contactText: 'برای گفتگو درباره پروژه‌ها و همکاری، در ارتباط باشیم.',
      contactTelegram: 'تلگرام', contactLinkedin: 'لینکدین', contactGithub: 'گیت‌هاب',
      sourceCode: 'کد منبع پروژه',
    },
    en: {
      siteName: 'Image Enhancement Toolkit',
      skip: 'Skip to content',
      eyebrow: 'Prompts · Skills · Free & open source',
      heroTitle: 'Make your images <span class="grad-text">sharper and cleaner</span>',
      heroText: 'Ready-made prompts and practical skills to enhance, upscale and restore images with AI.',
      before: 'Before', after: 'After', slider: 'Before and after comparison',
      statPrompts: 'Prompts', statSkills: 'Skills', statLangs: 'Languages',
      tabAll: 'All', tabPrompt: 'Prompts', tabSkill: 'Skills',
      search: 'Search prompts or skills…',
      all: 'All tags',
      empty: 'Nothing found.',
      back: 'Back to list',
      typePrompt: 'Prompt', typeSkill: 'Skill',
      featured: 'Featured',
      view: 'View',
      about: 'About',
      howTo: 'How to use',
      files: 'Files',
      preview: 'Sample image',
      includes: 'Includes',
      openFa: 'Open Persian prompt', openEn: 'Open English prompt',
      folder: 'View on GitHub',
      download: 'Download skill (zip)', entry: 'View SKILL.md',
      fileFa: 'Persian prompt', fileEn: 'English prompt', fileSkill: 'SKILL.md file', fileZip: 'Full folder (zip)',
      p1: 'Open the prompt on {link}.',
      p2: 'Click the Copy button on the code box to copy the text.',
      p3: 'Upload your image in an AI tool (ChatGPT, Gemini, Claude, …) and paste the prompt.',
      s1: 'Download the skill zip with the button above and unzip it.',
      s2: 'Copy the folder into your tool’s skills directory (or upload it from Claude’s Skills settings).',
      s3: 'Ask Claude to enhance your photo; the skill activates automatically. Details in {link}.',
      notFound: 'Item not found.',
      loadError: 'Could not load the list.',
      footer: 'Image Enhancement Toolkit · MIT License',
      contactTitle: 'Get in touch',
      contactText: 'Let’s talk about projects and working together.',
      contactTelegram: 'Telegram', contactLinkedin: 'LinkedIn', contactGithub: 'GitHub',
      sourceCode: 'Project source code',
    },
  };

  /* ---------- state ---------- */
  const store = {
    get: (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  let lang = store.get('lang', 'fa');
  let theme = document.documentElement.dataset.theme || 'light';
  let items = [];
  let tab = 'all';
  let query = '';
  let activeTag = '';

  const $app = document.getElementById('app');
  const t = (k) => I18N[lang][k] || k;
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v[lang] ?? v.en ?? v.fa ?? '' : v ?? '');
  const tagsOf = (p) => { const v = pick(p.tags); return Array.isArray(v) ? v : []; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en-US').format(n);
  const fmtDate = (d) => {
    if (!d) return '';
    const dt = new Date(d);
    return isNaN(dt) ? d : new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR-u-ca-persian' : 'en-US', { dateStyle: 'medium' }).format(dt);
  };
  const hue = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const typeLabel = (type) => (type === 'skill' ? t('typeSkill') : t('typePrompt'));

  const ICON = {
    prompt: '<svg class="ico" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
    skill: '<svg class="ico" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ext: '<svg class="ext" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    dl: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
    gh: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.33-3.8-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.03-.71.08-.7.08-.7 1.14.08 1.73 1.16 1.73 1.16 1.01 1.73 2.65 1.23 3.3.94.1-.73.39-1.23.72-1.51-2.5-.29-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.64 0c2.15-1.46 3.1-1.15 3.1-1.15.61 1.55.23 2.69.11 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.63 5.27-5.14 5.55.4.35.76 1.04.76 2.1v3.1c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    knob: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg>',
  };

  /* ---------- chrome (lang / theme) ---------- */
  function applyChrome() {
    const h = document.documentElement;
    h.lang = lang; h.dir = lang === 'fa' ? 'rtl' : 'ltr'; h.dataset.theme = theme;
    document.getElementById('langBtn').textContent = lang === 'fa' ? 'EN' : 'فا';
    document.title = t('siteName');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#090b14' : '#6d5efc';
  }
  document.getElementById('langBtn').addEventListener('click', () => {
    lang = lang === 'fa' ? 'en' : 'fa'; store.set('lang', lang); activeTag = ''; applyChrome(); render();
  });
  document.getElementById('themeBtn').addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark'; store.set('theme', theme); applyChrome();
  });

  /* ---------- list view ---------- */
  function coverHTML(p) {
    return `<div class="cover" style="--h:${hue(p.slug)}">${p.type === 'prompt' ? ICON.prompt : ICON.skill}<span class="ln"></span><span class="ln"></span><span class="ln"></span></div>`;
  }

  function cardHTML(p) {
    const tags = tagsOf(p).slice(0, 3).map((x) => `<span class="tag">${esc(x)}</span>`).join('');
    const media = p.image
      ? `<img src="${esc(p.image)}" alt="" loading="lazy" decoding="async">`
      : coverHTML(p);
    return `
      <a class="card" href="#/${p.type}/${encodeURIComponent(p.slug)}">
        <div class="thumb">${media}
          <span class="badge ${p.type}">${typeLabel(p.type)}</span>
          ${p.featured ? `<span class="star">★ ${t('featured')}</span>` : ''}
        </div>
        <div class="card-body">
          <h3>${esc(pick(p.title))}</h3>
          <p>${esc(pick(p.summary))}</p>
          <div class="tags">${tags}</div>
          <div class="card-foot"><span>${esc(pick(p.difficulty))}</span><span class="go">${t('view')} ${ICON.arrow}</span></div>
        </div>
      </a>`;
  }

  function compareHTML() {
    return `
      <div class="compare" id="cmp" role="group" aria-label="${t('slider')}">
        <img src="assets/hero-before.jpg" alt="" decoding="async">
        <img class="after" src="assets/hero-after.jpg" alt="" decoding="async">
        <span class="tagl b">${t('before')}</span><span class="tagl a">${t('after')}</span>
        <div class="handle"><span class="knob">${ICON.knob}</span></div>
        <input type="range" min="0" max="100" value="50" aria-label="${t('slider')}">
      </div>`;
  }

  function mountCompare() {
    const box = document.getElementById('cmp');
    if (!box) return;
    const input = box.querySelector('input');
    const set = (v) => box.style.setProperty('--pos', v + '%');
    input.addEventListener('input', () => set(input.value));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // small intro sweep so people notice it is interactive
    let start; const from = 92, to = 50, dur = 1100;
    const step = (ts) => {
      start = start || ts;
      const k = Math.min((ts - start) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      const v = from + (to - from) * e;
      input.value = v; set(v);
      if (k < 1) requestAnimationFrame(step);
    };
    set(from); requestAnimationFrame(step);
  }

  function renderList() {
    const inTab = items.filter((p) => tab === 'all' || p.type === tab);
    const allTags = [...new Set(inTab.flatMap(tagsOf))];
    if (activeTag && !allTags.includes(activeTag)) activeTag = '';
    const q = query.trim().toLowerCase();
    const shown = inTab.filter((p) => {
      if (activeTag && !tagsOf(p).includes(activeTag)) return false;
      if (!q) return true;
      return [pick(p.title), pick(p.summary), ...tagsOf(p)].join(' ').toLowerCase().includes(q);
    });
    const count = (type) => items.filter((p) => p.type === type).length;
    const tabBtn = (id, label, n) => `<button class="tab ${tab === id ? 'on' : ''}" data-tab="${id}" type="button" role="tab" aria-selected="${tab === id}">${label}<small>${num(n)}</small></button>`;

    $app.innerHTML = `
      <section class="hero">
        <div>
          <span class="eyebrow">${t('eyebrow')}</span>
          <h1>${t('heroTitle')}</h1>
          <p>${t('heroText')}</p>
          <div class="hero-stats">
            <div class="stat"><b>${num(count('prompt'))}</b><span>${t('statPrompts')}</span></div>
            <div class="stat"><b>${num(count('skill'))}</b><span>${t('statSkills')}</span></div>
            <div class="stat"><b>${num(2)}</b><span>${t('statLangs')}</span></div>
          </div>
        </div>
        ${compareHTML()}
      </section>
      <div class="toolbar">
        <div class="tabs" role="tablist">
          ${tabBtn('all', t('tabAll'), items.length)}${tabBtn('prompt', t('tabPrompt'), count('prompt'))}${tabBtn('skill', t('tabSkill'), count('skill'))}
        </div>
        <div class="search-wrap">${ICON.search}<input id="q" class="search" type="search" placeholder="${t('search')}" value="${esc(query)}" autocomplete="off"></div>
        <div class="chips">
          <button class="chip ${activeTag ? '' : 'on'}" data-tag="" type="button">${t('all')}</button>
          ${allTags.map((g) => `<button class="chip ${g === activeTag ? 'on' : ''}" data-tag="${esc(g)}" type="button">${esc(g)}</button>`).join('')}
        </div>
      </div>
      <div class="grid" id="grid">${shown.length ? shown.map(cardHTML).join('') : `<p class="empty">${t('empty')}</p>`}</div>`;

    mountCompare();
    $app.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; renderList(); }));
    $app.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => { activeTag = b.dataset.tag; renderList(); }));
    document.getElementById('q').addEventListener('input', (e) => {
      query = e.target.value;
      const pos = e.target.selectionStart;
      const grid = document.getElementById('grid');
      const q2 = query.trim().toLowerCase();
      const res = inTab.filter((p) => (!activeTag || tagsOf(p).includes(activeTag)) &&
        (!q2 || [pick(p.title), pick(p.summary), ...tagsOf(p)].join(' ').toLowerCase().includes(q2)));
      grid.innerHTML = res.length ? res.map(cardHTML).join('') : `<p class="empty">${t('empty')}</p>`;
      e.target.setSelectionRange(pos, pos);
    });
  }

  /* ---------- detail view ---------- */
  const linkBtn = (href, label, cls = '', icon = ICON.ext) =>
    `<a class="btn ${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}${icon}</a>`;

  function renderDetail(type, slug) {
    const p = items.find((x) => x.type === type && x.slug === slug);
    const backLink = `<a class="back" href="#/"><span class="arr">←</span> ${t('back')}</a>`;
    if (!p) { $app.innerHTML = `${backLink}<p class="empty">${t('notFound')}</p>`; return; }

    document.title = `${pick(p.title)} · ${t('siteName')}`;
    const L = p.links || {};
    const desc = String(pick(p.description) || '').split(/\n+/).filter(Boolean).map((s) => `<p>${esc(s)}</p>`).join('');
    const tags = tagsOf(p).map((x) => `<span class="tag">${esc(x)}</span>`).join('');
    const diff = pick(p.difficulty);
    const gh = `<a href="${esc(L.github)}" target="_blank" rel="noopener noreferrer">GitHub</a>`;

    let buttons, steps, fileRows;
    if (p.type === 'prompt') {
      const [mine, other] = lang === 'fa' ? ['fa', 'en'] : ['en', 'fa'];
      const lab = (l) => (l === 'fa' ? t('openFa') : t('openEn'));
      buttons = linkBtn(L[mine], lab(mine), 'primary') + linkBtn(L[other], lab(other)) + linkBtn(L.github, t('folder'), '', ICON.gh);
      steps = [t('p1').replace('{link}', gh), t('p2'), t('p3')];
      fileRows = [[L.fa, t('fileFa')], [L.en, t('fileEn')]];
    } else {
      buttons = (L.download ? `<a class="btn primary" href="${esc(L.download)}" download>${t('download')}${ICON.dl}</a>` : '') +
        linkBtn(L.entry, t('entry')) + linkBtn(L.github, t('folder'), '', ICON.gh);
      steps = [t('s1'), t('s2'), t('s3').replace('{link}', `<a href="${esc(L.entry)}" target="_blank" rel="noopener noreferrer">SKILL.md</a>`)];
      fileRows = [[L.entry, t('fileSkill')], ...(L.download ? [[L.download, t('fileZip')]] : [])];
    }
    const inc = (p.includes || []).map((x) => `<span class="tag">${esc(x)}</span>`).join('');

    $app.innerHTML = `
      <article class="detail">
        ${backLink}
        <header class="detail-head">
          <span class="type-pill ${p.type}">${p.type === 'prompt' ? ICON.prompt.replace(/width="30" height="30"/, 'width="16" height="16"') : ICON.skill.replace(/width="30" height="30"/, 'width="16" height="16"')}${typeLabel(p.type)}</span>
          <h1>${esc(pick(p.title))}</h1>
          <p class="lead">${esc(pick(p.summary))}</p>
          <div class="tags">${tags}</div>
          <div class="meta">${diff ? `<span>${esc(diff)}</span>` : ''}${p.created ? `<span>${fmtDate(p.created)}</span>` : ''}</div>
        </header>
        <div class="btns">${buttons}</div>
        <div class="cols">
          <div>
            <section class="panel desc"><h2>${t('about')}</h2>${desc || '—'}</section>
            <section class="panel"><h2>${t('howTo')}</h2><ol class="steps">${steps.map((s) => `<li><span>${s}</span></li>`).join('')}</ol></section>
          </div>
          <div>
            ${p.image ? `<section class="panel"><h2>${t('preview')}</h2><img class="shot" src="${esc(p.image)}" alt="${esc(pick(p.title))}"></section>` : ''}
            <section class="panel"><h2>${t('files')}</h2>
              <div class="tags" style="gap:10px">${fileRows.map(([h, l]) => `<a class="tag" style="padding:4px 12px;color:var(--accent);font-weight:600" href="${esc(h)}" target="_blank" rel="noopener noreferrer">${l} ↗</a>`).join('')}</div>
            </section>
            ${inc ? `<section class="panel"><h2>${t('includes')}</h2><div class="tags">${inc}</div></section>` : ''}
          </div>
        </div>
      </article>`;
    window.scrollTo(0, 0);
  }

  /* ---------- router ---------- */
  function render() {
    const parts = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean);
    document.title = t('siteName');
    if (parts.length >= 2) renderDetail(parts[0], parts[1]); else renderList();
  }
  window.addEventListener('hashchange', render);

  /* ---------- boot ---------- */
  applyChrome();
  fetch('items.json', { cache: 'no-cache' })
    .then((r) => r.json())
    .then((d) => { items = d.items || []; render(); })
    .catch(() => { $app.innerHTML = `<p class="empty">${t('loadError')}</p>`; });
})();
