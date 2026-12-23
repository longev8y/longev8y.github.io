// Builds and serves copies of the site with service settings filled in, to test what the default build leaves out.
//   node tests/e2e/variants.ts build         builds every variant into .variants/
//   node tests/e2e/variants.ts serve <name>  serves one
import { execFile } from 'node:child_process';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { promisify } from 'node:util';
import { addSectionToGuide, contentWithCaseStudy } from '../fixtures/case-study.ts';

// Blank values win over .env, so these copies stay the same once the real settings are filled in.
const blank = Object.fromEntries(['GTM_ID', 'GA4_ID', 'BEEHIIV_EMBED', 'BEEHIIV_SUBSCRIBE_URL', 'BEEHIIV_LANG_FIELD', 'FORMSPREE_ID', 'CALENDLY_URL', 'WHATSAPP_NUMBER'].map((k) => [`PUBLIC_${k}`, '']));

export const variants = {
  bare: { port: 4325, env: {} },
  configured: {
    port: 4322,
    env: {
      PUBLIC_GTM_ID: 'GTM-TEST123', PUBLIC_CALENDLY_URL: 'https://calendly.com/longev8y/intro', PUBLIC_FORMSPREE_ID: 'testform', PUBLIC_WHATSAPP_NUMBER: '911234567890',
      PUBLIC_BEEHIIV_EMBED: '<script async src="https://subscribe-forms.beehiiv.com/v3/loader.js" data-beehiiv-form="test-form"></script>', PUBLIC_BEEHIIV_SUBSCRIBE_URL: 'https://news.example.com/subscribe?ref=site', PUBLIC_BEEHIIV_LANG_FIELD: 'language',
    },
  },
  // Half filled in: a subscribe page, but no embedded form.
  partial: { port: 4323, env: { PUBLIC_BEEHIIV_SUBSCRIBE_URL: 'https://news.example.com/subscribe' } },
  // The site with one made-up case study added.
  caseStudy: { port: 4324, env: { CONTENT_DIR: '.variants/content' } },
} as const;

const types: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.md': 'text/markdown; charset=utf-8' };

if (import.meta.main) {
  const [command, name] = process.argv.slice(2) as [string, keyof typeof variants];
  if (command === 'build') {
    addSectionToGuide(contentWithCaseStudy(variants.caseStudy.env.CONTENT_DIR));
    const run = promisify(execFile);
    const builds = Object.entries(variants).map(async ([v, { env }]) => {
      await run('npx', ['astro', 'build'], { env: { ...process.env, ...blank, ...env, OUT_DIR: `.variants/${v}`, CACHE_DIR: `.variants/cache-${v}`, SKIP_SHARE_IMAGES: '1' }, maxBuffer: 1e8 });
      console.log(`built .variants/${v}`);
    });
    await Promise.all(builds).catch((e) => { console.error(e.stdout, e.stderr); process.exit(1); });
  } else {
    const root = join('.variants', name);
    createServer((req, res) => {
      const path = normalize(decodeURIComponent(new URL(req.url!, 'http://x').pathname));
      let file = join(root, path);
      if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
      const found = existsSync(file);
      if (!found) file = join(root, '404.html');
      res.writeHead(found ? 200 : 404, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
      if (existsSync(file)) createReadStream(file).pipe(res); else res.end('Not found');
    }).listen(variants[name].port, () => console.log(`${name} on ${variants[name].port}`));
  }
}
