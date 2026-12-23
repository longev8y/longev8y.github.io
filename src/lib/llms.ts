// llms.txt: a short index of the site for AI tools, in English. See llmstxt.org.
import { site } from '../config/site.ts';
import { languageNames } from '../i18n/index.ts';
import { inLanguage } from './markdown.ts';
import { headline, type Page } from './page.ts';
import { mdPath } from './paths.ts';

const line = (page: Page, name: string, about: string) => `- [${name}](${page.url}) ([Markdown](${site.url}${mdPath(page.path)})): ${about}`;
const section = (title: string, lines: string[]) => (lines.length ? [`## ${title}`, '', ...lines, ''] : []);

export function llmsTxt(pages: Page[]): string {
  const page = (key: string) => pages.find((p) => p.key === key && p.locale === 'en')!;
  const plain = (keys: string[]) => keys.map((key) => line(page(key), page(key).data.crumb, page(key).data.answer.lead));
  const services = inLanguage(pages, 'service', 'en'), guides = inLanguage(pages, 'article', 'en'), terms = inLanguage(pages, 'term', 'en'), studies = inLanguage(pages, 'caseStudy', 'en');
  return [
    `# ${site.name}`, '',
    `> ${site.name} builds AI products for startups, scale-ups and enterprises. Founded in ${site.founded} by Ishan Sheth and Bhumika Sheth, with offices in Surat, Gujarat, India. A tested prototype takes 2 weeks and a live first version (AI MVP) takes 8 weeks. Contact: ${site.email}.`, '',
    ...section('Services', [...plain(['services']), ...services.map((p) => line(p, p.data.crumb, p.data.answer.lead))]),
    ...section('Case Studies', studies.length ? [...plain(['case-studies']), ...studies.map((p) => line(p, headline(p), p.data.answer.lead))] : []),
    ...section('Guides', [...plain(['blog', 'blog/category/ai-product-strategy', 'blog/category/ai-engineering']), ...guides.map((p) => line(p, headline(p), p.data.summary)), ...plain(['glossary']), ...terms.map((p) => line(p, p.data.crumb, p.data.summary))]),
    ...section('About', plain(['home', 'about', 'process', 'contact', 'authors/ishan-sheth', 'authors/bhumika-sheth', 'links', 'privacy', 'terms'])),
    ...section('Languages', (['hi', 'gu'] as const).map((l) => line(pages.find((p) => p.key === 'home' && p.locale === l)!, languageNames[l], `Every page above in ${l === 'hi' ? 'Hindi' : 'Gujarati'}, at the same address under /${l}/.`))),
  ].join('\n');
}
