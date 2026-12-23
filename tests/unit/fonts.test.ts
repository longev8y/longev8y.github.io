import { describe, expect, it } from 'vitest';
import { fontFaces } from '../../src/lib/fonts.ts';

const families = (css: string) => Array.from(css.matchAll(/font-family:'([^']+)'/g), (m) => m[1]);

describe('fonts', () => {
  it.each([
    ['en', ['Archivo Variable']], ['hi', ['Archivo Variable', 'Noto Sans Devanagari Variable']], ['gu', ['Archivo Variable', 'Noto Sans Gujarati Variable']],
  ] as const)('%s pages load only what they need', (locale, want) => {
    const { css } = fontFaces(locale);
    expect(families(css)).toEqual(want);
    expect(css.match(/font-display:swap/g)).toHaveLength(want.length);
    expect(css.match(/unicode-range:U\+/g)).toHaveLength(want.length);
  });
  it('preloads the Latin font, which every headline uses', () => { expect(fontFaces('hi').preload).toMatch(/archivo-latin-wdth-normal.*\.woff2/); });
});
