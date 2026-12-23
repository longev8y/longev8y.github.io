import { expect, test } from '@playwright/test';
import { brokenWords } from './measure.ts';

const label = { en: 'Sample', hi: 'नमूना', gu: 'નમૂન' } as const;

for (const [locale, prefix] of [['en', ''], ['hi', '/hi'], ['gu', '/gu']] as const) {
  for (const id of ['ai-opportunity-sprint', 'ai-product-scale-up', 'embedded-ai-team']) {
    test(`${locale} ${id}: every sample is labelled and stays in its box, and the week line has its mark`, async ({ page }) => {
      for (const width of [360, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`${prefix}/services/${id}/`);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
        const samples = page.locator('main [data-sample]');
        expect(await samples.count()).toBeGreaterThan(0);
        for (const sample of await samples.all()) {
          await expect(sample).toHaveRole('img');
          await expect(sample).toHaveAccessibleName(/\S{3}/);
          await expect(sample).toHaveAttribute('data-nosnippet', '');
          await expect(sample.locator('[data-sample-label]')).toContainText(label[locale]);
          expect(await sample.evaluate((box) => { const b = box.getBoundingClientRect(); return [...box.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > b.right + 1; }).map((e) => e.textContent!.trim().slice(0, 30)); })).toEqual([]);
        }
      }
      const axis = page.locator('[data-weeks-axis]');
      await expect(axis).toBeVisible();
      const box = (await axis.boundingBox())!;
      // No label on the week line may run off its end.
      expect(await axis.locator('span').evaluateAll((all) => all.filter((e) => e.textContent!.trim()).map((e) => e.getBoundingClientRect().right).reduce((a, b) => Math.max(a, b), 0))).toBeLessThanOrEqual(box.x + box.width + 1);
    });
  }
}

test('"Read how we score a job" leads to the scoring table, from home and on the Sprint page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Read how we score a job' }).click();
  await expect(page).toHaveURL('/services/ai-opportunity-sprint/#how-we-score');
  await expect(page.locator('#how-we-score').getByRole('table')).toBeInViewport();
  await expect(page.locator('#how-we-score').getByRole('rowheader')).toHaveText(['Value', 'Data', 'Cost of a mistake']);
});

test('the services page compares all four and links to each', async ({ page }) => {
  await page.goto('/services/');
  await expect(page.locator('main').getByRole('rowheader')).toHaveText(['AI Opportunity Sprint', 'AI MVP Build', 'AI Product Scale-up', 'Embedded AI Product Team']);
  for (const id of ['ai-opportunity-sprint', 'ai-mvp-build', 'ai-product-scale-up', 'embedded-ai-team']) await expect(page.locator(`main a[href="/services/${id}/"]`)).toHaveCount(1);
});

for (const [locale, prefix] of [['en', ''], ['hi', '/hi'], ['gu', '/gu']] as const) {
  test(`${locale}: no word in a heading, a fact or a card breaks in the middle on a small phone`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    for (const path of ['/', '/services/', '/services/ai-opportunity-sprint/', '/services/ai-mvp-build/', '/services/ai-product-scale-up/', '/services/embedded-ai-team/']) {
      await page.goto(prefix + path);
      expect({ path, broken: await page.locator('main :is(h1, h2, h3, dt, dd)').evaluateAll(brokenWords) }).toEqual({ path, broken: [] });
    }
  });
}

test('each step on the week line starts under its first week', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const id of ['ai-opportunity-sprint', 'ai-mvp-build', 'ai-product-scale-up', 'embedded-ai-team']) {
    await page.goto(`/services/${id}/`);
    const wrong = await page.locator('[data-weeks-axis]').evaluate((axis) => {
      const { left, width, right } = axis.getBoundingClientRect();
      const steps = [...axis.parentElement!.querySelectorAll('ol > li')].map((li) => ({ li: li.getBoundingClientRect(), days: li.querySelector('p')!.textContent!.match(/\d+/g)!.map(Number) }));
      const total = steps.at(-1)!.days.at(-1)!;
      // A last step too narrow for its own words may start earlier, but must then end where the line ends.
      return steps.filter(({ li, days }) => Math.abs(li.left - (left + ((days[0]! - 1) / total) * width)) > 2 && !(width / total < 140 && days.length === 1 && Math.abs(li.right - right) <= 2)).map(({ days }) => days);
    });
    expect({ id, wrong }).toEqual({ id, wrong: [] });
  }
});

test('the line under each sample says whether it is a document or a product', async ({ page }) => {
  for (const [id, thing] of [['ai-opportunity-sprint', 'document'], ['ai-mvp-build', 'product'], ['ai-product-scale-up', 'product'], ['embedded-ai-team', 'document']]) {
    await page.goto(`/services/${id}/`);
    await expect(page.getByText(`A drawing of a sample ${thing}, with made-up data.`)).toBeVisible();
  }
});

test('the release stages reach more people one after another', async ({ page }) => {
  await page.goto('/services/ai-product-scale-up/');
  const widths = await page.locator('[data-sample="rollout"] i').evaluateAll((bars) => bars.map((b) => b.getBoundingClientRect().width));
  expect(widths).toHaveLength(4);
  expect(widths).toEqual([...widths].sort((a, b) => a - b));
});
