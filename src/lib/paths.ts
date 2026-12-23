export const LOCALES = ['en', 'hi', 'gu'] as const;
export type Locale = (typeof LOCALES)[number];

/** English sits at the root; Hindi and Gujarati under their own folder. `path` has no leading slash and ends with one. */
export const localizedPath = (locale: Locale, path: string): string => (locale === 'en' ? `/${path}` : `/${locale}/${path}`);

/** The Markdown copy of a page: /about/ → /about.md, and a language home → index.md in its folder. */
export const mdPath = (urlPath: string): string =>
  /^\/(hi\/|gu\/)?$/.test(urlPath) ? `${urlPath}index.md` : `${urlPath.replace(/\/$/, '')}.md`;
