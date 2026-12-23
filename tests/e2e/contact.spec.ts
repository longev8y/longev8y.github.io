import { expect, test, type Page } from '@playwright/test';
import { variants } from './variants.ts';

test('until Formspree is set, the form is an email button', async ({ page }) => {
  await page.goto(`http://localhost:${variants.bare.port}/hi/`);
  await expect(page.locator('form')).toHaveCount(0);
  await expect(page.locator('main a[href^="mailto:longev8y@gmail.com?subject="]').first()).toBeVisible();
});

test.describe('with Formspree set', () => {
  test.use({ baseURL: `http://localhost:${variants.configured.port}` });
  const fill = async (page: Page) => {
    await page.goto('/gu/');
    const form = page.locator('form[data-contact-form]');
    await form.getByLabel('તમારું નામ').fill('Test Person');
    await form.getByLabel('ઑફિસનું ઇમેઇલ').fill('test@example.com');
    await form.getByLabel('કામ શું છે, અને અત્યારે તે કોણ કરે છે?').fill('One job');
    await form.getByRole('button').click();
  };
  const want = { name: 'Test Person', email: 'test@example.com', message: 'One job', language: 'gu', _gotcha: '' };

  test('the form sends every field without leaving the site, then opens our thank-you page in the same language', async ({ page }) => {
    const sent: { type: string; accept: string; fields: Record<string, string> }[] = [];
    await page.route(/^https:/, async (r) => {
      const q = r.request();
      if (q.url() === 'https://formspree.io/f/testform') sent.push({ type: q.resourceType(), accept: (await q.allHeaders()).accept!, fields: Object.fromEntries((await new Response(new Uint8Array(q.postDataBuffer()!), { headers: { 'content-type': (await q.allHeaders())['content-type']! } }).formData()) as unknown as Iterable<[string, string]>) });
      return r.fulfill({ json: { ok: true }, headers: { 'access-control-allow-origin': '*' } });
    });
    await fill(page);
    await page.waitForURL('**/gu/thank-you/');
    expect(sent).toEqual([{ type: 'fetch', accept: 'application/json', fields: want }]);
  });

  test('if Formspree wants to show something first, such as a check for robots, the form is sent the ordinary way', async ({ page }) => {
    let body = '';
    await page.route(/^https:/, (r) => {
      const q = r.request();
      if (q.resourceType() === 'fetch') return r.fulfill({ status: 403, json: { error: 'captcha' }, headers: { 'access-control-allow-origin': '*' } });
      if (q.isNavigationRequest()) body = q.postData() ?? '';
      return r.fulfill({ body: 'Formspree page' });
    });
    await fill(page);
    await page.waitForURL('https://formspree.io/f/testform');
    expect(Object.fromEntries(new URLSearchParams(body))).toEqual(want);
  });
  test('a missing field stops the form', async ({ page }) => {
    await page.route(/^https:/, (r) => r.fulfill({ body: '' }));
    await page.goto('/');
    await page.locator('form[data-contact-form]').getByRole('button').click();
    expect(await page.locator('form[data-contact-form] :invalid').count()).toBe(3);
    expect(new URL(page.url()).hostname).toBe('localhost');
  });
});
