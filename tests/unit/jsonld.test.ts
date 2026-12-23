import { describe, expect, it } from 'vitest';
import { site } from '../../src/config/site.ts';
import { graphFor, serializeJsonLd } from '../../src/lib/jsonld.ts';
import type { Page } from '../../src/lib/page.ts';
import { article, base, makePage, service, term } from './fixtures.ts';

type Node = Record<string, unknown> & { '@type': string };
const nodes = (page: Page) => graphFor(page) as unknown as Node[];
const node = (page: Page, type: string) => nodes(page).find((n) => n['@type'] === type);
const org = 'https://longev8y.com/#organization';

describe('structured data', () => {
  it('describes the company on every page, leaving out facts not yet supplied', () => {
    const company = node(makePage('pages', 'hi/about', base()), 'Organization')!;
    expect(company).toMatchObject({ '@id': org, name: 'LONGEV8Y', url: 'https://longev8y.com/', foundingDate: '2026', email: 'longev8y@gmail.com' });
    expect(company.address).toEqual({ '@type': 'PostalAddress', ...(site.streetAddress && { streetAddress: site.streetAddress }), addressLocality: 'Surat', addressRegion: 'Gujarat', addressCountry: 'IN' });
    expect(company.sameAs).toEqual(['https://www.linkedin.com/company/longev8y/', 'https://x.com/longev8y', 'https://www.instagram.com/longev8y/', 'https://www.facebook.com/longev8y/', 'https://github.com/longev8y']);
  });
  it('names the site languages', () => { expect(node(makePage('pages', 'en/home', base()), 'WebSite')).toMatchObject({ inLanguage: ['en', 'hi', 'gu'] }); });

  it('has breadcrumbs everywhere but home', () => {
    expect(node(makePage('pages', 'en/home', base()), 'BreadcrumbList')).toBeUndefined();
    expect(node(makePage('services', 'en/ai-mvp-build', service()), 'BreadcrumbList')!.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://longev8y.com/' },
      { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://longev8y.com/services/' },
      { '@type': 'ListItem', position: 3, name: 'Crumb', item: 'https://longev8y.com/services/ai-mvp-build/' },
    ]);
  });

  it('calls a page of guides a collection', () => {
    expect(node(makePage('pages', 'en/blog', { ...base(), view: 'category' }), 'CollectionPage')).toMatchObject({ url: 'https://longev8y.com/blog/' });
  });

  it('describes a service without a price', () => {
    const s = node(makePage('services', 'en/ai-mvp-build', service()), 'Service')!;
    expect(s).toMatchObject({ name: 'Crumb', provider: { '@id': org }, areaServed: 'Worldwide', url: 'https://longev8y.com/services/ai-mvp-build/' });
    expect(s).not.toHaveProperty('offers');
  });

  it('describes an article with its author, dates and picture', () => {
    const page = makePage('articles', 'gu/cost', { ...article(), author: 'bhumika-sheth', updated: '2027-01-05' });
    expect(node(page, 'BlogPosting')).toMatchObject({
      headline: 'Black half red half', datePublished: '2026-12-22', dateModified: '2027-01-05', inLanguage: 'gu',
      image: 'https://longev8y.com/og/gu/blog/cost.png', author: { '@id': 'https://longev8y.com/authors/bhumika-sheth/#person' }, publisher: { '@id': org },
    });
    expect(nodes(page).filter((n) => n['@type'] === 'Person')).toEqual([
      expect.objectContaining({ name: 'Bhumika Sheth', url: 'https://longev8y.com/gu/authors/bhumika-sheth/', sameAs: ['https://www.linkedin.com/in/thebhumikasheth/'], jobTitle: 'સહ-સ્થાપક, સ્ટ્રેટેજી અને વિઝન' }),
    ]);
  });

  it('describes a glossary term', () => {
    expect(node(makePage('glossary', 'en/evals', term()), 'DefinedTerm')).toMatchObject({ name: 'Crumb', description: 'One sentence.', inDefinedTermSet: 'https://longev8y.com/glossary/' });
  });
  it('presents the links page as the company profile', () => {
    expect(node(makePage('pages', 'en/links', { ...base(), view: 'links' }), 'ProfilePage')).toMatchObject({ mainEntity: { '@id': org }, inLanguage: 'en' });
  });
  it.each([['about', ['Ishan Sheth', 'Bhumika Sheth']], ['authors/bhumika-sheth', ['Bhumika Sheth']], ['home', ['Ishan Sheth', 'Bhumika Sheth']], ['contact', []]])('names the people shown on %s', (id, want) => {
    const view = id.startsWith('authors/') ? 'author' : id === 'home' ? 'home' : 'blocks';
    const blocks = id === 'contact' ? [] : id.startsWith('authors/') ? [] : [{ type: 'founders', heading: 'Who', text: 'Two people.' }];
    expect(nodes(makePage('pages', `en/${id}`, { ...base(), author: id === 'authors/bhumika-sheth' ? 'bhumika-sheth' : 'ishan-sheth', view, blocks })).filter((n) => n['@type'] === 'Person').map((n) => n.name)).toEqual(want);
  });

  it('repeats the visible questions exactly, in order', () => {
    const faqs = [{ question: 'First "one"?', answer: 'Yes. Really.' }, { question: 'Second?', answer: 'No. Never.' }];
    expect(node(makePage('pages', 'en/contact', { ...base(), faqs }), 'FAQPage')!.mainEntity).toEqual([
      { '@type': 'Question', name: 'First "one"?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. Really.' } },
      { '@type': 'Question', name: 'Second?', acceptedAnswer: { '@type': 'Answer', text: 'No. Never.' } },
    ]);
    expect(node(makePage('pages', 'en/contact', base()), 'FAQPage')).toBeUndefined();
  });
  it('never claims a rating', () => {
    for (const page of [makePage('services', 'en/a', service()), makePage('pages', 'en/home', base())]) expect(JSON.stringify(nodes(page))).not.toContain('Rating');
  });
});

describe('writing it into the page', () => {
  it('cannot be broken out of by text in a title', () => {
    const value = { a: '</script>"&<!--' };
    const out = serializeJsonLd(value);
    expect(out).not.toContain('<');
    expect(JSON.parse(out)).toEqual(value);
  });
});
