// Every drawing on the site is made from one shape: the tapered line of the logo.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import eight from '../assets/eight.json' with { type: 'json' };
import type { DrawingName } from './blocks.ts';

const RED = '#ba2835', INK = '#1a1012', PALE = '#cfc7c8', WHITE = '#ffffff';
type Head = 'left' | 'right';

/** One tapered line from x1 to x2 at height y: a round head of radius r at one end, a point at the other. */
export const taper = (x1: number, x2: number, y: number, r: number, head: Head): string =>
  head === 'right'
    ? `M${x1},${y}L${x2 - r},${y - r}A${r},${r} 0 0 1 ${x2 - r},${y + r}Z`
    : `M${x2},${y}L${x1 + r},${y - r}A${r},${r} 0 0 0 ${x1 + r},${y + r}Z`;

/** The 36 lines of the logo's 8, split by which end carries the round head. */
export const eightPaths = (): { left: string[]; right: string[] } => eight;

const round = (n: number) => +n.toFixed(2);
const line = (x1: number, x2: number, y: number, r: number, head: Head, fill: string, opacity = 1) =>
  `<path d="${taper(round(x1), round(x2), round(y), r, head)}" fill="${fill}"${opacity < 1 ? ` opacity="${round(opacity)}"` : ''}/>`;
const mark = (d: string, stroke: string, width = 1.5) => `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="none"/>`;
const svg = (w: number, h: number, parts: string[], attrs = '') => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"${attrs}>${parts.join('')}</svg>`;
/** Several lines stacked at the given heights; `ends` gives where each one stops. */
const stack = (ys: number[], x: number, ends: number[], r: number, fill: string) => ys.map((y, i) => line(x, ends[i]!, y, r, 'left', fill));

export const drawings: Record<DrawingName, string> = {
  // One job stands out from many.
  find: svg(120, 64, [6, 15, 24, 33, 42, 51, 60].map((y, i) => (i === 3 ? line(4, 108, y, 3, 'right', RED) : line(4 + [18, 6, 0, 0, 2, 10, 24][i]!, 60 + [6, 14, 4, 0, 18, 2, 10][i]!, y, 1.6, 'left', PALE)))),
  // The first solid piece of something larger.
  first: svg(120, 64, [...stack([10, 21, 32, 43], 4, [70, 92, 54, 80], 1.6, PALE), line(4, 112, 56, 4, 'left', RED)]),
  // A new piece slotted into what already works.
  insert: svg(120, 64, [...stack([6, 17, 28, 50, 61], 4, [100, 88, 108, 94, 104], 2, INK), line(22, 118, 39, 3.2, 'right', RED)]),
  // Two groups working in the same space.
  team: svg(120, 64, [...stack([6, 28, 50], 2, [84, 84, 84], 2.4, INK), ...[17, 39, 61].map((y) => line(36, 118, y, 2.4, 'right', RED))]),
  // Only one line gets through the gate.
  prove: svg(120, 64, [...stack([10, 22, 42, 54], 4, [50, 58, 46, 54], 1.6, PALE), line(4, 100, 32, 3, 'right', RED), mark('M72 8v48M80 8v48', INK, 1.25)]),
  build: svg(120, 64, [12, 20, 28, 36, 44, 52].map((y, i) => line(4 + i * 3, 104, y, 3.4, 'right', i === 5 ? RED : INK, i === 5 ? 1 : 0.16 + i * 0.16))),
  // Longevity, on red.
  last: svg(220, 56, [6, 17, 28, 39, 50].map((y, i) => line(0, 220 - i * 4, y, 2.2, 'left', WHITE, 1 - i * 0.13))),
  // Sustainability: less each time.
  less: svg(220, 56, stack([6, 17, 28, 39, 50], 0, [210, 150, 100, 58, 28], 2.2, RED)),
  // Value: one useful thing, not many small ones.
  one: svg(220, 56, [line(0, 210, 14, 6, 'left', RED), ...stack([34, 41, 48, 55], 0, [70, 54, 62, 40], 1.3, PALE)]),
  live: svg(150, 64, [...stack([8, 20, 32, 44], 4, [100, 92, 84, 76], 2, PALE), line(4, 146, 57, 4.5, 'left', RED)]),
  test: svg(150, 64, [9, 25, 41, 57].flatMap((y, i) => [line(4, 96, y, 2, 'left', i === 2 ? RED : INK), i === 2 ? mark(`M118 ${y - 5}l10 10m0-10l-10 10`, RED, 1.75) : mark(`M116 ${y}l5 5 9-10`, INK)])),
  limit: svg(150, 64, [...[12, 32, 52].map((y, i) => line(4, i === 1 ? 146 : 82, y, 2.6, 'right', i === 1 ? RED : INK)), mark('M92 2v18M92 44v18', INK)]),
  cost: svg(150, 64, [56, 46, 60, 38, 30, 24].map((h, i) => `<g transform="translate(${16 + i * 22} 62) rotate(-90)">${line(0, h, 0, 2.6, 'left', i === 5 ? RED : INK)}</g>`)),
  hand: svg(150, 64, [...stack([10, 26, 42, 58], 4, [92, 92, 92, 92], 2.4, INK), ...[18, 34, 50].map((y) => line(58, 146, y, 2.4, 'right', RED))]),
};

// Each cover is drawn twice: once for cards and phones, once wide for the top of a guide.
const covers = {
  cost: {
    ground: RED,
    card: () => [0.9, 0.42, 0.66, 0.3, 0.78, 0.22, 0.54, 0.36].map((w, i) => line(28, 28 + 296 * w, 32 + i * 21, i === 0 ? 5 : 3.2, 'left', WHITE, i === 0 ? 1 : 0.55)),
    wide: () => [0.96, 0.42, 0.68, 0.3, 0.82, 0.22, 0.56, 0.38, 0.62].map((w, i) => line(72, 72 + 976 * w, 46 + i * 36, i === 0 ? 8 : 4.6, 'left', WHITE, i === 0 ? 1 : 0.5)),
  },
  time: {
    ground: '#faebeb',
    card: () => Array.from({ length: 9 }, (_, i) => line(24 + i * 25, 124 + i * 25, 26 + i * 20, 3.4, 'right', RED, 0.35 + i * 0.08)),
    wide: () => Array.from({ length: 11 }, (_, i) => line(72 + i * 66, 388 + i * 66, 40 + i * 30, 4.8, 'right', RED, 0.3 + i * 0.07)),
  },
  team: {
    ground: '#430c14',
    card: () => [
      ...Array.from({ length: 6 }, (_, i) => line(26, 230 - Math.abs(i - 2.5) * 22, 26 + i * 31, 3.4, 'left', '#f2d3d4')),
      ...Array.from({ length: 5 }, (_, i) => line(122 + Math.abs(i - 2) * 22, 326, 41.5 + i * 31, 3.4, 'right', '#e2525e')),
    ],
    wide: () => [
      ...Array.from({ length: 6 }, (_, i) => line(72, 730 - Math.abs(i - 2.5) * 70, 40 + i * 60, 4.8, 'left', '#f2d3d4')),
      ...Array.from({ length: 5 }, (_, i) => line(400 + Math.abs(i - 2) * 70, 1048, 70 + i * 60, 4.8, 'right', '#e2525e')),
    ],
  },
};
export type CoverKind = keyof typeof covers;

/** The picture for a guide. */
export function cover(kind: CoverKind, wide = false): string {
  const { ground, card, wide: broad } = covers[kind], look = ` style="background:${ground}"`;
  return wide ? svg(1120, 380, broad(), look) : svg(352, 210, card(), look);
}

const icons = new Map<string, string>();

/** A Lucide icon as inline SVG in the text colour. */
export function iconSvg(name: string): string {
  let icon = icons.get(name);
  if (!icon) {
    let source: string;
    try { source = readFileSync(join(process.cwd(), 'node_modules/lucide-static/icons', `${name}.svg`), 'utf8'); } catch { throw new Error(`No Lucide icon called "${name}"`); }
    const shapes = source.replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '').replace(/\s*\n\s*/g, '');
    icon = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes}</svg>`;
    icons.set(name, icon);
  }
  return icon;
}
