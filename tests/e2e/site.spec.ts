// Every page, in every language, at four widths. One test per page, so a failure names it.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readPages } from '../../src/lib/read-pages.ts';
import { brokenWords, mainText, overflowing, smallTargets, spills, tiny } from './measure.ts';

const paths = [...readPages().map((p) => p.path), '/404.html'];

for (const path of paths) {
  test(path, async ({ page, browser, baseURL }) => {
    test.slow();
    const errors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('requestfailed', (r) => errors.push(`could not load ${r.url()}`));
    await page.emulateMedia({ reducedMotion: 'reduce' });

    for (const width of [1280, 1024, 640, 360]) {
      await page.setViewportSize({ width, height: 800 });
      if (width === 1280) { await page.goto(path); await page.evaluate(() => document.fonts.ready); }
      const found = { spills: await page.evaluate(spills), overflowing: await page.evaluate(overflowing), broken: await page.locator('main :is(h1, h2, h3, dt, dd, th, summary)').evaluateAll(brokenWords), small: await page.evaluate(smallTargets), tiny: await page.evaluate(tiny) };
      expect({ width, ...found }).toEqual({ width, spills: [], overflowing: [], broken: [], small: [], tiny: [] });
      if (width === 1024 || width === 640) continue;
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([]);
    }
    expect(errors).toEqual([]);

    // Everything a visitor needs to read is there without JavaScript. Search is the one page that needs it, and says so.
    if (path.endsWith('/search/')) return;
    const plain = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const still = await plain.newPage();
    await still.goto(path);
    expect(await still.evaluate(mainText)).toBe(await page.evaluate(mainText));
    await plain.close();
  });
}
