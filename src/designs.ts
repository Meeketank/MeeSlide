// Flagship template designs. Every template is a named concept with its own cover
// composition and a purpose-built sequence of slide types (agenda, timeline, chart,
// pricing, kanban, comic panels, tracklist...) instead of one outline grammar.
// Elements use theme tokens throughout, so recolouring a deck still works, and
// everything is built from the shared El model so editor/presenter/PPTX export agree.
import type { Deck, El, ShapeKind, Slide } from './model';
import { emSpacing, newDeck, newEl, newSlide, para, paras, uid } from './model';
import { KITS } from './looks';
import { pickIllustration } from './layouts';
import { EXTRA_SLIDES } from './template-content';

export interface Blk { title: string; items: string[]; quote?: string }
export interface Concept { label: string; cover: string; seq: string[]; extra: string[]; close: string; font?: string; caps?: boolean; pro?: boolean }
interface Ctx { hero: string; ills: string; i: number; n: number; cat: string; name: string; font?: string; pro?: boolean }

const A = (i: number) => `th:a${(i % 5) + 1}`;
const txt = (t: string, x: number, y: number, w: number, h: number, o: Partial<El> = {}): El =>
  newEl('text', { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), paras: paras(t), font: 'body', size: 30, color: 'th:text', va: 't', auto: true, ...o, ...(o.ls ? { ls: emSpacing(o.ls, o.size ?? 30) } : {}) });
const ctr = (e: El): El => ({ ...e, paras: e.paras?.map((p) => ({ ...p, al: 'c' as const })) });
const shp = (kind: ShapeKind, x: number, y: number, w: number, h: number, fill: El['fill'], o: Partial<El> = {}): El =>
  newEl('shape', { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), shape: kind, fill, ...o });
const ill = (id: string, x: number, y: number, s: number, ctx: Ctx, o: Partial<El> = {}): El =>
  newEl('ill', { x: Math.round(x), y: Math.round(y), w: Math.round(s), h: Math.round(s), ill: id, ills: ctx.ills, c1: 'th:a1', c2: 'th:a2', c3: 'th:a3', ...o });
const card = (x: number, y: number, w: number, h: number, o: Partial<El> = {}): El =>
  shp('round', x, y, w, h, 'th:card', { rad: 26, name: 'Card', shadow: { x: 0, y: 10, b: 28, c: '#00000026' }, ...o });
const pill = (t: string, x: number, y: number, w: number, fill: string, o: Partial<El> = {}): El[] => [
  shp('pill', x, y, w, 40, fill, { name: 'Chip', ...o }),
  ctr(txt(t.toUpperCase(), x + 8, y + 6, w - 16, 30, { size: 17, color: '#ffffff', ls: 2, name: 'Chip label' })),
];
const head = (d: Deck, b: Blk, kicker: string, ctx?: Ctx, o: Partial<El> = {}): El[] => [
  txt(kicker.toUpperCase(), d.w * 0.07, d.h * 0.055, d.w * 0.7, 30, { size: 18, color: 'th:a1', ls: 4, name: 'Kicker', auto: false }),
  txt(b.title, d.w * 0.07, d.h * 0.1, d.w * 0.86, d.h * 0.16, { font: ctx?.font ?? 'head', size: Math.round(d.h * 0.072), va: 'm', name: 'Title', ...o }),
  shp('pill', d.w * 0.07, d.h * 0.245, 92, 9, { g: ['th:a1', 'th:a2'], a: 90 }, { name: 'Rule' }),
];
const bullets = (items: string[], x: number, y: number, w: number, h: number, size = 30, bul: 'dot' | 'check' | 'dash' = 'dot'): El =>
  newEl('text', { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), paras: items.map((t) => para(t, { bul })), font: 'body', size, color: 'th:text', lh: 1.45, auto: true, name: 'Body' });
const splitItem = (t: string): [string, string] => {
  const m = /^(.{2,44}?)(?::\s+|\s+—\s+|\s+-\s+)(.+)$/.exec(t);
  return m ? [m[1]!, m[2]!] : ['', t];
};
const rich = (t: string, x: number, y: number, w: number, h: number, o: Partial<El> = {}, light = false): El => {
  const [label, detail] = splitItem(t);
  const paras = label
    ? [para(label, {}, { b: true, c: light ? '#ffffff' : 'th:a1', z: Math.round((o.size ?? 26) * 1.08) }), para(detail, {}, { c: light ? '#ffffff' : 'th:text' })]
    : [para(detail, {}, { c: light ? '#ffffff' : 'th:text' })];
  return newEl('text', { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), paras, font: 'body', size: 26, color: light ? '#ffffff' : 'th:text', lh: 1.32, va: 'm', auto: true, name: 'Card text', ...o });
};
/** A short name for a chart's axis: the words before the colon, without a leading amount, cut between words. */
export const axisLabel = (t: string) => {
  const words = (splitItem(t)[0] || t).replace(/^[$€£₹]?\d[\d.,%xkKmM+]*(?=\s)\s*/, '').split(/\s+/);
  let s = words[0] ?? ''; for (const w of words.slice(1)) { if ((s + ' ' + w).length > 12) break; s += ' ' + w; }
  return s.replace(/[:,;]$/, '') || 'Item';
};
const num = (s: string) => { const m = /([\d.]+)/.exec(s.replace(/,/g, '')); return m ? parseFloat(m[1]!) : 0; };
const seed = (s: string) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);
const chartEl = (_d: Deck, kind: 'bar' | 'line' | 'area' | 'donut' | 'hbar', labels: string[], vals: number[], x: number, y: number, w: number, h: number, title?: string): El =>
  newEl('chart', { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), font: 'body', color: 'th:text', name: 'Chart',
    chart: { kind, labels, series: [{ name: title ?? 'Value', vals }], colors: ['th:a1', 'th:a2', 'th:a3', 'th:a4', 'th:a5'], legend: kind === 'donut', values: true, title, look: 'gradient', round: true, smooth: true, vary: kind === 'bar' || kind === 'hbar', grid: kind !== 'hbar' } });
const valsFrom = (items: string[], n = 6): number[] => {
  const got = items.map(num).filter((v) => v > 0);
  const base = got.length ? got : [42, 58, 51, 74, 69, 92];
  return Array.from({ length: n }, (_, i) => { const v = base[i % base.length]! * (i < got.length ? 1 : 1 + ((i * 37) % 5) * 0.08); return v >= 10 ? Math.round(v) : Math.round(v * 10) / 10; });
};

// ---------- covers: 16 distinct compositions ----------
function cover(d: Deck, b: Blk, c: Concept, ctx: Ctx): El[] {
  const W = d.w, H = d.h, title = b.title, sub = b.items[0] ?? '', font = c.font;
  const T = (x: number, y: number, w: number, h: number, size: number, o: Partial<El> = {}) =>
    txt(title, x, y, w, h, { font: font ?? 'head', size, va: 'm', name: 'Title', mk: 'title', caps: c.caps, ...o });
  const S = (x: number, y: number, w: number, o: Partial<El> = {}) =>
    txt(sub, x, y, w, H * 0.13, { size: 31, color: 'th:mute', name: 'Subtitle', ...o });
  switch (c.cover) {
    case 'keynote': return [
      shp('ellipse', W * 0.5 - 330, -H * 0.62, 660, 660, { g: ['th:a1', 'th:a2'], a: 140 }, { op: 0.32, name: 'Glow' }),
      ...pill(ctx.cat, W * 0.5 - 90, H * 0.13, 180, 'th:a1'),
      ctr(T(W * 0.08, H * 0.3, W * 0.84, H * 0.3, 104)),
      shp('pill', W * 0.5 - 55, H * 0.62, 110, 10, { g: ['th:a2', 'th:a3'], a: 90 }, { name: 'Rule' }),
      ctr(S(W * 0.2, H * 0.68, W * 0.6)),
      ill(ctx.hero, W * 0.5 - 52, H * 0.82, 104, ctx, { mk: 'hero' })];
    case 'poster': return [
      shp('rect', 0, 0, W * 0.055, H, { g: ['th:a1', 'th:a3'], a: 180 }, { name: 'Spine' }),
      txt([ctx.cat + ' · ' + ctx.name, ctx.name, ctx.cat].find((q) => q.length <= 36)!.toUpperCase(), W * 0.012, H * 0.06, 60, H * 0.88, { size: 19, color: '#ffffff', ls: 5, tdir: 'down', name: 'Spine label', auto: false }),
      T(W * 0.1, H * 0.1, W * 0.62, H * 0.52, 118, { va: 'b', lh: 0.98 }),
      S(W * 0.1, H * 0.66, W * 0.5),
      shp('burst', W * 0.7, H * 0.1, 330, 330, { g: ['th:a3', 'th:a4'], a: 130 }, { op: 0.92, r: 12, name: 'Burst' }),
      ill(ctx.hero, W * 0.755, H * 0.185, 190, ctx, { mk: 'hero' }),
      ...pill('Start here', W * 0.1, H * 0.84, 190, 'th:a2')];
    case 'editorial': return [
      shp('rect', W * 0.07, H * 0.08, W * 0.86, 3, 'th:text', { name: 'Rule' }),
      txt(ctx.cat.toUpperCase() + '  ·  ' + ctx.name.toUpperCase(), W * 0.07, H * 0.11, W * 0.7, 28, { size: 17, ls: 4, color: 'th:mute', name: 'Masthead' }),
      T(W * 0.07, H * 0.2, W * 0.58, H * 0.42, 92, { va: 't', lh: 1.02 }),
      shp('rect', W * 0.07, H * 0.66, 120, 6, 'th:a1', { name: 'Rule' }),
      S(W * 0.07, H * 0.72, W * 0.5),
      shp('round', W * 0.7, H * 0.2, W * 0.23, H * 0.62, { g: ['th:a1', 'th:a4'], a: 155 }, { rad: 8, name: 'Plate' }),
      ill(ctx.hero, W * 0.735, H * 0.34, 200, ctx, { mk: 'hero' }),
      txt('No. 01', W * 0.7, H * 0.85, W * 0.23, 30, { size: 18, color: 'th:mute', name: 'Folio', auto: false })];
    case 'split': return [
      shp('rect', W * 0.56, 0, W * 0.44, H, { g: ['th:a1', 'th:a2', 'th:a4'], a: 150 }, { name: 'Panel' }),
      shp('ellipse', W * 0.62, H * 0.16, 430, 430, '#ffffff', { op: 0.16, name: 'Halo' }),
      ill(ctx.hero, W * 0.665, H * 0.24, 300, ctx, { mk: 'hero' }),
      ...pill(ctx.cat, W * 0.07, H * 0.12, 180, 'th:a2'),
      T(W * 0.07, H * 0.24, W * 0.45, H * 0.36, 82, { va: 't', lh: 1.02 }),
      S(W * 0.07, H * 0.64, W * 0.42),
      shp('pill', W * 0.07, H * 0.82, 150, 10, 'th:a3', { name: 'Rule' })];
    case 'arch': return [
      shp('arch', W * 0.36, H * 0.06, W * 0.28, H * 0.88, { g: ['th:a3', 'th:a1'], a: 170 }, { op: 0.9, name: 'Arch' }),
      ill(ctx.hero, W * 0.425, H * 0.14, 190, ctx, { mk: 'hero' }),
      ctr(T(W * 0.14, H * 0.44, W * 0.72, H * 0.26, 76)),
      ctr(S(W * 0.24, H * 0.72, W * 0.52)),
      shp('heart', W * 0.16, H * 0.2, 54, 54, 'th:a3', { op: 0.85, r: -12, name: 'Accent' }),
      shp('sparkle', W * 0.8, H * 0.26, 46, 46, 'th:a4', { op: 0.9, name: 'Accent' })];
    case 'ticket': return [
      shp('ticket', W * 0.09, H * 0.14, W * 0.82, H * 0.72, 'th:card', { name: 'Ticket', shadow: { x: 0, y: 18, b: 40, c: '#00000030' } }),
      shp('rect', W * 0.68, H * 0.14, 3, H * 0.72, 'th:mute', { op: 0.5, name: 'Perforation' }),
      ...pill(ctx.cat, W * 0.14, H * 0.22, 170, 'th:a1'),
      T(W * 0.14, H * 0.32, W * 0.5, H * 0.3, 76, { va: 't' }),
      S(W * 0.14, H * 0.66, W * 0.48),
      ill(ctx.hero, W * 0.735, H * 0.26, 170, ctx, { mk: 'hero' }),
      ctr(txt('ADMIT ONE', W * 0.7, H * 0.62, W * 0.19, 34, { size: 22, ls: 4, color: 'th:a1', name: 'Stub', auto: false })),
      ctr(txt('★ ★ ★', W * 0.7, H * 0.7, W * 0.19, 34, { size: 24, color: 'th:a3', name: 'Stub', auto: false }))];
    case 'magazine': return [
      txt(ctx.name.toUpperCase(), W * 0.06, H * 0.05, W * 0.88, 54, { font: font ?? 'head', size: 44, ls: 6, name: 'Masthead' }),
      shp('rect', W * 0.06, H * 0.145, W * 0.88, 5, 'th:a1', { name: 'Rule' }),
      shp('round', W * 0.52, H * 0.2, W * 0.42, H * 0.68, { g: ['th:a2', 'th:a4'], a: 150 }, { rad: 18, name: 'Cover art' }),
      ill(ctx.hero, W * 0.615, H * 0.3, 270, ctx, { mk: 'hero' }),
      T(W * 0.06, H * 0.22, W * 0.42, H * 0.34, 68, { va: 't', lh: 1.02 }),
      S(W * 0.06, H * 0.6, W * 0.4),
      ...pill('Inside this issue', W * 0.06, H * 0.8, 230, 'th:a3')];
    case 'notebook': return [
      shp('rect', W * 0.09, 0, 3, H, 'th:a3', { op: 0.65, name: 'Margin' }),
      ...Array.from({ length: 9 }, (_, i) => shp('rect', 0, H * (0.14 + i * 0.095), W, 2, 'th:a2', { op: 0.28, name: 'Rule line' })),
      shp('rect', W * 0.72, H * 0.08, 190, 52, 'th:a4', { r: 6, op: 0.75, name: 'Tape' }),
      T(W * 0.13, H * 0.18, W * 0.72, H * 0.34, 84, { va: 't', lh: 1.05 }),
      S(W * 0.13, H * 0.56, W * 0.62),
      ill(ctx.hero, W * 0.76, H * 0.52, 210, ctx, { mk: 'hero', r: 4 }),
      txt('✎ ' + ctx.cat, W * 0.13, H * 0.84, 320, 34, { size: 22, color: 'th:a1', name: 'Note', auto: false })];
    case 'comic': return [
      shp('round', W * 0.04, H * 0.05, W * 0.6, H * 0.9, { g: ['th:a4', 'th:a3'], a: 140 }, { rad: 14, stroke: { c: 'th:text', w: 6 }, name: 'Panel' }),
      shp('round', W * 0.67, H * 0.05, W * 0.29, H * 0.52, 'th:card', { rad: 14, stroke: { c: 'th:text', w: 6 }, name: 'Panel' }),
      shp('round', W * 0.67, H * 0.61, W * 0.29, H * 0.34, { g: ['th:a1', 'th:a2'], a: 140 }, { rad: 14, stroke: { c: 'th:text', w: 6 }, name: 'Panel' }),
      T(W * 0.08, H * 0.14, W * 0.52, H * 0.44, 88, { va: 't', lh: 0.98, tstroke: { c: 'th:text', w: 2 } }),
      S(W * 0.08, H * 0.66, W * 0.5, { color: 'th:text' }),
      ill(ctx.hero, W * 0.72, H * 0.11, 230, ctx, { mk: 'hero' }),
      ctr(txt('POW!', W * 0.69, H * 0.68, W * 0.25, 70, { font: 'head', size: 58, color: '#ffffff', name: 'Sfx', r: -6 }))];
    case 'terminal': return [
      shp('round', W * 0.08, H * 0.1, W * 0.84, H * 0.8, '#0a0f0d', { rad: 20, stroke: { c: 'th:a1', w: 2 }, name: 'Window', shadow: { x: 0, y: 22, b: 50, c: '#00000055' } }),
      shp('ellipse', W * 0.11, H * 0.145, 18, 18, '#ff5f57', { name: 'Dot' }), shp('ellipse', W * 0.135, H * 0.145, 18, 18, '#febc2e', { name: 'Dot' }), shp('ellipse', W * 0.16, H * 0.145, 18, 18, '#28c840', { name: 'Dot' }),
      txt('~/' + ctx.name.toLowerCase().replace(/\s+/g, '-') + ' — zsh', W * 0.2, H * 0.135, 500, 30, { font: 'Space Mono', size: 19, color: '#8fae9b', name: 'Window title' }),
      txt('$ ./present --deck', W * 0.13, H * 0.24, 600, 36, { font: 'Space Mono', size: 26, color: 'th:a1', name: 'Prompt', auto: false }),
      T(W * 0.13, H * 0.32, W * 0.62, H * 0.32, 76, { color: '#eafff2', va: 't' }),
      S(W * 0.13, H * 0.68, W * 0.55, { color: '#9fd8b4', font: 'Space Mono', size: 25 }),
      ill(ctx.hero, W * 0.72, H * 0.34, 190, ctx, { mk: 'hero' }),
      txt('▮', W * 0.13, H * 0.82, 40, 36, { font: 'Space Mono', size: 28, color: 'th:a1', name: 'Cursor', auto: false })];
    case 'swiss': return [
      shp('rect', 0, 0, W * 0.34, H, 'th:a1', { name: 'Block' }),
      txt('01', W * 0.05, H * 0.08, 300, 130, { font: 'head', size: 104, color: '#ffffff', name: 'Index', auto: false }),
      txt(ctx.cat.toUpperCase(), W * 0.05, H * 0.82, 320, 30, { size: 19, ls: 5, color: '#ffffff', name: 'Cat' }),
      T(W * 0.4, H * 0.16, W * 0.54, H * 0.4, 80, { va: 't', lh: 1.0 }),
      shp('rect', W * 0.4, H * 0.6, W * 0.54, 4, 'th:text', { name: 'Rule' }),
      S(W * 0.4, H * 0.66, W * 0.5),
      ill(ctx.hero, W * 0.78, H * 0.76, 120, ctx, { mk: 'hero' })];
    case 'collage': return [
      shp('round', W * 0.58, H * 0.08, 330, 400, '#ffffff', { r: 5, rad: 10, name: 'Photo', shadow: { x: 0, y: 16, b: 34, c: '#00000033' } }),
      shp('round', W * 0.6, H * 0.11, 290, 300, { g: ['th:a1', 'th:a4'], a: 150 }, { r: 5, rad: 6, name: 'Photo art' }),
      ill(ctx.hero, W * 0.635, H * 0.16, 210, ctx, { mk: 'hero', r: 5 }),
      shp('round', W * 0.74, H * 0.52, 270, 320, '#ffffff', { r: -6, rad: 10, name: 'Photo', shadow: { x: 0, y: 16, b: 34, c: '#00000033' } }),
      shp('round', W * 0.755, H * 0.545, 235, 235, { g: ['th:a3', 'th:a2'], a: 150 }, { r: -6, rad: 6, name: 'Photo art' }),
      shp('rect', W * 0.66, H * 0.05, 150, 44, 'th:a4', { r: -8, op: 0.8, name: 'Tape' }),
      T(W * 0.07, H * 0.16, W * 0.48, H * 0.4, 82, { va: 't', lh: 1.0, r: -2 }),
      S(W * 0.07, H * 0.6, W * 0.42),
      ...pill(ctx.cat, W * 0.07, H * 0.8, 190, 'th:a1')];
    case 'dashboard': return [
      ...pill('● LIVE · ' + ctx.cat, W * 0.07, H * 0.09, 230, 'th:a5'),
      T(W * 0.07, H * 0.19, W * 0.55, H * 0.3, 78, { va: 't', lh: 1.02 }),
      S(W * 0.07, H * 0.52, W * 0.48),
      card(W * 0.62, H * 0.12, W * 0.31, H * 0.5, { name: 'Panel' }),
      chartEl(d, 'area', ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], valsFrom(b.items), W * 0.645, H * 0.17, W * 0.26, H * 0.36),
      ...[0, 1, 2].map((i) => card(W * (0.07 + i * 0.3), H * 0.72, W * 0.27, H * 0.18, { name: 'Kpi' })),
      ...['▲ 18% growth', '96% retention', '4.8 ★ rating'].map((s, i) =>
        ctr(txt(s, W * (0.07 + i * 0.3), H * 0.775, W * 0.27, 44, { font: 'head', size: 32, color: A(i), name: 'Kpi label' })))];
    case 'stage': return [
      shp('triangle', W * 0.3, 0, W * 0.4, H * 0.86, { g: ['th:a4', 'th:a1'], a: 180 }, { op: 0.22, name: 'Spotlight' }),
      shp('ellipse', W * 0.34, H * 0.78, W * 0.32, 70, 'th:a4', { op: 0.35, name: 'Stage glow' }),
      shp('sunburst', W * 0.5 - 150, H * 0.04, 300, 300, 'th:a4', { op: 0.28, name: 'Sunburst' }),
      ill('trophy', W * 0.5 - 85, H * 0.1, 170, ctx, { mk: 'hero' }),
      ctr(T(W * 0.12, H * 0.38, W * 0.76, H * 0.26, 88)),
      ctr(S(W * 0.24, H * 0.67, W * 0.52)),
      ...[0.12, 0.24, 0.72, 0.84].map((x, i) => shp('sparkle', W * x, H * (0.16 + (i % 2) * 0.42), 42, 42, A(i + 2), { op: 0.9, name: 'Sparkle' }))];
    case 'player': return [
      card(W * 0.08, H * 0.1, W * 0.84, H * 0.8, { rad: 36, name: 'Player' }),
      shp('round', W * 0.13, H * 0.18, 300, 300, { g: ['th:a1', 'th:a3', 'th:a2'], a: 145 }, { rad: 24, name: 'Album' }),
      ill(ctx.hero, W * 0.175, H * 0.24, 200, ctx, { mk: 'hero' }),
      T(W * 0.42, H * 0.2, W * 0.44, H * 0.26, 64, { va: 't' }),
      S(W * 0.42, H * 0.48, W * 0.42, { size: 27 }),
      shp('pill', W * 0.42, H * 0.62, W * 0.42, 10, 'th:mute', { op: 0.35, name: 'Progress' }),
      shp('pill', W * 0.42, H * 0.62, W * 0.27, 10, { g: ['th:a1', 'th:a3'], a: 90 }, { name: 'Progress fill' }),
      shp('ellipse', W * 0.595, H * 0.685, 76, 76, { g: ['th:a1', 'th:a3'], a: 135 }, { name: 'Play button' }),
      shp('play', W * 0.61, H * 0.7, 42, 42, '#ffffff', { name: 'Play' }),
      ctr(txt('⏮           ⏭', W * 0.42, H * 0.71, W * 0.42, 60, { size: 40, color: 'th:a1', name: 'Controls', auto: false }))];
    case 'letter': return [
      card(W * 0.14, H * 0.08, W * 0.72, H * 0.84, { rad: 10, name: 'Letter' }),
      shp('heart', W * 0.76, H * 0.13, 56, 56, 'th:a3', { r: 12, name: 'Seal' }),
      txt('Dear everyone,', W * 0.2, H * 0.16, 420, 44, { font: 'Caveat', size: 40, color: 'th:mute', name: 'Greeting', auto: false }),
      T(W * 0.2, H * 0.26, W * 0.6, H * 0.3, 80, { va: 't' }),
      S(W * 0.2, H * 0.6, W * 0.55),
      ill(ctx.hero, W * 0.68, H * 0.58, 150, ctx, { mk: 'hero' }),
      txt('— with love', W * 0.2, H * 0.8, 300, 40, { font: 'Caveat', size: 36, color: 'th:a1', name: 'Signoff', auto: false })];
    case 'profile': return [
      shp('ellipse', W * 0.5 - 150, H * 0.07, 300, 300, { g: ['th:a1', 'th:a3'], a: 140 }, { name: 'Avatar ring' }),
      ill(ctx.hero, W * 0.5 - 105, H * 0.115, 210, ctx, { mk: 'hero' }),
      ctr(T(W * 0.14, H * 0.5, W * 0.72, H * 0.24, 84)),
      ctr(S(W * 0.24, H * 0.745, W * 0.52)),
      ...pill(ctx.cat, W * 0.5 - 95, H * 0.89, 190, 'th:a2')];
    case 'band': return [ // Google-Slides-style top band, title anchored low-left
      shp('rect', 0, 0, W, H * 0.3, { g: ['th:a1', 'th:a2'], a: 90 }, { name: 'Band' }),
      ill(ctx.hero, W * 0.8, H * 0.045, 150, ctx, { mk: 'hero' }),
      txt(ctx.cat.toUpperCase(), W * 0.07, H * 0.1, 500, 30, { size: 19, ls: 5, color: '#ffffff', name: 'Cat' }),
      T(W * 0.07, H * 0.4, W * 0.78, H * 0.3, 92, { va: 't', lh: 1.0 }),
      shp('rect', W * 0.07, H * 0.74, 140, 8, 'th:a3', { name: 'Rule' }),
      S(W * 0.07, H * 0.79, W * 0.62)];
    case 'rail': return [ // slim right rail with vertical label, airy left column
      shp('rect', W * 0.88, 0, W * 0.12, H, { g: ['th:a2', 'th:a4'], a: 180 }, { name: 'Rail' }),
      txt(ctx.cat.toUpperCase(), W * 0.905, H * 0.08, 60, H * 0.8, { size: 19, ls: 6, color: '#ffffff', tdir: 'down', name: 'Rail label', auto: false }),
      ill(ctx.hero, W * 0.07, H * 0.09, 120, ctx, { mk: 'hero' }),
      T(W * 0.07, H * 0.34, W * 0.74, H * 0.32, 88, { va: 't', lh: 1.0 }),
      S(W * 0.07, H * 0.7, W * 0.66),
      shp('pill', W * 0.07, H * 0.87, 110, 9, 'th:a1', { name: 'Rule' })];
    case 'frame': return [ // luxury double frame, centred serif
      shp('rect', W * 0.045, H * 0.06, W * 0.91, H * 0.88, null, { stroke: { c: 'th:a1', w: 3 }, name: 'Frame' }),
      shp('rect', W * 0.06, H * 0.085, W * 0.88, H * 0.83, null, { stroke: { c: 'th:a3', w: 1 }, name: 'Frame inner' }),
      ctr(txt('✦  ' + ctx.cat.toUpperCase() + '  ✦', W * 0.2, H * 0.14, W * 0.6, 30, { size: 18, ls: 6, color: 'th:a1', name: 'Cat' })),
      ctr(T(W * 0.14, H * 0.26, W * 0.72, H * 0.3, 86)),
      shp('diamond', W * 0.5 - 14, H * 0.6, 28, 28, 'th:a3', { name: 'Diamond' }),
      ctr(S(W * 0.24, H * 0.67, W * 0.52)),
      ill(ctx.hero, W * 0.5 - 45, H * 0.8, 90, ctx, { mk: 'hero' })];
    case 'diagonal': return [ // bold diagonal colour field
      shp('triangle', W * 0.42, 0, W * 0.58, H, { g: ['th:a1', 'th:a3'], a: 140 }, { r: 180, name: 'Diagonal' }),
      ill(ctx.hero, W * 0.72, H * 0.12, 210, ctx, { mk: 'hero' }),
      ...pill(ctx.cat, W * 0.07, H * 0.12, 180, 'th:a2'),
      T(W * 0.07, H * 0.26, W * 0.42, H * 0.36, 86, { va: 't', lh: 1.0 }),
      S(W * 0.07, H * 0.66, W * 0.44)];
    case 'orb': return [ // giant gradient orb right, title left (Canva gradient style)
      shp('ellipse', W * 0.56, -H * 0.28, 680, 680, { g: ['th:a1', 'th:a3', 'th:a2'], a: 135 }, { op: 0.92, name: 'Orb' }),
      shp('ellipse', W * 0.63, -H * 0.18, 500, 500, null, { stroke: { c: '#ffffff', w: 2 }, op: 0.5, name: 'Orb ring' }),
      ill(ctx.hero, W * 0.7, H * 0.16, 230, ctx, { mk: 'hero' }),
      txt(ctx.cat.toUpperCase(), W * 0.07, H * 0.14, 460, 30, { size: 18, ls: 5, color: 'th:a1', name: 'Cat' }),
      T(W * 0.07, H * 0.24, W * 0.485, H * 0.38, 90, { va: 't', lh: 1.0 }),
      S(W * 0.07, H * 0.66, W * 0.48)];
    case 'grid': return [ // four-quadrant data grid cover
      ...[0, 1, 2, 3].map((i) => card(W * (0.62 + (i % 2) * 0.17), H * (0.12 + Math.floor(i / 2) * 0.38), W * 0.15, H * 0.33, { name: 'Quadrant' })),
      ill(ctx.hero, W * 0.645, H * 0.16, 110, ctx, { mk: 'hero' }),
      chartEl(d, 'bar', ['A', 'B', 'C'], valsFrom(b.items, 3), W * 0.8, H * 0.17, W * 0.13, H * 0.22),
      ctr(txt('▲ 18%', W * 0.62, H * 0.58, W * 0.15, 50, { font: 'head', size: 40, color: 'th:a1', name: 'Stat' })),
      ctr(txt('4.8 ★', W * 0.79, H * 0.58, W * 0.15, 50, { font: 'head', size: 40, color: 'th:a3', name: 'Stat' })),
      ...pill(ctx.cat, W * 0.07, H * 0.12, 180, 'th:a1'),
      T(W * 0.07, H * 0.26, W * 0.5, H * 0.36, 82, { va: 't', lh: 1.02 }),
      S(W * 0.07, H * 0.66, W * 0.46)];
    case 'baseline': return [ // minimal: huge title sitting on a baseline rule
      ill(ctx.hero, W * 0.82, H * 0.1, 130, ctx, { mk: 'hero' }),
      txt(ctx.cat.toUpperCase() + ' — ' + ctx.name.toUpperCase(), W * 0.07, H * 0.12, W * 0.7, 30, { size: 17, ls: 4, color: 'th:mute', name: 'Cat' }),
      T(W * 0.07, H * 0.34, W * 0.86, H * 0.34, 104, { va: 'b', lh: 0.98 }),
      shp('rect', W * 0.07, H * 0.72, W * 0.86, 5, 'th:a1', { name: 'Baseline' }),
      S(W * 0.07, H * 0.77, W * 0.64)];
    case 'browser': return [ // product window mockup (SaaS / PowerPoint product style)
      card(W * 0.48, H * 0.12, W * 0.45, H * 0.76, { rad: 22, name: 'Window' }),
      shp('rect', W * 0.48, H * 0.12, W * 0.45, 52, 'th:a1', { op: 0.16, name: 'Window bar' }),
      ...[0, 1, 2].map((i) => shp('ellipse', W * (0.505 + i * 0.028), H * 0.145, 16, 16, A(i + 2), { name: 'Dot' })),
      shp('pill', W * 0.61, H * 0.14, W * 0.28, 26, 'th:card', { name: 'Url bar' }),
      ill(ctx.hero, W * 0.6, H * 0.26, 200, ctx, { mk: 'hero' }),
      ...[0, 1, 2].map((i) => shp('pill', W * 0.53, H * (0.68 + i * 0.07), W * (0.35 - i * 0.07), 16, A(i), { op: 0.55, name: 'Skeleton line' })),
      ...pill(ctx.cat, W * 0.07, H * 0.14, 180, 'th:a2'),
      T(W * 0.07, H * 0.28, W * 0.38, H * 0.34, 76, { va: 't', lh: 1.02 }),
      S(W * 0.07, H * 0.66, W * 0.36)];
    case 'bars': return [ // ascending bars graphic, growth story
      ...[0.32, 0.5, 0.68, 0.88].map((hh, i) => shp('round', W * (0.64 + i * 0.085), H * (0.92 - hh), W * 0.06, H * hh, { g: [A(i), A(i + 1)], a: 180 }, { rad: 14, name: 'Bar' })),
      ill(ctx.hero, W * 0.72, H * 0.06, 120, ctx, { mk: 'hero' }),
      txt(ctx.cat.toUpperCase(), W * 0.07, H * 0.14, 460, 30, { size: 18, ls: 5, color: 'th:a1', name: 'Cat' }),
      T(W * 0.07, H * 0.24, W * 0.54, H * 0.36, 88, { va: 't', lh: 1.0 }),
      S(W * 0.07, H * 0.64, W * 0.46),
      shp('pill', W * 0.07, H * 0.84, 150, 10, 'th:a3', { name: 'Rule' })];
    default: return cover(d, b, { ...c, cover: 'split' }, ctx);
  }
}


/** Layered scene behind a cover: halo rings, dot grid, orbit shapes and a second
 *  small illustration, so covers read as composed scenes, not one sticker on a blob. */
function scene(d: Deck, ctx: Ctx): El[] {
  const W = d.w, H = d.h, k = seed(ctx.name);
  if (ctx.pro) {
    const dots = Array.from({ length: 20 }, (_, i) => shp('ellipse', W * 0.88 + (i % 5) * 22, H * 0.08 + Math.floor(i / 5) * 22, 6, 6, 'th:a1', { op: 0.35, name: 'Scene dot' }));
    return [
      shp('rect', 0, 0, W, 10, { g: ['th:a1', 'th:a2'], a: 90 }, { name: 'Scene band' }),
      shp('rect', W * 0.07, H * 0.93, W * 0.86, 2, 'th:text', { op: 0.25, name: 'Scene rule' }),
      shp('ellipse', W * 0.8, -H * 0.42, 460, 460, null, { stroke: { c: 'th:a1', w: 2 }, op: 0.22, name: 'Scene ring' }),
      ...dots,
    ];
  }
  const dots = Array.from({ length: 12 }, (_, i) => shp('ellipse', W * 0.86 + (i % 4) * 26, H * 0.07 + Math.floor(i / 4) * 26, 9, 9, A(i + k), { op: 0.55, name: 'Scene dot' }));
  return [
    shp('ellipse', W * (0.62 + (k % 3) * 0.06), -H * 0.34, 520, 520, null, { stroke: { c: 'th:a2', w: 3 }, op: 0.35, name: 'Scene ring' }),
    shp('ellipse', W * (0.68 + (k % 3) * 0.06), -H * 0.24, 380, 380, null, { stroke: { c: 'th:a3', w: 2 }, op: 0.3, name: 'Scene ring' }),
    shp('blob2', -W * 0.08, H * 0.68, 340, 300, { g: ['th:a2', 'th:a4'], a: 140 }, { op: 0.2, name: 'Scene blob' }),
    shp('wave', 0, H * 0.9, W, H * 0.1, { g: ['th:a1', 'th:a3'], a: 90 }, { op: 0.16, name: 'Scene wave' }),
    ...dots,
    shp('sparkle', W * 0.08, H * 0.86, 34, 34, 'th:a4', { op: 0.8, name: 'Scene sparkle' }),
    shp('star', W * 0.93, H * 0.82, 30, 30, 'th:a3', { op: 0.75, r: 18, name: 'Scene star' }),
  ];
}

// ---------- inner slide compositions ----------
const c0 = (ctx: Ctx): Concept => ({ label: ctx.name, cover: 'ticket', seq: [], extra: [], close: 'glow', font: ctx.font });
function inner(d: Deck, b: Blk, kind: string, ctx: Ctx): El[] {
  const W = d.w, H = d.h, items = b.items.length ? b.items : ['Add your point here'];
  const kick = `${ctx.name} · ${String(ctx.i).padStart(2, '0')}/${String(ctx.n).padStart(2, '0')}`;
  switch (kind) {
    case 'agenda': return [...head(d, b, kick, ctx),
      ...items.slice(0, 5).flatMap((t, i) => [
        txt(String(i + 1).padStart(2, '0'), W * 0.07, H * (0.3 + i * 0.135), 90, 56, { font: 'head', size: 44, color: A(i), name: 'Row number' }),
        txt(t, W * 0.16, H * (0.305 + i * 0.135), W * 0.62, 62, { size: t.length > 58 ? 27 : 33, va: 'm', name: 'Row' }),
        shp('rect', W * 0.07, H * (0.395 + i * 0.135), W * 0.86, 2, 'th:mute', { op: 0.3, name: 'Row rule' })])];
    case 'timeline': { const n = Math.min(items.length, 4);
      return [...head(d, b, kick, ctx),
        shp('pill', W * 0.08, H * 0.52, W * 0.84, 8, { g: ['th:a1', 'th:a3'], a: 90 }, { name: 'Track' }),
        ...items.slice(0, n).flatMap((t, i) => { const x = n === 1 ? W * 0.5 : W * (0.145 + i * (0.71 / (n - 1))), up = i % 2 === 0;
          return [shp('ellipse', x - 17, H * 0.52 - 13, 34, 34, A(i), { name: 'Node', stroke: { c: 'th:bg', w: 5 } }),
            card(x - 135, up ? H * 0.3 : H * 0.62, 270, H * 0.17, { name: 'Card' }),
            ctr(txt(t, x - 120, (up ? H * 0.3 : H * 0.62) + 10, 240, H * 0.145, { size: t.length > 48 ? 21 : 25, va: 'm', name: 'Card text' }))]; })]; }
    case 'steps': { const n = Math.min(items.length, 4);
      return [...head(d, b, kick, ctx),
        ...items.slice(0, n).flatMap((t, i) => { const x = W * 0.07 + i * (W * 0.86 / n);
          return [shp('chevron', x, H * 0.34, W * 0.86 / n - 14, 74, { g: [A(i), A(i + 1)], a: 90 }, { name: 'Step' }),
            ctr(txt('STEP ' + (i + 1), x + 18, H * 0.34 + 20, W * 0.86 / n - 50, 38, { font: 'head', size: 26, color: '#ffffff', name: 'Step label', auto: false })),
            txt(t, x + 8, H * 0.5, W * 0.86 / n - 30, H * 0.36, { size: t.length > 52 ? 23 : 28, name: 'Step text' })]; })]; }
    case 'chart-bar': case 'chart-line': case 'chart-area': case 'chart-donut': case 'chart-hbar': {
      const kindMap = { 'chart-bar': 'bar', 'chart-line': 'line', 'chart-area': 'area', 'chart-donut': 'donut', 'chart-hbar': 'hbar' } as const;
      const labels = items.map(axisLabel).slice(0, 5);
      while (labels.length < 3) labels.push(['Q1', 'Q2', 'Q3', 'Q4'][labels.length]!);
      return [...head(d, b, kick, ctx),
        card(W * 0.07, H * 0.29, W * 0.58, H * 0.62, { name: 'Panel' }),
        chartEl(d, kindMap[kind], labels, valsFrom(items, labels.length), W * 0.1, H * 0.33, W * 0.52, H * 0.54),
        ...items.slice(0, 3).flatMap((t, i) => [card(W * 0.69, H * (0.29 + i * 0.215), W * 0.24, H * 0.185, { name: 'Card' }),
          txt(t, W * 0.715, H * (0.31 + i * 0.215), W * 0.19, H * 0.14, { size: 26, va: 'm', name: 'Card text' }),
          shp('pill', W * 0.715, H * (0.29 + i * 0.215), 54, 8, A(i), { name: 'Accent' })])]; }
    case 'dashboard': return [...head(d, b, kick, ctx),
      ...items.slice(0, 3).flatMap((t, i) => { const m = /^(\S+)\s*(.*)$/.exec(t)!;
        return [card(W * (0.07 + i * 0.295), H * 0.29, W * 0.265, H * 0.26, { name: 'Kpi' }),
          txt(m[1]!.replace(/:$/, ''), W * (0.095 + i * 0.295), H * 0.32, W * 0.22, 74, { font: 'head', size: 58, color: A(i), name: 'Stat' }),
          txt(m[2] || t, W * (0.095 + i * 0.295), H * 0.45, W * 0.22, 52, { size: 24, color: 'th:mute', name: 'Label' })]; }),
      card(W * 0.07, H * 0.6, W * 0.86, H * 0.32, { name: 'Panel' }),
      chartEl(d, 'area', ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], valsFrom(items), W * 0.1, H * 0.625, W * 0.8, H * 0.27)];
    case 'stats': return [...head(d, b, kick, ctx),
      ...items.slice(0, 3).flatMap((t, i) => { const m = /^(\S+)\s*(.*)$/.exec(t)!;
        return [shp('ellipse', W * (0.09 + i * 0.3), H * 0.32, 250, 250, { g: [A(i), A(i + 1)], a: 140 }, { op: 0.92, name: 'Orb' }),
          ctr(txt(m[1]!.replace(/:$/, ''), W * (0.09 + i * 0.3) + 14, H * 0.32 + 82, 222, 80, { font: 'head', size: 62, color: '#ffffff', va: 'm', name: 'Stat' })),
          ctr(txt(m[2] || '', W * (0.07 + i * 0.3), H * 0.72, W * 0.27, 60, { size: 27, color: 'th:mute', name: 'Label' }))]; })];
    case 'bignum': { const m = /^(\S+)\s*(.*)$/.exec(items[0]!)!;
      return [shp('ellipse', W * 0.58, -H * 0.3, 620, 620, { g: ['th:a1', 'th:a3'], a: 140 }, { op: 0.3, name: 'Glow' }),
        txt(kick.toUpperCase(), W * 0.07, H * 0.1, W * 0.7, 30, { size: 18, ls: 4, color: 'th:a1', name: 'Kicker', auto: false }),
        txt(b.title, W * 0.07, H * 0.16, W * 0.8, H * 0.18, { font: 'head', size: 54, name: 'Title' }),
        txt(m[1]!.replace(/:$/, ''), W * 0.07, H * 0.34, W * 0.7, H * 0.34, { font: 'head', size: 190, tgrad: ['th:a1', 'th:a3'], name: 'Stat' }),
        txt([m[2], ...items.slice(1)].filter(Boolean).join('  ·  '), W * 0.07, H * 0.74, W * 0.8, 60, { size: 31, color: 'th:mute', name: 'Label' })]; }
    case 'pricing': { const tiers = items.length >= 3 ? items.slice(0, 3) : [...items, 'Pro — everything, priority help', 'Team — shared space, admin tools'].slice(0, 3);
      return [...head(d, b, kick, ctx),
        ...tiers.flatMap((t, i) => { const mid = i === 1, x = W * (0.07 + i * 0.295), y = mid ? H * 0.26 : H * 0.32, hgt = mid ? H * 0.66 : H * 0.54;
          const parts = t.split(/[-—:]/).map((s) => s.trim());
          return [shp('round', x, y, W * 0.265, hgt, mid ? { g: ['th:a1', 'th:a2'], a: 150 } : 'th:card', { rad: 28, name: 'Tier', shadow: { x: 0, y: 14, b: 34, c: '#0000002b' } }),
            ...(mid ? pill('Most popular', x + W * 0.045, y - 20, 190, 'th:a3') : []),
            ctr(txt(parts[0]!, x + 16, y + 34, W * 0.265 - 32, 48, { font: 'head', size: 36, color: mid ? '#ffffff' : 'th:text', name: 'Tier name' })),
            ctr(txt(parts.slice(1).join(' — ') || 'Everything you need', x + 24, y + 104, W * 0.265 - 48, hgt - 150, { size: 26, color: mid ? '#ffffff' : 'th:mute', name: 'Tier text' })),
            shp('pill', x + W * 0.045, y + hgt - 74, W * 0.175, 48, mid ? '#ffffff' : 'th:a1', { name: 'Cta' }),
            ctr(txt('Choose', x + W * 0.045, y + hgt - 64, W * 0.175, 32, { size: 22, color: mid ? 'th:a1' : '#ffffff', name: 'Cta label', auto: false }))]; })]; }
    case 'table': { const rows = items.slice(0, 5).map((t) => { const p = t.split(/[-—:]/).map((s) => s.trim()); return [p[0]!, p.slice(1).join(' — ') || '—']; });
      return [...head(d, b, kick, ctx),
        newEl('table', { x: W * 0.07, y: H * 0.3, w: W * 0.86, h: H * 0.58, name: 'Table',
          table: { rows: [[b.title, 'Details'], ...rows], hdr: true, band: true, hc: 'th:a1', hf: '#ffffff', bc: 'th:card', bf: 'th:text', line: 'th:mute', size: 24, widths: [0.42, 0.58] } })]; }
    case 'compare': { const half = Math.ceil(items.length / 2);
      return [...head(d, b, kick, ctx),
        shp('round', W * 0.07, H * 0.29, W * 0.4, H * 0.62, { g: ['th:a4', 'th:a3'], a: 150 }, { rad: 28, op: 0.2, name: 'Side' }),
        shp('round', W * 0.53, H * 0.29, W * 0.4, H * 0.62, { g: ['th:a1', 'th:a5'], a: 150 }, { rad: 28, op: 0.2, name: 'Side' }),
        txt('BEFORE', W * 0.1, H * 0.33, 240, 36, { font: 'head', size: 27, ls: 3, color: 'th:a4', name: 'Side label', auto: false }),
        txt('AFTER', W * 0.56, H * 0.33, 240, 36, { font: 'head', size: 27, ls: 3, color: 'th:a1', name: 'Side label', auto: false }),
        bullets(items.slice(0, half), W * 0.1, H * 0.42, W * 0.34, H * 0.42, items.some((x) => x.length > 58) ? 25 : 29, 'dash'),
        bullets(items.slice(half).length ? items.slice(half) : ['Better, faster, calmer'], W * 0.56, H * 0.42, W * 0.34, H * 0.42, items.some((x) => x.length > 58) ? 25 : 29, 'check'),
        shp('ellipse', W * 0.5 - 42, H * 0.53, 84, 84, { g: ['th:a2', 'th:a3'], a: 130 }, { name: 'Vs' }),
        ctr(txt('VS', W * 0.5 - 42, H * 0.53 + 24, 84, 40, { font: 'head', size: 32, color: '#ffffff', name: 'Vs label', auto: false }))]; }
    case 'columns': { const n = Math.min(Math.max(items.length, 2), 4);
      return [...head(d, b, kick, ctx),
        ...items.slice(0, n).flatMap((t, i) => { const x = W * 0.07 + i * (W * 0.86 / n);
          return [card(x, H * 0.3, W * 0.86 / n - 20, H * 0.6, { name: 'Card' }),
            shp('ellipse', x + 24, H * 0.34, 56, 56, A(i), { name: 'Dot' }),
            ctr(txt(String(i + 1), x + 24, H * 0.34 + 12, 56, 36, { font: 'head', size: 28, color: '#ffffff', name: 'Dot label', auto: false })),
            txt(t, x + 24, H * 0.46, W * 0.86 / n - 68, H * 0.4, { size: t.length > 54 ? 23 : 28, name: 'Card text' })]; })]; }
    case 'checklist': { const n = Math.min(items.length, 5), gap = 0.56 / n;
      return [...head(d, b, kick, ctx),
      card(W * 0.07, H * 0.29, W * 0.56, H * 0.62, { name: 'Panel' }),
      ...items.slice(0, n).flatMap((t, i) => [
        shp('ellipse', W * 0.11, H * (0.32 + (i + 0.5) * gap) - 19, 38, 38, A(i), { name: 'Check dot' }),
        shp('check', W * 0.11 + 10, H * (0.32 + (i + 0.5) * gap) - 8, 18, 16, '#ffffff', { name: 'Check' }),
        txt(t, W * 0.165, H * (0.32 + i * gap), W * 0.44, H * gap, { size: t.length > 58 ? 24 : 30, va: 'm', name: 'Row' })]),
      shp('round', W * 0.68, H * 0.29, W * 0.25, H * 0.62, { g: ['th:a2', 'th:a4'], a: 150 }, { rad: 28, name: 'Art panel' }),
      ill(pickIllustration(b.title + ' ' + items.join(' '), ctx.i), W * 0.72, H * 0.42, 220, ctx, { mk: 'hero' })]; }
    case 'kanban': { const cols = ['To do', 'Doing', 'Done'];
      return [...head(d, b, kick, ctx),
        ...cols.flatMap((cname, ci) => { const x = W * (0.07 + ci * 0.295);
          const mine = items.filter((_, i) => i % 3 === ci);
          return [shp('round', x, H * 0.29, W * 0.265, H * 0.62, 'th:card', { rad: 22, op: 0.65, name: 'Column' }),
            ...pill(cname, x + 20, H * 0.315, 150, A(ci)),
            ...(mine.length ? mine : ['Nothing here yet']).slice(0, 3).flatMap((t, i) => [
              card(x + 16, H * (0.4 + i * 0.165), W * 0.265 - 32, H * 0.14, { rad: 16, name: 'Card' }),
              txt(t, x + 34, H * (0.405 + i * 0.165), W * 0.265 - 68, H * 0.13, { size: t.length > 52 ? 21 : 25, va: 'm', name: 'Card text' })])]; })]; }
    case 'funnel': { const n = Math.min(items.length, 4);
      return [...head(d, b, kick, ctx),
        ...items.slice(0, n).flatMap((t, i) => { const wdt = W * (0.72 - i * 0.1), x = W * 0.5 - wdt / 2;
          return [shp('trapezoid', x, H * (0.3 + i * 0.155), wdt, H * 0.13, { g: [A(i), A(i + 1)], a: 90 }, { name: 'Funnel stage', r: 180 }),
            ctr(txt(t, x + wdt * 0.16, H * (0.3 + i * 0.155) + 10, wdt * 0.68, 70, { font: 'head', size: t.length > 48 ? 23 : 29, color: '#ffffff', va: 'm', name: 'Stage label' }))]; })]; }
    case 'matrix': { const labels = ['Strengths', 'Weaknesses', 'Opportunities', 'Threats'];
      return [...head(d, b, kick, ctx),
        ...labels.flatMap((lb, i) => { const x = W * (0.07 + (i % 2) * 0.44), y = H * (0.29 + Math.floor(i / 2) * 0.33);
          return [shp('round', x, y, W * 0.42, H * 0.3, { g: [A(i), A(i + 1)], a: 140 }, { rad: 22, op: 0.18, name: 'Quadrant' }),
            txt(lb.toUpperCase(), x + 26, y + 18, 320, 34, { font: 'head', size: 24, ls: 3, color: A(i), name: 'Quadrant label' }),
            txt(items[i] ?? items[i % items.length]!, x + 26, y + 58, W * 0.42 - 52, H * 0.21, { size: (items[i] ?? '').length > 58 ? 24 : 28, name: 'Quadrant text' })]; })]; }
    case 'roadmap': { const n = Math.min(items.length, 4);
      return [...head(d, b, kick, ctx),
        shp('arrowline', W * 0.08, H * 0.6, W * 0.84, 26, null, { stroke: { c: 'th:a1', w: 7 }, name: 'Road' }),
        ...items.slice(0, n).flatMap((t, i) => { const x = n === 1 ? W * 0.5 : W * (0.145 + i * (0.71 / (n - 1)));
          return [shp('pin', x - 26, H * 0.6 - 62, 52, 64, A(i), { name: 'Pin' }),
            card(x - 130, H * 0.3, 260, H * 0.2, { name: 'Card' }),
            ctr(txt(t, x - 114, H * 0.3 + 8, 228, H * 0.18, { size: t.length > 48 ? 21 : 25, va: 'm', name: 'Card text' })),
            ctr(txt('Q' + (i + 1), x - 60, H * 0.72, 120, 40, { font: 'head', size: 30, color: A(i), name: 'Quarter', auto: false }))]; })]; }
    case 'gallery': { const n = Math.min(Math.max(items.length, 3), 3);
      return [...head(d, b, kick, ctx),
        ...items.slice(0, n).flatMap((t, i) => { const x = W * (0.07 + i * 0.295), tilt = [-3, 2, -2][i]!;
          return [shp('round', x, H * 0.3, W * 0.265, H * 0.56, '#ffffff', { r: tilt, rad: 12, name: 'Photo', shadow: { x: 0, y: 16, b: 36, c: '#00000030' } }),
            shp('round', x + 16, H * 0.325, W * 0.265 - 32, H * 0.38, { g: [A(i), A(i + 2)], a: 145 }, { r: tilt, rad: 8, name: 'Photo art' }),
            ill(pickIllustration(t, ctx.i + i), x + W * 0.07, H * 0.37, 150, ctx, { r: tilt }),
            ctr(txt(t, x + 14, H * 0.72, W * 0.265 - 28, 76, { font: t.length > 46 ? 'body' : 'Caveat', size: t.length > 46 ? 22 : 32, color: '#333333', va: 'm', name: 'Caption' }))]; })]; }
    case 'quote': return [
      shp('ellipse', W * 0.5 - 300, H * 0.08, 600, 600, { g: ['th:a1', 'th:a3'], a: 140 }, { op: 0.2, name: 'Glow' }),
      ctr(txt('“', W * 0.42, H * 0.02, W * 0.16, 150, { font: 'head', size: 150, color: 'th:a2', name: 'Mark', auto: false })),
      ctr(txt(b.quote ?? items[0]!, W * 0.14, H * 0.3, W * 0.72, H * 0.34, { font: 'head', size: 56, va: 'm', lh: 1.18, name: 'Quote' })),
      shp('pill', W * 0.5 - 45, H * 0.68, 90, 9, 'th:a3', { name: 'Rule' }),
      ctr(txt(b.title, W * 0.25, H * 0.73, W * 0.5, 44, { size: 27, color: 'th:mute', ls: 2, name: 'Source', auto: false }))];
    case 'chapters': return [
      txt('CHAPTER ' + String(ctx.i).padStart(2, '0'), W * 0.07, H * 0.12, 420, 36, { size: 21, ls: 6, color: 'th:a1', name: 'Kicker', auto: false }),
      txt(b.title, W * 0.07, H * 0.19, W * 0.62, H * 0.24, { font: 'head', size: 72, name: 'Title' }),
      shp('rect', W * 0.07, H * 0.46, 110, 5, 'th:a3', { name: 'Rule' }),
      bullets(items, W * 0.07, H * 0.53, W * 0.56, H * 0.36, items.some((x) => x.length > 58) ? 26 : 31, 'dash'),
      shp('round', W * 0.7, H * 0.14, W * 0.23, H * 0.72, { g: ['th:a2', 'th:a4'], a: 160 }, { rad: 120, name: 'Arch art' }),
      ill(pickIllustration(b.title + items.join(' '), ctx.i), W * 0.735, H * 0.3, 200, ctx, { mk: 'hero' })];
    case 'tracklist': return [...head(d, b, kick, ctx),
      ...items.slice(0, 5).flatMap((t, i) => [
        shp('ellipse', W * 0.07, H * (0.3 + i * 0.13), 52, 52, { g: [A(i), A(i + 1)], a: 130 }, { name: 'Disc' }),
        shp('ellipse', W * 0.07 + 19, H * (0.3 + i * 0.13) + 19, 14, 14, 'th:bg', { name: 'Disc hole' }),
        txt(t, W * 0.145, H * (0.3 + i * 0.13), W * 0.58, 64, { size: t.length > 58 ? 25 : 31, va: 'm', name: 'Track' }),
        txt(['3:24', '2:58', '4:01', '3:37', '5:12'][i]!, W * 0.8, H * (0.3 + i * 0.13) + 8, 110, 40, { size: 25, color: 'th:mute', name: 'Duration', auto: false }),
        shp('rect', W * 0.07, H * (0.395 + i * 0.13), W * 0.86, 2, 'th:mute', { op: 0.25, name: 'Row rule' })])];
    case 'calendar': { const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      return [...head(d, b, kick, ctx),
        ...days.flatMap((day, i) => { const x = W * 0.07 + i * (W * 0.86 / 7);
          return [card(x, H * 0.3, W * 0.86 / 7 - 12, H * 0.56, { rad: 18, name: 'Day' }),
            ctr(txt(day.toUpperCase(), x, H * 0.325, W * 0.86 / 7 - 12, 34, { font: 'head', size: 23, ls: 2, color: A(i), name: 'Day label', auto: false })),
            ctr(txt(items[i % items.length]!, x + 8, H * 0.42, W * 0.86 / 7 - 28, H * 0.38, { size: items[i % items.length]!.length > 42 ? 19 : 23, name: 'Day text' }))]; })]; }
    case 'profile': return [
      shp('round', W * 0.07, H * 0.1, W * 0.36, H * 0.8, { g: ['th:a1', 'th:a3'], a: 155 }, { rad: 32, name: 'Profile art' }),
      ill(ctx.hero, W * 0.145, H * 0.2, 250, ctx, { mk: 'hero' }),
      ctr(txt(b.title, W * 0.1, H * 0.62, W * 0.3, 60, { font: 'head', size: 40, color: '#ffffff', name: 'Title' })),
      ...items.slice(0, 4).flatMap((t, i) => [card(W * 0.48, H * (0.13 + i * 0.2), W * 0.45, H * 0.165, { name: 'Card' }),
        shp('pill', W * 0.48, H * (0.13 + i * 0.2), 10, H * 0.165, A(i), { name: 'Accent' }),
        txt(t, W * 0.525, H * (0.14 + i * 0.2), W * 0.38, H * 0.145, { size: t.length > 58 ? 24 : 29, va: 'm', name: 'Card text' })])];
    case 'swatches': return [...head(d, b, kick, ctx),
      ...items.slice(0, 4).flatMap((t, i) => { const x = W * (0.07 + i * 0.22);
        return [shp('round', x, H * 0.3, W * 0.19, H * 0.44, { g: [A(i), A(i + 1)], a: 150 }, { rad: 24, name: 'Swatch' }),
          ctr(txt(t, x + 10, H * 0.78, W * 0.19 - 20, 104, { size: 26, name: 'Swatch label' }))]; })];
    case 'panels': { const n = Math.min(items.length, 3);
      return [...head(d, b, kick, ctx),
        ...items.slice(0, n).flatMap((t, i) => { const x = W * (0.05 + i * 0.315);
          return [shp('round', x, H * 0.3, W * 0.29, H * 0.6, { g: [A(i + 1), A(i + 3)], a: 145 }, { rad: 12, stroke: { c: 'th:text', w: 5 }, name: 'Panel' }),
            ill(pickIllustration(t, ctx.i + i), x + W * 0.065, H * 0.34, 170, ctx),
            shp('bubble', x + 22, H * 0.595, W * 0.29 - 44, H * 0.29, '#ffffff', { name: 'Speech' }),
            ctr(txt(t, x + 38, H * 0.595 + 12, W * 0.29 - 76, H * 0.18, { size: t.length > 52 ? 22 : 26, color: '#222222', va: 'm', name: 'Speech text' }))]; })]; }
    case 'pyramid': { const n = Math.min(items.length, 4);
      return [...head(d, b, kick, ctx),
        ...items.slice(0, n).flatMap((t, i) => { const wdt = W * (0.42 + i * 0.12);
          return [shp('trapezoid', W * 0.5 - wdt / 2, H * (0.3 + i * 0.15), wdt, H * 0.135, { g: [A(i), A(i + 1)], a: 90 }, { name: 'Tier' }),
            ctr(txt(t, W * 0.5 - wdt * 0.34, H * (0.3 + i * 0.15) + 12, wdt * 0.68, 72, { font: 'head', size: t.length > 48 ? 22 : 27, color: '#ffffff', va: 'm', name: 'Tier label' }))]; })]; }
    case 'alert': return [...head(d, b, kick, ctx),
      shp('round', W * 0.07, H * 0.3, W * 0.86, H * 0.34, { g: ['th:a4', 'th:a3'], a: 130 }, { rad: 28, op: 0.22, name: 'Alert' }),
      shp('triangle', W * 0.11, H * 0.36, 90, 84, 'th:a4', { name: 'Warning' }),
      ctr(txt('!', W * 0.11, H * 0.385, 90, 60, { font: 'head', size: 46, color: '#ffffff', name: 'Warning mark', auto: false })),
      txt(items[0]!, W * 0.21, H * 0.35, W * 0.66, H * 0.24, { font: 'head', size: items[0]!.length > 70 ? 34 : 42, va: 'm', name: 'Alert text' }),
      bullets(items.slice(1), W * 0.07, H * 0.7, W * 0.86, H * 0.22, items.some((x) => x.length > 70) ? 25 : 30, 'check')];
    case 'qa': return [
      shp('ellipse', W * 0.72, H * 0.08, 380, 380, { g: ['th:a1', 'th:a2'], a: 140 }, { op: 0.3, name: 'Glow' }),
      txt('?', W * 0.76, H * 0.12, 240, 300, { font: 'head', size: 260, tgrad: ['th:a1', 'th:a3'], name: 'Mark', auto: false }),
      txt(b.title, W * 0.07, H * 0.2, W * 0.62, H * 0.3, { font: 'head', size: 84, name: 'Title' }),
      bullets(items, W * 0.07, H * 0.54, W * 0.58, H * 0.32, items.some((x) => x.length > 58) ? 26 : 31, 'check')];
    case 'ticket': return cover(d, b, { ...c0(ctx), cover: 'ticket' }, ctx);
    case 'grid2': { const n = Math.min(items.length, 4);
      const cells: [number, number, number, number][] = n === 3
        ? [[0.07, 0.29, 0.86, 0.27], [0.07, 0.6, 0.42, 0.31], [0.51, 0.6, 0.42, 0.31]]
        : [[0.07, 0.29, 0.42, 0.3], [0.51, 0.29, 0.42, 0.3], [0.07, 0.62, 0.42, 0.29], [0.51, 0.62, 0.42, 0.29]];
      return [...head(d, b, kick, ctx),
        ...items.slice(0, n).flatMap((t, i) => { const [fx, fy, fw, fh] = cells[i]!, featured = i === 0;
          return [shp('round', W * fx, H * fy, W * fw, H * fh, featured ? { g: ['th:a1', 'th:a2'], a: 145 } : 'th:card',
              { rad: 26, name: 'Card', shadow: { x: 0, y: 12, b: 30, c: '#00000026' } }),
            shp('ellipse', W * fx + 22, H * fy + 20, 44, 44, featured ? '#ffffff' : A(i), { name: 'Dot' }),
            ctr(txt(String(i + 1), W * fx + 22, H * fy + 29, 44, 30, { font: 'head', size: 24, color: featured ? 'th:a1' : '#ffffff', name: 'Dot label', auto: false })),
            rich(t, W * fx + 82, H * fy + 14, W * fw - 106, H * fh - 28, { size: featured && n === 3 ? 29 : 25 }, featured)]; })]; }
    case 'ledger': { const n = Math.min(items.length, 4), rh = H * 0.62 / n;
      return [...head(d, b, kick, ctx),
        txt(String(ctx.i).padStart(2, '0'), W * 0.79, H * 0.02, W * 0.17, 150, { font: 'head', size: 132, color: 'th:a2', op: 0.18, name: 'Ghost number', auto: false }),
        ...items.slice(0, n).flatMap((t, i) => { const y = H * 0.29 + i * rh;
          return [card(W * 0.07, y + 5, W * 0.86, rh - 12, { rad: 20, name: 'Card' }),
            shp('pill', W * 0.07, y + 5, 10, rh - 12, A(i), { name: 'Accent' }),
            shp('ellipse', W * 0.105, y + rh / 2 - 27, 54, 54, { g: [A(i), A(i + 1)], a: 135 }, { name: 'Dot' }),
            ctr(txt(String(i + 1).padStart(2, '0'), W * 0.105, y + rh / 2 - 15, 54, 32, { font: 'head', size: 23, color: '#ffffff', name: 'Dot label', auto: false })),
            rich(t, W * 0.175, y + 8, W * 0.72, rh - 18, { size: 26 })]; })]; }
    case 'artstack': { const n = Math.min(items.length, 4), rh = H * 0.62 / n;
      return [...head(d, b, kick, ctx),
        shp('arch', W * 0.7, H * 0.27, W * 0.23, H * 0.64, { g: ['th:a2', 'th:a4'], a: 160 }, { name: 'Art panel', op: 0.94 }),
        shp('ring', W * 0.735, H * 0.33, 190, 190, null, { stroke: { c: '#ffffff', w: 3 }, op: 0.55, name: 'Art ring' }),
        ill(pickIllustration(b.title + ' ' + items.join(' '), ctx.i), W * 0.735, H * 0.36, 200, ctx, { mk: 'hero' }),
        shp('sparkle', W * 0.885, H * 0.31, 38, 38, 'th:a4', { name: 'Sparkle' }),
        ...pill(ctx.cat, W * 0.745, H * 0.79, 150, 'th:a1'),
        ...items.slice(0, n).flatMap((t, i) => { const y = H * 0.29 + i * rh;
          return [card(W * 0.07, y + 5, W * 0.58, rh - 12, { rad: 20, name: 'Card' }),
            shp('ellipse', W * 0.1, y + rh / 2 - 23, 46, 46, A(i), { name: 'Dot' }),
            ctr(txt(String(i + 1), W * 0.1, y + rh / 2 - 13, 46, 30, { font: 'head', size: 24, color: '#ffffff', name: 'Dot label', auto: false })),
            rich(t, W * 0.16, y + 8, W * 0.46, rh - 18, { size: 25 })]; })]; }
    case 'journey': { const n = Math.min(items.length, 4), cw = W * 0.86 / n;
      return [...head(d, b, kick, ctx),
        shp('arrowline', W * 0.08, H * 0.545, W * 0.84, 30, null, { stroke: { c: 'th:a1', w: 7 }, name: 'Road' }),
        ...items.slice(0, n).flatMap((t, i) => { const x = W * 0.07 + i * cw, up = i % 2 === 0, cy = up ? H * 0.3 : H * 0.64;
          return [card(x + 8, cy, cw - 18, H * 0.24, { rad: 22, name: 'Card' }),
            shp('pill', x + 8, cy, cw - 18, 9, A(i), { name: 'Accent' }),
            rich(t, x + 26, cy + 14, cw - 54, H * 0.24 - 28, { size: 23 }),
            shp('ellipse', x + cw / 2 - 29, H * 0.545 - 14, 58, 58, { g: [A(i), A(i + 1)], a: 135 }, { name: 'Node', stroke: { c: 'th:bg', w: 5 } }),
            ctr(txt(String(i + 1), x + cw / 2 - 29, H * 0.545 + 1, 58, 34, { font: 'head', size: 27, color: '#ffffff', name: 'Node label', auto: false }))]; })]; }
    case 'spotlight': { const rest = items.slice(1, 4), rh = rest.length ? H * 0.62 / rest.length : H * 0.62;
      return [...head(d, b, kick, ctx),
        shp('round', W * 0.07, H * 0.29, W * 0.42, H * 0.62, { g: ['th:a1', 'th:a3'], a: 150 }, { rad: 30, name: 'Panel', shadow: { x: 0, y: 16, b: 38, c: '#00000030' } }),
        shp('sunburst', W * 0.36, H * 0.31, 150, 150, '#ffffff', { op: 0.2, name: 'Burst' }),
        ill(pickIllustration(b.title + ' ' + items.join(' '), ctx.i), W * 0.1, H * 0.33, 130, ctx, { mk: 'hero' }),
        rich(items[0]!, W * 0.1, H * 0.52, W * 0.36, H * 0.34, { size: 30, va: 't' }, true),
        ...rest.flatMap((t, i) => { const y = H * 0.29 + i * rh;
          return [card(W * 0.53, y + 5, W * 0.4, rh - 12, { rad: 22, name: 'Card' }),
            shp('tag', W * 0.565, y + 22, 42, 42, A(i + 1), { name: 'Tag' }),
            rich(t, W * 0.62, y + 8, W * 0.285, rh - 18, { size: 25 })]; })]; }
    default: return [...head(d, b, kick, ctx),
      shp('round', W * 0.62, H * 0.28, W * 0.31, H * 0.62, { g: ['th:a1', 'th:a4'], a: 150 }, { rad: 32, name: 'Art panel' }),
      ill(pickIllustration(b.title + items.join(' '), ctx.i), W * 0.675, H * 0.4, 240, ctx, { mk: 'hero' }),
      bullets(items, W * 0.07, H * 0.32, W * 0.5, H * 0.55, items.some((x) => x.length > 58) ? 27 : 33)];
  }
}

function closing(d: Deck, b: Blk, c: Concept, ctx: Ctx): El[] {
  const W = d.w, H = d.h;
  if (c.close === 'ticket') return cover(d, { title: b.title, items: b.items }, { ...c, cover: 'ticket' }, ctx);
  if (c.close === 'poster') return cover(d, { title: b.title, items: b.items }, { ...c, cover: 'poster' }, ctx);
  return [
    shp('ellipse', W * 0.5 - 340, H * 0.5 - 340, 680, 680, { g: ['th:a1', 'th:a3'], a: 140 }, { op: 0.24, name: 'Glow' }),
    ill(ctx.hero, W * 0.5 - 80, H * 0.1, 160, ctx, { mk: 'hero' }),
    ctr(txt(b.title, W * 0.12, H * 0.36, W * 0.76, H * 0.26, { font: c.font ?? 'head', size: 92, va: 'm', name: 'Title', mk: 'title', caps: c.caps })),
    shp('pill', W * 0.5 - 55, H * 0.65, 110, 10, { g: ['th:a2', 'th:a3'], a: 90 }, { name: 'Rule' }),
    ctr(txt(b.items[0] ?? '', W * 0.2, H * 0.71, W * 0.6, 56, { size: 32, color: 'th:mute', name: 'Contact' })),
    ...[0.14, 0.82].map((x, i) => shp('sparkle', W * x, H * (0.22 + i * 0.4), 44, 44, A(i + 2), { op: 0.9, name: 'Sparkle' }))];
}

export function parseOutline(src: string): Blk[] {
  const blocks: Blk[] = []; let cur: Blk | null = null;
  for (const raw of src.replace(/\r/g, '').split('\n')) {
    const line = raw.trim(); if (!line) continue;
    const h = /^#{1,3}\s+(.*)$/.exec(line);
    if (h) { cur = { title: h[1]!, items: [] }; blocks.push(cur); continue; }
    if (!cur) { cur = { title: line, items: [] }; blocks.push(cur); continue; }
    if (/^>\s*/.test(line)) cur.quote = line.replace(/^>\s*/, '');
    else if (!/^(note|notes|speaker):/i.test(line)) cur.items.push(line.replace(/^([-*•]|\d+[.)])\s+/, ''));
  }
  return blocks.length ? blocks : [{ title: 'Untitled', items: [] }];
}

// ---------- the 56 concepts: name -> [concept, cover, inner sequence, closing] ----------
type Row = [string, string, string, string];
const CONCEPTS: Record<string, Row> = {
  // Startup
  'Startup pitch': ['Keynote-black investor story', 'keynote', 'compare,steps,chart-line,roadmap,bignum', 'glow'],
  'Seed investor deck': ['Live metrics dashboard', 'dashboard', 'dashboard,columns,pricing,profile,bignum', 'glow'],
  'Product launch': ['Duotone launch poster', 'poster', 'compare,columns,stats,qa', 'poster'],
  'Demo day': ['Terminal live-demo', 'terminal', 'bignum,steps,stats,qa', 'glow'],
  // Business
  'Quarterly review': ['Boardroom dashboard', 'dashboard', 'checklist,chart-bar,compare,roadmap', 'glow'],
  'Weekly update': ['Kanban stand-up board', 'swiss', 'kanban,chart-hbar,alert,agenda', 'glow'],
  'Project kickoff': ['Blueprint kickoff', 'swiss', 'bignum,columns,timeline,table', 'glow'],
  'Company profile': ['Editorial company annual', 'editorial', 'columns,stats,quote', 'glow'],
  'Sales proposal': ['Swiss proposal', 'swiss', 'compare,steps,stats,pricing', 'glow'],
  'Business plan': ['Cafe menu business plan', 'editorial', 'columns,columns,chart-donut,timeline', 'glow'],
  'Meeting agenda': ['Timed agenda sheet', 'notebook', 'agenda,checklist,table', 'glow'],
  'Annual report': ['Black-and-gold stage annual', 'stage', 'timeline,chart-bar,stats,roadmap', 'glow'],
  'Training course': ['Safety training cards', 'poster', 'alert,checklist,columns,quote', 'glow'],
  // School
  'Class project': ['Notebook project', 'notebook', 'columns,columns,quote', 'glow'],
  'Science report': ['Lab report with results chart', 'notebook', 'bignum,steps,chart-bar,compare', 'glow'],
  'Book report': ['Storybook chapters', 'editorial', 'chapters,quote,columns', 'glow'],
  'History lesson': ['Timeline-first history', 'editorial', 'compare,columns,timeline,quote', 'glow'],
  'Study notes': ['Flashcard revision', 'notebook', 'columns,quote,qa', 'glow'],
  'Language lesson': ['Phrasebook tables', 'poster', 'table,columns,checklist', 'glow'],
  'Math concepts': ['Graph-paper fractions', 'notebook', 'columns,columns,qa,quote', 'glow'],
  'Thesis defence': ['Academic defence', 'swiss', 'bignum,steps,chart-bar,columns', 'glow'],
  'Career day': ['Dream-job poster', 'poster', 'profile,columns,steps', 'poster'],
  'Teacher welcome': ['Classroom welcome board', 'notebook', 'columns,calendar,quote', 'glow'],
  // Social
  'Weekend recap': ['Polaroid weekend', 'collage', 'gallery,gallery', 'glow'],
  'Photo dump': ['Photo-dump collage', 'collage', 'gallery,gallery,gallery', 'glow'],
  'Get to know me': ['Profile-card intro', 'profile', 'columns,stats,checklist', 'glow'],
  'Playlist share': ['Music-player playlist', 'player', 'tracklist,tracklist,tracklist', 'glow'],
  'Travel diary': ['Scrapbook travel diary', 'collage', 'gallery,gallery,stats', 'glow'],
  'Friend group news': ['Announcement poster', 'poster', 'bignum,steps', 'poster'],
  'Birthday memories': ['Celebration arch', 'arch', 'columns,stats', 'glow'],
  'Gaming squad': ['Terminal HUD squad', 'terminal', 'table,dashboard,calendar', 'glow'],
  'Club intro': ['Club recruitment poster', 'poster', 'columns,columns,steps', 'poster'],
  'Fan page': ['Fan magazine issue', 'magazine', 'chapters,columns,timeline', 'glow'],
  // Events
  'Party invite': ['Admit-one ticket invite', 'ticket', 'agenda,profile', 'ticket'],
  'Wedding story': ['Editorial wedding arch', 'arch', 'timeline,timeline,quote', 'glow'],
  'Conference talk': ['Keynote talk', 'keynote', 'stats,steps,chart-bar,quote', 'glow'],
  'Webinar': ['Studio webinar', 'split', 'agenda,steps,pricing', 'glow'],
  'Festival plan': ['Festival poster + day grid', 'poster', 'columns,columns,columns,stats', 'poster'],
  'Award night': ['Award-stage spotlight', 'stage', 'stats,columns', 'glow'],
  'Farewell': ['Farewell letter', 'letter', 'columns,quote', 'glow'],
  // Creative
  'Portfolio': ['Gallery-wall portfolio', 'editorial', 'profile,gallery,steps,stats', 'glow'],
  'Moodboard': ['Moodboard swatches', 'collage', 'columns,swatches,swatches', 'glow'],
  'Brand guide': ['Swiss brand system', 'swiss', 'columns,columns,quote', 'glow'],
  'Short story': ['Chapter-book story', 'editorial', 'chapters,chapters,quote', 'glow'],
  'Comic style': ['Comic panels', 'comic', 'panels,panels,panels', 'poster'],
  // Life
  'Study plan': ['Weekly planner', 'notebook', 'calendar,columns,stats', 'glow'],
  'Goal setting': ['Vision-board goals', 'collage', 'columns,columns,columns,checklist', 'glow'],
  'Fitness plan': ['Training-block plan', 'poster', 'roadmap,columns,stats', 'poster'],
  'Recipe deck': ['Cookbook recipe', 'editorial', 'checklist,steps,quote', 'glow'],
  'Home move': ['Moving checklist board', 'split', 'kanban,checklist,checklist', 'glow'],
  // Marketing
  'Marketing plan': ['Funnel marketing plan', 'split', 'bignum,columns,chart-donut,dashboard', 'glow'],
  'Social media report': ['Social analytics dashboard', 'dashboard', 'gallery,chart-line,columns', 'glow'],
  'Case study': ['Editorial case study', 'editorial', 'compare,steps,stats,quote', 'glow'],
  'Pricing page': ['Pricing tiers', 'keynote', 'pricing,pricing,pricing', 'glow'],
  'Newsletter': ['Magazine newsletter issue', 'magazine', 'columns,columns,calendar', 'glow'],
  'Event promo': ['Countdown event poster', 'poster', 'columns,ticket', 'poster'],
};

/** Display type per concept, so typography is part of the identity, not only colour. */
const FONTS: Record<string, string> = {
  'Startup pitch': 'Outfit', 'Seed investor deck': 'Space Grotesk', 'Product launch': 'Syne', 'Demo day': 'Space Mono',
  'Quarterly review': 'Inter Variable', 'Weekly update': 'Space Grotesk', 'Project kickoff': 'Outfit', 'Company profile': 'Playfair Display',
  'Sales proposal': 'Inter Variable', 'Business plan': 'DM Serif Display', 'Meeting agenda': 'Poppins', 'Annual report': 'Playfair Display',
  'Training course': 'Fredoka', 'Class project': 'Fredoka', 'Science report': 'Space Grotesk', 'Book report': 'Playfair Display',
  'History lesson': 'DM Serif Display', 'Study notes': 'Poppins', 'Language lesson': 'Fredoka', 'Math concepts': 'Space Grotesk',
  'Thesis defence': 'Playfair Display', 'Career day': 'Bungee', 'Teacher welcome': 'Caveat', 'Weekend recap': 'Caveat',
  'Photo dump': 'Syne', 'Get to know me': 'Fredoka', 'Playlist share': 'Syne', 'Travel diary': 'DM Serif Display',
  'Friend group news': 'Bungee', 'Birthday memories': 'Caveat', 'Gaming squad': 'Space Mono', 'Club intro': 'Bungee',
  'Fan page': 'Playfair Display', 'Party invite': 'Fredoka', 'Wedding story': 'Caveat', 'Conference talk': 'Space Grotesk',
  'Webinar': 'Outfit', 'Festival plan': 'Bungee', 'Award night': 'Playfair Display', 'Farewell': 'Caveat',
  'Portfolio': 'Syne', 'Moodboard': 'Playfair Display', 'Brand guide': 'Space Grotesk', 'Short story': 'Playfair Display',
  'Comic style': 'Bungee', 'Study plan': 'Poppins', 'Goal setting': 'Outfit', 'Fitness plan': 'Bungee',
  'Recipe deck': 'DM Serif Display', 'Home move': 'Fredoka', 'Marketing plan': 'Outfit', 'Social media report': 'Syne',
  'Case study': 'Playfair Display', 'Pricing page': 'Outfit', 'Newsletter': 'Playfair Display', 'Event promo': 'Bungee',
};
export const conceptOf = (name: string): Concept => {
  const r = CONCEPTS[name] ?? ['Signature split deck', 'split', 'columns,steps,stats', 'glow'];
  const font = FONTS[name];
  return { label: r[0], cover: r[1], seq: r[2].split(','), extra: (EXTRA_SLIDES[name] ?? []).map((x) => x.kind),
    close: r[3], font, caps: font === 'Bungee' || font === 'Space Mono' };
};
export const CONCEPT_LABELS = CONCEPTS;

export interface ExtraLike { title: string; kind: string; items: string[] }
export interface TplLike { cat: string; name: string; theme: string; tx: string; an: string; outline: string; concept?: Concept; extra?: ExtraLike[] }
export interface LookLike { kit: number; style: string; hero: string }

export function designDeck(t: TplLike, look: LookLike): Deck {
  const concept = t.concept ?? conceptOf(t.name);
  const d = newDeck(t.name, t.theme, 'wide');
  const outline = parseOutline(t.outline);
  const lastBlock = outline[outline.length - 1]!;
  const hasFinale = outline.length > 2 && /thank|question|q&a|contact|rsvp|see you|enjoy|gg|good luck|ask/i.test(lastBlock.title);
  const body = hasFinale ? outline.slice(0, -1) : outline;
  type Plan = { b: Blk; kind: string };
  const plan: Plan[] = body.map((b, i) => ({ b, kind: i === 0 ? 'cover' : b.quote ? 'quote' : concept.seq[Math.min(i - 1, concept.seq.length - 1)] ?? 'columns' }));
  // Detailed ready-to-use deep dives take every deck to 7-8 pages, before the finale.
  for (const x of t.extra ?? EXTRA_SLIDES[t.name] ?? []) plan.push({ b: { title: x.title, items: x.items }, kind: x.kind });
  if (hasFinale) plan.push({ b: lastBlock, kind: /ask/i.test(lastBlock.title) ? concept.seq[concept.seq.length - 1] ?? 'bignum' : 'close' });
  const n = plan.length;
  plan.forEach(({ b, kind }, i) => {
    const ctx: Ctx = { hero: look.hero, ills: look.style, i, n, cat: t.cat, name: t.name, font: concept.font, pro: concept.pro };
    const els = kind === 'cover' ? [...scene(d, ctx), ...cover(d, b, concept, ctx)]
      : kind === 'close' ? closing(d, b, concept, ctx)
      : inner(d, b, kind, ctx);
    const s: Slide = newSlide({ els, layout: 'design:' + concept.label + ':' + kind });
    s.tr = { fx: t.tx, dur: 0.7, auto: null };
    // Staggered entrances: title first, then cards/rows cascade in.
    let delay = 0.08;
    for (const e of els) {
      if (e.name === 'Title') s.anims.push({ id: uid(), el: e.id, kind: 'in', trig: 'after', fx: t.an as never, dur: 0.7, delay: 0.05, ease: 'ease-out', by: 'all' });
      else if (/^(Card|Tier|Panel|Row|Step|Quadrant|Day|Track|Photo|Kpi|Stage|Funnel|Node|Pin|Swatch|Disc|Check dot|Orb|Art panel)$/.test(e.name ?? '')) {
        s.anims.push({ id: uid(), el: e.id, kind: 'in', trig: 'after', fx: 'rise' as never, dur: 0.55, delay, ease: 'ease-out', by: 'all' });
        delay = Math.min(delay + 0.09, 0.85);
      }
    }
    d.slides.push(s);
  });
  d.master = newSlide({ id: 'master', els: KITS[look.kit % KITS.length]!.build(d.w, d.h) });
  d.foot = { num: true, text: t.name, skipFirst: true };
  return d;
}
