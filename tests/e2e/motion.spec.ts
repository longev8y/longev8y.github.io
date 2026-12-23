import { expect, test } from '@playwright/test';

test('nothing moves for visitors who ask for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/', '/links/']) {
    await page.goto(path);
    expect(await page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => { const s = getComputedStyle(e); return s.transitionDuration.split(', ').some((d) => parseFloat(d) > 0) || s.animationName !== 'none'; }).length)).toBe(0);
  }
  await page.goto('/');
  const button = page.locator('main a[data-event="cta_click"]').first();
  await button.hover();
  expect(await button.locator('span').last().evaluate((e) => getComputedStyle(e).translate)).toBe('none');
});
