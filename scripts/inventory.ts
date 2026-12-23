// Writes docs/page-inventory.md: every page with its title, description, headline and the question it answers. npm run inventory
import { mkdirSync, writeFileSync } from 'node:fs';
import { languageNames } from '../src/i18n/index.ts';
import { headline } from '../src/lib/page.ts';
import { LOCALES } from '../src/lib/paths.ts';
import { readPages } from '../src/lib/read-pages.ts';

const file = 'docs/page-inventory.md', pages = readPages();
const cell = (text: string) => text.replaceAll('|', '\\|');
const row = (cells: string[]) => `| ${cells.map(cell).join(' | ')} |`;
const tables = LOCALES.map((locale) => {
  const own = pages.filter((p) => p.locale === locale);
  return [`## ${languageNames[locale]} (${own.length} pages)`, '', row(['Address', 'Title', 'Description', 'H1', 'Question it answers']), row(['---', '---', '---', '---', '---']),
    ...own.map((p) => row([`${p.path}${p.noindex ? ' (hidden from search engines)' : ''}`, p.data.title, p.data.description, headline(p), p.data.question])), ''].join('\n');
});
mkdirSync('docs', { recursive: true });
writeFileSync(file, `# Page inventory\n\n${pages.length} pages, plus the shared "page not found" page. Written by \`npm run inventory\`; edit the content files, not this one.\n\n${tables.join('\n')}`);
console.log(`Wrote ${file} (${pages.length} pages).`);
