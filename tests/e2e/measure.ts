// Measurements that run inside the page. Each returns a list of what is wrong, so a failure names the element.

// Splits an element's text into words and counts the lines each word sits on. More than one means it broke in the middle.
export const brokenWords = (nodes: Element[]) => nodes.flatMap((node) => {
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  const broken: string[] = [];
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    for (const word of text.textContent!.matchAll(/[^\s\u00a0-]+/g)) {
      const range = document.createRange();
      range.setStart(text, word.index);
      range.setEnd(text, word.index + word[0].length);
      if (new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1) broken.push(word[0]);
    }
  }
  return broken;
});

/** Elements that stick out of the window sideways, unless an ancestor cuts them off on purpose, as with the artwork. */
export const spills = () => {
  const width = document.documentElement.clientWidth;
  const cut = (e: Element | null): boolean => e !== null && e !== document.body && (/hidden|clip|auto|scroll/.test(getComputedStyle(e).overflowX) || cut(e.parentElement));
  const out = [...document.body.querySelectorAll('*')].filter((e) => {
    const r = e.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && (r.right > width + 1 || r.left < -1) && e.checkVisibility({ visibilityProperty: true }) && !cut(e.parentElement);
  }).map((e) => `${e.tagName.toLowerCase()} "${(e.textContent ?? '').trim().slice(0, 40)}"`);
  const sideways = document.documentElement.scrollWidth - width;
  return [...(sideways > 0 ? [`the page scrolls sideways by ${sideways}px`] : []), ...out];
};

/** Text wider than the box that holds it, such as a long word in a button. */
export const overflowing = () =>
  [...document.querySelectorAll('main :is(p, h1, h2, h3, li, dt, dd, th, td, a, button, summary, label), header a, footer a')]
    .filter((e) => { const s = getComputedStyle(e); return s.display !== 'inline' && s.visibility === 'visible' && e.clientWidth > 1 && e.scrollWidth > e.clientWidth + 1 && s.overflowX === 'visible'; })
    .map((e) => `${e.tagName.toLowerCase()} "${(e.textContent ?? '').trim().slice(0, 40)}" ${e.scrollWidth}px in ${e.clientWidth}px`);

/** Links and buttons too small to press. Links inside a sentence are exempt, as in WCAG 2.2. */
export const smallTargets = () => {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const inSentence = (e: Element) => {
    if (getComputedStyle(e).display !== 'inline') return false;
    const around = e.closest('p, li, dd, td, blockquote');
    return around !== null && (around.textContent ?? '').trim().length > (e.textContent ?? '').trim().length + 1;
  };
  // A link stretched over its card is as large as the card.
  const area = (e: Element) => (getComputedStyle(e, '::after').position === 'absolute' ? ((e as HTMLElement).offsetParent ?? e) : e).getBoundingClientRect();
  return [...document.querySelectorAll('a[href], button, summary, input:not([type="hidden"]), textarea, select')].filter((e) => {
    const r = e.getBoundingClientRect();
    if (!e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || r.width <= 1 || r.bottom < 0 || inSentence(e)) return false;
    const { width, height } = area(e);
    return height < 43.5 || (coarse && width < 43.5);
  }).map((e) => { const r = area(e); return `${e.tagName.toLowerCase()} "${(e.textContent ?? '').trim().slice(0, 40)}" ${Math.round(r.width)}x${Math.round(r.height)}`; });
};

/** The words a visitor can read, for comparing the page with and without JavaScript. */
export const mainText = () => (document.querySelector('main')!.textContent ?? '').replace(/\s+/g, ' ').trim();

/** Text smaller than 15px. The sample drawings are pictures, so they are exempt. */
export const tiny = () => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), found = new Set<string>();
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    const parent = text.parentElement!;
    if (!text.textContent!.trim() || parent.closest('[data-sample], script, style, noscript') || !parent.checkVisibility({ visibilityProperty: true })) continue;
    const size = parseFloat(getComputedStyle(parent).fontSize);
    if (size < 15) found.add(`${size}px "${text.textContent!.trim().slice(0, 40)}"`);
  }
  return [...found];
};
