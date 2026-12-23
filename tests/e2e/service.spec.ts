import { expect, test } from '@playwright/test';

const page_ = '/services/ai-mvp-build/';
const go = { en: 'Go or stop', hi: 'आगे या रुकें', gu: 'આગળ કે અટકો' } as const;

test.describe('comparison table', () => {
  test('is a stack of labelled cards on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(page_);
    const rows = page.locator('main table tbody tr');
    await expect(rows).toHaveCount(3);
    const cards = await rows.evaluateAll((all) => all.map((r) => { const b = r.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom }; }));
    expect(cards[1]!.top).toBeGreaterThan(cards[0]!.bottom);
    for (const c of cards) { expect(c.left).toBeGreaterThanOrEqual(0); expect(c.right).toBeLessThanOrEqual(360); }
    // Each value carries its column heading, and sits beside it rather than under it.
    expect(await rows.nth(1).locator('td').evaluateAll((cells) => cells.map((c) => getComputedStyle(c, '::before').content))).toEqual(['"Question it answers"', '"Who uses it"', '"When it gets stuck"', '"Our service"']);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });
  for (const width of [360, 1280]) {
    test(`is announced as a table at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(page_);
      const table = page.locator('main').getByRole('table', { name: 'How is an MVP different from a prototype?' });
      await expect(table.getByRole('rowheader', { name: 'MVP', exact: true })).toBeVisible();
      await expect(table.getByRole('row', { name: /Will customers rely on it\?/ })).toBeVisible();
      if (width === 1280) await expect(table.getByRole('columnheader', { name: 'Who uses it' })).toBeVisible();
    });
  }
});

for (const [locale, prefix] of [['en', ''], ['hi', '/hi'], ['gu', '/gu']] as const) {
  test(`${locale}: the week line marks the decision after week 3, and every sample is labelled`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(prefix + page_);
    const line = await page.locator('[data-weeks-axis]').boundingBox();
    const mark = page.locator('[data-weeks-axis]').getByText(go[locale], { exact: true });
    await expect(mark).toBeVisible();
    const at = (await mark.boundingBox())!;
    expect(Math.abs(at.x + at.width / 2 - (line!.x + line!.width * 3 / 8))).toBeLessThan(3);
    for (const sample of await page.locator('main [data-sample]').all()) {
      await expect(sample).toHaveRole('img');
      await expect(sample).toHaveAttribute('data-nosnippet', '');
      await expect(sample.locator('[data-sample-label]')).toBeVisible();
    }
  });
}

test('the page leads on to its guides and term, and ends with a way to act', async ({ page }) => {
  await page.goto(page_);
  await expect(page.locator('#related a')).toHaveCount(3);
  await expect(page.locator('#related a').nth(2)).toHaveAttribute('href', '/glossary/evals/');
  await expect(page.locator('main section').last().getByRole('link', { name: 'Book a call' })).toBeVisible();
  await page.getByRole('link', { name: 'See the eight weeks' }).click();
  await expect(page.locator('#weeks')).toBeInViewport();
});
