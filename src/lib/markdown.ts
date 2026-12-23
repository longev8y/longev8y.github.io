// The Markdown copy of a page, written from the same data the page is drawn from, so the two always match.
import { stringify } from 'yaml';
import { people, type PersonId } from '../config/people.ts';
import { fullAddress, site } from '../config/site.ts';
import { t } from '../i18n/index.ts';
import type { Block } from './blocks.ts';
import { headline, pathOf, type Page, type PageOf } from './page.ts';
import type { Locale } from './paths.ts';
import { CATEGORIES } from './schema.ts';

export const LOOP_STEPS = ['discover', 'prove', 'build', 'evolve'] as const;
export const VALUES = ['longevity', 'sustainability', 'value'] as const;

const day = (date: Date) => date.toISOString().slice(0, 10);
const cell = (text: string) => text.replaceAll('|', '\\|').replace(/\s*\n\s*/g, ' ');
const list = (items: string[]) => items.map((i) => `- ${i}`).join('\n');
const table = (columns: string[], rows: string[][]) =>
  [columns, columns.map(() => '---'), ...rows].map((r) => `| ${r.map(cell).join(' | ')} |`).join('\n');
const urlOf = (key: string, locale: Locale) => site.url + pathOf(key.replace(/\/$/, '') || 'home', locale);
/** "With a founder" + "." but "No job yet." stays as it is. */
const sentence = (text: string) => (/[.!?।]$/.test(text) ? text : `${text}.`);

/** Pages of one kind in one language: guides newest first, everything else in its set order. */
export const inLanguage = <K extends Page['kind']>(all: Page[], kind: K, locale: Locale): PageOf<K>[] =>
  (all.filter((p) => p.kind === kind && p.locale === locale) as PageOf<K>[])
    .sort((a, b) => (kind === 'article' ? +b.data.published - +a.data.published : 0) || a.data.order - b.data.order || a.key.localeCompare(b.key, 'en'));

/** Case studies that take the place of the samples on the home page, once there are any. */
export const studiesOn = (page: Page, all: Page[]): PageOf<'caseStudy'>[] => (page.key === 'home' ? inLanguage(all, 'caseStudy', page.locale) : []);
const studyList = (studies: PageOf<'caseStudy'>[]) => list(studies.map((s) => `[${headline(s)}](${s.url}): ${s.data.answer.lead}`));

/** The guides a list page shows: one topic's, one author's, or all of them. Empty for other pages. */
export function guidesOn(page: Page, all: Page[]): PageOf<'article'>[] {
  if (page.kind !== 'page') return [];
  const guides = inLanguage(all, 'article', page.locale), topic = CATEGORIES.find((c) => page.key.endsWith(`/${c}`));
  if (page.data.view === 'author') return guides.filter((g) => g.data.author === page.data.author);
  return page.data.view === 'category' ? guides.filter((g) => !topic || g.data.category === topic) : [];
}

/** Questions sit before the first of these sections, or at the end. A page that opens with one keeps it on top. */
const afterQuestions = new Set<Block['type']>(['guides', 'contact', 'closing']);
export function splitAtQuestions(blocks: Block[]): [Block[], Block[]] {
  const at = blocks.findIndex((b, i) => i > 0 && afterQuestions.has(b.type));
  return at < 0 ? [blocks, []] : [blocks.slice(0, at), blocks.slice(at)];
}

type Step = NonNullable<Extract<Block, { type: 'loop' }>['detail']>[number];
/** The four parts of one step, with their names. The page and its Markdown copy both use this. */
export const loopParts = (step: Step, name: (typeof LOOP_STEPS)[number], locale: Locale) => [
  { label: t(locale, 'loop.we'), text: step.we },
  { label: t(locale, 'loop.you'), text: step.you },
  { label: t(locale, 'loop.get'), text: step.get },
  { label: t(locale, `loop.${name}.gateLabel`), text: step.gate },
];

const person = (id: PersonId, locale: Locale) =>
  `[${people[id].name}](${people[id].linkedin}): ${t(locale, people[id].roleKey)}, ${people[id].years} ${t(locale, 'founder.years')}`;

function section(block: Block, locale: Locale, all: Page[]): string {
  const parts: string[] = [`## ${block.heading}`];
  if ('sub' in block) parts.push(block.sub);
  switch (block.type) {
    case 'jobs': parts.push(list(block.items.map((i) => i.text))); break;
    // The figures inside sample drawings are invented, so only the words around them are copied.
    case 'samples': case 'keep': parts.push(...block.items.map((i) => `### ${i.title}\n\n${i.text}`)); break;
    case 'weeks':
      parts.push(block.weeks.map((w, i) => `${i + 1}. **${w.label}, ${w.title}:** ${w.text}`).join('\n'));
      if (block.stop) parts.push(`**${sentence(block.stop.title)}** ${block.stop.text}`);
      break;
    case 'table': parts.push(table(block.columns, block.rows.map((r) => [r.name, ...r.cells]))); break;
    case 'fit':
      for (const half of [block.need, block.other]) parts.push(`### ${half.title}`, list(half.items.map((i) => `**${i.lead}** ${i.text}`)));
      break;
    case 'start':
      parts.push(...block.panels.map((p) => `### ${p.title}\n\n**${sentence(p.lead)}** ${p.text} [${p.label}](${urlOf(p.to === 'booking' ? 'contact' : p.to, locale)})`));
      break;
    case 'define': parts.push(`**${block.lead}** ${block.text}`); break;
    case 'founders': parts.push(block.text, list((Object.keys(people) as PersonId[]).map((id) => person(id, locale)))); break;
    case 'closing': parts.push(`${block.text} [${t(locale, 'cta.book')}](${urlOf('contact', locale)})`); break;
    case 'values': parts.push(...VALUES.map((v) => `### ${t(locale, `values.${v}.title`)}\n\n${t(locale, `values.${v}.text`)}`)); break;
    case 'loop':
      if (block.detail) parts.push(...LOOP_STEPS.map((s, i) => `### ${i + 1}. ${t(locale, `loop.${s}.title`)}\n\n${t(locale, `loop.${s}.text`)}\n\n${list(loopParts(block.detail![i]!, s, locale).map((p) => `**${p.label}:** ${p.text}`))}`));
      else parts.push(LOOP_STEPS.map((s, i) => `${i + 1}. **${t(locale, `loop.${s}.title`)}:** ${t(locale, `loop.${s}.text`)} ${t(locale, `loop.${s}.gateLabel`)} ${t(locale, `loop.${s}.gate`)}`).join('\n'));
      break;
    case 'services': parts.push(list(inLanguage(all, 'service', locale).map((p) => `[${p.data.crumb}](${p.url}), ${p.data.timeline}: ${p.data.card}`))); break;
    case 'guides': parts.push(list(inLanguage(all, 'article', locale).map((p) => `[${headline(p)}](${p.url}): ${p.data.summary}`))); break;
    case 'terms': parts.push(list(inLanguage(all, 'term', locale).map((p) => `[${p.data.crumb}](${p.url}): ${p.data.summary}`))); break;
    case 'contact': parts.push(list([site.email, fullAddress(site)])); break;
  }
  return parts.filter(Boolean).join('\n\n');
}

const related = (keys: string[], locale: Locale, all: Page[]): string[] => {
  const pages = keys.map((k) => all.find((p) => p.key === k && p.locale === locale)).filter((p) => p !== undefined);
  return pages.length ? [`## ${t(locale, 'related.title')}`, list(pages.map((p) => `[${headline(p)}](${p.url})`))] : [];
};

export function toMarkdown(page: Page, all: Page[]): string {
  const { data, locale } = page;
  const front = stringify({
    title: data.title, description: data.description, author: people[data.author].name,
    published: day(data.published), updated: day(data.updated), language: locale, canonical: page.url,
  }, { lineWidth: 0 });
  const [before, after] = splitAtQuestions(data.blocks);
  const parts: string[] = [`# ${headline(page)}`, [`**${data.answer.lead}**`, data.answer.rest].filter(Boolean).join(' ')];

  if (page.kind === 'article') parts.push(`## ${t(locale, 'article.tldr')}`, list(page.data.tldr));
  if (page.kind === 'caseStudy') {
    const { problem, approach, stack, result } = page.data;
    parts.push(`## ${t(locale, 'case.problem')}`, problem, `## ${t(locale, 'case.approach')}`, approach, list(stack), `## ${t(locale, 'case.result')}`, result);
  }
  if (page.kind === 'page' && page.data.view === 'cases') parts.push(studyList(inLanguage(all, 'caseStudy', locale)));
  if ('facts' in data && data.facts) parts.push(list(data.facts.map((f) => `**${f.value}:** ${f.label}`)));
  if (page.kind === 'page' && page.data.view === 'author') parts.push(person(data.author, locale));
  const guides = guidesOn(page, all);
  if (guides.length) parts.push(`## ${t(locale, 'nav.guides')}`, list(guides.map((g) => `[${headline(g)}](${g.url}): ${g.data.summary}`)));
  const studies = studiesOn(page, all);
  const written = (b: Block) => (b.type === 'samples' && studies.length ? [`## ${t(locale, 'case.heading')}`, studyList(studies)].join('\n\n') : section(b, locale, all));
  parts.push(...before.map(written), page.body.replace(/<!--[\s\S]*?-->/g, '').trim());
  if (page.kind === 'term' && page.data.source) parts.push(`${t(locale, 'term.source')}: [${page.data.source.label}](${page.data.source.url})`);
  if (data.faqs.length) parts.push(`## ${t(locale, 'faq.title')}`, ...data.faqs.map((f) => `### ${f.question}\n\n${f.answer}`));
  if (page.kind === 'service' || page.kind === 'term') parts.push(...related([...page.data.related, ...(page.kind === 'term' ? [`services/${page.data.service}`] : [])], locale, all));
  if (page.kind === 'article') parts.push(...related([`services/${page.data.service}`], locale, all));
  parts.push(...after.map((b) => section(b, locale, all)));

  return `---\n${front}---\n\n${parts.filter(Boolean).join('\n\n')}\n`;
}
