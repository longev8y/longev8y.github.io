import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { describe, expect, it } from 'vitest';
import { rehypeTableLabels, rehypeTypeset } from '../../src/lib/table-labels.ts';

const html = async (markdown: string) => (await (await createMarkdownProcessor({ rehypePlugins: [rehypeTableLabels, rehypeTypeset] })).render(markdown)).code;

describe('tables in guides', () => {
  it('carry each column heading on its cells, so a phone can show them as cards', async () => {
    const out = await html('| Factor | Costs less when |\n| --- | --- |\n| Scope | **One** job |');
    expect(out).toContain('<td data-label="Costs less when" role="cell"><span><strong>One</strong> job</span></td>');
  });
  it('hold each cell together, or a bold word would become a column of its own on a phone', async () => {
    expect(await html('| A | B |\n| --- | --- |\n| 1 | A **person** checks the Scale-up |')).toMatch(/role="cell"><span>A <strong>person<\/strong> checks the <span[^>]*>Scale-up<\/span><\/span><\/td>/);
  });
  it('mark the first cell of each row as its heading', async () => {
    expect(await html('| Factor | Less |\n| --- | --- |\n| Scope | One |')).toContain('<th scope="row" role="rowheader">Scope</th>');
  });
  it('keep table roles, which browsers drop when a table is restyled', async () => {
    const out = await html('| A | B |\n| --- | --- |\n| 1 | 2 |');
    expect(out).toMatch(/<table role="table">/);
    expect(out.match(/role="row"/g)).toHaveLength(2);
    expect(out.match(/role="columnheader"/g)).toHaveLength(2);
  });
});

describe('text in guides', () => {
  it('keeps a number with its unit', async () => { expect(await html('It takes 8 weeks.')).toContain('8\u00a0weeks'); });
  it('does not break a service name at its hyphen', async () => { expect(await html('The AI Product Scale-up fits.')).toContain('Product <span class="whitespace-nowrap">Scale-up</span> fits'); });
  it('leaves code alone', async () => { expect(await html('Run `wait 8 weeks`.')).toContain('<code>wait 8 weeks</code>'); });
});
