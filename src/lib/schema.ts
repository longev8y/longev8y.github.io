// What every content entry must contain. The build fails when a required field is missing.
import { z } from 'astro/zod';
import { blockSchema, DRAWINGS, SAMPLES } from './blocks.ts';

const text = z.string().trim().min(1);
const faqs = z.array(z.object({ question: text, answer: text }));
const facts = z.array(z.object({ value: text, label: text }));

const common = {
  title: text,
  description: text,
  /** Short name for breadcrumbs, menus and cards. */
  crumb: text,
  /** The question this page answers, for the page inventory. */
  question: text,
  /** Two-tone headline: near-black half, then the red half on its own line. */
  h1: z.object({ ink: text, red: text.optional() }),
  /** Two or three sentences that answer the question. The lead is shown in bold. */
  answer: z.object({ lead: text, rest: text.optional() }),
  author: z.enum(['ishan-sheth', 'bhumika-sheth']),
  published: z.coerce.date(),
  updated: z.coerce.date(),
  /** false until a fluent speaker has checked a translation. */
  reviewed: z.boolean(),
  /** true only for unfinished placeholders; the site check refuses to pass while one exists. */
  draft: z.boolean().default(false),
  /** Place in lists: lowest first. Guides go by date first. */
  order: z.number().int().default(100),
  blocks: z.array(blockSchema).default([]),
};

/** A page may have no questions. A service needs six to eight. */
const questions = { faqs: faqs.default([]) };

const entry = <S extends z.ZodRawShape>(shape: S) =>
  z.object({ ...common, ...shape }).refine((d) => (d as { updated: Date }).updated >= (d as { published: Date }).published, {
    path: ['updated'], message: 'updated is earlier than published',
  });

export const CATEGORIES = ['ai-product-strategy', 'ai-engineering'] as const;

export const schemas = {
  pages: entry({
    ...questions,
    view: z.enum(['home', 'blocks', 'links', 'search', 'category', 'author', 'cases']).default('blocks'),
    facts: facts.optional(),
    noindex: z.boolean().default(false),
  }),
  services: entry({
    timeline: text,
    /** One line for the service card. */
    card: text,
    drawing: z.enum(DRAWINGS),
    sample: z.enum(SAMPLES),
    /** The second link in the hero, to a place further down the page. */
    jump: z.object({ label: text, to: z.string().startsWith('#') }),
    facts: facts.length(4),
    /** Keys of related guides, terms and case studies, such as "blog/ai-mvp-cost-factors". */
    related: z.array(text),
    faqs: faqs.min(6).max(8),
  }),
  articles: entry({
    ...questions,
    /** One sentence for cards and llms.txt. */
    summary: text,
    tldr: z.array(text).min(3).max(5),
    category: z.enum(CATEGORIES),
    service: text,
    cover: z.enum(['cost', 'time', 'team']),
  }),
  glossary: entry({
    ...questions,
    /** The definition in one sentence, for lists and structured data. */
    summary: text,
    related: z.array(text),
    service: text,
    /** Where to read more, outside this site. */
    source: z.object({ label: text, url: z.url() }).optional(),
  }).refine((d) => d.blocks.every((b) => b.type === 'define'), { path: ['blocks'], message: 'a glossary page draws only "define" sections' }),
  caseStudies: entry({ ...questions, client: text, problem: text, approach: text, stack: z.array(text).min(1), result: text }),
};

export type Collection = keyof typeof schemas;
export type EntryData<C extends Collection> = z.infer<(typeof schemas)[C]>;
