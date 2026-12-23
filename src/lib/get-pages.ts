import { getCollection } from 'astro:content';
import { assertEveryLanguage, toPage, withoutEmptyList, type Page } from './page.ts';
import { schemas, type Collection } from './schema.ts';

let cache: Promise<Page[]> | undefined;

async function load(): Promise<Page[]> {
  const groups = await Promise.all((Object.keys(schemas) as Collection[]).map(async (collection) => {
    const entries = await getCollection(collection);
    return entries.map((e) => toPage(collection, e.id, e.data as never, e.body ?? '') as Page);
  }));
  return assertEveryLanguage(withoutEmptyList(groups.flat()));
}

/** Every page of the site, in every language. */
export const getPages = (): Promise<Page[]> => (import.meta.env.PROD ? (cache ??= load()) : load());
