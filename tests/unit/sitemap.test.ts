import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readPages } from '../../src/lib/read-pages.ts';
import { lastModified, sitemapOptions } from '../../src/lib/sitemap.ts';
import { base, makePage } from './fixtures.ts';

const site = 'https://longev8y.com';

describe('sitemap', () => {
  const pages = [makePage('pages', 'en/about', { ...base(), updated: '2027-01-05' }), makePage('pages', 'hi/about', base()), makePage('pages', 'gu/about', base()), makePage('pages', 'en/search', { ...base(), noindex: true })];
  const { filter, serialize } = sitemapOptions(pages);

  it('gives each page the day it was last updated, and its address in every language', () => {
    expect(serialize({ url: `${site}/about/` })).toEqual({
      url: `${site}/about/`, lastmod: '2027-01-05',
      links: [{ lang: 'en', url: `${site}/about/` }, { lang: 'hi', url: `${site}/hi/about/` }, { lang: 'gu', url: `${site}/gu/about/` }, { lang: 'x-default', url: `${site}/about/` }],
    });
  });
  it('leaves out pages kept from search engines, and addresses that are not pages', () => {
    expect([`${site}/about/`, `${site}/search/`, `${site}/404/`].map(filter)).toEqual([true, false, false]);
  });
  it('dates every real page', () => {
    const real = readPages(), dates = lastModified(real);
    expect(Object.keys(dates).sort()).toEqual(real.filter((p) => !p.noindex).map((p) => p.url).sort());
    expect(dates[`${site}/`]).toMatch(/^\d{4}-\d\d-\d\d$/);
    for (const hidden of ['thank-you', 'search']) expect(dates).not.toHaveProperty([`${site}/${hidden}/`]);
  });
});

describe('robots.txt', () => {
  const lines = readFileSync('public/robots.txt', 'utf8').split('\n').map((l) => l.trim());
  it('welcomes every crawler named in the brief', () => {
    for (const bot of ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', '*']) expect(lines).toContain(`User-agent: ${bot}`);
    expect(lines).toContain('Allow: /');
  });
  it('keeps crawlers out of two pages in each language, and nothing else', () => {
    expect(lines.filter((l) => l.startsWith('Disallow:'))).toEqual(['', '/hi', '/gu'].flatMap((p) => [`Disallow: ${p}/thank-you/`, `Disallow: ${p}/search/`]));
  });
  it('names the sitemap', () => { expect(lines).toContain(`Sitemap: ${site}/sitemap-index.xml`); });
  it('is one group, so every rule applies to every crawler', () => {
    const rules = lines.filter((l) => l && !l.startsWith('#') && !l.startsWith('Sitemap:'));
    const lastAgent = rules.findLastIndex((l) => l.startsWith('User-agent:'));
    expect(rules.slice(0, lastAgent + 1).every((l) => l.startsWith('User-agent:'))).toBe(true);
  });
});
