// One shape for every page, whichever way it was read. Nothing here depends on Astro, so scripts and tests can use it.
import { site } from '../config/site.ts';
import { LOCALES, localizedPath, type Locale } from './paths.ts';
import type { Collection, EntryData } from './schema.ts';

const places = {
  pages: { kind: 'page', folder: '' },
  services: { kind: 'service', folder: 'services/' },
  articles: { kind: 'article', folder: 'blog/' },
  glossary: { kind: 'term', folder: 'glossary/' },
  caseStudies: { kind: 'caseStudy', folder: 'case-studies/' },
} as const;

type PageIn<C extends Collection> = {
  collection: C;
  kind: (typeof places)[C]['kind'];
  /** Entry id without the language, such as "ai-mvp-build". */
  id: string;
  /** The same for every language, such as "services/ai-mvp-build". Home is "home". */
  key: string;
  locale: Locale;
  path: string;
  url: string;
  noindex: boolean;
  data: EntryData<C>;
  body: string;
};

export type Page = { [C in Collection]: PageIn<C> }[Collection];
export type PageOf<K extends Page['kind']> = Extract<Page, { kind: K }>;

export const pathOf = (key: string, locale: Locale): string => localizedPath(locale, key === 'home' ? '' : `${key}/`);

export function toPage<C extends Collection>(collection: C, entryId: string, data: EntryData<C>, body: string): PageIn<C> {
  const [locale, ...rest] = entryId.split('/') as [Locale, ...string[]];
  const id = rest.join('/');
  const { kind, folder } = places[collection];
  const key = `${folder}${id}`;
  const path = pathOf(key, locale);
  return { collection, kind, id, key, locale, path, url: site.url + path, noindex: (data as { noindex?: boolean }).noindex ?? false, data, body };
}

export const alternates = (page: Pick<Page, 'key'>): Record<Locale, string> =>
  Object.fromEntries(LOCALES.map((l) => [l, site.url + pathOf(page.key, l)])) as Record<Locale, string>;

export const headline = (page: Page): string => [page.data.h1.ink, page.data.h1.red].filter(Boolean).join(' ');

export const hasCaseStudies = (pages: Pick<Page, 'kind'>[]): boolean => pages.some((p) => p.kind === 'caseStudy');

/** The page that lists case studies stays off the site until there is one to list. */
export const withoutEmptyList = <P extends Pick<Page, 'kind' | 'key'>>(pages: P[]): P[] => (hasCaseStudies(pages) ? pages : pages.filter((p) => p.key !== 'case-studies'));

/** Every page must exist in every language, or language links would lead nowhere. */
export function assertEveryLanguage<P extends Pick<Page, 'key' | 'locale'>>(pages: P[]): P[] {
  const byKey = Map.groupBy(pages, (p) => p.key);
  for (const [key, group] of byKey) {
    const missing = LOCALES.filter((l) => !group.some((p) => p.locale === l));
    if (missing.length) throw new Error(`${key} is missing in: ${missing.join(', ')}`);
  }
  return pages.sort((a, b) => a.key.localeCompare(b.key, 'en') || LOCALES.indexOf(a.locale) - LOCALES.indexOf(b.locale));
}
