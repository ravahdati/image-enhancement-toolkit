#!/usr/bin/env node
/**
 * Scans prompts/* and skills/*, validates each info.json and builds dist/:
 *   dist/                       <- contents of site/
 *   dist/items.json             <- generated list (what the website reads)
 *   dist/items/<type>/<slug>/   <- preview image of each item
 *   dist/downloads/<slug>.zip   <- one zip per skill
 *
 * The website is link-driven: every item links to its files on GitHub.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SITE = path.join(ROOT, 'site');
const DIST = path.join(ROOT, 'dist');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));

const warn = (m) => console.warn('⚠️  ' + m);
const fail = (m) => { console.error('❌ ' + m); process.exitCode = 1; };
const IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif'];

const blob = (rel) => `${CFG.repo}/blob/${CFG.branch}/${rel}`;
const tree = (rel) => `${CFG.repo}/tree/${CFG.branch}/${rel}`;

const TYPES = [
  { type: 'prompt', dir: 'prompts' },
  { type: 'skill', dir: 'skills' },
];

function findImage(dir, wanted) {
  if (wanted && fs.existsSync(path.join(dir, wanted))) return wanted;
  return fs.readdirSync(dir).find((f) => /^preview\./i.test(f) && IMAGE_EXT.includes(path.extname(f).toLowerCase())) || null;
}

function zipSkill(slug) {
  const out = path.join(DIST, 'downloads', `${slug}.zip`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  try {
    execFileSync('zip', ['-r', '-q', out, slug, '-x', '*/__pycache__/*', '*.pyc', '*/.DS_Store'], {
      cwd: path.join(ROOT, 'skills'),
    });
    return `downloads/${slug}.zip`;
  } catch (e) {
    warn(`${slug}: could not create zip (is "zip" installed?)`);
    return '';
  }
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(SITE, DIST, { recursive: true });

const list = [];

for (const { type, dir: group } of TYPES) {
  const base = path.join(ROOT, group);
  if (!fs.existsSync(base)) continue;
  const folders = fs.readdirSync(base, { withFileTypes: true }).filter((d) => d.isDirectory());

  for (const d of folders) {
    const slug = d.name;
    const dir = path.join(base, slug);
    const id = `${group}/${slug}`;
    const infoPath = path.join(dir, 'info.json');
    if (!fs.existsSync(infoPath)) { warn(`${id}: info.json not found, skipped`); continue; }

    let info;
    try { info = JSON.parse(fs.readFileSync(infoPath, 'utf8')); }
    catch (e) { fail(`${id}: info.json is not valid JSON (${e.message})`); continue; }
    if (!info.title) { fail(`${id}: "title" is required in info.json`); continue; }

    const links = { github: tree(id) };

    if (type === 'prompt') {
      const files = info.files || { fa: 'prompt.fa.md', en: 'prompt.en.md' };
      let ok = true;
      for (const lang of ['fa', 'en']) {
        if (!files[lang] || !fs.existsSync(path.join(dir, files[lang]))) { fail(`${id}: prompt file for "${lang}" not found`); ok = false; }
        else links[lang] = blob(`${id}/${files[lang]}`);
      }
      if (!ok) continue;
    } else {
      const entry = info.entry || 'SKILL.md';
      if (!fs.existsSync(path.join(dir, entry))) { fail(`${id}: ${entry} not found`); continue; }
      links.entry = blob(`${id}/${entry}`);
      links.download = zipSkill(slug);
    }

    const image = findImage(dir, info.image);
    let imagePath = '';
    if (image) {
      const out = path.join(DIST, 'items', type, slug);
      fs.mkdirSync(out, { recursive: true });
      fs.copyFileSync(path.join(dir, image), path.join(out, image));
      imagePath = `items/${type}/${slug}/${image}`;
    }

    list.push({
      type,
      slug,
      title: info.title,
      summary: info.summary || '',
      description: info.description || '',
      tags: info.tags || [],
      difficulty: info.difficulty || '',
      created: info.created || '',
      featured: !!info.featured,
      includes: info.nodes || [],
      image: imagePath,
      links,
    });
  }
}

list.sort(
  (a, b) =>
    Number(b.featured) - Number(a.featured) ||
    String(b.created).localeCompare(String(a.created)) ||
    a.type.localeCompare(b.type) ||
    a.slug.localeCompare(b.slug)
);

fs.writeFileSync(
  path.join(DIST, 'items.json'),
  JSON.stringify({ generated: new Date().toISOString(), repo: CFG.repo, items: list }, null, 2)
);
const n = (t) => list.filter((i) => i.type === t).length;
console.log(`✅ ${n('prompt')} prompt(s) + ${n('skill')} skill(s) built → dist/`);
