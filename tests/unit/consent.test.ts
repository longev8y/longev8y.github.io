import { describe, expect, it } from 'vitest';
import { needsBanner, readChoice, saveChoice } from '../../src/scripts/consent.ts';

const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
const memory = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };

describe('cookie banner', () => {
  it.each(['Europe/London', 'Europe/Berlin', 'Europe/Dublin', 'Atlantic/Reykjavik', 'Atlantic/Canary', 'Asia/Nicosia'])('shows in %s until the visitor chooses', (zone) => {
    expect(needsBanner(zone, null)).toBe(true);
    expect(needsBanner(zone, 'granted')).toBe(false);
    expect(needsBanner(zone, 'denied')).toBe(false);
  });
  it.each(['Asia/Kolkata', 'America/New_York', 'Europe/Moscow', 'Europe/Istanbul', ''])('does not show in "%s"', (zone) => { expect(needsBanner(zone, null)).toBe(false); });
  it('remembers the choice', () => {
    const store = memory();
    saveChoice(store, 'denied');
    expect(readChoice(store)).toBe('denied');
  });
  it('ignores a stored value it does not know', () => {
    const store = memory();
    store.setItem('lv8-consent', 'maybe');
    expect(readChoice(store)).toBeNull();
  });
  it('survives blocked storage', () => {
    expect(() => saveChoice(blocked, 'granted')).not.toThrow();
    expect(readChoice(blocked)).toBeNull();
  });
});
