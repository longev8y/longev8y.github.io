import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { guidesOn, toMarkdown } from '../../src/lib/markdown.ts';
import { article, base, makePage, service, term } from './fixtures.ts';

const page = makePage;
const about = (extra: object, body = '') => page('pages', 'en/about', { ...base(), ...extra }, body);
const front = (md: string) => parse(md.split('---')[1]!);

describe('Markdown copy', () => {
  it('starts with exactly the agreed front matter, even with awkward characters in the title', () => {
    const md = toMarkdown(about({ title: 'Say "yes": it\'s 50% & <b>' }), []);
    expect(front(md)).toEqual({
      title: 'Say "yes": it\'s 50% & <b>', description: 'A description', author: 'Ishan Sheth',
      published: '2026-12-22', updated: '2026-12-22', language: 'en', canonical: 'https://longev8y.com/about/',
    });
  });

  it('opens with the headline and the direct answer', () => {
    expect(toMarkdown(about({}), [])).toContain('\n# Black half red half\n\n**The lead sentence.** The rest.\n');
  });

  it('writes a table with a header row, and escapes a pipe inside a cell', () => {
    const md = toMarkdown(about({ blocks: [{ type: 'table', heading: 'Compare', columns: ['', 'Use'], rows: [{ name: 'One', cells: ['a|b'] }] }] }), []);
    expect(md).toContain('## Compare\n\n|  | Use |\n| --- | --- |\n| One | a\\|b |\n');
  });

  it.each([
    ['jobs', { sub: 'Sub', items: [{ icon: 'mic', text: 'Fill a form' }] }, '- Fill a form'],
    ['keep', { sub: 'Sub', items: [{ drawing: 'live', title: 'A live product', text: 'It runs.' }] }, '### A live product\n\nIt runs.'],
    ['weeks', { sub: 'Sub', weeks: [{ label: 'Week 1', from: 1, to: 1, title: 'Discover', text: 'Agree.' }], stop: { after: 3, mark: 'Stop?', title: 'Go or stop', text: 'You decide.' } }, '1. **Week 1, Discover:** Agree.\n\n**Go or stop.** You decide.'],
    ['fit', { need: { title: 'We need', items: [{ lead: 'One person', text: 'who decides.' }] }, other: { title: 'Else', items: [{ lead: 'No job yet.', text: 'Start smaller.' }] } }, '### We need\n\n- **One person** who decides.\n\n### Else\n\n- **No job yet.** Start smaller.'],
    ['start', { sub: 'Sub', panels: [{ title: 'A call', lead: 'With a founder', text: 'Bring one job.', label: 'See it', to: 'services/' }] }, '### A call\n\n**With a founder.** Bring one job. [See it](https://longev8y.com/services/)'],
    ['define', { lead: 'It is this.', text: 'And more.' }, '**It is this.** And more.'],
    ['founders', { text: 'Two people.' }, '[Bhumika Sheth](https://www.linkedin.com/in/thebhumikasheth/): Co-founder, Strategy & Vision, ~15 years of experience'],
    ['closing', { text: 'Tell us.' }, 'Tell us. [Book a call](https://longev8y.com/contact/)'],
    ['values', { sub: 'Sub' }, '### Value for Money\n\nOne useful thing before five impressive ones.'],
    ['loop', { sub: 'Sub' }, '1. **Discover:** We sit with'],
    ['contact', { sub: 'Sub' }, '- longev8y@gmail.com\n- D-1202 Surat Diamond Bourse, Khajod, Surat, Gujarat 395007\n'],
  ])('includes the %s section', (type, fields, want) => {
    const md = toMarkdown(about({ blocks: [{ type, heading: 'The heading', ...fields }] }), []);
    expect(md).toContain('## The heading');
    expect(md).toContain(want);
  });

  it('lists services, guides and terms in the page language only', () => {
    const all = [
      page('services', 'en/ai-mvp-build', { ...service(), crumb: 'AI MVP Build' }), page('services', 'hi/ai-mvp-build', { ...service(), crumb: 'Hindi one' }),
      page('articles', 'en/cost', { ...article(), h1: { ink: 'What affects the cost?' } }), page('glossary', 'en/evals', { ...term(), crumb: 'Evals' }),
    ];
    const md = toMarkdown(about({ blocks: ['services', 'guides', 'terms'].map((type) => ({ type, heading: type, sub: 'Sub' })) }), all);
    expect(md).toContain('- [AI MVP Build](https://longev8y.com/services/ai-mvp-build/), 8 weeks: One line for the card.');
    expect(md).toContain('- [What affects the cost?](https://longev8y.com/blog/cost/): One line about the guide.');
    expect(md).toContain('- [Evals](https://longev8y.com/glossary/evals/): One sentence.');
    expect(md).not.toContain('Hindi one');
  });

  it('keeps the words of a sample section but none of its made-up figures', () => {
    const md = toMarkdown(about({ blocks: [{ type: 'samples', heading: 'After two weeks', sub: 'Four things.', note: 'Made-up data.', items: [{ sample: 'results', title: 'Test results', text: 'Real past cases.' }] }] }), []);
    expect(md).toContain('### Test results\n\nReal past cases.');
    expect(md).not.toMatch(/46|50|214|Made-up/);
  });

  it('writes the key facts as phrases that read on their own', () => {
    expect(toMarkdown(about({ facts: [{ value: 'Your cloud', label: 'your accounts' }] }), [])).toContain('- **Your cloud:** your accounts');
  });

  it('writes every question and answer in order', () => {
    const md = toMarkdown(about({ faqs: [{ question: 'First?', answer: 'Yes. Really.' }, { question: 'Second?', answer: 'No. Never.' }] }), []);
    expect(md).toContain('## Questions buyers ask\n\n### First?\n\nYes. Really.\n\n### Second?\n\nNo. Never.');
  });

  it('puts questions before the closing section, as on the page', () => {
    const md = toMarkdown(about({ faqs: [{ question: 'First?', answer: 'Yes. Really.' }], blocks: [{ type: 'define', heading: 'What', lead: 'a', text: 'b' }, { type: 'closing', heading: 'The end', text: 'c' }] }), []);
    expect([md.indexOf('## What') < md.indexOf('### First?'), md.indexOf('### First?') < md.indexOf('## The end')]).toEqual([true, true]);
  });

  it('keeps the form first on a page that opens with it, and the questions after it', () => {
    const md = toMarkdown(about({ faqs: [{ question: 'First?', answer: 'Yes. Really.' }], blocks: [{ type: 'contact', heading: 'Write to us', sub: 'a' }, { type: 'define', heading: 'Next', lead: 'b', text: 'c' }] }), []);
    expect([md.indexOf('## Write to us') < md.indexOf('## Next'), md.indexOf('## Next') < md.indexOf('### First?')]).toEqual([true, true]);
  });

  it('writes each step of the Loop in full when a page explains it, with its four parts named', () => {
    const detail = [0, 1, 2, 3].map((i) => ({ we: `We ${i}.`, you: `You ${i}.`, get: `Get ${i}.`, gate: `Gate ${i}.` }));
    const md = toMarkdown(about({ blocks: [{ type: 'loop', heading: 'Steps', sub: 'Sub', detail }] }), []);
    expect(md).toContain('### 1. Discover\n\nWe sit with the people who do the work');
    expect(md).toContain('- **What we do:** We 0.\n- **What you do:** You 0.\n- **What you get:** Get 0.\n- **Moves on when:** Gate 0.');
    expect(md).toContain('- **Loops back when:** Gate 3.');
    expect(md).not.toContain('1. **Discover:**');
  });

  it('lists on a topic page only that topic, and on an author page only what that author wrote', () => {
    const all = [
      page('articles', 'en/cost', { ...article(), h1: { ink: 'Cost?' }, category: 'ai-product-strategy' }), page('articles', 'en/time', { ...article(), h1: { ink: 'Time?' } }),
      page('articles', 'en/team', { ...article(), h1: { ink: 'Team?' }, category: 'ai-product-strategy', author: 'bhumika-sheth' }), page('articles', 'hi/cost', { ...article(), h1: { ink: 'Hindi?' } }),
    ];
    const names = (id: string, extra: object) => guidesOn(page('pages', id, { ...base(), ...extra }), all).map((g) => g.data.h1.ink);
    expect(names('en/blog', { view: 'category' })).toEqual(['Cost?', 'Team?', 'Time?']);
    expect(names('en/blog/category/ai-product-strategy', { view: 'category' })).toEqual(['Cost?', 'Team?']);
    expect(names('en/authors/bhumika-sheth', { view: 'author', author: 'bhumika-sheth' })).toEqual(['Team?']);
    expect(names('en/about', {})).toEqual([]);
    const md = toMarkdown(page('pages', 'en/authors/bhumika-sheth', { ...base(), view: 'author', author: 'bhumika-sheth' }), all);
    expect(md).toContain('- [Team?](https://longev8y.com/blog/team/): One line about the guide.');
    expect(md).toContain('Co-founder, Strategy & Vision');
    expect(md).not.toContain('Cost?');
  });

  it('ends a term with the page it came from, when there is one', () => {
    const source = { label: 'The official documentation', url: 'https://example.com/docs' };
    expect(toMarkdown(page('glossary', 'en/mcp', { ...term(), source }), [])).toContain('Read more at the source: [The official documentation](https://example.com/docs)');
    expect(toMarkdown(page('glossary', 'en/mcp', term()), [])).not.toContain('Read more at the source');
  });

  it('includes an article summary and body, without HTML comments', () => {
    const md = toMarkdown(page('articles', 'en/cost', article(), '## Why?\n\n<!-- TODO: check -->Because.\n'), []);
    expect(md).toContain('## TL;DR\n\n- One\n- Two\n- Three');
    expect(md).toContain('## Why?\n\nBecause.');
    expect(md).not.toContain('TODO');
  });
});
