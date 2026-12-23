import type { Locale } from '../lib/paths.ts';
import en from './en.json' with { type: 'json' };
import gu from './gu.json' with { type: 'json' };
import hi from './hi.json' with { type: 'json' };

const dictionaries: Record<Locale, Record<string, string>> = { en, hi, gu };

/** Interface text in the page's language. A missing key stops the build rather than showing a blank. */
export function t(locale: Locale, key: string): string {
  const text = dictionaries[locale][key];
  if (text === undefined) throw new Error(`No ${locale} text for "${key}" in src/i18n/${locale}.json`);
  return text;
}

const regions: Record<Locale, string> = { en: 'en-IN', hi: 'hi-IN', gu: 'gu-IN' };

// Entry dates have no time of day, so format them in UTC or they can slip to the day before.
export const formatDate = (date: Date, locale: Locale): string =>
  new Intl.DateTimeFormat(regions[locale], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);

export const languageNames: Record<Locale, string> = { en: 'English', hi: 'हिन्दी', gu: 'ગુજરાતી' };
