// A made-up case study, used only to test the hidden template. It must never be copied into src/content.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { stringify } from 'yaml';

const texts = {
  en: { client: 'Example Client', ink: 'Example case study:', red: 'forms read in seconds.' },
  hi: { client: 'नमूना क्लाइंट', ink: 'नमूना केस स्टडी:', red: 'सेकंडों में पढ़े फ़ॉर्म।' },
  gu: { client: 'નમૂના ક્લાયન્ટ', ink: 'નમૂના કેસ સ્ટડી:', red: 'સેકંડોમાં વંચાયાં ફોર્મ.' },
};

/** Copies the site's content into a folder, leaving out any real case studies, so tests don't depend on them. */
export function contentWithoutCaseStudies(folder: string): string {
  rmSync(folder, { recursive: true, force: true });
  cpSync(process.env.CONTENT_DIR ?? 'src/content', folder, { recursive: true });
  rmSync(join(folder, 'caseStudies'), { recursive: true, force: true });
  return folder;
}

/** Adds a section below the text of one guide, which the real guides don't have, to test that it is drawn. */
export function addSectionToGuide(folder: string): void {
  const file = join(folder, 'articles/en/ai-mvp-cost-factors.md');
  writeFileSync(file, readFileSync(file, 'utf8').replace('\nauthor:', '\nblocks:\n  - { type: define, heading: An added section, lead: Its first line., text: The rest of it. }\nauthor:'));
}

/** The same, with one made-up case study in every language. */
export function contentWithCaseStudy(folder: string): string {
  contentWithoutCaseStudies(folder);
  for (const [locale, t] of Object.entries(texts)) {
    const file = join(folder, 'caseStudies', locale, 'example-client.md');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `---\n${stringify({
      title: `${t.client} | LONGEV8Y`, description: `${t.client}: test entry`, crumb: t.client, question: 'What did it change?', h1: { ink: t.ink, red: t.red },
      answer: { lead: `${t.client} lead sentence.`, rest: 'The rest.' }, author: 'ishan-sheth', published: '2026-12-22', updated: '2026-12-22', reviewed: true, faqs: [],
      client: t.client, problem: 'The problem text.', approach: 'The approach text.', stack: ['Astro', 'PostgreSQL'], result: 'The result text.',
    })}---\n`);
  }
  return folder;
}
