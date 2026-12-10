#!/usr/bin/env node
/**
 * Scans prompts/*, skills/* and sites/*, validates each info.json and builds dist/:
 *   dist/                       <- contents of site/
 *   dist/items.json             <- generated list (what the website reads)
 *   dist/items/<type>/<slug>/   <- preview image of each item
 *   dist/downloads/<slug>.zip   <- one zip per skill
 *
 * The catalog uses the folder names for item types and slugs.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SITE = path.join(ROOT, 'site');
const DIST = path.join(ROOT, 'dist');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));

const fail = (m) => { console.error('❌ ' + m); process.exitCode = 1; };
const IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif'];

const blob = (rel) => `${CFG.repo}/blob/${CFG.branch}/${rel}`;
const tree = (rel) => `${CFG.repo}/tree/${CFG.branch}/${rel}`;

const TYPES = [
  { type: 'prompt', dir: 'prompts' },
  { type: 'skill', dir: 'skills' },
  { type: 'site', dir: 'sites' },
];

function itemFile(dir, name) {
  if (typeof name !== 'string' || name.split('/').some((part) => !part || part === '.' || part === '..' || /[\\:]/.test(part))) {
    throw new Error('file paths must be relative to the item folder');
  }
  const file = path.join(dir, name);
  if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) throw new Error(`${name} not found`);
  if (!fs.realpathSync(file).startsWith(fs.realpathSync(dir) + path.sep)) throw new Error(`${name} is outside the item folder`);
  return file;
}

function siteUrl(value) {
  const url = typeof value === 'string' ? value.trim() : '';
  if (!/^https?:\/\//i.test(url) || !URL.canParse(url)) throw new Error('"url" must be an absolute HTTP or HTTPS address');
  return url;
}

function zipSkill(slug) {
  const download = `downloads/${slug}.zip`;
  const out = path.join(DIST, download);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const options = { cwd: path.join(ROOT, 'skills') };
  const excluded = ['*/__pycache__', '*/__pycache__/*', '*.pyc', '*/.DS_Store'];
  if (process.platform === 'win32') {
    execFileSync('tar.exe', ['-a', '-cf', out, ...excluded.flatMap((pattern) => ['--exclude', pattern]), slug], options);
  } else {
    execFileSync('zip', ['-r', '-q', out, slug, '-x', ...excluded], options);
  }
  return download;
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
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) { fail(`${id}: invalid slug`); continue; }

    try {
      const info = JSON.parse(fs.readFileSync(itemFile(dir, 'info.json'), 'utf8').replace(/^\uFEFF/, ''));
      const titles = typeof info?.title === 'string' ? [info.title] : [info?.title?.fa, info?.title?.en];
      if (!titles.some((title) => typeof title === 'string' && title.trim())) throw new Error('"title" is required in info.json');

      const item = {
        type,
        slug,
        title: info.title,
        summary: info.summary,
        description: info.description,
        tags: info.tags,
        difficulty: info.difficulty,
        created: info.created,
        featured: !!info.featured,
        links: { github: tree(id) },
      };

      if (type === 'prompt') {
        if (info.prompt != null && info.promptFile != null) throw new Error('use either "prompt" or "promptFile"');
        item.prompt = info.promptFile != null ? fs.readFileSync(itemFile(dir, info.promptFile), 'utf8').replace(/^\uFEFF/, '') : info.prompt;
        if (typeof item.prompt !== 'string' || !item.prompt.trim()) throw new Error('a single non-empty prompt is required');
      } else if (type === 'site') {
        item.url = siteUrl(info.url);
        item.features = info.features;
      } else {
        const entry = info.entry ?? 'SKILL.md';
        itemFile(dir, entry);
        item.links.entry = blob(`${id}/${entry.split('/').map(encodeURIComponent).join('/')}`);
        item.links.download = zipSkill(slug);
        item.installation = info.installation;
        item.includes = info.nodes;
      }

      const image = info.image || fs.readdirSync(dir).find((f) => /^preview\./i.test(f) && IMAGE_EXT.includes(path.extname(f).toLowerCase()));
      if (image) {
        const source = itemFile(dir, image);
        const output = path.join(DIST, 'items', type, slug, image);
        fs.mkdirSync(path.dirname(output), { recursive: true });
        fs.copyFileSync(source, output);
        item.image = `items/${type}/${slug}/${image.split('/').map(encodeURIComponent).join('/')}`;
      }
      list.push(item);
    } catch (error) {
      fail(`${id}: ${error.message}`);
    }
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
if (!process.exitCode) console.log(`✅ ${n('prompt')} prompt(s) + ${n('skill')} skill(s) + ${n('site')} site(s) built → dist/`);
