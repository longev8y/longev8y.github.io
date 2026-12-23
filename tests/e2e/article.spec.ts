import { expect, test } from '@playwright/test';

const path = '/blog/ai-mvp-cost-factors/';

for (const [locale, prefix, published, updated] of [['en', '', 'Published', 'Updated'], ['hi', '/hi', 'प्रकाशित', 'अपडेट'], ['gu', '/gu', 'પ્રકાશિત', 'અપડેટ']] as const) {
  test(`${locale}: names the author and both dates, and every contents link works`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(prefix + path);
    const byline = page.locator('[data-byline]');
    await expect(byline.getByRole('link', { name: 'Ishan Sheth', exact: true })).toHaveAttribute('href', `${prefix}/authors/ishan-sheth/`);
    await expect(byline).toContainText(published);
    await expect(byline).toContainText(updated);
    await expect(byline.locator('time')).toHaveCount(2);
    const links = page.locator('nav[data-contents]:visible a');
    expect(await links.count()).toBeGreaterThanOrEqual(6);
    for (const href of await links.evaluateAll((all) => all.map((a) => a.getAttribute('href')!))) await expect(page.locator(`h2[id="${decodeURIComponent(href.slice(1))}"]`)).toHaveCount(1);
  });
}

test('the contents list stays in view while reading', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(path);
  await page.locator('.prose h2').nth(4).scrollIntoViewIfNeeded();
  await expect(page.locator('nav[data-contents]:visible')).toBeInViewport();
});

test('lines of text stay readable', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(path);
  expect(await page.locator('.prose > p').count()).toBeGreaterThan(10);
  const widest = await page.locator('.prose > p').evaluateAll((all) => Math.max(...all.map((p) => p.getBoundingClientRect().width / parseFloat(getComputedStyle(p).fontSize))));
  expect(widest).toBeLessThanOrEqual(41);
});

test('on a phone the table becomes labelled cards and nothing scrolls sideways', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(path);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  const cell = page.locator('.prose tbody tr').first().locator('td').first();
  expect(await cell.evaluate((c) => getComputedStyle(c, '::before').content)).toBe('"Costs less when"');
  await expect(page.locator('.prose').getByRole('table').getByRole('rowheader').first()).toHaveText('Accuracy');
});

test('there is one newsletter box, at the end of the article and not in the footer', async ({ page }) => {
  await page.goto(path);
  await expect(page.locator('main [data-newsletter]')).toHaveCount(1);
  await expect(page.locator('footer [data-newsletter]')).toHaveCount(0);
  await expect(page.locator('main [data-newsletter] a[data-event="newsletter_signup_click"]')).toHaveAttribute('data-label', 'article');
});

test('the table has rules between rows but no box around it on a wide screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(path);
  const row = page.locator('.prose tbody tr').first();
  expect(await row.evaluate((r) => [getComputedStyle(r).borderLeftWidth, getComputedStyle(r.querySelector('td')!).borderTopWidth])).toEqual(['0px', '1px']);
});

test('the article leads back to its service', async ({ page }) => {
  await page.goto('/hi' + path);
  await expect(page.locator('#related a').first()).toHaveAttribute('href', '/hi/services/ai-mvp-build/');
});
