// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { lastmodByPath } from './tools/lastmod.mjs';

const site = 'https://foodhandlerguide.com';
const lastmod = lastmodByPath();

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      serialize(item) {
        const path = new URL(item.url).pathname;
        const d = lastmod[path];
        if (d) item.lastmod = d;
        return item;
      },
    }),
  ],
});
