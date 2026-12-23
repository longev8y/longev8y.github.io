// Holds every real page to the rules. A failure here names the page and what to fix.
import { describe, expect, it } from 'vitest';
import { readPages } from '../../src/lib/read-pages.ts';
import { lengthOk } from '../../src/lib/seo.ts';
import { writingProblems } from '../../src/lib/writing.ts';

const pages = readPages();
const finished = pages.filter((p) => !p.data.draft);

describe('site content', () => {
  it.each(pages.map((p) => [p.path, p] as const))('%s follows the writing rules', (_, page) => { expect(writingProblems(page, pages)).toEqual([]); });
  it.each(pages.map((p) => [p.path, p] as const))('%s has a title and description of the right length', (_, { data, locale }) => {
    expect({ title: data.title, ok: lengthOk(data.title, 'title', locale) }).toEqual({ title: data.title, ok: true });
    expect({ description: data.description, ok: lengthOk(data.description, 'description', locale) }).toEqual({ description: data.description, ok: true });
  });
  it('every page named as related, and every service named, exists', () => {
    const keys = new Set(pages.map((p) => p.key));
    const named = pages.flatMap((p) => [...('related' in p.data ? p.data.related : []), ...('service' in p.data ? [`services/${p.data.service}`] : [])].map((key) => `${p.key} -> ${key}`));
    expect(named.length).toBeGreaterThan(10);
    expect(named.filter((n) => !keys.has(n.split(' -> ')[1]!))).toEqual([]);
  });
  it.each(['title', 'description'] as const)('no two finished pages share a %s', (field) => {
    const values = finished.map((p) => p.data[field]);
    expect(values.filter((v, i) => values.indexOf(v) !== i)).toEqual([]);
  });
});
