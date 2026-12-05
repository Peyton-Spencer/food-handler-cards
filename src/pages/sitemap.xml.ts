// /sitemap.xml was submitted to Search Console before the Astro move. Keep it alive as a
// sitemap index that points at the files @astrojs/sitemap generates.
import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ site }) =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${new URL('/sitemap-0.xml', site)}</loc></sitemap></sitemapindex>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
