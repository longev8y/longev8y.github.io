import { expect, test, type Page } from '@playwright/test';
import { variants } from './variants.ts';

const book = (page: Page) => page.locator('header a[data-label="Book a call"]').first();
const box = '[data-newsletter]';
const at = (name: keyof typeof variants) => `http://localhost:${variants[name].port}`;

test.describe('nothing set', () => {
  test.use({ baseURL: at('bare') });
  test('buttons lead somewhere useful, nothing is empty, and nothing is fetched from elsewhere', async ({ page }) => {
    const elsewhere: string[] = [];
    page.on('request', (r) => { if (!r.url().startsWith('http://localhost:')) elsewhere.push(r.url()); });
    await page.goto('/');
    await expect(book(page)).toHaveAttribute('href', '/contact/');
    await expect(page.locator(`${box} a[data-event="newsletter_signup_click"]`)).toHaveAttribute('href', 'mailto:longev8y@gmail.com?subject=Newsletter');
    await expect(page.locator('[href=""], [src=""], a:not([href])')).toHaveCount(0);
    await expect(page.locator('[data-todo] + a, a + [data-todo]')).toHaveCount(0);
    await page.locator(box).scrollIntoViewIfNeeded();
    expect(elsewhere).toEqual([]);
  });
});

test.describe('a subscribe page but no form', () => {
  test.use({ baseURL: at('partial') });
  test('shows a button to that page', async ({ page }) => {
    await page.goto('/');
    await page.locator(box).scrollIntoViewIfNeeded();
    await expect(page.locator(`${box} a[data-event="newsletter_signup_click"]`)).toHaveAttribute('href', 'https://news.example.com/subscribe?utm_source=home&utm_campaign=newsletter');
    await expect(page.locator(`${box} iframe`)).toHaveCount(0);
  });
});

test.describe('everything set', () => {
  test.use({ baseURL: at('configured') });

  test('Calendly loads only when asked for, and opens over the page', async ({ page }) => {
    const asked: string[] = [];
    page.on('request', (r) => { if (r.url().includes('calendly')) asked.push(r.url()); });
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/javascript', body: r.request().url().includes('widget.js') ? 'window.Calendly = { initPopupWidget: (o) => { window.opened = o.url; } }' : '' }));
    await page.goto('/');
    expect(asked).toEqual([]);
    await book(page).click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { opened?: string }).opened)).toBe('https://calendly.com/longev8y/intro');
    expect(new URL(page.url()).pathname).toBe('/');
  });

  test('the newsletter form loads only when near, without moving the page', async ({ page }) => {
    const asked: string[] = [];
    page.on('request', (r) => { if (r.url().includes('beehiiv')) asked.push(r.url()); });
    // Stands in for beehiiv's loader, which draws the form next to its own script tag.
    const loader = "const me = document.querySelector('script[data-beehiiv-form]'); const form = document.createElement('p'); form.textContent = 'form ' + me.dataset.beehiivForm; me.after(form);";
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/javascript', body: r.request().url().includes('loader.js') ? loader : '' }));
    await page.setViewportSize({ width: 1280, height: 400 });
    await page.goto('/hi/');
    const before = await page.evaluate(() => document.body.scrollHeight);
    expect(asked).toEqual([]);
    await page.locator(box).scrollIntoViewIfNeeded();
    await expect(page.locator(box)).toContainText('form test-form');
    expect(asked).toEqual(['https://subscribe-forms.beehiiv.com/v3/loader.js']);
    expect(await page.evaluate(() => document.body.scrollHeight)).toBe(before);
  });

  test('a blocker stopping both services still leaves working links', async ({ page }) => {
    await page.route(/calendly|beehiiv/, (r) => (r.request().isNavigationRequest() && r.request().frame() === page.mainFrame() ? r.fulfill({ body: 'Calendly page' }) : r.abort()));
    await page.route(/googletagmanager/, (r) => r.abort());
    await page.goto('/');
    await expect(page.locator(`${box} a[data-event="newsletter_signup_click"]`)).toHaveAttribute('href', 'https://news.example.com/subscribe?ref=site&utm_source=home&utm_campaign=newsletter&language=en');
    await book(page).click();
    await page.waitForURL('https://calendly.com/longev8y/intro');
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('both are ordinary links', async ({ page }) => {
      await page.goto('/');
      await expect(book(page)).toHaveAttribute('href', 'https://calendly.com/longev8y/intro');
      await expect(page.locator(`${box} a[data-event="newsletter_signup_click"]`)).toBeVisible();
    });
  });
});
