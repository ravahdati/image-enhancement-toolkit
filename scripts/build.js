'use strict';

const fs = require('node:fs');
const path = require('node:path');
const strings = require('./strings');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const kinds = ['websites', 'prompts', 'skills'];
const languages = ['fa', 'en'];
const publicUrl = process.env.SITE_URL ? new URL(process.env.SITE_URL.replace(/\/?$/, '/')) : null;
const contacts = {
  Telegram: 'https://t.me/ra_vahdati',
  LinkedIn: 'https://www.linkedin.com/in/rasoolvahdati/',
  GitHub: 'https://github.com/ravahdati'
};
const photoCredits = [
  ['Barry Marsh', 'Public Domain Mark 1.0', 'https://creativecommons.org/publicdomain/mark/1.0/', 'https://commons.wikimedia.org/wiki/File:Stunning_Westfjords,_Iceland_(48816583203).jpg'],
  ['Barry Marsh', 'Public Domain Mark 1.0', 'https://creativecommons.org/publicdomain/mark/1.0/', 'https://commons.wikimedia.org/wiki/File:624_Road,_Westfjords,_Iceland_(48802800941).jpg'],
  ['Eric Kilby', 'CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/', 'https://commons.wikimedia.org/wiki/File:East_Coastal_Cliffs_-_Iceland.jpg'],
  ['Sanshiro KUBOTA', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/', 'https://commons.wikimedia.org/wiki/File:Road_at_Vi%C3%B0arei%C3%B0i_-_Faroe_Islands_(50518168417).jpg'],
  ['Leo219', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/', 'https://commons.wikimedia.org/wiki/File:Buds_and_flowers_of_Leucadendron_Plumosum_in_a_black_bucket.jpg'],
  ['Ximonic (Simo Räsänen)', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/', 'https://commons.wikimedia.org/wiki/File:Drying_codfish_heads_hanging_in_%C3%85_i_Lofoten,_Moskenes%C3%B8ya,_Lofoten,_Norway,_2015_April.jpg'],
  ['Kritzolina', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/', 'https://commons.wikimedia.org/wiki/File:A_luthier_at_work_on_a_violin_01.jpg']
];

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (text) => String(text).replace(/[&<>"']/g, (character) => entities[character]);
const local = (value, language) => escape(value[language]);

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function localized(value, label) {
  assert(languages.every((language) => typeof value?.[language] === 'string' && value[language].trim()), label);
}

function officialUrl(value) {
  assert(typeof value === 'string' && new URL(value).protocol === 'https:', `Expected an HTTPS URL for ${value}`);
}

function asset(value, directory) {
  assert(typeof value === 'string' && value.startsWith(directory + '/') &&
    value.split('/').every((part) => /^[\w.-]+$/.test(part) && part !== '.' && part !== '..') &&
    fs.statSync(path.join(root, value), { throwIfNoEntry: false })?.isFile(), `Invalid file path: ${value}`);
}

function validate(entries, kind) {
  assert(Array.isArray(entries), `${kind}.json must contain an array`);
  const slugs = new Set();
  for (const entry of entries) {
    const { slug, thumbnail } = entry;
    const label = `${kind}/${slug}`;
    assert(typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && !slugs.has(slug), `Invalid or duplicated slug: ${label}`);
    slugs.add(slug);
    for (const key of ['title', 'summary', 'description']) localized(entry[key], `${label}: missing ${key} translation`);
    if (thumbnail) {
      asset(thumbnail.src, 'assets/images');
      localized(thumbnail.alt, `${label}: missing image alt translation`);
    }
    if (kind === 'websites') {
      officialUrl(entry.url);
      officialUrl(entry.pricing.url);
      assert(Object.hasOwn(strings.en.price, entry.pricing.type), `${label}: invalid pricing type`);
      assert(/^\d{4}-\d{2}-\d{2}$/.test(entry.pricing.verifiedOn) &&
        new Date(entry.pricing.verifiedOn).toISOString().slice(0, 10) === entry.pricing.verifiedOn, `${label}: invalid verification date`);
      localized(entry.pricing.details, `${label}: missing pricing translation`);
      localized(entry.requirements, `${label}: missing requirements translation`);
      assert(languages.every((language) => Array.isArray(entry.capabilities?.[language]) &&
        entry.capabilities[language].every((item) => typeof item === 'string' && item.trim())), `${label}: invalid capabilities`);
    }
    if (kind === 'prompts') {
      localized(entry.prompt, `${label}: missing prompt translation`);
      localized(entry.input, `${label}: missing input translation`);
      assert(Array.isArray(entry.models) && entry.models.length, `${label}: a compatible model is required`);
      for (const model of entry.models) {
        assert(typeof model.name === 'string' && model.name.trim(), `${label}: missing model name`);
        officialUrl(model.url);
      }
    }
    if (kind === 'skills') {
      localized(entry.compatibility, `${label}: missing compatibility translation`);
      asset(entry.download, 'skills');
    }
  }
}

const entries = kinds.flatMap((kind) => {
  const items = JSON.parse(fs.readFileSync(path.join(root, 'data', kind + '.json'), 'utf8'));
  validate(items, kind);
  return items.map((item) => ({ ...item, kind }));
});

function url(from, to) {
  const relative = path.posix.relative(path.posix.dirname(from), to) || '.';
  return (relative === '.' ? './' : relative).replace(/(^|\/)index\.html$/, '$1') || './';
}

function route(language, entry) {
  return (language === 'en' ? 'en/' : '') + (entry ? `${entry.kind}/${entry.slug}/` : '') + 'index.html';
}

function creditsRoute(language) {
  return (language === 'en' ? 'en/' : '') + 'photo-credits/index.html';
}

function external(href, text, attributes = '') {
  return `<a href="${escape(href)}" target="_blank" rel="noopener noreferrer"${attributes}>${text}</a>`;
}

function categoryHref(home, kind) {
  return `${home}?${new URLSearchParams({ section: kind })}#library`;
}

function responsiveImage(from, source, fullWidth, widths, sizes) {
  const variants = widths
    .map((width) => [source.replace(/\.webp$/, `-${width}.webp`), width])
    .filter(([variant]) => variant !== source && fs.existsSync(path.join(root, variant)));
  if (!variants.length) return '';
  variants.push([source, fullWidth]);
  const sources = variants.map(([variant, width]) => `${url(from, variant)} ${width}w`).join(', ');
  return ` srcset="${sources}" sizes="${sizes}"`;
}

function picture(entry, language, from, priority = false) {
  const thumbnail = entry.thumbnail;
  if (!thumbnail) return `<span class="media-fallback" aria-hidden="true">${mark()}</span>`;
  const sizes = priority
    ? '(max-width: 700px) calc(100vw - 40px), (max-width: 1400px) 37vw, 510px'
    : '(max-width: 500px) 30vw, (max-width: 700px) 45vw, (max-width: 1000px) 43vw, (max-width: 1390px) 29vw, 400px';
  return `<img src="${url(from, thumbnail.src)}"${responsiveImage(from, thumbnail.src, 920, [160, 320, 480, 800], sizes)} alt="${local(thumbnail.alt, language)}" width="920" height="600"${priority ? '' : ' loading="lazy"'}>`;
}

function mark() {
  return '<span class="catalog-mark" aria-hidden="true"><i></i></span>';
}

function arrow(direction) {
  return `<span class="inline-arrow inline-arrow--${direction}" aria-hidden="true">${direction === 'external' ? '↗' : '→'}</span>`;
}

function labelFor(entry, language) {
  if (entry.kind === 'websites') return strings[language].price[entry.pricing.type];
  if (entry.kind === 'prompts') return entry.models[0].name;
  return 'SKILL.md';
}

function searchable(entry) {
  const fields = [entry.title, entry.summary, entry.description, entry.capabilities];
  return [
    entry.slug,
    ...fields.filter(Boolean).flatMap((field) => languages.flatMap((language) => field[language])),
    ...(entry.models || []).map((model) => model.name)
  ].join(' ');
}

function card(entry, language, from) {
  const t = strings[language];
  return `<article class="card catalog-card" data-card data-kind="${entry.kind}" data-price="${entry.pricing?.type || ''}" data-search="${escape(searchable(entry))}">
  <a class="catalog-card__link" href="${url(from, route(language, entry))}" aria-labelledby="card-${entry.kind}-${entry.slug}">
    <div class="catalog-card__media">${picture(entry, language, from)}</div>
    <div class="catalog-card__body">
      <p class="catalog-card__kind">${t.type[entry.kind]}</p>
      <h3 id="card-${entry.kind}-${entry.slug}">${local(entry.title, language)}</h3>
      <p class="catalog-card__summary">${local(entry.summary, language)}</p>
      <div class="catalog-card__foot"><bdi>${escape(labelFor(entry, language))}</bdi>${arrow('forward')}</div>
    </div>
  </a>
</article>`;
}

function homeContent(language, from) {
  const t = strings[language];
  const home = url(from, route(language));
  const photo = 'assets/images/hero.webp';
  const heroSizes = '(max-width: 700px) calc(100vw - 64px), (max-width: 1400px) 41vw, 542px';
  const count = new Intl.NumberFormat(language).format(entries.length);
  return `<section class="hero hero--collage catalog-hero" data-enter aria-labelledby="hero-h">
  <div class="wrap"><div class="hero-text catalog-hero__grid">
    <div class="hero__text">
      <h1 id="hero-h">${t.headline.split('\n').map((line) => `<span>${line}</span>`).join('\n')}</h1>
      <p class="hero__lead">${t.intro}</p>
      <div class="btn-row"><a class="btn btn--primary" href="#library">${t.browse}</a></div>
      <p class="hero__proof">${t.count.replace('{count}', count)}</p>
    </div>
    <div class="hero__art catalog-hero__art frame" data-visual>
      <div class="atlas-frame__ground" data-fx="silk-folds" data-fx-palette="dark" aria-hidden="true"></div>
      <div class="app-frame atlas-frame">
        <div class="atlas-frame__bar"><span class="atlas-frame__lights" aria-hidden="true"></span><span>${t.library}</span></div>
        <img class="atlas-frame__image" src="${url(from, photo)}"${responsiveImage(from, photo, 1480, [440, 740, 1080], heroSizes)} alt="${t.heroAlt}" width="1480" height="1000" fetchpriority="high">
        <div class="atlas-frame__links">
          ${kinds.map((kind) => `<a href="${categoryHref(home, kind)}" data-category-link="${kind}">${t.category[kind]}</a>`).join('')}
        </div>
      </div>
    </div>
  </div></div>
</section>
<section class="section library" id="library" aria-labelledby="library-h" data-moment="word-highlight">
  <div class="wrap">
    <h2 class="mo-wh__text" id="library-h">${t.library}</h2>
    <div class="library__toolbar">
      <div class="library__filters" role="group" aria-label="${t.libraryIntro}">
        ${['all', ...kinds].map((kind) => `<button class="filter btn" type="button" aria-pressed="${kind === 'all'}" data-filter="${kind}">${t.category[kind]}</button>`).join('')}
      </div>
      <div class="library__form">
        <div class="library__field">
          <label for="catalog-search">${t.search}</label>
          <input id="catalog-search" type="search" placeholder="${t.searchPlaceholder}" autocomplete="off">
        </div>
        <div class="library__field" id="catalog-price-field" hidden>
          <label for="catalog-price">${t.priceLabel}</label>
          <select id="catalog-price"><option value="">${t.allPrices}</option>
            ${Object.entries(t.price).map(([key, title]) => `<option value="${key}">${title}</option>`).join('')}
          </select>
        </div>
      </div>
    </div>
    <p class="sr-only" id="catalog-status" role="status" data-count="${t.count}"></p>
    <div class="catalog-grid">${entries.map((entry) => card(entry, language, from)).join('\n')}</div>
    <div class="library__empty" id="catalog-empty" hidden><p>${t.noResults}</p><button class="btn btn--secondary" type="button" id="catalog-reset">${t.reset}</button></div>
  </div>
</section>`;
}

function facts(entry, language) {
  const t = strings[language];
  if (entry.kind === 'websites') {
    const pricing = entry.pricing;
    const date = new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en', {
      dateStyle: 'medium', timeZone: 'UTC'
    }).format(new Date(pricing.verifiedOn));
    return [
      [t.capabilities, `<ul class="capabilities">${entry.capabilities[language].map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`],
      [t.requirements, `<p>${local(entry.requirements, language)}</p>`],
      [t.pricing, `<p>${t.price[pricing.type]}. ${local(pricing.details, language)}</p>
        <p class="verified">${t.verified} <time datetime="${pricing.verifiedOn}">${date}</time></p>
        ${external(pricing.url, t.officialPricing, ' class="text-link"')}`]
    ];
  }
  if (entry.kind === 'prompts') {
    return [
      [t.models, `<ul class="capabilities">${entry.models.map((model) => `<li>${external(model.url, `<bdi>${escape(model.name)}</bdi>`, ' class="text-link"')}</li>`).join('')}</ul>`],
      [t.input, `<p>${local(entry.input, language)}</p>`]
    ];
  }
  return [[t.compatibility, `<p>${local(entry.compatibility, language)}</p>`]];
}

function detailContent(entry, language, from) {
  const t = strings[language];
  const isPrompt = entry.kind === 'prompts';
  let action = '';
  if (entry.kind === 'websites') action = external(entry.url, t.visit + arrow('external'), ' class="btn btn--primary"');
  if (entry.kind === 'skills') action = `<a class="btn btn--primary" href="${url(from, entry.download)}" download>${t.download}</a>`;
  const prompt = isPrompt ? `<section class="prompt-box" aria-labelledby="prompt-label">
    <div class="prompt-box__bar"><h2 id="prompt-label">${t.prompt}</h2>
      <button class="btn btn--primary" type="button" id="copy-prompt" data-success="${t.copySuccess}" data-error="${t.copyError}" data-unavailable="${t.copyUnavailable}">${t.copy}</button>
    </div>
    <p id="prompt-text" tabindex="0">${local(entry.prompt, language)}</p>
    <p class="copy-status" role="status" id="copy-status"></p>
  </section>` : '';
  return `<section class="hero detail-hero" data-enter aria-labelledby="detail-h">
  <div class="wrap">
    <a class="back-link text-link" href="${categoryHref(url(from, route(language)), entry.kind)}"><span aria-hidden="true">←</span> ${t.back}</a>
    <div class="detail-grid">
      <div class="hero__text">
        <p class="detail-kind">${t.type[entry.kind]}</p>
        <h1 id="detail-h">${local(entry.title, language)}</h1>
        <p class="hero__lead" data-moment="word-highlight">${local(entry.description, language)}</p>
        ${action ? `<div class="btn-row">${action}</div>` : ''}
        ${prompt}
      </div>
      <div class="detail-aside">
        ${entry.thumbnail ? `<div class="detail-image">${picture(entry, language, from, true)}</div>` : ''}
        <dl class="detail-facts">${facts(entry, language).map(([title, value]) => `<div><dt>${title}</dt><dd>${value}</dd></div>`).join('')}</dl>
      </div>
    </div>
  </div>
</section>`;
}

function creditsContent(language, from) {
  const t = strings[language];
  return `<section class="hero detail-hero credits-page" data-enter aria-labelledby="credits-h">
  <div class="wrap">
    <a class="back-link text-link" href="${url(from, route(language))}#library">${t.back}</a>
    <div class="hero__text">
      <h1 id="credits-h">${t.credits}</h1>
      <p class="hero__lead" data-moment="word-highlight">${t.creditsNote}</p>
      <ul class="credit-list">${photoCredits.map(([name, license, licenseUrl, source]) => `<li><bdi>
        ${external(source, escape(name), ' class="text-link"')} · ${external(licenseUrl, license, ' class="text-link"')}
      </bdi></li>`).join('')}</ul>
    </div>
  </div>
</section>`;
}

function document(language, entry, credits = false) {
  const t = strings[language];
  const from = credits ? creditsRoute(language) : route(language, entry);
  const home = url(from, route(language));
  const otherLanguage = language === 'fa' ? 'en' : 'fa';
  const alternate = url(from, credits ? creditsRoute(otherLanguage) : route(otherLanguage, entry));
  const pageTitle = credits ? t.credits : entry && local(entry.title, language);
  const title = pageTitle ? `${pageTitle} · ${t.name}` : t.name;
  const description = credits ? t.creditsNote : entry ? local(entry.summary, language) : t.intro;
  const imagePath = entry?.thumbnail?.src ||
    (entry || language === 'en' ? 'assets/images/hero.webp' : 'assets/images/share.jpg');
  const cardImage = publicUrl ? new URL(imagePath, publicUrl).href : url(from, imagePath);
  const canonical = publicUrl ? new URL(from.replace(/index\.html$/, ''), publicUrl).href : '';
  const file = (name) => url(from, 'assets/' + name);
  const homePage = !credits && !entry;
  const content = credits ? creditsContent(language, from) : entry ? detailContent(entry, language, from) : homeContent(language, from);
  return `<!doctype html>
<html lang="${language}" dir="${language === 'fa' ? 'rtl' : 'ltr'}" data-type="software" data-radius="soft" data-buttons="tonal" data-ground="sage" data-motion>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="page-type" content="software">
  <meta name="site-kind" content="software">
  <meta name="theme-color" content="#111111">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${escape(cardImage)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${file('mark.svg')}" type="image/svg+xml">
  <link rel="alternate" hreflang="${otherLanguage}" href="${alternate}">
  ${canonical ? `<link rel="canonical" href="${escape(canonical)}">` : ''}
  <link rel="preload" href="${file(language === 'fa' ? 'fonts/vazirmatn.woff2' : 'fonts/epilogue.woff2')}" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${file('system.css')}">
  <link rel="stylesheet" href="${file('motion/motion.css')}">
  <link rel="stylesheet" href="${file('moments/word-highlight/moment.css')}">
  <link rel="stylesheet" href="${file('site.css')}">
  <script>document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)</script>
  <script type="module" src="${file('motion/motion.js')}"></script>
  <script type="module" src="${file('system.js')}"></script>
  <script src="${file('site.js')}" defer></script>
</head>
<body>
<!-- software · lunar grey and bronze · Epilogue / Vazirmatn · collage hero · silk folds · word highlight -->
<header class="nav site-header nav--centre">
  <div class="wrap site-header__inner">
    <a class="skip-link" href="#main">${t.skip}</a>
    <a class="site-brand" href="${home}">${mark()}<span>${t.name}</span></a>
    <nav class="site-nav" aria-label="${t.library}">${kinds.map((kind) => `<a href="${categoryHref(home, kind)}" data-category-link="${kind}"${entry?.kind === kind ? ' aria-current="true"' : ''}>${t.category[kind]}</a>`).join('')}</nav>
    <a class="language-switch" href="${alternate}" data-language="${otherLanguage}" hreflang="${otherLanguage}" aria-label="${t.language}"><span aria-hidden="true">◎</span> <bdi lang="${otherLanguage}">${language === 'fa' ? 'EN' : 'فارسی'}</bdi></a>
  </div>
</header>
<main id="main" tabindex="-1"${homePage && language === 'fa' ? ' data-remember-language' : ''}>${content}</main>
<footer class="site-footer closing footer--columns" id="contact">
  <div class="wrap">
    <div class="site-footer__main">
      <a class="site-brand" href="${home}">${mark()}<span>${t.name}</span></a>
      <div class="site-footer__contact"><h2>${t.contact}</h2>
        <ul>${Object.entries(contacts).map(([name, href]) => `<li>${external(href, t.contacts[name])}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="photo-credits"><a href="${url(from, creditsRoute(language))}">${t.credits}</a></div>
  </div>
</footer>
</body>
</html>\n`;
}

function write(file, content) {
  const target = path.join(output, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}

const existingOutput = fs.lstatSync(output, { throwIfNoEntry: false });
if (existingOutput) {
  assert(existingOutput.isDirectory() && !existingOutput.isSymbolicLink() &&
    fs.realpathSync(output) === path.join(fs.realpathSync(root), 'dist') &&
    fs.existsSync(path.join(output, '.nojekyll')), 'The dist directory is not a previous build');
  fs.rmSync(output, { recursive: true });
}
fs.mkdirSync(output);
write('.nojekyll', '');
for (const directory of ['assets', 'skills', 'data']) {
  fs.cpSync(path.join(root, directory), path.join(output, directory), { recursive: true });
}
for (const language of languages) {
  write(route(language), document(language));
  write(creditsRoute(language), document(language, null, true));
  for (const entry of entries) write(route(language, entry), document(language, entry));
}
console.log(`Built ${entries.length} resources in Persian and English → dist/`);
