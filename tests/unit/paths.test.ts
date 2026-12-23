import { describe, expect, it } from 'vitest';
import { localizedPath, mdPath } from '../../src/lib/paths.ts';

describe('paths', () => {
  it.each([['en', '', '/'], ['hi', '', '/hi/'], ['hi', 'about/', '/hi/about/'], ['en', 'services/ai-mvp-build/', '/services/ai-mvp-build/']] as const)(
    'puts %s "%s" at %s', (locale, path, want) => { expect(localizedPath(locale, path)).toBe(want); });
  it.each([['/', '/index.md'], ['/hi/', '/hi/index.md'], ['/hi/about/', '/hi/about.md'], ['/services/ai-mvp-build/', '/services/ai-mvp-build.md']])(
    'puts the Markdown copy of %s at %s', (path, want) => { expect(mdPath(path)).toBe(want); });
});
