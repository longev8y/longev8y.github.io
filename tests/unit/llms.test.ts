import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { llmsTxt } from '../../src/lib/llms.ts';
import { mdPath } from '../../src/lib/paths.ts';
import { readPages } from '../../src/lib/read-pages.ts';
import { contentWithCaseStudy, contentWithoutCaseStudies } from '../fixtures/case-study.ts';

const pages = readPages(), text = llmsTxt(pages), lines = text.split('\n');
const headings = (t: string) => t.split('\n').filter((l) => l.startsWith('## '));

describe('llms.txt', () => {
  it('opens with the name and one line that says who, when, where and how fast', () => {
    expect(lines[0]).toBe('# LONGEV8Y');
    const quotes = lines.filter((l) => l.startsWith('>'));
    expect(quotes).toHaveLength(1);
    for (const fact of ['startups', 'scale-ups', 'enterprises', '2026', 'Surat', '2 weeks', '8 weeks']) expect(quotes[0]).toContain(fact);
  });

  it('has the four sections in order, and a fifth only when there is a case study', () => {
    const folder = mkdtempSync(join(tmpdir(), 'longev8y-'));
    expect(headings(llmsTxt(readPages(contentWithoutCaseStudies(folder))))).toEqual(['## Services', '## Guides', '## About', '## Languages']);
    const withOne = llmsTxt(readPages(contentWithCaseStudy(folder)));
    rmSync(folder, { recursive: true });
    expect(headings(withOne)).toEqual(['## Services', '## Case Studies', '## Guides', '## About', '## Languages']);
    expect(withOne).toContain('- [Example case study: forms read in seconds.](https://longev8y.com/case-studies/example-client/) ([Markdown](https://longev8y.com/case-studies/example-client.md)): Example Client lead sentence.');
  });

  it('links every page to its Markdown copy, with one sentence about it', () => {
    const items = lines.filter((l) => l.startsWith('- '));
    expect(items.length).toBeGreaterThan(25);
    for (const item of items) {
      const [, url, md, sentence] = /^- \[[^\]]+\]\((\S+)\) \(\[Markdown\]\((\S+)\)\): (.+)$/.exec(item) ?? [];
      const page = pages.find((p) => p.url === url);
      expect({ item, known: Boolean(page) && !page!.noindex, md, sentences: sentence?.match(/[.!?](?=\s|$)/g)?.length }).toEqual({ item, known: true, md: `https://longev8y.com${mdPath(page!.path)}`, sentences: 1 });
    }
  });

  it('leaves out no English page that search engines may list, and points to both other languages', () => {
    const missing = pages.filter((p) => p.locale === 'en' && !p.noindex && !text.includes(`](${p.url})`)).map((p) => p.key);
    expect(missing).toEqual([]);
    for (const url of ['https://longev8y.com/hi/', 'https://longev8y.com/gu/']) expect(text).toContain(`](${url})`);
  });

  it('contains no notes to ourselves', () => { expect(text).not.toMatch(/TODO|undefined/); });
});
