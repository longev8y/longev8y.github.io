import archivo from '@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2?url';
import devanagari from '@fontsource-variable/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-wght-normal.woff2?url';
import gujarati from '@fontsource-variable/noto-sans-gujarati/files/noto-sans-gujarati-gujarati-wght-normal.woff2?url';
import type { Locale } from './paths.ts';

type Face = { family: string; url: string; stretch?: string; range: string };

// Character ranges are the ones Fontsource publishes for these files.
const latin: Face = {
  family: 'Archivo Variable', url: archivo, stretch: '62% 125%',
  range: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
};
const scripts: Partial<Record<Locale, Face>> = {
  hi: { family: 'Noto Sans Devanagari Variable', url: devanagari, range: 'U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF,U+11B00-11B09' },
  gu: { family: 'Noto Sans Gujarati Variable', url: gujarati, range: 'U+0951-0952,U+0964-0965,U+0A80-0AFF,U+200C-200D,U+20B9,U+25CC,U+A830-A839' },
};

const face = (f: Face) =>
  `@font-face{font-family:'${f.family}';font-style:normal;font-display:swap;font-weight:100 900;${f.stretch ? `font-stretch:${f.stretch};` : ''}src:url(${f.url}) format('woff2');unicode-range:${f.range}}`;

/** The fonts one language needs, plus any other languages shown on the same page, and nothing else. */
export function fontFaces(locale: Locale, also: Locale[] = []): { css: string; preload: string } {
  return { css: [latin, ...[...new Set([locale, ...also])].flatMap((l) => scripts[l] ?? [])].map(face).join(''), preload: latin.url };
}
