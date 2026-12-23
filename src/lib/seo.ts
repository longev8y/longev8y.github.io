import { site } from '../config/site.ts';
import { t } from '../i18n/index.ts';
import { alternates, pathOf, type Page } from './page.ts';
import { LOCALES, mdPath, type Locale } from './paths.ts';

const ogLocales: Record<Locale, string> = { en: 'en_IN', hi: 'hi_IN', gu: 'gu_IN' };

export const shareImage = (page: Page): string => `${site.url}/og/${page.locale}/${page.key}.png`;

/** Everything in <head> that describes one page. */
export function headTags(page: Page) {
  const { title, description, published, updated } = page.data;
  const urls = alternates(page), image = shareImage(page);
  const og: Record<string, string> = {
    'og:site_name': site.name, 'og:type': page.kind === 'article' ? 'article' : 'website', 'og:title': title, 'og:description': description,
    'og:url': page.url, 'og:locale': ogLocales[page.locale], 'og:image': image, 'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': title,
  };
  if (page.kind === 'article') {
    og['article:published_time'] = published.toISOString().slice(0, 10);
    og['article:modified_time'] = updated.toISOString().slice(0, 10);
  }
  return {
    title,
    description,
    canonical: page.url,
    robots: page.noindex ? 'noindex' : undefined,
    hreflang: [...LOCALES.map((l) => [l, urls[l]]), ['x-default', urls.en]] as [string, string][],
    markdown: page.noindex ? undefined : site.url + mdPath(page.path),
    og,
    ogAlternates: LOCALES.filter((l) => l !== page.locale).map((l) => ogLocales[l]),
    twitter: { 'twitter:card': 'summary_large_image', 'twitter:site': '@longev8y', 'twitter:title': title, 'twitter:description': description, 'twitter:image': image, 'twitter:image:alt': title },
  };
}

const parents: [prefix: string, key: string, label: string][] = [
  ['services/', 'services', 'nav.services'], ['blog/', 'blog', 'nav.guides'], ['glossary/', 'glossary', 'nav.glossary'],
  ['case-studies/', 'case-studies', 'nav.caseStudies'], ['authors/', 'about', 'nav.about'],
];

export type Crumb = { name: string; path: string };

/** Home → section → page. Empty on the home page. Used for the visible trail and the structured data. */
export function crumbs(page: Page): Crumb[] {
  if (page.key === 'home') return [];
  const parent = parents.find(([prefix]) => page.key.startsWith(prefix));
  return [
    { name: t(page.locale, 'nav.home'), path: pathOf('home', page.locale) },
    ...(parent ? [{ name: t(page.locale, parent[2]), path: pathOf(parent[1], page.locale) }] : []),
    { name: page.data.crumb, path: page.path },
  ];
}

const limits = { title: [50, 60], description: [140, 160] } as const;
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/** Length as a reader sees it. Vowel signs make minimums unreliable in Hindi and Gujarati, so those have only a maximum. */
export function lengthOk(text: string, kind: keyof typeof limits, locale: Locale): boolean {
  const length = [...graphemes.segment(text)].length, [min, max] = limits[kind];
  return length <= max && (locale !== 'en' || length >= min);
}
