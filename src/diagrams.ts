// Diagrams (lists, processes, cycles…) built from ordinary shapes, so every piece can be moved and restyled.
import type { Deck, El, ShapeKind } from './model';
import { newEl, para, uid } from './model';
import { col, hexToRgb, themeOf } from './themes';

export type DiagramKind = 'blocks' | 'list' | 'process' | 'arrows' | 'timeline' | 'cycle' | 'hierarchy' | 'pyramid' | 'matrix' | 'target';
export const DIAGRAMS: { k: DiagramKind; name: string }[] = [
  { k: 'blocks', name: 'Blocks' }, { k: 'list', name: 'Numbered list' }, { k: 'process', name: 'Process' }, { k: 'arrows', name: 'Steps with arrows' }, { k: 'timeline', name: 'Timeline' },
  { k: 'cycle', name: 'Cycle' }, { k: 'hierarchy', name: 'Hierarchy' }, { k: 'pyramid', name: 'Pyramid' }, { k: 'matrix', name: 'Matrix' }, { k: 'target', name: 'Pairs' },
];
export const MAX_ITEMS = 8;

export function diagram(kind: DiagramKind, words: string[], d: Deck, area?: { x: number; y: number; w: number; h: number }): El[] {
  const items = words.map((s) => s.trim()).filter(Boolean).slice(0, MAX_ITEMS); if (!items.length) items.push('One', 'Two', 'Three');
  const { x, y, w, h } = area ?? { x: d.w * 0.09, y: d.h * 0.27, w: d.w * 0.82, h: d.h * 0.6 }, n = items.length, t = themeOf(d), out: El[] = [];
  const accent = (i: number) => `th:a${(i % 5) + 1}`;
  const ink = (c: string) => { const v = col(c, t); if (!/^#[0-9a-f]{6}/i.test(v)) return '#ffffff'; const [r, g, b] = hexToRgb(v.slice(0, 7)); return (r * 299 + g * 587 + b * 114) / 1000 > 160 ? '#14182b' : '#ffffff'; };
  const box = (shape: ShapeKind, bx: number, by: number, bw: number, bh: number, i: number, text: string, o: Partial<El> = {}) => {
    const size = Math.max(12, Math.min(34, bh * 0.3, (bw * 1.7) / Math.max(5, ...text.split(/\s+/).map((s) => s.length)), Math.sqrt((bw * bh * 0.8) / Math.max(8, text.length))));
    const e = newEl('shape', { shape, x: bx, y: by, w: bw, h: bh, fill: accent(i), stroke: null, color: ink(accent(i)), font: 'body', size: Math.round(size), paras: text ? [para(text, { al: 'c' })] : undefined, name: 'Diagram', ...o }); out.push(e); return e;
  };
  const words2 = (tx: number, ty: number, tw: number, th: number, text: string, al: 'l' | 'c' = 'c') => out.push(newEl('text', { x: tx, y: ty, w: tw, h: th, paras: [para(text, { al })], font: 'body', size: Math.round(Math.max(14, Math.min(30, th * 0.34, tw / 6))), color: 'th:text', va: 'm', auto: true, name: 'Diagram' }));
  const joins: El[] = [];
  const join = (a: El, b: El, shape: ShapeKind = 'arrowline') => joins.push(newEl('shape', { shape, x: a.x, y: a.y, w: 40, h: 8, fill: null, stroke: { c: 'th:mute', w: 4 }, name: 'Connector', cn: [a.id, b.id] }));

  if (kind === 'blocks') { const c = Math.min(n, n > 4 ? Math.ceil(n / 2) : n), rows = Math.ceil(n / c), g = 20, bw = (w - g * (c - 1)) / c, bh = Math.min((h - g * (rows - 1)) / rows, bw * 0.75), top = y + (h - (bh * rows + g * (rows - 1))) / 2; items.forEach((s, i) => { const r = Math.floor(i / c), left = x + (w - ((r === rows - 1 ? n - r * c : c) * (bw + g) - g)) / 2; box('round', left + (i % c) * (bw + g), top + r * (bh + g), bw, bh, i, s, { rad: 18 }); }); }
  else if (kind === 'list') { const g = 14, bh = Math.min(96, (h - g * (n - 1)) / n), top = y + (h - (bh + g) * n + g) / 2; items.forEach((s, i) => { const by = top + i * (bh + g); box('ellipse', x, by, bh, bh, i, String(i + 1), { font: 'head' }); out.push(newEl('shape', { shape: 'round', x: x + bh + 14, y: by, w: w - bh - 14, h: bh, rad: 14, fill: 'th:card', stroke: null, name: 'Diagram' })); words2(x + bh + 32, by, w - bh - 50, bh, s, 'l'); }); }
  else if (kind === 'process') { const lap = 0.16, bw = w / (n - (n - 1) * lap), bh = Math.min(h, bw * 0.62, 190); items.forEach((s, i) => box(i ? 'chevron' : 'homeplate', x + i * bw * (1 - lap), y + (h - bh) / 2, bw * 0.985, bh, i, s, { pad: Math.round(bw * 0.17) })); }
  else if (kind === 'arrows') { const g = Math.min(70, (w / n) * 0.3), bw = (w - g * (n - 1)) / n, bh = Math.min(h, bw * 0.8, 200); const es = items.map((s, i) => box('round', x + i * (bw + g), y + (h - bh) / 2, bw, bh, i, s, { rad: 18 })); es.slice(1).forEach((e, i) => join(es[i]!, e)); }
  else if (kind === 'timeline') { const step = w / n, r = 34, cy = y + h / 2; out.push(newEl('shape', { shape: 'round', x, y: cy - 4, w, h: 8, rad: 4, fill: 'th:mute', stroke: null, name: 'Diagram' })); items.forEach((s, i) => { const cx = x + step * (i + 0.5); box('ellipse', cx - r / 2, cy - r / 2, r, r, i, ''); words2(cx - step / 2 + 6, i % 2 ? cy + r : cy - r - 90, step - 12, 90, s); }); }
  else if (kind === 'cycle') { const r = Math.min(150, (h * 2.5) / (n + 2)), cx = x + w / 2, cy = y + h / 2, rx = Math.min(w / 2 - r / 2, h * 0.75), ry = h / 2 - r / 2; const es = items.map((s, i) => { const a = (Math.PI * 2 * i) / n - Math.PI / 2; return box('ellipse', cx + Math.cos(a) * rx - r / 2, cy + Math.sin(a) * ry - r / 2, r, r, i, s, { pad: 8 }); }); if (n > 1) es.forEach((e, i) => { if (n > 2 || i === 0) join(e, es[(i + 1) % n]!); }); }
  else if (kind === 'hierarchy') { const kids = items.slice(1), bh = Math.min(120, h * 0.3), tw = Math.min(320, w * 0.4), top = box('round', x + (w - tw) / 2, y, tw, bh, 0, items[0]!, { rad: 14 }); const g = 20, bw = kids.length ? Math.min(260, (w - g * (kids.length - 1)) / kids.length) : 0, left = x + (w - (bw + g) * kids.length + g) / 2; kids.forEach((s, i) => join(top, box('round', left + i * (bw + g), y + h - bh, bw, bh, i + 1, s, { rad: 14 }), 'line')); }
  else if (kind === 'pyramid') { const g = 8, bh = (h - g * (n - 1)) / n; items.forEach((s, i) => { const bw = w * 0.9 * ((i + 1.2) / (n + 0.2)); box('round', x + (w - bw) / 2, y + i * (bh + g), bw, bh, i, s, { rad: Math.min(16, bh / 3) }); }); }
  else if (kind === 'matrix') { const c = 2, rows = Math.ceil(n / c), g = 16, bw = (w - g) / c, bh = (h - g * (rows - 1)) / rows; items.forEach((s, i) => box('round', x + (i % c) * (bw + g), y + Math.floor(i / c) * (bh + g), i === n - 1 && n % 2 ? w : bw, bh, i, s, { rad: 16 })); }
  else { const r = Math.min(h, (w / n) * 1.25, 320), step = n > 1 ? Math.min((w - r) / (n - 1), r * 0.8) : 0, left = x + (w - (r + step * (n - 1))) / 2; items.forEach((s, i) => box('ellipse', left + i * step, y + (h - r) / 2, r, r, i, s, { op: 0.86, pad: Math.round(r * 0.2) })); }

  const grp = uid('g'); const all = [...joins, ...out];
  all.forEach((e) => { e.x = Math.round(e.x); e.y = Math.round(e.y); e.w = Math.round(e.w); e.h = Math.round(e.h); e.grp = grp; });
  return all;
}
