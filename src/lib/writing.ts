// The writing rules that can be checked by machine. See the design document, "Writing".
import { toMarkdown } from './markdown.ts';
import type { Page } from './page.ts';

const BANNED = /\b(seamless(?:ly)?|robust(?:ly|ness)?|cutting[- ]edge|leverag(?:e|es|ed|ing)|unlock(?:s|ed|ing)?|empower(?:s|ed|ing|ment)?|transform(?:s|ed|ing|ation|ations|ative)?|solutions?|journeys?|production[- ]ready)\b/gi;

export const wordCount = (markdown: string): number =>
  markdown
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/\]\([^)]*\)/g, ']')
    .match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’.,&-][\p{L}\p{M}\p{N}]+)*/gu)?.length ?? 0;

/** The brand is always written LONGEV8Y. Web and email addresses keep their own spelling. */
export const brandProblems = (text: string): string[] =>
  [...new Set(Array.from(text.matchAll(/(?<![\w/@.])longev8y(?!@|\.\w)/gi), (m) => m[0]))].filter((w) => w !== 'LONGEV8Y').map((w) => `write LONGEV8Y, not ${w}`);

function minimumWords(page: Page): number {
  if (page.kind === 'service') return 1000;
  if (page.kind === 'article') return 1200;
  if (page.kind === 'term') return 250;
  return { process: 900, about: 600 }[page.key] ?? 0;
}

const sentences = (text: string) => text.match(/[.!?।]+(?=\s|$)/g)?.length ?? 0;

/** Everything wrong with a page's writing, in words an editor can act on. Empty when it is fine. */
export function writingProblems(page: Page, all: Page[]): string[] {
  if (page.data.draft) return [];
  const problems: string[] = [];
  const markdown = toMarkdown(page, all);
  if (page.locale === 'en') {
    const words = wordCount(markdown), min = minimumWords(page);
    if (words < min) problems.push(`${words} words, needs ${min}`);
    problems.push(...new Set(Array.from(markdown.matchAll(BANNED), (m) => `banned word: ${m[0]}`)));
  }
  problems.push(...brandProblems(JSON.stringify(page.data) + page.body));
  problems.push(...page.data.faqs.filter((f) => sentences(f.answer) < 2).map((f) => `one-sentence answer: ${f.question}`));
  if (/TODO/.test(JSON.stringify(page.data)) || markdown.includes('TODO')) problems.push('TODO in the content');
  return problems;
}
