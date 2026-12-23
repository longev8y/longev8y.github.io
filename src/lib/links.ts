// Where buttons lead, and what they do until each service is set up. A visitor never meets a dead end or a TODO.
import { site, type Settings } from '../config/site.ts';
import { pathOf } from './page.ts';
import type { Locale } from './paths.ts';

/** The page type a subscriber or visitor came from. */
export type Source = 'home' | 'service' | 'article' | 'page' | 'linkinbio';

const withParams = (address: string, params: Record<string, string>): string => {
  const relative = address.startsWith('/'), url = new URL(address, 'https://x.invalid');
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  return relative ? url.pathname + url.search + url.hash : url.href;
};

export const withUtm = (address: string, source: Source): string => withParams(address, { utm_source: source });

export const bookingHref = (locale: Locale, settings: Settings = site): string => settings.calendlyUrl ?? pathOf('contact', locale);

/** True only for Calendly's own message that a call was booked. */
export const isBooking = ({ origin, data }: { origin: string; data: unknown }): boolean =>
  origin === 'https://calendly.com' && (data as { event?: string } | null)?.event === 'calendly.event_scheduled';

const newsletterParams = (source: Source, locale: Locale, settings: Settings) => ({
  utm_source: source, utm_campaign: 'newsletter', ...(settings.beehiivLangField && { [settings.beehiivLangField]: locale }),
});

export const subscribeHref = (source: Source, locale: Locale, settings: Settings = site): string =>
  settings.beehiivSubscribeUrl ? withParams(settings.beehiivSubscribeUrl, newsletterParams(source, locale, settings)) : `mailto:${settings.email}?subject=Newsletter`;

export type Embed = { tag: 'script' | 'iframe'; src: string; data: Record<string, string> };

/**
 * The embedded form, read from the code beehiiv gives out, or undefined when a button should be shown instead.
 * Today that code is a script tag; older forms use a frame, which can also be told where a subscriber came from.
 */
export function newsletterEmbed(source: Source, locale: Locale, settings: Settings = site): Embed | undefined {
  const code = settings.beehiivEmbed;
  if (!code) return undefined;
  const [, tag, attributes = ''] = /<(iframe)\b([^>]*)>/i.exec(code) ?? /<(script)\b([^>]*)>/i.exec(code) ?? [];
  const src = /\ssrc="(https:\/\/[^"]+)"/i.exec(attributes)?.[1];
  if (!tag || !src) throw new Error("PUBLIC_BEEHIIV_EMBED is not the code beehiiv gives out. Paste all of it, from \"Get embed code\", between single quotes.");
  if (tag.toLowerCase() === 'iframe') return { tag: 'iframe', src: withParams(src, newsletterParams(source, locale, settings)), data: {} };
  return { tag: 'script', src, data: Object.fromEntries(Array.from(attributes.matchAll(/\s(data-[\w-]+)="([^"]*)"/g), (m) => [m[1]!, m[2]!])) };
}

export const whatsappHref = (settings: Settings = site): string | undefined => settings.whatsapp && `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`;

const effects: [keyof Settings, string, string][] = [
  ['gtmId', 'PUBLIC_GTM_ID', 'no analytics load, and no cookie banner is shown'],
  ['beehiivEmbed', 'PUBLIC_BEEHIIV_EMBED', 'a subscribe button is shown in place of the form'],
  ['beehiivSubscribeUrl', 'PUBLIC_BEEHIIV_SUBSCRIBE_URL', `the subscribe button opens an email to ${site.email}`],
  ['formspreeId', 'PUBLIC_FORMSPREE_ID', 'the contact form becomes an email button'],
  ['calendlyUrl', 'PUBLIC_CALENDLY_URL', '"Book a call" goes to the contact page'],
  ['whatsapp', 'PUBLIC_WHATSAPP_NUMBER', 'the WhatsApp link is left out'],
];

export const unsetSettings = (settings: Settings): { name: string; effect: string }[] =>
  effects.filter(([key]) => !settings[key]).map(([, name, effect]) => ({ name, effect }));
