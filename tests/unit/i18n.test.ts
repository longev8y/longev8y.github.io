import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/en.json' with { type: 'json' };
import gu from '../../src/i18n/gu.json' with { type: 'json' };
import hi from '../../src/i18n/hi.json' with { type: 'json' };
import { formatDate, t } from '../../src/i18n/index.ts';

describe('dictionaries', () => {
  it('have the same keys in every language', () => {
    expect(Object.keys(hi).sort()).toEqual(Object.keys(en).sort());
    expect(Object.keys(gu).sort()).toEqual(Object.keys(en).sort());
  });
  it('have no blank text', () => {
    for (const d of [en, hi, gu]) expect(Object.entries(d).filter(([, v]) => !v.trim())).toEqual([]);
  });
  it('fail loudly on a missing key', () => { expect(() => t('hi', 'no.such.key')).toThrow(/no\.such\.key/); });
  it('write dates in the language of the page', () => {
    const day = new Date('2026-12-22');
    expect([formatDate(day, 'en'), formatDate(day, 'hi'), formatDate(day, 'gu')]).toEqual(['22 December 2026', '22 दिसंबर 2026', '22 ડિસેમ્બર, 2026']);
  });
});
