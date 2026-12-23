import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { toMarkdown } from '../../src/lib/markdown.ts';
import type { Page } from '../../src/lib/page.ts';
import type { Collection } from '../../src/lib/schema.ts';
import { LOCALES } from '../../src/lib/paths.ts';
import { brandProblems, wordCount, writingProblems } from '../../src/lib/writing.ts';
import { article, base, makePage, service, term } from './fixtures.ts';

const page = makePage;
/** Pads the page's lead until its Markdown copy has exactly `words` words. */
const sized = (words: number, make: (lead: string) => Page) => {
  const short = wordCount(toMarkdown(make('Lead.'), []));
  return make(`Lead.${' word'.repeat(words - short)}`);
};
const withLead = (data: () => object, collection: Collection, id: string) => (lead: string) => page(collection, id, { ...data(), answer: { lead } });

describe('word count', () => {
  it.each([
    ['One two three.', 3], ["Don't split Scale-up or 2.1", 5], ['| a | b |\n| --- | --- |', 2], ['[Book a call](https://longev8y.com/contact/)', 3],
    ['---\ntitle: not counted\n---\n\n# Counted heading', 2], ['**Bold** and `code`', 3],
  ])('counts %j as %i', (md, want) => { expect(wordCount(md)).toBe(want); });
});

describe('writing rules', () => {
  it.each([
    ['services', 'en/ai-mvp-build', service, 1000], ['articles', 'en/cost', article, 1200], ['pages', 'en/process', base, 900],
    ['pages', 'en/about', base, 600], ['glossary', 'en/evals', term, 250],
  ] as const)('asks %s (%s) for enough words', (collection, id, data, min) => {
    const make = withLead(data, collection, id);
    expect(writingProblems(sized(min - 1, make), [])).toEqual([`${min - 1} words, needs ${min}`]);
    expect(writingProblems(sized(min, make), [])).toEqual([]);
  });

  it.each(['Seamlessly', 'ROBUST', 'cutting-edge', 'leveraging', 'unlocks', 'empowered', 'transformation', 'solutions', 'journey', 'production-ready'])('refuses the word %s', (word) => {
    expect(writingProblems(page('pages', 'en/contact', { ...base(), answer: { lead: `A ${word} thing.` } }), [])).toEqual([`banned word: ${word}`]);
  });
  it('allows "transformer", the name of a model design', () => {
    expect(writingProblems(page('pages', 'en/contact', { ...base(), answer: { lead: 'A transformer reads text.' } }), [])).toEqual([]);
  });

  it.each([['en', 'Eight weeks.'], ['hi', 'आठ हफ़्ते।'], ['gu', 'આઠ અઠવાડિયાં.']])('refuses a one-sentence answer in %s', (locale, answer) => {
    expect(writingProblems(page('pages', `${locale}/contact`, { ...base(), faqs: [{ question: 'How long?', answer }] }), [])).toEqual(['one-sentence answer: How long?']);
  });
  it('accepts two sentences, including ones that end in a danda', () => {
    expect(writingProblems(page('pages', 'hi/contact', { ...base(), faqs: [{ question: 'कब?', answer: 'आठ हफ़्ते। फिर लॉन्च।' }] }), [])).toEqual([]);
  });

  it('does not judge length or English words on Hindi and Gujarati pages', () => {
    expect(writingProblems(page('pages', 'gu/about', { ...base(), answer: { lead: 'robust' } }), [])).toEqual([]);
  });
  it('wants the brand in capitals, in every language, but leaves web and email addresses alone', () => {
    expect(brandProblems('The Longev8y Loop and longev8y.')).toEqual(['write LONGEV8Y, not Longev8y', 'write LONGEV8Y, not longev8y']);
    expect(brandProblems('LONGEV8Y, longev8y.com, https://x.com/longev8y, longev8y@gmail.com')).toEqual([]);
  });
  it.each(LOCALES)('writes the brand in capitals on every button and label: %s', (locale) => {
    expect(brandProblems(readFileSync(`src/i18n/${locale}.json`, 'utf8'))).toEqual([]);
  });
  it('refuses TODO text anywhere in the content', () => {
    expect(writingProblems(page('pages', 'en/contact', { ...base(), description: 'TODO write this' }), [])).toEqual(['TODO in the content']);
  });
  it('leaves placeholders alone', () => {
    expect(writingProblems(page('pages', 'en/about', { ...base(), draft: true, description: 'TODO' }), [])).toEqual([]);
  });
});
