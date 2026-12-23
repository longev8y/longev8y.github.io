import { expect, test } from '@playwright/test';
import { hasCaseStudies } from '../../src/lib/page.ts';
import { readPages } from '../../src/lib/read-pages.ts';
import { variants } from './variants.ts';

const places = [['', 'Example case study:'], ['/hi', 'नमूना केस स्टडी:'], ['/gu', 'નમૂના કેસ સ્ટડી:']] as const;

test('while there is no case study, nothing hints at one', async ({ page, request }) => {
  test.skip(hasCaseStudies(readPages()), 'the site has a real case study');
  for (const [prefix] of places) {
    expect((await request.get(`${prefix}/case-studies/`)).status()).toBe(404);
    for (const path of ['/', '/about/', '/services/']) {
      await page.goto(prefix + path);
      await expect(page.locator('a[href*="case-studies"]')).toHaveCount(0);
    }
  }
});

test.describe('once there is one', () => {
  test.use({ baseURL: `http://localhost:${variants.caseStudy.port}` });

  for (const [prefix, name] of places) {
    test(`${prefix || 'en'}: the menu gains a link and still fits on one line`, async ({ page }) => {
      for (const width of [1024, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`${prefix}/`);
        await expect(page.locator(`header nav:visible a[href="${prefix}/case-studies/"]`)).toBeVisible();
        const links = page.locator('header nav:visible a');
        await expect(links).toHaveCount(6);
        expect(new Set(await links.evaluateAll((all) => all.map((a) => Math.round(a.getBoundingClientRect().y)))).size).toBe(1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      }
    });

    test(`${prefix || 'en'}: it takes the large panel on the home page, and leads to its own page`, async ({ page }) => {
      await page.goto(`${prefix}/`);
      const panel = page.locator('[data-case-studies]');
      await expect(panel).toContainText(name);
      await expect(page.locator('main [data-sample]')).toHaveCount(0);
      await panel.getByRole('link').first().click();
      await expect(page).toHaveURL(`${prefix}/case-studies/example-client/`);
      await expect(page.locator('h1')).toContainText(name);
      for (const text of ['The problem text.', 'The approach text.', 'PostgreSQL', 'The result text.']) await expect(page.locator('main')).toContainText(text);
      await page.locator(`nav[aria-label] a[href="${prefix}/case-studies/"]:visible`).last().click();
      await expect(page.locator(`main a[href="${prefix}/case-studies/example-client/"]`)).toHaveCount(1);
    });
  }

  test('a section added to a guide is on the page, not only in its Markdown copy', async ({ page, request }) => {
    await page.goto('/blog/ai-mvp-cost-factors/');
    await expect(page.getByRole('heading', { name: 'An added section' })).toBeVisible();
    expect(await (await request.get('/blog/ai-mvp-cost-factors.md')).text()).toContain('## An added section');
  });

  test('the samples stay on the Sprint page', async ({ page }) => {
    await page.goto('/services/ai-opportunity-sprint/');
    await expect(page.locator('main [data-sample="map"]')).toHaveCount(1);
  });
});
