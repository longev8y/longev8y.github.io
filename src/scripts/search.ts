// Site search with Pagefind. Its index is written after the build, one per language, and it reads the page's own.
type Hit = { url: string; excerpt: string; meta: { title: string } };
type Pagefind = { init(): Promise<void>; debouncedSearch(text: string): Promise<{ results: { data(): Promise<Hit> }[] } | null> };

const MOST = 20;

function row({ url, excerpt, meta }: Hit): HTMLElement {
  const item = document.createElement('li'), title = document.createElement('h2'), link = document.createElement('a'), text = document.createElement('p');
  title.className = 'h3';
  link.href = url;
  link.textContent = meta.title;
  // Pagefind escapes the page's text and adds only its own <mark> around the matches.
  text.innerHTML = excerpt;
  title.append(link);
  item.append(title, text);
  return item;
}

export function startSearch(form: HTMLFormElement, status: HTMLElement, list: HTMLElement): void {
  const input = form.elements.namedItem('q') as HTMLInputElement;
  const words = JSON.parse(form.dataset.words!) as Record<'one' | 'many' | 'none' | 'failed', string>;
  const address = '/pagefind/pagefind.js';
  let engine: Promise<Pagefind> | undefined;
  const load = () => (engine ??= (import(/* @vite-ignore */ address) as Promise<Pagefind>).then(async (p) => { await p.init(); return p; }));

  const run = async () => {
    const text = input.value.trim();
    const url = new URL(location.href);
    if (text) url.searchParams.set('q', text); else url.searchParams.delete('q');
    history.replaceState(null, '', url);
    if (!text) { status.textContent = ''; list.replaceChildren(); return; }
    try {
      const found = await (await load()).debouncedSearch(text);
      // Null means the visitor has typed more since; that newer search will answer.
      if (!found) return;
      const hits = await Promise.all(found.results.slice(0, MOST).map((r) => r.data()));
      if (input.value.trim() !== text) return;
      const count = found.results.length;
      status.textContent = count === 0 ? words.none.replace('{q}', () => text) : count === 1 ? words.one : words.many.replace('{n}', String(count));
      list.replaceChildren(...hits.map(row));
    } catch {
      engine = undefined;
      status.textContent = words.failed;
      list.replaceChildren();
    }
  };

  form.addEventListener('submit', (e) => { e.preventDefault(); void run(); });
  input.addEventListener('input', () => void run());
  input.value = new URLSearchParams(location.search).get('q') ?? '';
  if (input.value) void run();
}
