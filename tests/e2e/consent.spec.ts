import { expect, test } from '@playwright/test';
import { variants } from './variants.ts';

const banner = '[data-consent-banner]';
type Win = { dataLayer: Record<string, unknown>[] };
const layer = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as Win).dataLayer.map((e) => ('event' in e ? e : Object.values(e))));

test.describe('with Tag Manager set', () => {
  test.use({ baseURL: `http://localhost:${variants.configured.port}` });
  test.beforeEach(async ({ context }) => { await context.route(/^https:/, (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' })); });

  test.describe('in London', () => {
    test.use({ timezoneId: 'Europe/London' });
    test('nothing is allowed before an answer, wherever Google thinks the visitor is', async ({ page }) => {
      await page.goto('/');
      const defaults = (await layer(page)).filter((e) => Array.isArray(e) && e[1] === 'default').map((e) => (e as unknown as [string, string, { analytics_storage: string }])[2].analytics_storage);
      expect(defaults).toEqual(['denied', 'denied']);
    });
    test('the banner asks once and remembers the answer', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator(banner)).toBeVisible();
      await page.locator(banner).getByRole('button', { name: 'Reject' }).click();
      await expect(page.locator(banner)).toBeHidden();
      expect((await layer(page)).at(-1)).toEqual(['consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' }]);
      await page.reload();
      await expect(page.locator(banner)).toBeHidden();
    });
  });

  test.describe('in Surat', () => {
    test.use({ timezoneId: 'Asia/Kolkata' });
    test('there is no banner', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator(banner)).toBeHidden();
    });
  });

  test.describe('outside Europe', () => {
  test.use({ timezoneId: 'Asia/Kolkata' });
  test('consent is settled before Tag Manager starts, and Tag Manager waits for the page', async ({ page }) => {
    const requested: string[] = [];
    page.on('request', (r) => { if (r.url().includes('googletagmanager')) requested.push(r.url()); });
    await page.goto('/', { waitUntil: 'load' });
    await expect.poll(() => requested).toEqual(['https://www.googletagmanager.com/gtm.js?id=GTM-TEST123']);
    const entries = await layer(page);
    const at = (test: (e: unknown) => boolean) => entries.findIndex(test);
    expect(at((e) => Array.isArray(e) && e[1] === 'default')).toBeLessThan(at((e) => !Array.isArray(e) && (e as { event?: string }).event === 'gtm.js'));
    expect(entries.filter((e) => Array.isArray(e) && e[1] === 'default').map((e) => (e as [string, string, { region?: string[]; ad_storage: string }])[2]).map((s) => [s.ad_storage, s.region?.includes('GB') ?? false])).toEqual([['granted', false], ['denied', true]]);
  });
  });
});

test.describe('with nothing set', () => {
  test.use({ baseURL: `http://localhost:${variants.bare.port}` });
  test('there is no Google code and no banner, but clicks still reach the data layer', async ({ page }) => {
    await page.goto('/');
    expect(await page.content()).not.toContain('googletagmanager');
    await expect(page.locator(banner)).toHaveCount(0);
    await page.evaluate(() => document.addEventListener('click', (e) => e.preventDefault()));
    await page.locator('header a[data-event="cta_click"]').first().click();
    expect((await layer(page)).at(-1)).toEqual({ event: 'cta_click', label: 'Book a call' });
  });
});
