// What the sitemap says about each page: when it was last updated, and its address in every language.
import { alternates, type Page } from './page.ts';
import { LOCALES } from './paths.ts';

const day = (page: Page) => page.data.updated.toISOString().slice(0, 10);
const indexed = (pages: Page[]) => pages.filter((p) => !p.noindex);

/** Every address search engines may list, with the day it last changed. */
export const lastModified = (pages: Page[]): Record<string, string> => Object.fromEntries(indexed(pages).map((p) => [p.url, day(p)]));

/** Settings for @astrojs/sitemap. */
export function sitemapOptions(pages: Page[]) {
  const byUrl = new Map(indexed(pages).map((p) => [p.url, p])), dates = lastModified(pages);
  return {
    filter: (url: string): boolean => byUrl.has(url),
    serialize: (item: { url: string }) => {
      const urls = alternates(byUrl.get(item.url)!);
      return { url: item.url, lastmod: dates[item.url]!, links: [...LOCALES.map((lang) => ({ lang: lang as string, url: urls[lang] })), { lang: 'x-default', url: urls.en }] };
    },
  };
}
