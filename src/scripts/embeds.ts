// Loads Calendly and the newsletter form only when a visitor reaches for them. Without this script both are plain links.
import { isBooking, type Embed } from '../lib/links.ts';
import { push } from './events.ts';

type Calendly = { initPopupWidget(options: { url: string }): void };
const calendly = () => (window as unknown as { Calendly?: Calendly }).Calendly;
let loading: Promise<Calendly> | undefined;

const loadCalendly = () => (loading ??= new Promise<Calendly>((resolve, reject) => {
  const style = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://assets.calendly.com/assets/external/widget.css' });
  const script = Object.assign(document.createElement('script'), { src: 'https://assets.calendly.com/assets/external/widget.js', async: true });
  script.onload = () => { const c = calendly(); if (c) resolve(c); else reject(new Error('Calendly did not start')); };
  script.onerror = reject;
  setTimeout(reject, 5000);
  document.head.append(style, script);
}));

export function startBooking(): void {
  document.addEventListener('click', async (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[data-calendly]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    // If a blocker stops the widget, follow the link as if this script were not here.
    try { (await loadCalendly()).initPopupWidget({ url: link.href }); } catch { location.href = link.href; }
  });
  window.addEventListener('message', (e) => { if (isBooking(e)) push('booking_scheduled'); });
}

export function startNewsletter(): void {
  const seen = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      const { embed, title } = (target as HTMLElement).dataset, { tag, src, data } = JSON.parse(embed!) as Embed;
      const form = tag === 'iframe'
        ? Object.assign(document.createElement('iframe'), { src, title, className: 'block h-56 w-full border-0' })
        : Object.assign(document.createElement('script'), { src, async: true });
      for (const [name, value] of Object.entries(data)) form.setAttribute(name, value);
      target.append(form);
    }
  }, { rootMargin: '300px' });
  for (const place of document.querySelectorAll('[data-embed]')) seen.observe(place);
}

/**
 * Sends the contact form in the background, then opens our own thank-you page. Formspree offers that redirect only on
 * paid plans; sending in the background works on all of them. When it wants to show something first, such as a check
 * for robots, the form is posted the ordinary way, as it is without JavaScript.
 */
export function startForms(): void {
  document.addEventListener('submit', async (e) => {
    const form = e.target as HTMLFormElement;
    if (!form.matches('[data-contact-form]')) return;
    e.preventDefault();
    push('form_submit', { label: 'contact' });
    const button = form.querySelector('button')!;
    button.disabled = true;
    try {
      const { ok } = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!ok) throw new Error('not accepted');
      location.href = form.dataset.thanks!;
    } catch {
      button.disabled = false;
      form.submit();
    }
  });
}
