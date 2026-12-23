import { expect, test } from '@playwright/test';
import { people } from '../../src/config/people.ts';
import { guidesOn } from '../../src/lib/markdown.ts';
import { readPages } from '../../src/lib/read-pages.ts';

const places = [['en', ''], ['hi', '/hi'], ['gu', '/gu']] as const;
const cost = 'ai-mvp-cost-factors', time = 'ai-prototype-to-production-time', partner = 'ai-partner-vs-in-house-team';

for (const [locale, prefix] of places) {
  test.describe(locale, () => {
    const listed = '[data-guides] a[href*="/blog/"]';
    const all = readPages();
    /** What a list page should show. The three guides the site opened with must be among them. */
    const on = (path: string, ...ids: string[]) => {
      const paths = guidesOn(all.find((p) => p.path === path)!, all).map((g) => g.path);
      expect(paths).toEqual(expect.arrayContaining(ids.map((id) => `${prefix}/blog/${id}/`)));
      return paths;
    };

    test('the guides page lists every guide once, the first one large, and leads to both topics', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(`${prefix}/blog/`);
      expect(await page.locator(listed).evaluateAll((all) => all.map((a) => a.getAttribute('href')))).toEqual(on(`${prefix}/blog/`, cost, time, partner));
      const [first, second] = await page.locator('[data-guides] h2').evaluateAll((all) => all.map((h) => parseFloat(getComputedStyle(h).fontSize)));
      expect(first!).toBeGreaterThan(second!);
      for (const topic of ['ai-product-strategy', 'ai-engineering']) await expect(page.locator(`main a[href="${prefix}/blog/category/${topic}/"]`)).toHaveCount(1);
    });

    test('each topic lists its own guides only', async ({ page }) => {
      for (const [topic, ids] of [['ai-product-strategy', [cost, partner]], ['ai-engineering', [time]]] as const) {
        await page.goto(`${prefix}/blog/category/${topic}/`);
        expect(await page.locator(listed).evaluateAll((all) => all.map((a) => a.getAttribute('href')))).toEqual(on(`${prefix}/blog/category/${topic}/`, ...ids));
      }
    });

    test('each author page introduces one founder and lists what that founder wrote', async ({ page }) => {
      for (const [who, name, ids] of [['ishan-sheth', 'Ishan Sheth', [cost, time]], ['bhumika-sheth', 'Bhumika Sheth', [partner]]] as const) {
        await page.goto(`${prefix}/authors/${who}/`);
        await expect(page.locator('h1')).toContainText(name);
        await expect(page.locator('main a[href*="linkedin.com/in/"]')).toHaveCount(1);
        await expect(page.locator('main [data-todo]')).toHaveText([...(people[who].photo ? [] : [`TODO: portrait of ${name.split(' ')[0]}`]), ...(people[who].bio ? [] : [`TODO: bio of ${name.split(' ')[0]}, 2 or 3 sentences`])]);
        expect(await page.locator(listed).evaluateAll((all) => all.map((a) => a.getAttribute('href')))).toEqual(on(`${prefix}/authors/${who}/`, ...ids));
      }
    });

    test('both new guides open with a summary, compare in a table, and link out to their sources', async ({ page }) => {
      for (const [id, sources] of [[time, ['developers.google.com', 'genai.owasp.org']], [partner, ['www.wipo.int', 'developers.google.com']]] as const) {
        await page.goto(`${prefix}/blog/${id}/`);
        await expect(page.locator('section[aria-labelledby="tldr"] li')).not.toHaveCount(0);
        await expect(page.locator('.prose table')).toHaveCount(1);
        const hosts = await page.locator('.prose a[href^="https://"]').evaluateAll((all) => all.map((a) => new URL((a as HTMLAnchorElement).href).hostname));
        for (const source of sources) expect(hosts).toContain(source);
        await expect(page.locator(`.prose a[href^="${prefix}/services/"]`).first()).toBeVisible();
      }
    });
  });
}

test('the Markdown copies of list pages name the same guides', async ({ request }) => {
  const copy = async (path: string) => (await request.get(path)).text();
  expect(await copy('/blog.md')).toContain('](https://longev8y.com/blog/ai-partner-vs-in-house-team/)');
  const engineering = await copy('/blog/category/ai-engineering.md');
  expect(engineering).toContain('](https://longev8y.com/blog/ai-prototype-to-production-time/)');
  expect(engineering).not.toContain('ai-mvp-cost-factors');
  const author = await copy('/hi/authors/bhumika-sheth.md');
  expect(author).toContain('](https://longev8y.com/hi/blog/ai-partner-vs-in-house-team/)');
  expect(author).not.toContain('TODO');
});
