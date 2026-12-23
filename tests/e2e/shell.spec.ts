import { expect, test, type Page } from '@playwright/test';
import { hasCaseStudies } from '../../src/lib/page.ts';
import { readPages } from '../../src/lib/read-pages.ts';

const menuLinks = hasCaseStudies(readPages()) ? 6 : 5;
const homes = { en: '/', hi: '/hi/', gu: '/gu/' } as const;
const menu = { en: 'Menu', hi: 'मेनू', gu: 'મેનૂ' } as const;
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const [locale, path] of Object.entries(homes) as [keyof typeof homes, string][]) {
  test.describe(locale, () => {
    for (const width of [360, 1024, 1100, 1280]) {
      test(`fits ${width}px without sideways scrolling, with the menu on one line`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        expect(await sideways(page)).toBeLessThanOrEqual(0);
        if (width < 1024) return;
        const links = page.locator('header nav:visible a');
        await expect(links).toHaveCount(menuLinks);
        const boxes = await Promise.all((await links.all()).map((l) => l.boundingBox()));
        expect(new Set(boxes.map((b) => Math.round(b!.y))).size).toBe(1);
        expect(Math.max(...boxes.map((b) => b!.height))).toBeLessThan(60);
      });
    }

    test('declares a light page, so dark-mode browsers leave it alone', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light');
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#FFFFFF');
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
    });

    test('starts the red half of the headline on its own line', async ({ page }) => {
      await page.goto(path);
      const [whole, red] = await Promise.all([page.locator('h1').boundingBox(), page.locator('h1 .text-red').boundingBox()]);
      expect(red!.y).toBeGreaterThan(whole!.y + 20);
      expect(Math.round(red!.x)).toBe(Math.round(whole!.x));
    });

    test.describe('without JavaScript', () => {
      test.use({ javaScriptEnabled: false });
      test('the phone menu opens and offers every language', async ({ page }) => {
        await page.setViewportSize({ width: 360, height: 740 });
        await page.goto(path);
        await expect(page.locator('header nav a:visible')).toHaveCount(0);
        await page.locator('header summary', { hasText: menu[locale] }).click();
        await expect(page.locator('header nav a:visible')).toHaveCount(menuLinks);
        for (const [l, href] of Object.entries(homes)) await expect(page.locator(`header a[hreflang="${l}"]:visible`)).toHaveAttribute('href', href);
      });
      test('the desktop language picker opens', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto(path);
        await page.locator('header summary:visible').click();
        await expect(page.locator('header a[hreflang]:visible')).toHaveText(['English', 'हिन्दी', 'ગુજરાતી']);
      });
      test('a question opens and closes', async ({ page }) => {
        await page.goto(path);
        const first = page.locator('main details').first();
        await expect(first.locator('p')).toBeVisible();
        await first.locator('summary').click();
        await expect(first.locator('p')).toBeHidden();
      });
    });
  });
}

test('keyboard users can skip to the content and see where they are', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari moves to links with Option+Tab unless the user changes a setting');
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.locator('a[href="#main"]');
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  expect(await skip.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe('solid');
});

test('a service name keeps the space before its last word', async ({ page }) => {
  await page.goto('/');
  // Inside a flex or grid box, the space beside a no-wrap span disappears.
  const squeezed = await page.locator('span.whitespace-nowrap:not([data-sample] *)').evaluateAll((spans) => spans.filter((s) => /flex|grid/.test(getComputedStyle(s.parentElement!).display)).map((s) => s.parentElement!.textContent));
  expect(squeezed).toEqual([]);
});

test('the footer links to LinkedIn, X and GitHub; Instagram and Facebook are on the links page only', async ({ page }) => {
  await page.goto('/');
  for (const name of ['LinkedIn', 'X', 'GitHub']) await expect(page.locator('footer').getByRole('link', { name, exact: true })).toBeVisible();
  await expect(page.locator('footer a[href*="instagram.com"], footer a[href*="facebook.com"]')).toHaveCount(0);
});
