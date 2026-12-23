import { describe, expect, it } from 'vitest';
import { crumbs, headTags, lengthOk } from '../../src/lib/seo.ts';
import { article, base, makePage, service, term } from './fixtures.ts';

describe('head tags', () => {
  it('point to every language, with English as the default', () => {
    const tags = headTags(makePage('pages', 'hi/about', base()));
    expect(tags.canonical).toBe('https://longev8y.com/hi/about/');
    expect(tags.hreflang).toEqual([
      ['en', 'https://longev8y.com/about/'], ['hi', 'https://longev8y.com/hi/about/'], ['gu', 'https://longev8y.com/gu/about/'], ['x-default', 'https://longev8y.com/about/'],
    ]);
  });
  it('describe the page for sharing, in its own language', () => {
    const { og, ogAlternates } = headTags(makePage('pages', 'gu/home', base()));
    expect(og).toMatchObject({ 'og:locale': 'gu_IN', 'og:url': 'https://longev8y.com/gu/', 'og:image': 'https://longev8y.com/og/gu/home.png', 'og:type': 'website', 'og:title': 'A title' });
    expect(ogAlternates).toEqual(['en_IN', 'hi_IN']);
  });
  it('date an article', () => {
    expect(headTags(makePage('articles', 'en/cost', { ...article(), updated: '2027-01-05' })).og).toMatchObject({
      'og:type': 'article', 'article:published_time': '2026-12-22', 'article:modified_time': '2027-01-05', 'og:image': 'https://longev8y.com/og/en/blog/cost.png',
    });
  });
  it('keep utility pages out of search', () => {
    expect(headTags(makePage('pages', 'en/thank-you', { ...base(), noindex: true })).robots).toBe('noindex');
    expect(headTags(makePage('pages', 'en/about', base())).robots).toBeUndefined();
  });
  it('link the Markdown copy only when there is one', () => {
    expect(headTags(makePage('pages', 'en/about', base())).markdown).toBe('https://longev8y.com/about.md');
    expect(headTags(makePage('pages', 'en/thank-you', { ...base(), noindex: true })).markdown).toBeUndefined();
  });
});

describe('breadcrumbs', () => {
  it.each([
    ['pages', 'en/home', base(), []],
    ['pages', 'en/about', base(), [['Home', '/'], ['Crumb', '/about/']]],
    ['services', 'hi/ai-mvp-build', service(), [['होम', '/hi/'], ['सेवाएँ', '/hi/services/'], ['Crumb', '/hi/services/ai-mvp-build/']]],
    ['articles', 'en/cost', article(), [['Home', '/'], ['Guides', '/blog/'], ['Crumb', '/blog/cost/']]],
    ['pages', 'en/blog/category/ai-engineering', base(), [['Home', '/'], ['Guides', '/blog/'], ['Crumb', '/blog/category/ai-engineering/']]],
    ['glossary', 'gu/evals', term(), [['હોમ', '/gu/'], ['શબ્દાવલિ', '/gu/glossary/'], ['Crumb', '/gu/glossary/evals/']]],
    ['pages', 'en/authors/ishan-sheth', base(), [['Home', '/'], ['About', '/about/'], ['Crumb', '/authors/ishan-sheth/']]],
  ] as const)('of %s %s', (collection, id, data, want) => {
    expect(crumbs(makePage(collection, id, data)).map((c) => [c.name, c.path])).toEqual(want);
  });
});

describe('title and description lengths', () => {
  it.each([[49, false], [50, true], [60, true], [61, false]])('an English title of %i characters', (n, ok) => { expect(lengthOk('x'.repeat(n), 'title', 'en')).toBe(ok); });
  it.each([[139, false], [140, true], [160, true], [161, false]])('an English description of %i characters', (n, ok) => { expect(lengthOk('x'.repeat(n), 'description', 'en')).toBe(ok); });
  it('counts Hindi letters as a reader sees them, and sets no minimum', () => {
    expect(lengthOk('कि'.repeat(60), 'title', 'hi')).toBe(true);
    expect(lengthOk('कि'.repeat(61), 'title', 'hi')).toBe(false);
    expect(lengthOk('કિ', 'title', 'gu')).toBe(true);
  });
});
