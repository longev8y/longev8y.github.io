// schema.org descriptions, built from the same data the page shows. Nothing is claimed here that a visitor cannot see.
import type { BlogPosting, BreadcrumbList, DefinedTerm, FAQPage, Organization, Person, Service, Thing, WebPage, WebSite } from 'schema-dts';
import { people, type PersonId } from '../config/people.ts';
import { site } from '../config/site.ts';
import { t } from '../i18n/index.ts';
import { headline, pathOf, type Page } from './page.ts';
import { LOCALES } from './paths.ts';
import { crumbs, shareImage } from './seo.ts';

const orgId = `${site.url}/#organization`, siteId = `${site.url}/#website`;
const personId = (id: PersonId) => `${site.url}/authors/${id}/#person`;
const day = (date: Date) => date.toISOString().slice(0, 10);

const organization = (): Organization => ({
  '@type': 'Organization', '@id': orgId, name: site.name, url: `${site.url}/`, email: site.email, foundingDate: site.founded,
  logo: { '@type': 'ImageObject', url: `${site.url}/logo.png`, width: '512', height: '512' },
  address: { '@type': 'PostalAddress', streetAddress: site.address.street, postalCode: site.address.postcode, addressLocality: site.address.city, addressRegion: site.address.region, addressCountry: 'IN' },
  sameAs: site.social.map((s) => s.url),
});

const person = (id: PersonId, page: Page): Person => ({
  '@type': 'Person', '@id': personId(id), name: people[id].name, jobTitle: t(page.locale, people[id].roleKey),
  url: site.url + pathOf(`authors/${id}`, page.locale), worksFor: { '@id': orgId }, sameAs: [people[id].linkedin],
  ...(people[id].photo && { image: site.url + people[id].photo.src }),
});

/** Who appears on the page: both founders where they are introduced, otherwise the author of an article or author page. */
function peopleOn(page: Page): PersonId[] {
  if (page.data.blocks.some((b) => b.type === 'founders')) return Object.keys(people) as PersonId[];
  return page.kind === 'article' || (page.kind === 'page' && page.data.view === 'author') ? [page.data.author] : [];
}

function webPage(page: Page): WebPage {
  const shared = {
    '@id': `${page.url}#page`, url: page.url, name: page.data.title, description: page.data.description, inLanguage: page.locale,
    isPartOf: { '@id': siteId }, datePublished: day(page.data.published), dateModified: day(page.data.updated),
  };
  if (page.kind === 'page' && page.data.view === 'links') return { '@type': 'ProfilePage', ...shared, mainEntity: { '@id': orgId } };
  if (page.kind === 'page' && page.data.view === 'author') return { '@type': 'ProfilePage', ...shared, mainEntity: { '@id': personId(page.data.author) } };
  if (page.kind === 'page' && page.data.view === 'category') return { '@type': 'CollectionPage', ...shared };
  return { '@type': page.key === 'about' ? 'AboutPage' : page.key === 'contact' ? 'ContactPage' : 'WebPage', ...shared };
}

export function graphFor(page: Page): Thing[] {
  const { data } = page;
  const website: WebSite = { '@type': 'WebSite', '@id': siteId, url: `${site.url}/`, name: site.name, inLanguage: [...LOCALES], publisher: { '@id': orgId } };
  const graph: Thing[] = [organization(), website, webPage(page), ...peopleOn(page).map((id) => person(id, page))];

  const trail = crumbs(page);
  if (trail.length) {
    const list: BreadcrumbList = { '@type': 'BreadcrumbList', itemListElement: trail.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: site.url + c.path })) };
    graph.push(list);
  }
  if (page.kind === 'service') {
    const service: Service = { '@type': 'Service', '@id': `${page.url}#service`, name: data.crumb, serviceType: data.crumb, description: data.description, url: page.url, provider: { '@id': orgId }, areaServed: 'Worldwide' };
    graph.push(service);
  }
  if (page.kind === 'article') {
    const post: BlogPosting = {
      '@type': 'BlogPosting', '@id': `${page.url}#article`, headline: headline(page), description: data.description, image: shareImage(page), inLanguage: page.locale,
      datePublished: day(data.published), dateModified: day(data.updated), author: { '@id': personId(data.author) }, publisher: { '@id': orgId }, mainEntityOfPage: { '@id': `${page.url}#page` },
    };
    graph.push(post);
  }
  if (page.kind === 'term') {
    const term: DefinedTerm = { '@type': 'DefinedTerm', '@id': `${page.url}#term`, name: data.crumb, description: page.data.summary, url: page.url, inDefinedTermSet: site.url + pathOf('glossary', page.locale) };
    graph.push(term);
  }
  if (data.faqs.length) {
    const faq: FAQPage = {
      '@type': 'FAQPage', '@id': `${page.url}#questions`, inLanguage: page.locale,
      mainEntity: data.faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    };
    graph.push(faq);
  }
  return graph;
}

/** JSON that is safe inside a script element, whatever the text contains. */
export const serializeJsonLd = (value: unknown): string => JSON.stringify(value).replaceAll('<', '\\u003c');
