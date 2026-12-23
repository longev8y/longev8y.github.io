import { expect, test } from '@playwright/test';

const label = { en: 'Sample', hi: 'नमूना', gu: 'નમૂનો' } as const;
const madeUp = { en: 'made-up data', hi: 'काल्पनिक', gu: 'કાલ્પનિક' } as const;

for (const [locale, path] of [['en', '/'], ['hi', '/hi/'], ['gu', '/gu/']] as const) {
  for (const width of [360, 1280]) {
    test(`${locale} at ${width}px: every sample is marked as one and stays in its box`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const samples = page.locator('main [data-sample]');
      await expect(samples).toHaveCount(4);
      for (const sample of await samples.all()) {
        await expect(sample).toHaveRole('img');
        await expect(sample).toHaveAccessibleName(/\S{3}/);
        await expect(sample).toHaveAttribute('data-nosnippet', '');
        await expect(sample.getByText(label[locale], { exact: true })).toBeVisible();
        const spill = await sample.evaluate((box) => {
          const edge = box.getBoundingClientRect();
          return Array.from(box.querySelectorAll('*')).filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > edge.right + 1 || r.left < edge.left - 1); }).map((e) => e.textContent!.trim().slice(0, 30));
        });
        expect(spill).toEqual([]);
      }
      await expect(page.locator('main').getByText(madeUp[locale]).first()).toBeVisible();
    });
  }
}

test('on a phone, the main button is on the first screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const button = await page.locator('main a[data-label="Book a call"]').first().boundingBox();
  expect(button!.y + button!.height).toBeLessThanOrEqual(740);
});

test('the headline never touches the artwork', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [360, 640, 1024, 1100, 1280, 1600]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator('[data-hero-art]:visible')).toHaveCount(1);
    const overlap = await page.evaluate(() => {
      // Measure the letters, not the full-width boxes around them.
      const text: DOMRect[] = [], nodes = document.createTreeWalker(document.querySelector('h1')!, NodeFilter.SHOW_TEXT);
      while (nodes.nextNode()) { const range = document.createRange(); range.selectNodeContents(nodes.currentNode); text.push(...range.getClientRects()); }
      const art = Array.from(document.querySelectorAll('[data-hero-art] use')).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
      return text.some((t) => art.some((a) => t.left < a.right && t.right > a.left && t.top < a.bottom && t.bottom > a.top));
    });
    expect(overlap, `at ${width}px`).toBe(false);
  }
});

test('the artwork is really painted, not just present', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [360, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const picture = (await page.locator('[data-hero-art]:visible').screenshot()).toString('base64');
    const red = await page.evaluate(async (data) => {
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      const canvas = new OffscreenCanvas(image.width, image.height), context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, image.width, image.height).data;
      let count = 0;
      for (let i = 0; i < pixels.length; i += 4) if (pixels[i]! > 80 && pixels[i + 1]! < 90 && pixels[i + 2]! < 100) count++;
      return count / (pixels.length / 4);
    }, picture);
    expect(red, `share of red pixels at ${width}px`).toBeGreaterThan(0.1);
  }
});
