import { describe, expect, it } from 'vitest';
import { readSettings } from '../../src/config/site.ts';
import { bookingHref, isBooking, newsletterEmbed, subscribeHref, unsetSettings, whatsappHref, withUtm } from '../../src/lib/links.ts';

const nothing = readSettings({});
const set = (env: Record<string, string>) => readSettings(env);

describe('booking', () => {
  it('goes to the contact page, in the page language, until Calendly is set', () => {
    expect([bookingHref('en', nothing), bookingHref('hi', nothing)]).toEqual(['/contact/', '/hi/contact/']);
  });
  it('goes to Calendly once it is set', () => { expect(bookingHref('hi', set({ PUBLIC_CALENDLY_URL: 'https://calendly.com/a/b' }))).toBe('https://calendly.com/a/b'); });
  it.each([
    ['https://calendly.com', { event: 'calendly.event_scheduled' }, true], ['https://calendly.com', { event: 'calendly.date_and_time_selected' }, false],
    ['https://calendly.com.evil.example', { event: 'calendly.event_scheduled' }, false], ['https://calendly.com', 'text', false], ['https://calendly.com', null, false],
  ])('a message from %s saying %j counts as a booking: %s', (origin, data, want) => { expect(isBooking({ origin, data })).toBe(want); });
});

describe('newsletter', () => {
  it('opens an email until a subscribe page is set', () => { expect(subscribeHref('home', 'en', nothing)).toBe('mailto:longev8y@gmail.com?subject=Newsletter'); });
  it('says where the subscriber came from, keeping what is already in the address', () => {
    expect(subscribeHref('article', 'hi', set({ PUBLIC_BEEHIIV_SUBSCRIBE_URL: 'https://n.example/subscribe?ref=x' }))).toBe('https://n.example/subscribe?ref=x&utm_source=article&utm_campaign=newsletter');
  });
  it('passes the language only when beehiiv has a field for it', () => {
    expect(subscribeHref('home', 'gu', set({ PUBLIC_BEEHIIV_SUBSCRIBE_URL: 'https://n.example/', PUBLIC_BEEHIIV_LANG_FIELD: 'language' }))).toBe('https://n.example/?utm_source=home&utm_campaign=newsletter&language=gu');
  });
  it('shows the form only when its code is set', () => { expect(newsletterEmbed('home', 'en', set({ PUBLIC_BEEHIIV_SUBSCRIBE_URL: 'https://n.example/' }))).toBeUndefined(); });
  it('understands the script tag beehiiv gives out', () => {
    const code = '<script async src="https://subscribe-forms.beehiiv.com/v3/loader.js" data-beehiiv-form="1234-abcd"></script>';
    expect(newsletterEmbed('home', 'en', set({ PUBLIC_BEEHIIV_EMBED: code }))).toEqual({ tag: 'script', src: 'https://subscribe-forms.beehiiv.com/v3/loader.js', data: { 'data-beehiiv-form': '1234-abcd' } });
  });
  it('understands its older frame, and tells the form where the subscriber came from', () => {
    const code = '<script async src="https://subscribe-forms.beehiiv.com/embed.js"></script><iframe src="https://subscribe-forms.beehiiv.com/x" class="beehiiv-embed"></iframe>';
    expect(newsletterEmbed('home', 'hi', set({ PUBLIC_BEEHIIV_EMBED: code, PUBLIC_BEEHIIV_LANG_FIELD: 'language' }))).toEqual({ tag: 'iframe', src: 'https://subscribe-forms.beehiiv.com/x?utm_source=home&utm_campaign=newsletter&language=hi', data: {} });
  });
  it.each(['https://subscribe-forms.beehiiv.com/v3/loader.js', '1234-abcd', '<script src="http://subscribe-forms.beehiiv.com/x.js"></script>'])('stops the build when it is given something else: %s', (code) => {
    expect(() => newsletterEmbed('home', 'en', set({ PUBLIC_BEEHIIV_EMBED: code }))).toThrow('PUBLIC_BEEHIIV_EMBED');
  });
});

describe('other links', () => {
  it('tags links to our own pages', () => { expect(withUtm('/services/', 'linkinbio')).toBe('/services/?utm_source=linkinbio'); });
  it('keeps the anchor at the end', () => { expect(withUtm('/services/#map', 'linkinbio')).toBe('/services/?utm_source=linkinbio#map'); });
  it('builds a WhatsApp link from digits, or none', () => {
    expect(whatsappHref(set({ PUBLIC_WHATSAPP_NUMBER: '+91 12345 67890' }))).toBe('https://wa.me/911234567890');
    expect(whatsappHref(nothing)).toBeUndefined();
  });
});

describe('the list printed after a build', () => {
  it('names each blank setting and what visitors get instead', () => {
    expect(unsetSettings(nothing).map((s) => s.name)).toEqual(['PUBLIC_GTM_ID', 'PUBLIC_BEEHIIV_EMBED', 'PUBLIC_BEEHIIV_SUBSCRIBE_URL', 'PUBLIC_FORMSPREE_ID', 'PUBLIC_CALENDLY_URL', 'PUBLIC_WHATSAPP_NUMBER']);
    expect(unsetSettings(nothing).every((s) => s.effect.length > 10)).toBe(true);
  });
  it('is empty when everything is set', () => {
    expect(unsetSettings(set({ PUBLIC_GTM_ID: 'a', PUBLIC_BEEHIIV_EMBED: 'a', PUBLIC_BEEHIIV_SUBSCRIBE_URL: 'https://a.example/', PUBLIC_FORMSPREE_ID: 'a', PUBLIC_CALENDLY_URL: 'https://a.example/', PUBLIC_WHATSAPP_NUMBER: '1' }))).toEqual([]);
  });
});
