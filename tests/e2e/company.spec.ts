import { expect, test } from '@playwright/test';
import { people } from '../../src/config/people.ts';
import { site } from '../../src/config/site.ts';
import { variants } from './variants.ts';

const bare = `http://localhost:${variants.bare.port}`;
const places = [['en', ''], ['hi', '/hi'], ['gu', '/gu']] as const;

test.describe('About', () => {
  for (const [locale, prefix] of places) {
    test(`${locale}: shows the 8, the values, both founders with room for their stories, and the company facts`, async ({ page }) => {
      await page.goto(`${prefix}/about/`);
      for (const name of ['Ishan Sheth', 'Bhumika Sheth']) await expect(page.locator('main').getByRole('heading', { name })).toBeVisible();
      await expect(page.locator('main [data-todo]', { hasText: 'bio of' })).toHaveCount(Object.values(people).filter((p) => !p.bio).length);
      expect(await page.locator('main').getByRole('rowheader').count()).toBeGreaterThanOrEqual(6);
      await expect(page.locator('main').getByRole('cell', { name: '2026' })).toBeVisible();
    });
  }
  test('the home page introduces the founders without their stories', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('main [data-todo]', { hasText: 'bio of' })).toHaveCount(0);
  });
});

test.describe('How we work', () => {
  for (const [locale, prefix] of places) {
    test(`${locale}: every step says what we do, what you do, what you get and when it moves on`, async ({ page }) => {
      await page.goto(`${prefix}/process/`);
      const steps = page.locator('main [data-step]');
      await expect(steps).toHaveCount(4);
      for (const step of await steps.all()) {
        await expect(step.getByRole('heading')).toHaveCount(1);
        await expect(step.locator('dt')).toHaveCount(4);
        for (const answer of await step.locator('dd').allTextContents()) expect(answer.trim().length).toBeGreaterThan(20);
      }
    });
  }
  test('shows which steps each service covers', async ({ page }) => {
    await page.goto('/process/');
    await expect(page.locator('main').getByRole('rowheader')).toHaveText(['AI Opportunity Sprint', 'AI MVP Build', 'AI Product Scale-up', 'Embedded AI Product Team']);
  });
});

test.describe('Contact', () => {
  test.use({ baseURL: bare });
  for (const [locale, prefix] of places) {
    test(`${locale}: offers a way to write before any question, and marks the facts still missing`, async ({ page, request }) => {
      await page.goto(`${prefix}/contact/`);
      const write = (await page.locator('main a[href^="mailto:longev8y@gmail.com?subject="]').first().boundingBox())!;
      const question = (await page.locator('main details').first().boundingBox())!;
      expect(write.y).toBeLessThan(question.y);
      await expect(page.locator('main [data-todo]')).toHaveText([...(site.streetAddress ? [] : ['TODO: street address']), ...(site.registration ? [] : ['TODO: company registration number'])]);
      expect(await (await request.get(`${prefix}/contact.md`)).text()).not.toContain('TODO');
    });
  }
});

test('until Calendly is set, "Book a call" on the contact page jumps to the form instead of reloading the page', async ({ page }) => {
  await page.goto(`${bare}/hi/contact/`);
  await page.locator('header a[data-event="cta_click"]').first().click();
  await expect(page).toHaveURL(`${bare}/hi/contact/#write`);
  await expect(page.locator('main a[href^="mailto:longev8y@gmail.com?subject="]').first()).toBeInViewport();
});

test.describe('Privacy and Terms', () => {
  for (const [locale, prefix] of places) {
    for (const id of ['privacy', 'terms']) {
      test(`${locale} ${id}: is marked as waiting for legal review, and has real sections`, async ({ page, request }) => {
        await page.goto(`${prefix}/${id}/`);
        await expect(page.locator('main [data-todo]')).toContainText('legal review');
        expect(await page.locator('main .prose h2').count()).toBeGreaterThanOrEqual(5);
        const copy = await (await request.get(`${prefix}/${id}.md`)).text();
        expect(copy).not.toContain('TODO');
        expect(copy).toContain((await page.locator('main .prose h2').first().textContent())!.trim().replaceAll('\u00a0', ' '));
      });
    }
  }
});

test('links to Privacy and Terms use the same name as the page they open', async ({ page }) => {
  for (const [, prefix] of places) {
    await page.goto(`${prefix}/contact/`);
    const name = (await page.locator('main a[href$="/privacy/"]').first().textContent())!.trim();
    await page.goto(`${prefix}/privacy/`);
    await expect(page.locator('h1')).toContainText(name);
    await expect(page.locator('[aria-current="page"]', { hasText: name })).toHaveCount(1);
  }
});

test('Thank-you and Search stay out of search engines', async ({ page, request }) => {
  for (const [, prefix] of places) {
    for (const id of ['thank-you', 'search']) {
      await page.goto(`${prefix}/${id}/`);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
      expect((await request.get(`${prefix}/${id}.md`)).status()).toBe(404);
    }
  }
});

test.describe('Search', () => {
  for (const [locale, prefix, word] of [['en', '', 'warranty'], ['hi', '/hi', 'टेस्ट'], ['gu', '/gu', 'ટેસ્ટ']] as const) {
    test(`${locale}: finds pages in the visitor's own language and says how many`, async ({ page }) => {
      await page.goto(`${prefix}/search/`);
      await page.getByRole('searchbox').fill(word);
      const results = page.locator('[data-results] a');
      await expect(results.first()).toBeVisible();
      const hrefs = await results.evaluateAll((all) => all.map((a) => new URL((a as HTMLAnchorElement).href).pathname));
      for (const href of hrefs) expect(href).toMatch(prefix ? new RegExp(`^${prefix}/`) : /^\/(?!hi\/|gu\/)/);
      await expect(page.getByRole('status')).toContainText(/\d/);
      await results.first().click();
      await expect(page.locator('h1')).toBeVisible();
    });
  }

  test('opens with the words from the address, so a search can be shared', async ({ page }) => {
    await page.goto('/search/?q=cost');
    await expect(page.getByRole('searchbox')).toHaveValue('cost');
    await expect(page.locator('[data-results] a').first()).toBeVisible();
  });

  test('says so when nothing is found, and treats odd input as plain text', async ({ page }) => {
    await page.goto('/search/');
    for (const text of ['zzxxqq', '<img src=x onerror=alert(1)>zzxxqq']) {
      await page.getByRole('searchbox').fill(text);
      await expect(page.getByRole('status')).toContainText('Nothing found');
      await expect(page.locator('[data-results] a, main img[src="x"]')).toHaveCount(0);
    }
    await page.getByRole('searchbox').fill('');
    await expect(page.getByRole('status')).toHaveText('');
  });

  test('does not index the made-up figures inside sample drawings, or notes to ourselves', async ({ page }) => {
    await page.goto('/search/');
    for (const text of ['hinge', 'TODO']) {
      await page.getByRole('searchbox').fill(text);
      await expect(page.getByRole('status')).toContainText('Nothing found');
    }
  });

  test('does not find a page only because a card on it links to a matching guide', async ({ page }) => {
    await page.goto('/search/');
    await page.getByRole('searchbox').fill('"The five things that move the number"');
    await expect(page.getByRole('status')).toContainText('Nothing found');
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('offers the main pages instead', async ({ page }) => {
      await page.goto('/gu/search/');
      for (const id of ['services', 'blog', 'glossary']) await expect(page.locator(`main a[href="/gu/${id}/"]`)).toBeVisible();
    });
  });
});

test('a wrong address gets one page in all three languages, each with a way back', async ({ page }) => {
  const response = await page.goto('/no-such-page/');
  expect(response!.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"], link[hreflang]')).toHaveCount(0);
  await expect(page.locator('h1')).toHaveCount(1);
  for (const [locale, prefix] of places) {
    const part = page.locator(`main [data-lost]:lang(${locale})`);
    await expect(part).toBeVisible();
    await expect(part.locator(`a[href="${prefix}/"]`)).toBeVisible();
    await expect(part.locator(`a[href="${prefix}/search/"]`)).toBeVisible();
  }
});
