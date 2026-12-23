import { describe, expect, it } from 'vitest';
import { DRAWINGS } from '../../src/lib/blocks.ts';
import { cover, drawings, eightPaths, iconSvg, taper } from '../../src/lib/drawing.ts';

describe('the tapered line', () => {
  it('has a round head on the right and a point on the left', () => { expect(taper(0, 100, 10, 3, 'right')).toBe('M0,10L97,7A3,3 0 0 1 97,13Z'); });
  it('turns around when the head is on the left', () => { expect(taper(0, 100, 10, 3, 'left')).toBe('M100,10L3,7A3,3 0 0 0 3,13Z'); });
});

describe('the 8', () => {
  it('keeps all 36 lines of the logo, 18 pointing each way', () => {
    const { left, right } = eightPaths();
    expect([left.length, right.length]).toEqual([18, 18]);
    expect(new Set([...left, ...right]).size).toBe(36);
  });
});

describe('drawings', () => {
  it.each(DRAWINGS)('%s is drawn, and hidden from screen readers', (name) => {
    expect(drawings[name]).toMatch(/^<svg [^>]*viewBox="0 0 \d+ \d+"[^>]*aria-hidden="true"[^>]*>.*<path d="M/s);
  });
  it.each(['cost', 'time', 'team'] as const)('the %s cover is drawn, and hidden from screen readers', (kind) => {
    expect(cover(kind)).toMatch(/^<svg [^>]*viewBox="0 0 352 210"[^>]*aria-hidden="true"/);
  });
  it.each(['cost', 'time', 'team'] as const)('the wide %s cover is its own drawing, with every line inside the frame', (kind) => {
    const wide = cover(kind, true);
    expect(wide).toMatch(/^<svg [^>]*viewBox="0 0 1120 380"[^>]*aria-hidden="true"/);
    const points = Array.from(wide.matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/g), (m) => [Number(m[1]), Number(m[2])] as const);
    expect(points.length).toBeGreaterThan(15);
    expect(points.every(([x, y]) => x >= 40 && x <= 1080 && y >= 20 && y <= 360)).toBe(true);
  });
});

describe('icons', () => {
  it('come from Lucide, take the text colour and are hidden from screen readers', () => {
    expect(iconSvg('mic')).toMatch(/^<svg [^>]*stroke="currentColor"[^>]*aria-hidden="true"[^>]*>.*<path/s);
  });
  it('fail loudly when the name is wrong', () => { expect(() => iconSvg('no-such-icon')).toThrow('no-such-icon'); });
});
