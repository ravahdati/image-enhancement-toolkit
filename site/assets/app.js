(() => {
  'use strict';

  /* ---------- translations (UI text) ---------- */
  const I18N = {
    fa: {
      siteName: 'کیت بهبود تصویر',
      skip: 'پرش به محتوا',
      heroText: 'پرامپت‌ها، اسکیل‌ها و سایت‌هایی برای کاهش نویز، بزرگ‌نمایی و ترمیم عکس‌ها.',
      collectionSummary: '{prompts} پرامپت · {skills} اسکیل · {sites} سایت',
      browsePrompts: 'مشاهدهٔ پرامپت‌ها', browseSkills: 'مشاهدهٔ اسکیل‌ها', browseSites: 'مشاهدهٔ سایت‌ها',
      libraryTitle: 'پرامپت‌ها، اسکیل‌ها و سایت‌ها', typeFilter: 'نوع محتوا', tagFilter: 'موضوع',
      lightTheme: 'روز', darkTheme: 'شب', useLightTheme: 'تغییر به حالت روز', useDarkTheme: 'تغییر به حالت شب',
      changeLanguage: 'تغییر زبان به انگلیسی',
      comparisonImage: 'کلبه‌ای روشن کنار دریاچهٔ کوهستانی در گرگ‌ومیش',
      before: 'قبل', after: 'بعد', slider: 'مقایسهٔ تصویر قبل و بعد',
      comparisonAmount: '{percent} تصویر بهبودیافته',
      tabAll: 'همه', tabPrompt: 'پرامپت‌ها', tabSkill: 'اسکیل‌ها', tabSite: 'سایت‌ها',
      searchLabel: 'جستجو در مجموعه', search: 'نام یا موضوع',
      all: 'همه تگ‌ها',
      empty: 'موردی پیدا نشد.',
      loading: 'در حال بارگذاری فهرست…', results: '{count} مورد',
      back: 'بازگشت به لیست',
      typePrompt: 'پرامپت', typeSkill: 'اسکیل', typeSite: 'سایت',
      featured: 'ویژه',
      view: 'مشاهده',
      about: 'توضیحات',
      installation: 'راهنمای نصب',
      features: 'ویژگی‌های سایت',
      promptText: 'متن پرامپت', siteUrl: 'آدرس سایت',
      copyPrompt: 'کپی پرامپت', copyUrl: 'کپی آدرس سایت',
      copied: 'کپی شد.', copyFailed: 'متن انتخاب شد. برای کپی از مرورگر یا صفحه‌کلید استفاده کنید.',
      preview: 'تصویر نمونه',
      includes: 'شامل',
      folder: 'مشاهده در گیت‌هاب',
      download: 'دانلود اسکیل (zip)', entry: 'مشاهده SKILL.md',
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
      heroText: 'Prompts, skills, and websites for denoising, upscaling, and restoring photos.',
      collectionSummary: '{prompts} prompts · {skills} skills · {sites} websites',
      browsePrompts: 'Browse prompts', browseSkills: 'Browse skills', browseSites: 'Browse websites',
      libraryTitle: 'Prompts, skills, and websites', typeFilter: 'Content type', tagFilter: 'Topic',
      lightTheme: 'Day', darkTheme: 'Night', useLightTheme: 'Switch to day mode', useDarkTheme: 'Switch to night mode',
      changeLanguage: 'Switch language to Persian',
      comparisonImage: 'A lit cabin on a mountain lake at dusk',
      before: 'Before', after: 'After', slider: 'Before and after comparison',
      comparisonAmount: '{percent} enhanced image',
      tabAll: 'All', tabPrompt: 'Prompts', tabSkill: 'Skills', tabSite: 'Websites',
      searchLabel: 'Search the collection', search: 'Name or topic',
      all: 'All tags',
      empty: 'Nothing found.',
      loading: 'Loading the collection…', results: '{count} items',
      back: 'Back to list',
      typePrompt: 'Prompt', typeSkill: 'Skill', typeSite: 'Website',
      featured: 'Featured',
      view: 'View',
      about: 'About',
      installation: 'Installation guide',
      features: 'Website features',
      promptText: 'Prompt text', siteUrl: 'Website URL',
      copyPrompt: 'Copy prompt', copyUrl: 'Copy website URL',
      copied: 'Copied.', copyFailed: 'Text selected. Use your browser or keyboard to copy it.',
      preview: 'Sample image',
      includes: 'Includes',
      folder: 'View on GitHub',
      download: 'Download skill (zip)', entry: 'View SKILL.md',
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
  const root = document.documentElement;
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const savedTheme = store.get('theme', '');
  let followsSystem = savedTheme !== 'light' && savedTheme !== 'dark';
  let lang = root.lang;
  let theme = root.dataset.theme;
  let items = [];
  let catalogState = 'loading';
  let tab = 'all';
  let query = '';
  let activeTag = '';
  let comparePosition = 50;
  let firstHero = true;

  const $app = document.getElementById('app');
  const t = (k) => I18N[lang][k] || k;
  const pick = (v) => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return v ?? '';
    return [v[lang], v.en, v.fa].find((text) => typeof text === 'string' ? text.trim() : text?.length) ?? '';
  };
  const tagsOf = (p) => { const v = pick(p.tags); return Array.isArray(v) ? v : []; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en-US').format(n);
  const count = (type) => items.filter((p) => p.type === type).length;
  const fmtDate = (d) => {
    if (!d) return '';
    const dt = new Date(d);
    return isNaN(dt) ? d : new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR-u-ca-persian' : 'en-US', { dateStyle: 'medium' }).format(dt);
  };
  const typeLabels = { prompt: 'typePrompt', skill: 'typeSkill', site: 'typeSite' };
  const typeLabel = (type) => t(typeLabels[type]);

  const ICON = {
    site: '<svg class="ico" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/></svg>',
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
  function applyTheme() {
    root.dataset.theme = theme;
    const dark = theme === 'dark';
    const button = document.getElementById('themeBtn');
    const action = t(dark ? 'useLightTheme' : 'useDarkTheme');
    button.querySelector('.theme-label').textContent = t(dark ? 'lightTheme' : 'darkTheme');
    button.setAttribute('aria-label', action);
    button.title = action;
    document.querySelector('meta[name="theme-color"]').content = dark ? '#131916' : '#f7f6f0';
  }

  function applyChrome() {
    root.lang = lang;
    root.dir = lang === 'fa' ? 'rtl' : 'ltr';
    const button = document.getElementById('langBtn');
    button.textContent = lang === 'fa' ? 'EN' : 'فا';
    button.setAttribute('aria-label', t('changeLanguage'));
    document.title = t('siteName');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    applyTheme();
  }
  document.getElementById('langBtn').addEventListener('click', () => {
    lang = lang === 'fa' ? 'en' : 'fa'; store.set('lang', lang); activeTag = ''; applyChrome(); render();
  });
  document.getElementById('themeBtn').addEventListener('click', () => {
    followsSystem = false;
    theme = theme === 'dark' ? 'light' : 'dark';
    store.set('theme', theme);
    applyTheme();
  });
  systemTheme.addEventListener('change', (event) => {
    if (!followsSystem) return;
    theme = event.matches ? 'dark' : 'light';
    applyTheme();
  });

  /* ---------- list view ---------- */
  function cardHTML(p) {
    const tags = tagsOf(p).slice(0, 3).map((x) => `<span class="tag">${esc(x)}</span>`).join('');
    const media = p.image
      ? `<img src="${esc(p.image)}" alt="" loading="lazy" decoding="async">`
      : `<div class="cover">${ICON[p.type]}</div>`;
    return `
      <a class="card" href="#/${p.type}/${encodeURIComponent(p.slug)}">
        <div class="thumb">${media}
          <span class="badge ${p.type}">${typeLabel(p.type)}</span>
          ${p.featured ? `<span class="star">★ ${t('featured')}</span>` : ''}
        </div>
        <div class="card-body">
          <h3>${esc(pick(p.title))}</h3>
          ${pick(p.summary) ? `<p>${esc(pick(p.summary))}</p>` : ''}
          ${tags ? `<div class="tags">${tags}</div>` : ''}
          <div class="card-foot"><span>${esc(pick(p.difficulty))}</span><span class="go">${t('view')} ${ICON.arrow}</span></div>
        </div>
      </a>`;
  }

  function compareHTML() {
    const sizes = '(min-width: 1280px) 648px, (min-width: 900px) 53vw, 92vw';
    return `
      <div class="compare app-frame" data-visual role="group" aria-label="${t('slider')}">
        <img src="assets/low-light-before.jpg"
          srcset="assets/low-light-before-720.jpg 720w, assets/low-light-before.jpg 1440w"
          sizes="${sizes}" width="1440" height="960" alt="${t('comparisonImage')}" decoding="async">
        <img class="after" src="assets/low-light-after.jpg"
          srcset="assets/low-light-after-720.jpg 720w, assets/low-light-after.jpg 1440w"
          sizes="${sizes}" width="1440" height="960" alt="" decoding="async">
        <span class="tagl b" dir="auto">${t('before')}</span>
        <span class="tagl a" dir="auto">${t('after')}</span>
        <div class="handle" aria-hidden="true"><span class="knob">${ICON.knob}</span></div>
        <input id="comparison" type="range" min="0" max="100" value="${comparePosition}" aria-label="${t('slider')}">
      </div>`;
  }

  function updateComparison(input) {
    comparePosition = input.valueAsNumber;
    input.parentElement.style.setProperty('--pos', `${comparePosition}%`);
    const percent = new Intl.NumberFormat(lang, { style: 'percent' }).format((100 - comparePosition) / 100);
    input.setAttribute('aria-valuetext', t('comparisonAmount').replace('{percent}', percent));
  }

  function renderHome() {
    const tabButton = (type, label) => `
      <button class="tab" data-tab="${type}" type="button">
        ${t(label)}<small hidden></small>
      </button>`;

    $app.innerHTML = `
      <section class="hero" aria-labelledby="heroTitle"${firstHero ? ' data-enter' : ''}>
        <div class="hero-copy">
          <h1 id="heroTitle">${t('siteName')}</h1>
          <p class="hero-description">${t('heroText')}</p>
          <p id="collectionSummary" class="hero-facts"></p>
          <div class="hero-actions">
            <button type="button" class="btn primary" data-browse="prompt">${t('browsePrompts')}</button>
            <button type="button" class="btn" data-browse="skill">${t('browseSkills')}</button>
            <button type="button" class="btn" data-browse="site">${t('browseSites')}</button>
          </div>
        </div>
        ${compareHTML()}
      </section>
      <section class="library" aria-labelledby="libraryTitle">
        <h2 id="libraryTitle" tabindex="-1">${t('libraryTitle')}</h2>
        <div class="toolbar">
          <div class="tabs" role="group" aria-label="${t('typeFilter')}">
            ${tabButton('all', 'tabAll')}${tabButton('prompt', 'tabPrompt')}${tabButton('skill', 'tabSkill')}${tabButton('site', 'tabSite')}
          </div>
          <div class="search-control">
            <label for="q">${t('searchLabel')}</label>
            <div class="search-wrap">
              ${ICON.search}<input id="q" class="search" type="search" placeholder="${t('search')}" value="${esc(query)}" autocomplete="off">
            </div>
          </div>
          <div class="chips" role="group" aria-label="${t('tagFilter')}" hidden></div>
        </div>
        <p id="catalogStatus" class="sr-only" role="status"></p>
        <div class="grid" id="grid"></div>
      </section>`;

    firstHero = false;
    updateComparison(document.getElementById('comparison'));
    renderCatalog();
  }

  function itemsForTab() {
    return tab === 'all' ? items : items.filter((p) => p.type === tab);
  }

  function renderCatalog() {
    const buttons = $app.querySelectorAll('[data-tab]');
    buttons.forEach((button) => {
      const type = button.dataset.tab;
      const badge = button.querySelector('small');
      button.setAttribute('aria-pressed', type === tab);
      badge.hidden = catalogState !== 'ready';
      if (!badge.hidden) badge.textContent = num(type === 'all' ? items.length : count(type));
    });

    if (catalogState === 'ready') {
      document.getElementById('collectionSummary').textContent = t('collectionSummary')
        .replace('{prompts}', num(count('prompt'))).replace('{skills}', num(count('skill'))).replace('{sites}', num(count('site')));
    }

    const allTags = [...new Set(itemsForTab().flatMap(tagsOf))];
    if (!allTags.includes(activeTag)) activeTag = '';
    const chips = $app.querySelector('.chips');
    const chip = (tag, label) => `<button class="chip" data-tag="${esc(tag)}" type="button" aria-pressed="${tag === activeTag}">${esc(label)}</button>`;
    chips.hidden = allTags.length === 0;
    chips.innerHTML = chips.hidden ? '' : chip('', t('all')) + allTags.map((tag) => chip(tag, tag)).join('');

    renderResults();
  }

  function renderResults() {
    const grid = document.getElementById('grid');
    const status = document.getElementById('catalogStatus');
    if (catalogState !== 'ready') {
      grid.innerHTML = `<p class="empty">${t(catalogState === 'loading' ? 'loading' : 'loadError')}</p>`;
      status.textContent = grid.textContent;
      return;
    }

    const q = query.trim().toLowerCase();
    const shown = itemsForTab().filter((item) => {
      const tags = tagsOf(item);
      return (!activeTag || tags.includes(activeTag)) &&
        (!q || [pick(item.title), pick(item.summary), ...tags].join(' ').toLowerCase().includes(q));
    });

    grid.innerHTML = shown.length ? shown.map(cardHTML).join('') : `<p class="empty">${t('empty')}</p>`;
    status.textContent = shown.length ? t('results').replace('{count}', num(shown.length)) : t('empty');
  }

  $app.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    if (button.hasAttribute('data-copy')) {
      copyDetailValue(button);
    } else if (button.hasAttribute('data-browse')) {
      tab = button.dataset.browse;
      activeTag = '';
      query = '';
      document.getElementById('q').value = '';
      renderCatalog();
      const title = document.getElementById('libraryTitle');
      title.focus({ preventScroll: true });
      title.scrollIntoView({ block: 'start' });
    } else if (button.hasAttribute('data-tab')) {
      tab = button.dataset.tab;
      renderCatalog();
    } else if (button.hasAttribute('data-tag')) {
      activeTag = button.dataset.tag;
      $app.querySelectorAll('[data-tag]').forEach((chip) => {
        chip.setAttribute('aria-pressed', chip.dataset.tag === activeTag);
      });
      renderResults();
    }
  });

  $app.addEventListener('input', (event) => {
    const input = event.target;
    if (input.id === 'comparison') {
      updateComparison(input);
    } else if (input.id === 'q') {
      query = input.value;
      renderResults();
    }
  });

  /* ---------- detail view ---------- */
  const linkBtn = (href, label, icon = ICON.ext) =>
    `<a class="btn" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}${icon}</a>`;

  function copyActions(label) {
    return `<div class="copy-actions">
      <button class="btn primary" type="button" data-copy>${t(label)}</button>
      <span class="copy-status" role="status"></span>
    </div>`;
  }

  async function copyDetailValue(button) {
    const panel = button.closest('.panel');
    const field = panel.querySelector('[data-copy-value]');
    const status = panel.querySelector('[role="status"]');
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(field.value ?? field.textContent);
      status.textContent = t('copied');
    } catch {
      if (!field.isConnected) return;
      field.focus();
      if (field instanceof HTMLTextAreaElement) {
        field.select();
      } else {
        const range = document.createRange();
        range.selectNodeContents(field);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
      }
      status.textContent = t('copyFailed');
    }
  }

  function textPanel(label, value, listTag) {
    const text = pick(value);
    const lines = (Array.isArray(text) ? text : String(text).split(/\n+/))
      .filter((line) => typeof line === 'string' && line.trim());
    if (!lines.length) return '';
    const tag = Array.isArray(text) && listTag ? 'li' : 'p';
    const content = lines.map((line) => `<${tag}>${esc(line)}</${tag}>`).join('');
    return `<section class="panel desc"><h2>${t(label)}</h2>${tag === 'li' ? `<${listTag} class="detail-list">${content}</${listTag}>` : content}</section>`;
  }

  function itemContent(item) {
    const links = item.links;
    if (item.type === 'skill') {
      return `<div class="btns">
        <a class="btn primary" href="${esc(links.download)}" download>${t('download')}${ICON.dl}</a>
        ${linkBtn(links.entry, t('entry'))}${linkBtn(links.github, t('folder'), ICON.gh)}
      </div>${textPanel('installation', item.installation, 'ol')}`;
    }
    if (item.type === 'site') {
      return `<section class="panel copy-panel" aria-labelledby="siteUrlLabel">
        <h2 id="siteUrlLabel">${t('siteUrl')}</h2>
        <a class="detail-field site-url" dir="ltr" data-copy-value href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.url)}</a>
        ${copyActions('copyUrl')}
      </section>${textPanel('features', item.features, 'ul')}`;
    }
    return `<section class="panel copy-panel" aria-labelledby="promptLabel">
      <h2 id="promptLabel"><label for="promptText">${t('promptText')}</label></h2>
      <textarea class="detail-field prompt-text" id="promptText" rows="8" dir="auto" readonly data-copy-value></textarea>
      ${copyActions('copyPrompt')}
    </section>`;
  }

  function renderDetail(type, slug) {
    const p = items.find((x) => x.type === type && x.slug === slug);
    const backLink = `<a class="back" href="#/"><span class="arr">←</span> ${t('back')}</a>`;
    if (!p) { $app.innerHTML = `${backLink}<p class="empty">${t('notFound')}</p>`; return; }

    document.title = `${pick(p.title)} · ${t('siteName')}`;
    const summary = pick(p.summary);
    const tags = tagsOf(p).map((x) => `<span class="tag">${esc(x)}</span>`).join('');
    const diff = pick(p.difficulty);
    const meta = `${diff ? `<span>${esc(diff)}</span>` : ''}${p.created ? `<span>${esc(fmtDate(p.created))}</span>` : ''}`;
    const inc = (p.includes || []).map((x) => `<span class="tag">${esc(x)}</span>`).join('');
    const aside = [
      p.image ? `<section class="panel"><h2>${t('preview')}</h2><img class="shot" src="${esc(p.image)}" alt="${esc(pick(p.title))}"></section>` : '',
      inc ? `<section class="panel"><h2>${t('includes')}</h2><div class="tags">${inc}</div></section>` : '',
    ].join('');

    $app.innerHTML = `
      <article class="detail">
        ${backLink}
        <header class="detail-head">
          <span class="type-pill ${p.type}">${ICON[p.type]}${typeLabel(p.type)}</span>
          <h1>${esc(pick(p.title))}</h1>
          ${summary ? `<p class="lead">${esc(summary)}</p>` : ''}
          ${tags ? `<div class="tags">${tags}</div>` : ''}
          ${meta ? `<div class="meta">${meta}</div>` : ''}
        </header>
        <div class="detail-content${aside ? ' cols' : ''}">
          <div>
            ${itemContent(p)}
            ${textPanel('about', p.description)}
          </div>
          ${aside ? `<div>${aside}</div>` : ''}
        </div>
      </article>`;
    if (p.type === 'prompt') document.getElementById('promptText').value = p.prompt;
    window.scrollTo(0, 0);
  }

  /* ---------- router ---------- */
  function render() {
    const parts = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean);
    document.title = t('siteName');
    if (parts.length < 2) {
      renderHome();
    } else if (catalogState === 'ready') {
      renderDetail(parts[0], parts[1]);
    } else {
      $app.innerHTML = `<p class="empty" role="status">${t(catalogState === 'loading' ? 'loading' : 'loadError')}</p>`;
    }
  }
  window.addEventListener('hashchange', () => {
    render();
    if (location.hash === '#/') window.scrollTo(0, 0);
  });
  document.querySelector('.brand').addEventListener('click', () => {
    if (location.hash === '#/') window.scrollTo(0, 0);
  });

  /* ---------- boot ---------- */
  applyChrome();
  render();
  fetch('items.json', { cache: 'no-cache' })
    .then((response) => {
      if (!response.ok) throw new Error('Could not load the collection');
      return response.json();
    })
    .then((data) => {
      items = data.items || [];
      catalogState = 'ready';
    }, () => { catalogState = 'error'; })
    .then(() => {
      if (document.getElementById('grid')) renderCatalog();
      else render();
    });
})();
