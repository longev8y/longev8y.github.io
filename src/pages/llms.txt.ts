import type { APIRoute } from 'astro';
import { getPages } from '../lib/get-pages.ts';
import { llmsTxt } from '../lib/llms.ts';

export const GET: APIRoute = async () => new Response(llmsTxt(await getPages()), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
