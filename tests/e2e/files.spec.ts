import { expect, test } from '@playwright/test';
import { readPages } from '../../src/lib/read-pages.ts';

test('robots.txt, llms.txt and the sitemap are served', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://longev8y.com/sitemap-index.xml');
  expect(await (await request.get('/llms.txt')).text()).toMatch(/^# LONGEV8Y\n/);
  expect(await (await request.get('/sitemap-index.xml')).text()).toContain('https://longev8y.com/sitemap-0.xml');
  const map = await (await request.get('/sitemap-0.xml')).text();
  expect(map.match(/<url>/g)).toHaveLength(readPages().filter((p) => !p.noindex).length);
  const about = map.split('<url>').find((u) => u.includes('<loc>https://longev8y.com/hi/about/</loc>'))!;
  expect(about.match(/hreflang="(en|hi|gu|x-default)"/g)).toHaveLength(4);
  expect(about).toContain('<lastmod>2026-');
});

test('every page has its own share image, 1200 by 630', async ({ page, request }) => {
  const seen = new Set<string>();
  for (const path of ['/', '/hi/services/ai-mvp-build/', '/gu/blog/ai-mvp-cost-factors/', '/blog/category/ai-engineering/', '/hi/glossary/evals/', '/gu/links/']) {
    await page.goto(path);
    const address = (await page.locator('meta[property="og:image"]').getAttribute('content'))!;
    seen.add(address);
    const image = await request.get(new URL(address).pathname);
    expect({ path, status: image.status(), type: image.headers()['content-type'] }).toEqual({ path, status: 200, type: 'image/png' });
    const png = await image.body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    expect(png.length).toBeLessThan(300_000);
  }
  expect(seen.size).toBe(6);
});
