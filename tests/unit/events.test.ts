import { beforeEach, describe, expect, it } from 'vitest';
import { eventFrom, push } from '../../src/scripts/events.ts';

type Win = { dataLayer?: unknown[] };
const element = (data: Record<string, string>, parent: unknown = null) => ({
  dataset: data,
  closest(selector: string): unknown { return selector === '[data-event]' && data.event ? this : (parent as { closest(s: string): unknown } | null)?.closest(selector) ?? null; },
});

describe('analytics events', () => {
  let win: Win;
  beforeEach(() => { win = {}; });
  it('start the data layer if Tag Manager has not', () => {
    push('cta_click', { label: 'Book a call' }, win);
    expect(win.dataLayer).toEqual([{ event: 'cta_click', label: 'Book a call' }]);
  });
  it('add to an existing data layer', () => {
    win.dataLayer = [{ event: 'gtm.js' }];
    push('form_submit', {}, win);
    expect(win.dataLayer).toEqual([{ event: 'gtm.js' }, { event: 'form_submit' }]);
  });
  it('find the button when its icon is clicked', () => {
    const button = element({ event: 'language_switch', label: 'gu' });
    expect(eventFrom(element({}, button) as never)).toEqual({ event: 'language_switch', label: 'gu' });
  });
  it('ignore clicks elsewhere', () => {
    expect(eventFrom(element({}) as never)).toBeNull();
    expect(eventFrom(null)).toBeNull();
  });
});
