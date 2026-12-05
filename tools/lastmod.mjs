// Maps each content page's URL path to its `checked:` date, so sitemap lastmod is a real date, not the build date.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = new URL('../src/content/', import.meta.url).pathname;

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const routeFor = {
  states: (id) => `/states/${id}/`,
  counties: (id) => `/states/${id}/`, // id is "<state>/<county>"
  certifications: (id) => `/certifications/${id}/`,
};

export function lastmodByPath() {
  const out = {};
  let newest = '';
  for (const [col, route] of Object.entries(routeFor)) {
    let files = [];
    try { files = walk(join(root, col)); } catch { continue; }
    for (const f of files) {
      if (!/\.(md|mdx)$/.test(f)) continue;
      const rel = relative(join(root, col), f).split(sep).join('/').replace(/\.(md|mdx)$/, '');
      if (rel.split('/').some((s) => s.startsWith('_'))) continue;
      const src = readFileSync(f, 'utf8');
      const m = src.match(/^checked:\s*["']?(\d{4}-\d{2}-\d{2})/m);
      if (!m) continue;
      const draft = /^draft:\s*true/m.test(src);
      const page = col !== 'states' || /^page:\s*true/m.test(src);
      if (draft || !page) { if (m[1] > newest) newest = m[1]; continue; }
      out[route(rel)] = m[1];
      if (m[1] > newest) newest = m[1];
    }
  }
  if (newest) out['/'] = newest;
  return out;
}
