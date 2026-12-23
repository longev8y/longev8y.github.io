import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { stringify } from 'yaml';
import { inLanguage } from '../../src/lib/markdown.ts';
import { alternates, toPage, type Page } from '../../src/lib/page.ts';
import { readPages } from '../../src/lib/read-pages.ts';
import { article, base, makePage, service } from './fixtures.ts';

const contentFolder = (locales: string[]) => {
  const root = mkdtempSync(join(tmpdir(), 'lv8-'));
  for (const l of locales) {
    mkdirSync(join(root, 'pages', l), { recursive: true });
    writeFileSync(join(root, 'pages', l, 'about.md'), `---\n${stringify(base())}---\nBody text\n`);
  }
  return root;
};

describe('pages', () => {
  it('gives an article its address, kind and language', () => {
    expect(toPage('articles', 'hi/ai-mvp-cost-factors', article() as never, '')).toMatchObject({
      kind: 'article', locale: 'hi', key: 'blog/ai-mvp-cost-factors', path: '/hi/blog/ai-mvp-cost-factors/', url: 'https://longev8y.com/hi/blog/ai-mvp-cost-factors/',
    });
  });
  it('puts home at the root', () => { expect(toPage('pages', 'en/home', base() as never, '')).toMatchObject({ key: 'home', path: '/' }); });
  it('knows the same page in every language', () => {
    expect(alternates(toPage('pages', 'gu/about', base() as never, ''))).toEqual({
      en: 'https://longev8y.com/about/', hi: 'https://longev8y.com/hi/about/', gu: 'https://longev8y.com/gu/about/',
    });
  });
  it('reads entries from disk with their body', () => {
    const pages = readPages(contentFolder(['en', 'hi', 'gu']));
    expect(pages.map((p) => [p.path, p.body.trim()])).toEqual([['/about/', 'Body text'], ['/hi/about/', 'Body text'], ['/gu/about/', 'Body text']]);
  });
  it('refuses a page that is missing in one language', () => {
    expect(() => readPages(contentFolder(['en', 'hi']))).toThrow('about is missing in: gu');
  });
  it('names the file and field when an entry is invalid', () => {
    const root = contentFolder(['en', 'hi', 'gu']);
    writeFileSync(join(root, 'pages', 'hi', 'about.md'), `---\n${stringify({ ...base(), title: undefined })}---\n`);
    expect(() => readPages(root)).toThrow(/pages\/hi\/about\.md.*title/s);
  });
});

describe('lists of pages', () => {
  const ids = (pages: Page[]) => pages.map((p) => p.id);
  it('put services in their set order, whatever their names or dates', () => {
    const all = [makePage('services', 'en/b', { ...service(), order: 1 }), makePage('services', 'en/a', { ...service(), order: 2, updated: '2027-01-01' }), makePage('services', 'en/c', service())];
    expect(ids(inLanguage(all, 'service', 'en'))).toEqual(['b', 'a', 'c']);
  });
  it('put the newest guide first, then follow the set order', () => {
    const all = [makePage('articles', 'en/z-first', { ...article(), order: 1 }), makePage('articles', 'en/a-second', { ...article(), order: 3 }), makePage('articles', 'en/new', { ...article(), published: '2027-02-01', updated: '2027-02-01', order: 9 })];
    expect(ids(inLanguage(all, 'article', 'en'))).toEqual(['new', 'z-first', 'a-second']);
  });
});
