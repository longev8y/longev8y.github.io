// A Markdown copy of every page, at the same address with .md, for AI tools that prefer plain text.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getPages } from '../lib/get-pages.ts';
import { toMarkdown } from '../lib/markdown.ts';
import type { Page } from '../lib/page.ts';
import { mdPath } from '../lib/paths.ts';

export const getStaticPaths: GetStaticPaths = async () => {
  const all = await getPages();
  return all.filter((p) => !p.noindex).map((page) => ({ params: { slug: mdPath(page.path).slice(1, -'.md'.length) }, props: { page, all } }));
};

export const GET: APIRoute<{ page: Page; all: Page[] }> = ({ props }) =>
  new Response(toMarkdown(props.page, props.all), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
