import { describe, expect, it } from 'vitest';
import { schemas } from '../../src/lib/schema.ts';
import { base, service, term } from './fixtures.ts';

const problems = (collection: keyof typeof schemas, data: unknown) =>
  schemas[collection].safeParse(data).error?.issues.map((i) => i.path.join('.')) ?? [];

describe('content rules', () => {
  it('accepts a complete service without a price', () => { expect(problems('services', service())).toEqual([]); });
  it('rejects a service without a timeline', () => {
    const { timeline: _, ...rest } = service();
    expect(problems('services', rest)).toEqual(['timeline']);
  });
  it('rejects a service with fewer than six questions', () => {
    expect(problems('services', { ...service(), faqs: service().faqs.slice(1) })).toEqual(['faqs']);
  });
  it.each(['title', 'description', 'author', 'published', 'updated'] as const)('rejects an entry without %s', (field) => {
    const data: Record<string, unknown> = base();
    delete data[field];
    expect(problems('pages', data)).toEqual([field]);
  });
  it('lets a page have no questions, but not a service', () => {
    const { faqs: _, ...page } = base(), { faqs: __, ...rest } = service();
    expect([problems('pages', page), problems('services', rest)]).toEqual([[], ['faqs']]);
  });
  it('rejects an update date before the publication date', () => {
    expect(problems('pages', { ...base(), updated: '2026-12-21' })).toEqual(['updated']);
  });
  it('rejects an unknown block type', () => {
    expect(problems('pages', { ...base(), blocks: [{ type: 'carousel', heading: 'x' }] })).toEqual(['blocks.0.type']);
  });
  it('lets a glossary term have only the kind of section its page draws', () => {
    const define = { type: 'define', heading: 'x', lead: 'y', text: 'z' };
    expect([problems('glossary', { ...term(), blocks: [define] }), problems('glossary', { ...term(), blocks: [define, { type: 'closing', heading: 'x', text: 'y' }] })]).toEqual([[], ['blocks']]);
  });
  it('accepts a block with an anchor id', () => {
    expect(problems('pages', { ...base(), blocks: [{ type: 'closing', id: 'end', heading: 'x', text: 'y' }] })).toEqual([]);
  });
});
