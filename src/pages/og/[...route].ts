// The picture shown when a page is shared: white, the red 8 on the right, the headline on the left in its two colours.
import { OGImageRoute } from 'astro-og-canvas';
import { getPages } from '../../lib/get-pages.ts';
import type { Page } from '../../lib/page.ts';

const fonts = ['archivo/files/archivo-latin-wdth-normal', 'noto-sans-devanagari/files/noto-sans-devanagari-devanagari-wght-normal', 'noto-sans-gujarati/files/noto-sans-gujarati-gujarati-wght-normal']
  .map((name) => `./node_modules/@fontsource-variable/${name}.woff2`);
// These are the names inside the font files, which are not the names used in CSS.
const families = ['Archivo SemiBold', 'Noto Sans Devanagari', 'Noto Sans Gujarati'];

/** Long headlines get smaller letters, so that every one fits beside the 8. */
const sizeFor = ({ data: { h1 }, locale }: Page): number => {
  const length = Math.max(h1.ink.length + (h1.red?.length ?? 0), 1);
  return Math.round((length < 42 ? 68 : length < 62 ? 60 : 52) * (locale === 'en' ? 1 : 0.92));
};

/** Keeps a number on the same line as its unit. */
const together = (text = '') => text.replace(/(\d) (?=\p{L})/gu, '$1\u00a0');

// Test copies of the site skip this: drawing 99 pictures takes longer than building the pages.
const pages = process.env.SKIP_SHARE_IMAGES ? [] : await getPages();

export const { getStaticPaths, GET } = await OGImageRoute({
  pages: Object.fromEntries(pages.map((p) => [`${p.locale}/${p.key}`, p])),
  getSlug: (path) => `${path}.png`,
  getImageOptions: (_path, page: Page) => {
    const text = { size: sizeFor(page), families, lineHeight: page.locale === 'en' ? 1.1 : 1.32, weight: 'Normal' as const };
    return {
      title: together(page.data.h1.ink),
      description: together(page.data.h1.red),
      bgGradient: [[255, 255, 255]],
      bgImage: { path: './src/assets/og-background.png', fit: 'cover' },
      logo: { path: './src/assets/og-logo.png', size: [270] },
      // A white border on the right keeps the words clear of the 8.
      border: { side: 'inline-end', width: 400, color: [255, 255, 255] },
      padding: 60,
      fonts,
      font: { title: { ...text, color: [26, 16, 18] }, description: { ...text, color: [186, 40, 53] } },
    };
  },
});
