// Decoration kits drawn on the slide master, so every template gets its own frame, shapes and rhythm on top of its theme.
import type { El, ShapeKind } from './model';
import { newEl } from './model';

type Kit = { id: string; build: (w: number, h: number) => El[] };
const sh = (k: ShapeKind, x: number, y: number, w: number, h: number, o: Partial<El> = {}) => newEl('shape', { shape: k, x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), fill: 'th:a1', op: 0.3, stroke: null, ...o });
const ring = (k: ShapeKind, x: number, y: number, w: number, h: number, c: string, sw: number, op = 0.35, o: Partial<El> = {}) => sh(k, x, y, w, h, { fill: null, stroke: { c, w: sw }, op, ...o });

export const KITS: Kit[] = [
  { id: 'orbs', build: (w, h) => [sh('ellipse', -w * 0.12, h * 0.55, w * 0.42, w * 0.42, { fill: { g: ['th:a1', 'th:a2'], a: 135 }, op: 0.28 }), sh('ellipse', w * 0.8, -h * 0.2, w * 0.3, w * 0.3, { fill: 'th:a3', op: 0.25 })] },
  { id: 'stripes', build: (w, h) => [0, 1, 2].map((i) => sh('pill', w * (0.52 + i * 0.1), h * 0.9, w * 0.5, h * 0.035, { r: -24, fill: `th:a${i + 1}`, op: 0.4 })) },
  { id: 'frame', build: (w, h) => [ring('round', w * 0.025, h * 0.04, w * 0.95, h * 0.89, 'th:a1', 5, 0.55, { rad: 30 })] },
  { id: 'dots', build: (w, h) => Array.from({ length: 15 }, (_, i) => sh('ellipse', w * 0.82 + (i % 5) * w * 0.032, h * 0.05 + Math.floor(i / 5) * w * 0.032, w * 0.012, w * 0.012, { fill: 'th:a2', op: 0.7 })) },
  { id: 'sidebar', build: (w, h) => [sh('rect', 0, 0, w * 0.022, h, { fill: { g: ['th:a1', 'th:a2'], a: 180 }, op: 0.9 })] },
  { id: 'topbar', build: (w, h) => [sh('rect', 0, 0, w, h * 0.018, { fill: { g: ['th:a1', 'th:a3'], a: 90 }, op: 0.95 }), sh('pill', w * 0.06, h * 0.034, w * 0.08, h * 0.012, { fill: 'th:a2', op: 0.9 })] },
  { id: 'rings', build: (w, h) => [1, 0.75, 0.5].map((k) => ring('ellipse', w * 0.72 - (w * 0.5 * k) / 2 + w * 0.2, h * 0.5 - (w * 0.5 * k) / 2, w * 0.5 * k, w * 0.5 * k, 'th:a2', 4, 0.3)) },
  { id: 'burst', build: (w, h) => [sh('burst', -w * 0.08, -h * 0.14, w * 0.24, w * 0.24, { fill: 'th:a3', op: 0.4 }), sh('star', w * 0.9, h * 0.82, w * 0.06, w * 0.06, { fill: 'th:a4', op: 0.8, r: 15 })] },
  { id: 'tape', build: (w, h) => [sh('rect', -w * 0.02, h * 0.04, w * 0.14, h * 0.05, { r: -35, fill: 'th:a4', op: 0.7 }), sh('rect', w * 0.9, h * 0.9, w * 0.14, h * 0.05, { r: -35, fill: 'th:a2', op: 0.7 })] },
  { id: 'hexes', build: (w, h) => [[0.88, 0.72], [0.8, 0.8], [0.92, 0.84], [0.84, 0.92]].map(([x, y], i) => sh('hexagon', w * x! - w * 0.03, h * y! - w * 0.03, w * 0.07, w * 0.07, { fill: `th:a${(i % 3) + 1}`, op: 0.35 })) },
  { id: 'diamonds', build: (w, h) => Array.from({ length: 9 }, (_, i) => sh('diamond', w * (0.55 + i * 0.042), h * 0.95, w * 0.025, w * 0.025, { fill: `th:a${(i % 4) + 1}`, op: 0.8 })) },
  { id: 'blobs', build: (w, h) => [sh('blob1', -w * 0.1, h * 0.5, w * 0.4, h * 0.7, { fill: 'th:a1', op: 0.22 }), sh('blob2', w * 0.78, -h * 0.2, w * 0.35, h * 0.55, { fill: 'th:a2', op: 0.22 })] },
  { id: 'confetti', build: (w, h) => [[0.02, 0.1, 'sparkle'], [0.93, 0.18, 'plus'], [0.06, 0.88, 'star'], [0.95, 0.9, 'sparkle'], [0.79, 0.04, 'plus']].map(([x, y, k], i) => sh(k as ShapeKind, w * (x as number), h * (y as number), w * 0.03, w * 0.03, { fill: `th:a${(i % 4) + 1}`, op: 0.85, r: i * 20 })) },
  { id: 'rules', build: (w, h) => [sh('rect', w * 0.06, h * 0.032, w * 0.88, 3, { fill: 'th:text', op: 0.6 }), sh('rect', w * 0.06, h * 0.032 + 8, w * 0.88, 1.5, { fill: 'th:text', op: 0.35 }), sh('rect', w * 0.06, h * 0.932, w * 0.88, 2, { fill: 'th:text', op: 0.35 })] },
  { id: 'plate', build: (w, h) => [sh('round', w * 0.03, h * 0.05, w * 0.94, h * 0.88, { fill: 'th:card', op: 0.9, rad: 28, stroke: { c: 'th:a1', w: 3 } })] },
  { id: 'corners', build: (w, h) => [sh('triangle', 0, 0, w * 0.12, w * 0.12, { fill: 'th:a1', op: 0.5, r: 270 }), sh('triangle', w * 0.88, h - w * 0.12, w * 0.12, w * 0.12, { fill: 'th:a2', op: 0.5, r: 90 })] },
  { id: 'flower', build: (w, h) => [sh('flower', w * 0.82, h * 0.62, w * 0.26, w * 0.26, { fill: 'th:a3', op: 0.28, r: 12 })] },
  { id: 'tags', build: (w, h) => [0, 1, 2].map((i) => sh('pill', w * (0.06 + i * 0.06), h * 0.026, w * 0.05, h * 0.02, { fill: `th:a${i + 1}`, op: 0.95 })) },
  { id: 'pillars', build: (w, h) => [0, 1, 2, 3].map((i) => sh('rect', w * (0.9 + i * 0.025), 0, w * 0.012, h * (0.3 + (i % 2) * 0.15), { fill: `th:a${i + 1}`, op: 0.7 })) },
  { id: 'spot', build: (w, h) => [sh('ellipse', w * 0.2, h * 0.1, w * 0.6, h * 0.8, { fill: { g: ['th:a1', 'th:a2'], a: 120 }, op: 0.14 })] },
  { id: 'waves', build: (w, h) => [sh('squiggle', w * 0.62, h * 0.93, w * 0.3, h * 0.05, { fill: null, stroke: { c: 'th:a2', w: 6 }, op: 0.7 }), sh('squiggle', w * 0.68, h * 0.06, w * 0.26, h * 0.05, { fill: null, stroke: { c: 'th:a1', w: 6 }, op: 0.7 })] },
  { id: 'bolts', build: (w, h) => [sh('bolt', w * 0.9, h * 0.08, w * 0.05, w * 0.07, { fill: 'th:a4', op: 0.8, r: 12 }), sh('bolt', w * 0.04, h * 0.84, w * 0.04, w * 0.06, { fill: 'th:a2', op: 0.8, r: -12 })] },
  { id: 'hearts', build: (w, h) => [sh('heart', w * 0.9, h * 0.84, w * 0.06, w * 0.06, { fill: 'th:a3', op: 0.8, r: 14 }), sh('heart', w * 0.012, h * 0.03, w * 0.04, w * 0.04, { fill: 'th:a1', op: 0.8, r: -14 })] },
  { id: 'moons', build: (w, h) => [sh('moon', w * 0.86, h * 0.06, w * 0.07, w * 0.07, { fill: 'th:a4', op: 0.85 }), sh('sparkle', w * 0.8, h * 0.14, w * 0.02, w * 0.02, { fill: 'th:a2', op: 0.9 })] },
  { id: 'checks', build: (w, h) => [0, 1, 2, 3].map((i) => sh('rect', w * (0.88 + (i % 2) * 0.05), h * (0.78 + Math.floor(i / 2) * 0.08), w * 0.05, h * 0.08, { fill: i === 0 || i === 3 ? 'th:a1' : 'th:a2', op: 0.45 })) },
  { id: 'hairline', build: (w, h) => [sh('rect', w * 0.06, h * 0.038, w * 0.88, 2, { fill: 'th:a1', op: 0.8 }), sh('rect', w * 0.06, h * 0.932, w * 0.88, 1.5, { fill: 'th:text', op: 0.3 })] },
  { id: 'margin', build: (w, h) => [sh('rect', w * 0.045, h * 0.08, 3, h * 0.84, { fill: 'th:a1', op: 0.85 }), sh('ellipse', w * 0.045 - 5, h * 0.08 - 5, 13, 13, { fill: 'th:a2', op: 0.9 })] },
  { id: 'band', build: (w, h) => [sh('rect', 0, 0, w, h * 0.035, { fill: { g: ['th:a1', 'th:a2'], a: 90 }, op: 1 }), sh('rect', 0, h * 0.985, w, h * 0.015, { fill: 'th:a1', op: 0.6 })] },
  { id: 'gridlines', build: (w, h) => [0.25, 0.5, 0.75].map((k) => sh('rect', w * k, h * 0.06, 1.5, h * 0.88, { fill: 'th:text', op: 0.12 })) },
  { id: 'none', build: () => [] },
];

