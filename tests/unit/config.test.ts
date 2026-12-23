import { describe, expect, it } from 'vitest';
import { readSettings, site } from '../../src/config/site.ts';

describe('settings', () => {
  it('treats a blank value as unset', () => {
    expect(readSettings({ PUBLIC_GTM_ID: '  ' }).gtmId).toBeUndefined();
  });
  it('trims a value that is set', () => {
    expect(readSettings({ PUBLIC_CALENDLY_URL: ' https://calendly.com/x ' }).calendlyUrl).toBe('https://calendly.com/x');
  });
  it.each([['PUBLIC_CALENDLY_URL', 'calendly.com/longev8y/intro'], ['PUBLIC_BEEHIIV_SUBSCRIBE_URL', 'news.longev8y.com/subscribe'], ['PUBLIC_FORMSPREE_ID', 'https://formspree.io/f/abc']])('stops the build when %s is %s', (name, value) => {
    expect(() => readSettings({ [name]: value })).toThrow(name);
  });
  it('has the site address without a trailing slash, so paths can be joined to it', () => {
    expect(site.url).toBe('https://longev8y.com');
  });
});
