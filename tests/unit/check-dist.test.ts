import { describe, expect, it } from 'vitest';
import { checkPage, clicksFromHome, leaks } from '../../scripts/check-dist.ts';

const files = new Set(['/index.html', '/about/index.html', '/hi/about/index.html', '/gu/about/index.html', '/about.md', '/og/en/about.png', '/favicon.svg']);
const good = `<!doctype html><html lang="en"><head><title>About us</title><meta name="description" content="Who we are.">
<link rel="canonical" href="https://longev8y.com/about/">
<link rel="alternate" hreflang="en" href="https://longev8y.com/about/"><link rel="alternate" hreflang="hi" href="https://longev8y.com/hi/about/"><link rel="alternate" hreflang="gu" href="https://longev8y.com/gu/about/"><link rel="alternate" hreflang="x-default" href="https://longev8y.com/about/">
<link rel="alternate" type="text/markdown" href="https://longev8y.com/about.md"><meta property="og:image" content="https://longev8y.com/og/en/about.png"><link rel="icon" href="/favicon.svg">
<script type="application/ld+json">{"@context":"https://schema.org","@graph":[]}</script></head>
<body><main id="main"><h1>About us</h1><a href="/">Home</a><a href="#main">Top</a><a href="mailto:a@b.c">Write</a></main></body></html>`;

describe('checking one built page', () => {
  it('finds nothing wrong with a good page', () => { expect(checkPage(good, '/about/', files)).toEqual([]); });

  it('finds a missing canonical, a second H1, broken JSON-LD and a dead link', () => {
    const bad = good.replace(/<link rel="canonical"[^>]*>/, '').replace('</main>', '<h1>Again</h1><a href="/nowhere/">x</a></main>').replace('"@graph":[]', '"@graph":[');
    expect(checkPage(bad, '/about/', files)).toEqual(['no canonical address', '2 H1 headings', expect.stringContaining('JSON-LD does not parse'), 'dead link: /nowhere/']);
  });

  it.each([
    ['no title', (h: string) => h.replace(/<title>.*?<\/title>/, '')],
    ['no description', (h: string) => h.replace(/<meta name="description"[^>]*>/, '')],
    ['html lang is "hi", expected "en"', (h: string) => h.replace('lang="en"', 'lang="hi"')],
    ['canonical is https://longev8y.com/other/', (h: string) => h.replace('rel="canonical" href="https://longev8y.com/about/"', 'rel="canonical" href="https://longev8y.com/other/"')],
    ['no hreflang for gu', (h: string) => h.replace(/<link rel="alternate" hreflang="gu"[^>]*>/, '')],
    ['no Markdown copy', (h: string) => h.replace('/about.md', '/missing.md')],
    ['no share image', (h: string) => h.replace('/og/en/about.png', '/og/en/missing.png')],
    ['link to a missing place on this page: #nothing', (h: string) => h.replace('#main', '#nothing')],
    ['TODO in the page head', (h: string) => h.replace('Who we are.', 'TODO: write this')],
  ])('reports %s', (problem, spoil) => { expect(checkPage(spoil(good), '/about/', files)).toEqual([problem]); });

  it('asks a moved address only that its new address exists', () => {
    const moved = (to: string) => `<!doctype html><title>Redirecting to: ${to}</title><meta http-equiv="refresh" content="0;url=${to}"><meta name="robots" content="noindex"><link rel="canonical" href="https://longev8y.com${to}"><body><a href="${to}">Redirecting</a></body>`;
    expect(checkPage(moved('/about/'), '/old/', files)).toEqual([]);
    expect(checkPage(moved('/nowhere/'), '/old/', files)).toEqual(['dead link: /nowhere/']);
  });
  it('does not ask a hidden page for a Markdown copy, but still wants its languages', () => {
    const hidden = good.replace('<link rel="canonical"', '<meta name="robots" content="noindex"><link rel="canonical"').replace(/<link rel="alternate" type="text\/markdown"[^>]*>/, '');
    expect(checkPage(hidden, '/about/', files)).toEqual([]);
  });
});

describe('checking the whole site', () => {
  it('counts clicks from the home page', () => {
    const links = { '/': ['/a/'], '/a/': ['/b/', '/'], '/b/': ['/c/'], '/c/': ['/d/'], '/d/': [], '/alone/': [] };
    expect(clicksFromHome(links)).toEqual({ '/': 0, '/a/': 1, '/b/': 2, '/c/': 3, '/d/': 4 });
  });
  it('spots notes to ourselves and invented sample figures in text an AI could quote', () => {
    expect(leaks('A plain sentence about 8 weeks.')).toEqual([]);
    expect(leaks('TODO: legal review')).toEqual(['TODO']);
    expect(leaks('We got 46 of 50 right.')).toEqual(['46 of 50 right']);
    expect(leaks('214 answered today')).not.toEqual([]);
  });
});
