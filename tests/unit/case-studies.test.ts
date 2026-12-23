import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { toMarkdown } from '../../src/lib/markdown.ts';
import { hasCaseStudies, type Page } from '../../src/lib/page.ts';
import { readPages } from '../../src/lib/read-pages.ts';
import { lengthOk } from '../../src/lib/seo.ts';
import { writingProblems } from '../../src/lib/writing.ts';
import { contentWithCaseStudy, contentWithoutCaseStudies } from '../fixtures/case-study.ts';

const at = (pages: Page[], key: string) => pages.filter((p) => p.key === key);

describe('without a case study', () => {
  const folder = mkdtempSync(join(tmpdir(), 'longev8y-'));
  const pages = readPages(contentWithoutCaseStudies(folder));
  rmSync(folder, { recursive: true });
  it('the site has none, and hides the page that would list them', () => {
    expect(hasCaseStudies(pages)).toBe(false);
    expect(pages.filter((p) => p.key.startsWith('case-studies'))).toEqual([]);
    expect(pages.map((p) => toMarkdown(p, pages)).join('')).not.toContain('case-studies');
  });
});

describe('with one', () => {
  const folder = mkdtempSync(join(tmpdir(), 'longev8y-'));
  let pages: Page[];
  beforeAll(() => { pages = readPages(contentWithCaseStudy(folder)); });
  afterAll(() => rmSync(folder, { recursive: true }));

  it('the list and the case study appear in every language', () => {
    expect(hasCaseStudies(pages)).toBe(true);
    expect(at(pages, 'case-studies').map((p) => p.locale)).toEqual(['en', 'hi', 'gu']);
    expect(at(pages, 'case-studies/example-client').map((p) => p.path)).toEqual(['/case-studies/example-client/', '/hi/case-studies/example-client/', '/gu/case-studies/example-client/']);
  });
  it('the list page follows the same rules as every other page', () => {
    expect(at(pages, 'case-studies')).toHaveLength(3);
    for (const page of at(pages, 'case-studies')) {
      expect(writingProblems(page, pages)).toEqual([]);
      expect({ path: page.path, title: lengthOk(page.data.title, 'title', page.locale), description: lengthOk(page.data.description, 'description', page.locale) }).toEqual({ path: page.path, title: true, description: true });
    }
  });
  it('Markdown copies name each part, list the case study, and put it on the home page in place of the samples', () => {
    const [study] = at(pages, 'case-studies/example-client');
    expect(toMarkdown(study!, pages)).toContain('## The problem\n\nThe problem text.\n\n## What we built\n\nThe approach text.\n\n- Astro\n- PostgreSQL\n\n## What changed\n\nThe result text.');
    const link = '[Example case study: forms read in seconds.](https://longev8y.com/case-studies/example-client/)';
    expect(toMarkdown(at(pages, 'case-studies')[0]!, pages)).toContain(link);
    const home = toMarkdown(at(pages, 'home')[0]!, pages);
    expect(home).toContain(link);
    expect(home).not.toContain('What do you have after two weeks?');
  });
});
