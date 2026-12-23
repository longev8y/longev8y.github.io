// Checks the built site before it goes out: node scripts/check-dist.ts [folder]. Exits with 1 and a list when something is wrong.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { site } from '../src/config/site.ts';
import { t } from '../src/i18n/index.ts';
import { LOCALES } from '../src/lib/paths.ts';
import { readPages } from '../src/lib/read-pages.ts';

const FARTHEST = 3;
const unescape = (s: string) => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#38;', '&').replaceAll('&#39;', "'");
const all = (html: string, pattern: RegExp) => Array.from(html.matchAll(pattern), (m) => unescape(m[1]!));
const one = (html: string, pattern: RegExp) => { const found = html.match(pattern)?.[1]; return found === undefined ? undefined : unescape(found); };

// Words and figures made up for the sample drawings. An AI tool must never be able to quote them as facts.
const INVENTED = [...new Set(LOCALES.flatMap((l) =>
  ['prototype.q', 'prototype.a', 'prototype.source', 'results.right', 'results.fix', 'product.q2', 'product.s2', 'product.q3', 'product.s4', 'product.q5', 'product.s5',
    ...[1, 2, 3, 4, 5].flatMap((n) => [`cases.q${n}`, `cases.a${n}`]), ...['shipped', 'changed', 'dropped', 'next'].map((k) => `note.${k}.text`)].map((k) => t(l, `sample.${k}`))))];

/** Notes to ourselves and invented figures found in a text. */
export const leaks = (text: string): string[] => [...(/\bTODO\b/.test(text) ? ['TODO'] : []), ...INVENTED.filter((s) => text.includes(s)), ...(/\b214\b/.test(text) ? ['214'] : [])];

/** An address on this site without its query and anchor, or null when it leads elsewhere. */
function internal(href: string, from: string): { path: string; hash: string } | null {
  const url = new URL(href, site.url + from);
  return url.origin === site.url ? { path: decodeURIComponent(url.pathname), hash: decodeURIComponent(url.hash.slice(1)) } : null;
}

const addresses = (html: string) => all(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ''), /\s(?:href|src)="([^"]*)"/g);
const hasId = (html: string, id: string) => html.includes(` id="${id}"`);

/** A page Astro writes for an entry in `redirects`: it only sends visitors on to the new address. */
const moved = (html: string) => /<meta http-equiv="refresh"/i.test(html);

/** Everything wrong with one built page. `files` holds every file of the site, such as "/about/index.html". */
export function checkPage(html: string, urlPath: string, files: Set<string>): string[] {
  const problems: string[] = [], head = html.slice(0, html.indexOf('</head>'));
  const exists = (path: string) => files.has(path) || (path.endsWith('/') && files.has(`${path}index.html`));
  if (moved(html)) return addresses(html).filter((href) => { const to = internal(href, urlPath); return to && !exists(to.path); }).filter((href, i, all) => !href.startsWith('http') && all.indexOf(href) === i).map((href) => `dead link: ${href}`);
  const want = LOCALES.find((l) => urlPath.startsWith(`/${l}/`)) ?? 'en', lang = one(html, /<html lang="([^"]*)"/);
  if (lang !== want) problems.push(`html lang is "${lang}", expected "${want}"`);
  if (!one(head, /<title>([^<]+)<\/title>/)) problems.push('no title');
  if (!one(head, /<meta name="description" content="([^"]+)"/)) problems.push('no description');

  const canonical = one(head, /<link rel="canonical" href="([^"]*)"/);
  if (!canonical) problems.push('no canonical address');
  else if (canonical !== site.url + urlPath) problems.push(`canonical is ${canonical}`);
  const hreflang = Object.fromEntries(Array.from(head.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g), (m) => [m[1]!, m[2]!]));
  for (const l of [...LOCALES, 'x-default']) if (!hreflang[l] || !exists(internal(hreflang[l], urlPath)?.path ?? '')) problems.push(`no hreflang for ${l}`);

  const markdown = one(head, /type="text\/markdown" href="([^"]*)"/), hidden = /<meta name="robots" content="noindex"/.test(head);
  if (!hidden && !(markdown && exists(internal(markdown, urlPath)?.path ?? ''))) problems.push('no Markdown copy');
  const image = one(head, /<meta property="og:image" content="([^"]*)"/);
  if (!image || !exists(internal(image, urlPath)?.path ?? '')) problems.push('no share image');

  const h1 = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1 !== 1) problems.push(`${h1} H1 headings`);
  const data = Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g), (m) => m[1]!);
  if (!data.length) problems.push('no JSON-LD');
  for (const json of data) { try { JSON.parse(json); } catch (e) { problems.push(`JSON-LD does not parse: ${(e as Error).message}`); } }
  for (const leak of leaks(head + data.join())) problems.push(`${leak} in the page head`);

  const known = new Set([canonical, markdown, image, ...Object.values(hreflang)]);
  for (const href of new Set(addresses(html))) {
    const to = internal(href, urlPath);
    if (!to || known.has(href)) continue;
    if (!exists(to.path)) problems.push(`dead link: ${href}`);
    else if (to.hash && to.path === urlPath && !hasId(html, to.hash)) problems.push(`link to a missing place on this page: ${href}`);
  }
  return problems;
}

/** The fewest clicks it takes to reach each page. Pages that nothing links to are left out. */
export function clicksFromHome(links: Record<string, string[]>): Record<string, number> {
  const clicks: Record<string, number> = { '/': 0 }, queue = ['/'];
  for (let at = queue.shift(); at !== undefined; at = queue.shift()) {
    for (const to of links[at] ?? []) if (clicks[to] === undefined && links[to]) { clicks[to] = clicks[at]! + 1; queue.push(to); }
  }
  return clicks;
}

export function checkSite(dist: string): { count: number; problems: string[] } {
  const files = new Set(readdirSync(dist, { recursive: true, encoding: 'utf8' }).filter((f) => statSync(join(dist, f)).isFile()).map((f) => `/${f.replaceAll('\\', '/')}`));
  const read = (path: string) => readFileSync(join(dist, path), 'utf8');
  const html = Object.fromEntries([...files].filter((f) => f.endsWith('/index.html')).map((f) => [f.slice(0, -'index.html'.length), read(f)]));
  const problems = Object.keys(html).flatMap((path) => checkPage(html[path]!, path, files).map((p) => `${path}: ${p}`)), paths = Object.keys(html).filter((path) => !moved(html[path]!));

  const pages = readPages(), expected = new Set(pages.map((p) => p.path));
  problems.push(...[...expected].filter((p) => !html[p]).map((p) => `${p}: was not built`), ...paths.filter((p) => !expected.has(p)).map((p) => `${p}: has no content file`));
  problems.push(...pages.filter((p) => p.data.draft).map((p) => `${p.path}: is still a placeholder (draft: true)`));

  for (const [name, pattern] of [['title', /<title>([^<]+)<\/title>/], ['description', /<meta name="description" content="([^"]+)"/]] as const) {
    const byText = Map.groupBy(paths, (p) => one(html[p]!, pattern));
    for (const [text, same] of byText) if (text && same.length > 1) problems.push(`${same.join(', ')}: same ${name}, "${text}"`);
  }

  const links = Object.fromEntries(paths.map((path) => [path, addresses(html[path]!).map((href) => internal(href, path)).filter((to) => to !== null)]));
  for (const [path, targets] of Object.entries(links)) for (const { path: to, hash } of targets) if (hash && to !== path && html[to] && !hasId(html[to], hash)) problems.push(`${path}: links to a missing place, ${to}#${hash}`);
  const clicks = clicksFromHome(Object.fromEntries(Object.entries(links).map(([path, targets]) => [path, targets.map((l) => l.path)])));
  // The thank-you page is reached only by sending the form.
  for (const path of paths) if (!path.endsWith('/thank-you/') && !((clicks[path] ?? Infinity) <= FARTHEST)) problems.push(`${path}: ${clicks[path] ?? 'no'} clicks from the home page`);

  const listed = new Map(Array.from(read('/sitemap-0.xml').matchAll(/<url><loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g), (m) => [new URL(m[1]!).pathname, m[2]!]));
  for (const page of pages) {
    const entry = listed.get(page.path);
    if (page.noindex) { if (entry) problems.push(`${page.path}: is hidden from search engines but listed in the sitemap`); continue; }
    if (!entry) { problems.push(`${page.path}: is not in the sitemap`); continue; }
    if (!entry.includes(`<lastmod>${page.data.updated.toISOString().slice(0, 10)}`)) problems.push(`${page.path}: the sitemap gives another update date`);
    const inMap = Array.from(entry.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g), (m) => `${m[1]} ${m[2]}`).sort();
    const inPage = Array.from((html[page.path] ?? '').split('</head>')[0]!.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g), (m) => `${m[1]} ${m[2]}`).sort();
    if (inMap.join() !== inPage.join()) problems.push(`${page.path}: the sitemap and the page disagree about languages`);
  }

  for (const file of files) if (file.endsWith('.md') || file === '/llms.txt') problems.push(...leaks(read(file)).map((leak) => `${file}: contains ${leak}`));
  for (const file of ['/404.html', '/robots.txt', '/llms.txt', '/sitemap-index.xml', '/CNAME', '/.nojekyll', '/pagefind/pagefind.js']) if (!files.has(file)) problems.push(`${file}: is missing`);
  return { count: paths.length, problems };
}

if (import.meta.main) {
  const { count, problems } = checkSite(process.argv[2] ?? 'dist');
  if (problems.length) { console.error(`${problems.length} problems:\n${problems.map((p) => `  ${p}`).join('\n')}`); process.exit(1); }
  console.log(`${count} pages checked, no problems.`);
}
