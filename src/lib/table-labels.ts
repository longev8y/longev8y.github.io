// Adjusts the HTML made from guide text: tables that can become cards on a phone, and numbers that stay with their units.
type Node = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: Node[] };

const element = (node: Node, name: string) => (node.children ?? []).filter((c) => c.tagName === name);
const words = (node: Node): string => node.value ?? (node.children ?? []).map(words).join('');
const each = (node: Node, visit: (n: Node) => void) => { visit(node); node.children?.forEach((c) => each(c, visit)); };

/** Copies each column heading onto its cells, and spells out table roles, which browsers drop when a table is restyled. */
export const rehypeTableLabels = () => (tree: Node) => each(tree, (table) => {
  if (table.tagName !== 'table') return;
  table.properties = { ...table.properties, role: 'table' };
  const headings: string[] = [];
  for (const row of element(table, 'thead').flatMap((h) => element(h, 'tr'))) {
    row.properties = { ...row.properties, role: 'row' };
    for (const cell of element(row, 'th')) { headings.push(words(cell)); cell.properties = { ...cell.properties, scope: 'col', role: 'columnheader' }; }
  }
  for (const row of element(table, 'tbody').flatMap((b) => element(b, 'tr'))) {
    row.properties = { ...row.properties, role: 'row' };
    element(row, 'td').forEach((cell, i) => {
      if (i === 0) { cell.tagName = 'th'; cell.properties = { scope: 'row', role: 'rowheader' }; } else {
        cell.properties = { ...cell.properties, dataLabel: headings[i], role: 'cell' };
        // On a phone a cell is a grid of label and text. One wrapper keeps a bold word or a link inside the text.
        cell.children = [{ type: 'element', tagName: 'span', properties: {}, children: cell.children ?? [] }];
      }
    });
  }
});

/** The same care as `typeset`, for text written in Markdown. */
export const rehypeTypeset = () => {
  const visit = (node: Node): void => {
    if (!node.children || node.tagName === 'code' || node.tagName === 'pre') return;
    node.children = node.children.flatMap((child): Node[] => {
      if (child.type !== 'text') { visit(child); return [child]; }
      const parts = child.value!.replace(/(\d) (?=\p{L})/gu, '$1\u00a0').split(/(Scale-up|AI-native)/);
      return parts.filter(Boolean).map((value): Node => (/^(Scale-up|AI-native)$/.test(value)
        ? { type: 'element', tagName: 'span', properties: { className: ['whitespace-nowrap'] }, children: [{ type: 'text', value }] }
        : { type: 'text', value }));
    });
  };
  return visit;
};
