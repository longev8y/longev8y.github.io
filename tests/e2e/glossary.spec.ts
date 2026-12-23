import { expect, test } from '@playwright/test';
import { inLanguage } from '../../src/lib/markdown.ts';
import { readPages } from '../../src/lib/read-pages.ts';

const places = [['en', ''], ['hi', '/hi'], ['gu', '/gu']] as const;
const terms = inLanguage(readPages(), 'term', 'en').map((p) => p.id);

for (const [locale, prefix] of places) {
  test(`${locale}: the glossary lists every term with a sentence each`, async ({ page }) => {
    await page.goto(`${prefix}/glossary/`);
    const rows = page.locator('[data-terms] li');
    await expect(rows).toHaveCount(terms.length);
    expect(await rows.locator('a').evaluateAll((all) => all.map((a) => a.getAttribute('href')))).toEqual(terms.map((t) => `${prefix}/glossary/${t}/`));
    for (const text of await rows.locator('p').allTextContents()) expect(text.trim().length).toBeGreaterThan(30);
  });

  test(`${locale}: every term has a large definition, three named parts, two related terms and one service`, async ({ page }) => {
    for (const id of terms) {
      await page.goto(`${prefix}/glossary/${id}/`);
      const definition = page.locator('[data-definition]');
      expect(await definition.evaluate((p) => parseFloat(getComputedStyle(p).fontSize)), id).toBeGreaterThanOrEqual(20);
      await expect(page.locator('main [data-part]'), id).toHaveCount(3);
      await expect(page.locator('main [data-part] h2'), id).toHaveCount(3);
      await expect(page.locator(`#related a[href^="${prefix}/glossary/"]`), id).toHaveCount(2);
      await expect(page.locator(`#related a[href^="${prefix}/services/"]`), id).toHaveCount(1);
    }
  });

  test(`${locale}: Model Context Protocol links to its official documentation`, async ({ page, request }) => {
    await page.goto(`${prefix}/glossary/model-context-protocol/`);
    await expect(page.locator('main a[href^="https://modelcontextprotocol.io/"]')).toBeVisible();
    expect(await (await request.get(`${prefix}/glossary/model-context-protocol.md`)).text()).toContain('](https://modelcontextprotocol.io/');
  });
}
