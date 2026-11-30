'use strict';

const languageSwitch = document.querySelector('[data-language]');
const search = document.getElementById('catalog-search');
if (languageSwitch) {
  languageSwitch.addEventListener('click', () => {
    try { localStorage.setItem('image-enhancement-language', languageSwitch.dataset.language); } catch {}
  });
  if (document.querySelector('[data-remember-language]') && !location.search && !location.hash) {
    try {
      if (localStorage.getItem('image-enhancement-language') === 'en') location.replace(languageSwitch.href);
    } catch {}
  }
}

if (search) {
  const cards = [...document.querySelectorAll('[data-card]')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const categoryLinks = [...document.querySelectorAll('[data-category-link]')];
  const price = document.getElementById('catalog-price');
  const priceField = document.getElementById('catalog-price-field');
  const status = document.getElementById('catalog-status');
  const empty = document.getElementById('catalog-empty');
  const reset = document.getElementById('catalog-reset');
  const number = new Intl.NumberFormat(document.documentElement.lang);
  const locale = new URL(languageSwitch.href);
  const params = new URLSearchParams(location.search);
  let section = filters.some((filter) => filter.dataset.filter === params.get('section'))
    ? params.get('section') : 'all';

  function normalize(value) {
    return value.normalize('NFKC').toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\u0640]/g, ' ');
  }

  const termsByCard = new Map(cards.map((card) => [card, normalize(card.dataset.search)]));

  function render() {
    const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const card of cards) {
      const correctSection = section === 'all' || card.dataset.kind === section;
      const correctPrice = section !== 'websites' || !price.value || price.value === card.dataset.price;
      const matches = correctSection && correctPrice && words.every((word) => termsByCard.get(card).includes(word));
      card.hidden = !matches;
      if (matches) count += 1;
    }

    priceField.hidden = section !== 'websites';
    empty.hidden = count !== 0;
    status.textContent = status.dataset.count.replace('{count}', number.format(count));
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.filter === section));
    for (const link of categoryLinks) {
      if (link.dataset.categoryLink === section) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }

    const nextLocale = new URL(locale);
    nextLocale.search = location.search;
    nextLocale.hash = location.hash;
    languageSwitch.href = nextLocale.href;
  }

  function selectSection(next) {
    section = next;
    if (section !== 'websites') price.value = '';
    const nextUrl = new URL(location.href);
    if (section === 'all') nextUrl.searchParams.delete('section');
    else nextUrl.searchParams.set('section', section);
    history.replaceState(null, '', nextUrl);
    render();
  }

  for (const filter of filters) filter.addEventListener('click', () => selectSection(filter.dataset.filter));
  reset.addEventListener('click', () => {
    search.value = '';
    selectSection('all');
    search.focus();
  });
  search.addEventListener('input', render);
  price.addEventListener('change', render);
  window.addEventListener('hashchange', render);
  render();
}

const copy = document.getElementById('copy-prompt');
if (copy) {
  const source = document.getElementById('prompt-text');
  const result = document.getElementById('copy-status');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(source.textContent);
      result.textContent = copy.dataset.success;
      return;
    } catch {}

    const selection = window.getSelection();
    if (!selection) {
      result.textContent = copy.dataset.unavailable;
      return;
    }
    source.focus();
    const range = document.createRange();
    range.selectNodeContents(source);
    selection.removeAllRanges();
    selection.addRange(range);
    try {
      if (document.execCommand('copy')) {
        selection.removeAllRanges();
        copy.focus();
        result.textContent = copy.dataset.success;
        return;
      }
    } catch {}
    result.textContent = copy.dataset.error;
  });
}
