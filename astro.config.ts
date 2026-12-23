import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { readPages } from './src/lib/read-pages.ts';
import { sitemapOptions } from './src/lib/sitemap.ts';
import { rehypeTableLabels, rehypeTypeset } from './src/lib/table-labels.ts';

export default defineConfig({
  site: 'https://longev8y.com',
  outDir: process.env.OUT_DIR ?? 'dist',
  // Test copies keep their own cache, so they can be built side by side and never mix with the real site.
  cacheDir: process.env.CACHE_DIR ?? 'node_modules/.astro',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  i18n: { defaultLocale: 'en', locales: ['en', 'hi', 'gu'], routing: { prefixDefaultLocale: false } },
  markdown: { processor: unified({ rehypePlugins: [rehypeTableLabels, rehypeTypeset] }) },
  integrations: [sitemap(sitemapOptions(readPages()))],
  vite: { plugins: [tailwindcss()] },
});
