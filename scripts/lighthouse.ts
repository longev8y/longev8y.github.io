// Measures the built site with Lighthouse: npm run build && npm run preview, then npm run lighthouse.
// Accessibility, best practices and SEO run several pages at once. Speed runs one page at a time, or pages would slow each other down.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { launch } from 'chrome-launcher';
import lighthouse, { desktopConfig } from 'lighthouse';

const base = process.env.BASE_URL ?? 'http://localhost:4321';
const pages = ['/', '/services/ai-mvp-build/', '/blog/ai-mvp-cost-factors/', '/glossary/ai-agent/', '/links/'];
const inEvery = pages.flatMap((p) => [p, `/hi${p}`, `/gu${p}`]);
const LIMITS = { score: 90, lcp: 2500, cls: 0.1, weight: 350 * 1024 };
const AT_ONCE = 4;

type Result = { path: string; form: string; line: string; problems: string[] };

async function measure(path: string, form: 'mobile' | 'desktop', categories: string[]): Promise<Result> {
  const chrome = await launch({ chromeFlags: ['--headless=new', '--disable-extensions'] });
  try {
    const run = await lighthouse(base + path, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: categories }, form === 'desktop' ? desktopConfig : undefined);
    const { categories: scored, audits, runtimeError } = run!.lhr, problems: string[] = [], parts: string[] = [];
    if (runtimeError) throw new Error(`${path}: ${runtimeError.message}`);
    for (const c of Object.values(scored)) {
      const score = Math.round((c.score ?? 0) * 100);
      parts.push(`${c.title} ${score}`);
      if (score < LIMITS.score) problems.push(`${c.title} ${score}: ${c.auditRefs.filter((r) => r.weight > 0 && (audits[r.id]!.score ?? 1) < 0.9).map((r) => audits[r.id]!.title).join('; ')}`);
    }
    if (categories.includes('performance')) {
      const value = (id: string) => audits[id]!.numericValue ?? Infinity;
      const [lcp, cls, weight] = [value('largest-contentful-paint'), value('cumulative-layout-shift'), value('total-byte-weight')];
      parts.push(`LCP ${(lcp / 1000).toFixed(1)}s`, `CLS ${cls.toFixed(3)}`, `${Math.round(weight / 1024)} KB`);
      if (lcp > LIMITS.lcp) problems.push(`LCP ${Math.round(lcp)}ms`);
      if (cls > LIMITS.cls) problems.push(`CLS ${cls.toFixed(3)}`);
      if (weight > LIMITS.weight) problems.push(`${Math.round(weight / 1024)} KB`);
    }
    return { path, form, line: parts.join(' | '), problems };
  } finally { chrome.kill(); }
}

if (process.argv[2]) { console.log(JSON.stringify(await measure(process.argv[2], 'mobile', ['accessibility', 'best-practices', 'seo']))); process.exit(0); }

const results: Result[] = [];
const report = (r: Result) => { results.push(r); console.log(`${r.problems.length ? 'FAIL' : 'ok  '} ${r.form.padEnd(7)} ${r.path.padEnd(36)} ${r.line}`); };

for (const [path, form] of [...pages, '/hi/', '/gu/'].flatMap((p) => [[p, 'mobile'], [p, 'desktop']] as const)) report(await measure(path, form, ['performance']));

// Lighthouse cannot measure two pages in one process, so each of these gets its own.
const run = promisify(execFile), queue = [...inEvery];
await Promise.all(Array.from({ length: AT_ONCE }, async () => {
  for (let path = queue.shift(); path; path = queue.shift()) report(JSON.parse((await run(process.execPath, [import.meta.filename, path])).stdout));
}));

const failed = results.filter((r) => r.problems.length);
for (const r of failed) console.error(`${r.form} ${r.path}: ${r.problems.join(', ')}`);
console.log(failed.length ? `${failed.length} of ${results.length} runs miss the target.` : `All ${results.length} runs meet the target.`);
process.exit(failed.length ? 1 : 0);
