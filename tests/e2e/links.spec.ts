import { expect, test } from '@playwright/test';
import { variants } from './variants.ts';

test.use({ baseURL: `http://localhost:${variants.bare.port}` });

const pages = { en: '/links/', hi: '/hi/links/', gu: '/gu/links/' } as const;
const first = { en: 'Book a call', hi: 'कॉल बुक करें', gu: 'કૉલ બુક કરો' } as const;

for (const [locale, path] of Object.entries(pages) as [keyof typeof pages, string][]) {
  test.describe(locale, () => {
    test('lists its buttons in the agreed order, each one tracked', async ({ page }) => {
      await page.goto(path);
      const buttons = page.locator('[data-links] a');
      await expect(buttons).toHaveCount(8);
      await expect(buttons.first()).toHaveText(first[locale]);
      const home = locale === 'en' ? '' : `/${locale}`;
      const hrefs = await buttons.evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
      expect(hrefs[0]).toBe(`${home}/contact/?utm_source=linkinbio`);
      expect(hrefs[1]).toBe(`${home}/services/?utm_source=linkinbio`);
      expect(hrefs[2]).toMatch(new RegExp(`^${home}/blog/[a-z-]+/\\?utm_source=linkinbio$`));
      expect(hrefs[3]).toMatch(/^mailto:longev8y@gmail\.com/);
      expect(hrefs.slice(4).map((h) => new URL(h).hostname)).toEqual(['www.linkedin.com', 'www.instagram.com', 'x.com', 'www.facebook.com']);
      expect(await buttons.evaluateAll((all) => all.every((a) => (a as HTMLElement).dataset.event === 'link_in_bio_click' && (a as HTMLElement).dataset.label))).toBe(true);
      for (const box of await buttons.evaluateAll((all) => all.map((a) => a.getBoundingClientRect().height))) expect(box).toBeGreaterThanOrEqual(44);
    });

    test('loads no web font and stays under 50 KB', async ({ page }) => {
      const files: { url: string; type: string; size: Promise<number> }[] = [];
      page.on('response', (r) => files.push({ url: r.url(), type: r.request().resourceType(), size: r.body().then((b) => b.length, () => 0) }));
      expect((await page.goto(path, { waitUntil: 'load' }))!.status()).toBe(200);
      expect(files.filter((f) => f.type === 'font' || f.url.includes('.woff'))).toEqual([]);
      const sizes = await Promise.all(files.map((f) => f.size));
      expect(sizes.reduce((a, b) => a + b, 0)).toBeLessThan(50_000);
      expect(sizes[0]).toBeGreaterThan(1_000);
    });

    test('has the languages above the buttons and the social icons below them, and fits a small phone', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto(path);
      const [languages, buttons, icons] = await Promise.all(['[data-languages]', '[data-links]', '[data-social]'].map(async (s) => (await page.locator(s).boundingBox())!));
      expect(languages!.y + languages!.height).toBeLessThanOrEqual(buttons!.y);
      expect(icons!.y).toBeGreaterThanOrEqual(buttons!.y + buttons!.height);
      await expect(page.locator('[data-languages] a')).toHaveText(['English', 'हिन्दी', 'ગુજરાતી']);
      for (const name of ['LinkedIn', 'X', 'Instagram', 'Facebook', 'GitHub']) await expect(page.locator('[data-social]').getByRole('link', { name, exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  });
}

test('the main button is the brand red', async ({ page }) => {
  await page.goto('/links/');
  expect(await page.locator('[data-links] a').first().evaluate((a) => getComputedStyle(a).backgroundColor)).toBe('rgb(186, 40, 53)');
});

test.describe('with everything set', () => {
  test.use({ baseURL: `http://localhost:${variants.configured.port}` });
  test('adds WhatsApp last, sends bookings to Calendly and subscribers to beehiiv, and can ask about cookies', async ({ page }) => {
    await page.route(/^https:/, (r) => r.fulfill({ body: '' }));
    await page.goto('/hi/links/');
    const buttons = page.locator('[data-links] a');
    await expect(buttons).toHaveCount(9);
    const hrefs = await buttons.evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
    expect(hrefs[0]).toBe('https://calendly.com/longev8y/intro?utm_source=linkinbio');
    expect(hrefs[3]).toBe('https://news.example.com/subscribe?ref=site&utm_source=linkinbio&utm_campaign=newsletter&language=hi');
    expect(hrefs[8]).toBe('https://wa.me/911234567890');
    await expect(page.locator('[data-consent-banner]')).toHaveCount(1);
  });
  test.describe('for a visitor in Paris', () => {
    test.use({ timezoneId: 'Europe/Paris' });
    test('the cookie banner is readable and does not cover its own buttons', async ({ page }) => {
      await page.route(/^https:/, (r) => r.fulfill({ body: '' }));
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto('/links/');
      const banner = page.locator('[data-consent-banner]');
      await expect(banner).toBeVisible();
      expect(await banner.evaluate((b) => getComputedStyle(b).position)).toBe('fixed');
      await banner.getByRole('button', { name: 'Reject' }).click();
      await expect(banner).toBeHidden();
    });
  });
});
