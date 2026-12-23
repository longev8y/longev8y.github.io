// Lists translations that a fluent reader has not checked yet: npm run unreviewed
import { languageNames } from '../src/i18n/index.ts';
import { LOCALES } from '../src/lib/paths.ts';
import { readPages } from '../src/lib/read-pages.ts';

const waiting = readPages().filter((p) => !p.data.reviewed);
for (const locale of LOCALES) {
  const pages = waiting.filter((p) => p.locale === locale);
  if (pages.length) console.log(`\n${languageNames[locale]}: ${pages.length} to review\n${pages.map((p) => `  src/content/${p.collection}/${locale}/${p.id}.md`).join('\n')}`);
}
console.log(waiting.length ? `\nWhen a page has been checked, set "reviewed: true" at the top of its file. The words on buttons and menus are in src/i18n/hi.json and gu.json.\n` : 'Every translation has been reviewed.');
