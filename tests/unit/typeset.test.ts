import { describe, expect, it } from 'vitest';
import { typeset } from '../../src/lib/typeset.ts';

describe('typesetting', () => {
  it('keeps a number with its unit, and escapes HTML', () => { expect(typeset('in 8 weeks & more')).toBe('in 8&nbsp;weeks &amp; more'); });
  it('works in every script', () => { expect([typeset('8 हफ़्ते'), typeset('8 અઠવાડિયાં')]).toEqual(['8&nbsp;हफ़्ते', '8&nbsp;અઠવાડિયાં']); });
  it('does not break a service name at its hyphen', () => { expect(typeset('The AI Product Scale-up fits')).toBe('The AI Product <span class="whitespace-nowrap">Scale-up</span> fits'); });
  it('lets an email address break after the @, and only there', () => { expect(typeset('Write to longev8y@gmail.com today')).toBe('Write to longev8y@<wbr>gmail.com today'); });
  it('never lets content write HTML', () => { expect(typeset('<b>"x"</b>')).toBe('&lt;b&gt;&quot;x&quot;&lt;/b&gt;'); });
});
