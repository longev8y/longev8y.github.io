// Reads content straight from disk, for tests, scripts and astro.config.ts, where astro:content is not available.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { assertEveryLanguage, toPage, withoutEmptyList, type Page } from './page.ts';
import { schemas, type Collection } from './schema.ts';

export function readPages(root = process.env.CONTENT_DIR ?? 'src/content'): Page[] {
  const pages: Page[] = [];
  for (const collection of Object.keys(schemas) as Collection[]) {
    const folder = join(root, collection);
    if (!existsSync(folder)) continue;
    for (const file of readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.md'))) {
      const source = readFileSync(join(folder, file), 'utf8');
      const [, front = '', body = ''] = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source) ?? [];
      const result = schemas[collection].safeParse(parse(front) ?? {});
      if (!result.success) throw new Error(`${collection}/${file}\n${result.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n')}`);
      pages.push(toPage(collection, file.replaceAll('\\', '/').replace(/\.md$/, ''), result.data as never, body) as Page);
    }
  }
  return assertEveryLanguage(withoutEmptyList(pages));
}
