const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

/**
 * Prepares copy for the page: escapes it, keeps a number with its unit, stops service names breaking at a hyphen, and
 * lets an email address break after the @.
 * Used only when drawing HTML, so Markdown copies and search keep ordinary characters.
 */
export const typeset = (text: string): string =>
  text
    .replace(/[&<>"]/g, (c) => entities[c]!)
    .replace(/(\d) (?=\p{L})/gu, '$1&nbsp;')
    .replace(/(\S@)(?=\S)/g, '$1<wbr>')
    .replace(/Scale-up|AI-native/g, '<span class="whitespace-nowrap">$&</span>');
