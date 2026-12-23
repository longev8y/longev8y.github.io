// Tells Google Tag Manager what visitors do. Mark a link with data-event (and data-label) and its clicks are reported.
export type EventName = 'cta_click' | 'form_submit' | 'booking_scheduled' | 'language_switch' | 'link_in_bio_click' | 'newsletter_signup_click';

type Holder = { dataLayer?: unknown[] };

export function push(event: EventName, params: Record<string, string> = {}, win: Holder = window as unknown as Holder): void {
  (win.dataLayer ??= []).push({ event, ...params });
}

/** What a click means, whichever part of the marked element was hit. */
export function eventFrom(target: Element | null): { event: EventName; label?: string } | null {
  const marked = target?.closest<HTMLElement>('[data-event]');
  if (!marked) return null;
  const { event, label } = marked.dataset;
  return { event: event as EventName, ...(label && { label }) };
}

export function trackClicks(doc: Document): void {
  doc.addEventListener('click', (e) => {
    const found = eventFrom(e.target as Element | null);
    if (found) push(found.event, found.label ? { label: found.label } : {});
  }, { capture: true });
}
