// The editor (Pages CMS) must know every field the site uses, with the same choices, or an editor could not fill it in.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { blockSchema, DRAWINGS, SAMPLES } from '../../src/lib/blocks.ts';
import { readPages } from '../../src/lib/read-pages.ts';
import { CATEGORIES, schemas, type Collection } from '../../src/lib/schema.ts';

type Field = { name: string; type?: string; component?: string; required?: boolean; list?: unknown; fields?: Field[]; blocks?: Field[]; blockKey?: string; options?: { values?: (string | { value: string })[] } };
type Config = { settings: { content: { merge: boolean } }; components: Record<string, Field>; content: (Field & { path: string; fields: Field[] })[] };
type Shape = Record<string, { safeParse(value: unknown): { success: boolean } }>;

const config = parse(readFileSync('.pages.yml', 'utf8')) as Config;
const full = (field: Field): Field => (field.component ? { ...config.components[field.component]!, ...field } : field);
const entry = (name: Collection) => config.content.find((c) => c.name === name)!;
const field = (name: Collection, key: string) => full(entry(name).fields.find((f) => f.name === key)!);
const values = (f: Field) => f.options!.values!.map((v) => (typeof v === 'string' ? v : v.value));
/** Fields the site requires must be required in the editor as well, and the other way round. Switches always have a value. */
const same = (fields: Field[], shape: Shape) => {
  const editor = Object.fromEntries(fields.map(full).filter((f) => f.type !== 'boolean').map((f) => [f.name, f.required ?? false]));
  const site = Object.fromEntries(Object.entries(shape).filter(([key]) => fields.every((f) => f.name !== key || full(f).type !== 'boolean')).map(([key, s]) => [key, !s.safeParse(undefined).success]));
  expect(editor).toEqual(site);
};

describe('the editor', () => {
  it('leaves fields it does not know alone when it saves', () => { expect(config.settings.content.merge).toBe(true); });

  it.each(Object.keys(schemas) as Collection[])('has every field of %s, and asks for the same ones', (name) => {
    expect(entry(name)).toMatchObject({ type: 'collection', path: `src/content/${name}` });
    same(entry(name).fields.filter((f) => f.name !== 'body'), schemas[name].shape as unknown as Shape);
  });

  it('knows every kind of section, with every field', () => {
    const blocks = field('pages', 'blocks');
    expect(blocks).toMatchObject({ type: 'block', blockKey: 'type', list: expect.anything() });
    const known = Object.fromEntries(blocks.blocks!.map((b) => [b.name, full(b).fields!]));
    const kinds = Object.fromEntries(blockSchema.options.map((o) => [o.shape.type.value, o.shape as unknown as Shape]));
    expect(Object.keys(known).sort()).toEqual(Object.keys(kinds).sort());
    for (const [kind, { type: _, ...shape }] of Object.entries(kinds)) same(known[kind]!, shape);
  });

  it('offers the same choices as the site', () => {
    const ids = (kind: string) => [...new Set(readPages().filter((p) => p.kind === kind).map((p) => p.id))].sort();
    expect(values(field('articles', 'category'))).toEqual([...CATEGORIES]);
    expect(values(field('services', 'drawing'))).toEqual([...DRAWINGS]);
    expect(values(field('services', 'sample'))).toEqual([...SAMPLES]);
    expect(values(field('articles', 'service')).sort()).toEqual(ids('service'));
    expect(values(field('articles', 'author'))).toEqual(['ishan-sheth', 'bhumika-sheth']);
    expect(values(field('articles', 'cover'))).toEqual(['cost', 'time', 'team']);
    expect(values(field('pages', 'view'))).toEqual(['blocks', 'home', 'links', 'search', 'category', 'author', 'cases']);
  });
});
