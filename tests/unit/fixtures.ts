import { toPage, type Page } from '../../src/lib/page.ts';
import { schemas, type Collection } from '../../src/lib/schema.ts';

// Small valid entries for tests. Each call returns a fresh object, so a test can change it safely.
export const base = () => ({
  title: 'A title', description: 'A description', crumb: 'Crumb', question: 'What is this?',
  h1: { ink: 'Black half', red: 'red half' }, answer: { lead: 'The lead sentence.', rest: 'The rest.' },
  author: 'ishan-sheth', published: '2026-12-22', updated: '2026-12-22', reviewed: true, faqs: [] as { question: string; answer: string }[],
});

export const service = () => ({
  ...base(), timeline: '8 weeks', card: 'One line for the card.', drawing: 'first', sample: 'product', jump: { label: 'See it', to: '#weeks' }, related: [] as string[],
  facts: Array.from({ length: 4 }, (_, i) => ({ value: `Fact ${i}`, label: 'label' })),
  faqs: Array.from({ length: 6 }, (_, i) => ({ question: `Question ${i}?`, answer: 'First sentence. Second sentence.' })),
});

export const article = () => ({ ...base(), summary: 'One line about the guide.', tldr: ['One', 'Two', 'Three'], category: 'ai-engineering', service: 'ai-mvp-build', cover: 'cost' });
export const term = () => ({ ...base(), summary: 'One sentence.', related: [] as string[], service: 'ai-mvp-build' });

/** Builds a page from fixture data, checked against the real content rules. */
export const makePage = (collection: Collection, id: string, data: object, body = ''): Page =>
  toPage(collection, id, schemas[collection].parse(data) as never, body) as Page;
