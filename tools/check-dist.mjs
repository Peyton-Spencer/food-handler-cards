// Post-build checks. Run: npm run build && npm run check
// Fails (exit 1) if a page is missing SEO basics, the analytics beacon, footer links,
// or still contains example placeholder text.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const errors = [];
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const html = walk(dist).filter((f) => f.endsWith('.html'));

const MUST_EXIST = ['favicon.ico', 'index.html', 'about/index.html', 'privacy/index.html', 'disclosure/index.html', 'states/california/index.html', 'states/index.html', 'counties/index.html', 'alcohol-server/index.html', 'food-manager/index.html', 'states/no-statewide-card/index.html', '404.html', 'CNAME', 'robots.txt', 'sitemap.xml', 'sitemap-index.xml'];
for (const f of MUST_EXIST) if (!existsSync(join(dist, f))) errors.push(`missing ${f}`);
if (existsSync(join(dist, 'CNAME')) && readFileSync(join(dist, 'CNAME'), 'utf8').trim() !== 'foodhandlerguide.com') errors.push('CNAME is not foodhandlerguide.com');

const titles = new Map();
const descs = new Map();
for (const f of html) {
  const rel = f.slice(dist.length);
  const s = readFileSync(f, 'utf8');
  const need = {
    beacon: '02e2e7302e8b4b87b4a2e4eaf7ecc780',
    canonical: '<link rel="canonical"',
    'og:image': 'property="og:image"',
    'privacy link': 'href="/privacy/"',
    'disclosure link': 'href="/disclosure/"',
    contact: 'mailto:contact@foodhandlerguide.com',
    'main nav': 'href="/alcohol-server/"',
  };
  // The home page stays short: the state table lives on /states/.
  if (rel === 'index.html' && s.includes('<table')) errors.push('index.html: home page has a table; it belongs on /states/');
  // Every page except home and 404 carries breadcrumbs.
  if (rel !== 'index.html' && rel !== '404.html' && !s.includes('class="crumbs"')) errors.push(`${rel}: missing breadcrumbs`);
  for (const [k, v] of Object.entries(need)) if (!s.includes(v)) errors.push(`${rel}: missing ${k}`);
  if (/REPLACE/.test(s)) errors.push(`${rel}: contains REPLACE placeholder text`);
  if (/ditto|omni ?aura/i.test(s)) errors.push(`${rel}: mentions a forbidden brand`);
  const t = s.match(/<title>([^<]*)<\/title>/)?.[1];
  const d = s.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!t) errors.push(`${rel}: no <title>`);
  if (!d) errors.push(`${rel}: no meta description`);
  // Search snippets: titles up to 60 chars, descriptions 70-155. No "| site name" suffix, on hubs or detail pages.
  if (t && t.length > 60) errors.push(`${rel}: title is ${t.length} chars (max 60): "${t}"`);
  if (t && /\|\s*Food Handler Card Rules\s*$/.test(t)) errors.push(`${rel}: title has the "| Food Handler Card Rules" suffix: "${t}"`);
  if (d && d.length > 155) errors.push(`${rel}: meta description is ${d.length} chars (max 155)`);
  if (d && d.length < 70) errors.push(`${rel}: meta description is ${d.length} chars (min 70)`);
  if (t) titles.set(t, [...(titles.get(t) ?? []), rel]);
  if (d) descs.set(d, [...(descs.get(d) ?? []), rel]);
  for (const m of s.matchAll(/property="og:image" content="https:\/\/foodhandlerguide\.com(\/og\/[^"]+)"/g)) {
    if (!existsSync(join(dist, m[1]))) errors.push(`${rel}: og image ${m[1]} not built`);
  }
  for (const m of s.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    try { JSON.parse(m[1]); } catch { errors.push(`${rel}: invalid JSON-LD`); }
  }
  // internal links must resolve to a built file
  for (const m of s.matchAll(/href="(\/[^"#?]*)(?:#[^"]*)?"/g)) {
    const p = m[1];
    if (p.startsWith('//')) continue;
    const target = p.endsWith('/') ? join(dist, p, 'index.html') : join(dist, p);
    if (!existsSync(target)) errors.push(`${rel}: broken internal link ${p}`);
  }
}
for (const [t, files] of titles) if (files.length > 1) errors.push(`duplicate title "${t}": ${files.join(', ')}`);
for (const [d, files] of descs) if (files.length > 1) errors.push(`duplicate description: ${files.join(', ')}`);

// Freshness: the site promises every source is re-read at least every 90 days.
// Warn at 75 days so the nightly run re-checks in time; fail at 90.
const content = new URL('../src/content/', import.meta.url).pathname;
const DAY = 86400000;
for (const f of walk(content).filter((f) => f.endsWith('.md') && !/\/_/.test(f.slice(content.length - 1)))) {
  const m = readFileSync(f, 'utf8').match(/^checked:\s*['"]?(\d{4}-\d{2}-\d{2})/m);
  if (!m) continue;
  const age = Math.floor((Date.now() - new Date(m[1]).getTime()) / DAY);
  const rel = f.slice(content.length);
  if (age > 90) errors.push(`${rel}: checked ${m[1]} (${age} days ago). Re-read its sources and update checked:`);
  else if (age > 75) console.warn(`warn: ${rel}: checked ${m[1]} (${age} days ago). Re-check within ${90 - age} days.`);
}

if (errors.length) {
  console.error(`check failed (${errors.length}):\n- ` + errors.join('\n- '));
  process.exit(1);
}
console.log(`check ok: ${html.length} html pages`);
