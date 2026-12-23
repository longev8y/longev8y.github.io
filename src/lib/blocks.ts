// The sections a page is made of. The same data is drawn as HTML and written into the page's Markdown copy.
import { z } from 'astro/zod';

export const DRAWINGS = ['find', 'first', 'insert', 'team', 'prove', 'build', 'last', 'less', 'one', 'live', 'test', 'limit', 'cost', 'hand'] as const;
export type DrawingName = (typeof DRAWINGS)[number];

export const SAMPLES = ['map', 'prototype', 'results', 'plan', 'product', 'cases', 'rollout', 'note'] as const;
export type SampleName = (typeof SAMPLES)[number];

const text = z.string().trim().min(1);
const id = z.string().regex(/^[a-z0-9-]+$/).optional();
const block = <T extends string, S extends z.ZodRawShape>(type: T, shape: S) => z.object({ type: z.literal(type), id, heading: text, ...shape });
const lead = z.object({ lead: text, text });
const titled = { title: text, text };

export const blockSchema = z.discriminatedUnion('type', [
  block('jobs', { sub: text, items: z.array(z.object({ icon: text, text })).min(1) }),
  block('samples', { sub: text, note: text, items: z.array(z.object({ sample: z.enum(SAMPLES), ...titled })).min(1) }),
  block('keep', { sub: text, items: z.array(z.object({ drawing: z.enum(DRAWINGS), ...titled })).min(1) }),
  block('weeks', {
    sub: text,
    weeks: z.array(z.object({ label: text, from: z.number().int().positive(), to: z.number().int().positive(), ...titled })).min(1),
    // `mark` is the short label on the week line; title and text appear in the box below it.
    stop: z.object({ after: z.number().int().positive(), mark: text, ...titled }).optional(),
  }),
  block('table', { columns: z.array(z.string()).min(2), rows: z.array(z.object({ name: text, cells: z.array(text).min(1), highlight: z.boolean().optional() })).min(1) }),
  block('fit', { need: z.object({ title: text, items: z.array(lead).min(1) }), other: z.object({ title: text, items: z.array(lead).min(1) }) }),
  // `to` is a path without the language, or "booking".
  block('start', { sub: text, panels: z.array(z.object({ title: text, lead: text, text, label: text, to: text })).min(1) }),
  // `eight` draws the large 8 beside the words.
  block('define', { lead: text, text, eight: z.boolean().optional() }),
  block('founders', { text }),
  block('closing', { text }),
  block('services', { sub: text }),
  block('values', { sub: text }),
  // `detail` explains the four steps in full, in order. Their names come from the dictionary.
  block('loop', { sub: text, detail: z.array(z.object({ we: text, you: text, get: text, gate: text })).length(4).optional() }),
  block('guides', { sub: text }),
  block('terms', { sub: text }),
  block('contact', { sub: text }),
]);

export type Block = z.infer<typeof blockSchema>;
export type BlockOf<T extends Block['type']> = Extract<Block, { type: T }>;
