// Things the toolbar, keyboard and inspector do to the selection.
import type { Case, El, Para, Run, Theme } from './model';
import { MEDIA, caseText, addMedia, clone, newEl, para, paras, uid } from './model';
import { S, commit, select, fixConnectors } from './store';
import { defaultChart } from './charts';
import { LAYOUTS, heading, mergeLayout } from './layouts';
import { FLAT, LINEAR } from './shapes';
import { themeOf } from './themes';
import { fxById, newAnim } from './anim';

export function addElement(e: El, at?: { x: number; y: number }) {
  const d = S.deck;
  e.x = at ? at.x - e.w / 2 : Math.round((d.w - e.w) / 2 + ((S.slide.els.length % 5) - 2) * 18);
  e.y = at ? at.y - e.h / 2 : Math.round((d.h - e.h) / 2 + ((S.slide.els.length % 5) - 2) * 18);
  S.slide.els.push(e); select([e.id]); commit(); return e;
}
export const addText = (t = 'Type something', o: Partial<El> = {}) => addElement(newEl('text', { w: 480, h: 90, paras: paras(t), font: 'body', size: 40, color: 'th:text', va: 't', auto: true, ...o }));
export function addHeading(t = 'A new headline') { return addElement(newEl('text', { ...(heading(t, S.deck) as El), id: uid() })); }
export const addShape = (shape: El['shape'], o: Partial<El> = {}) => {
  const line = LINEAR.has(shape!), brace = shape === 'bracel' || shape === 'bracer';
  return addElement(newEl('shape', { shape, w: brace ? 60 : line ? 360 : 260, h: FLAT.has(shape!) ? 40 : 260, fill: line ? null : 'th:a1', stroke: line ? { c: 'th:a1', w: 6 } : null, color: '#ffffff', font: 'body', size: 36, ...o }));
};
export const addIllustration = (id: string, loop: string) => addElement(newEl('ill', { ill: id, w: 260, h: 260, c1: 'th:a1', c2: 'th:a2', c3: 'th:a3', loop }));
export const addEmoji = (ch: string) => addElement(newEl('text', { w: 180, h: 180, paras: [para(ch, { al: 'c' })], size: 130, va: 'm', font: 'body', name: 'Sticker' }));
export const addChart = (kind = 'bar') => addElement(newEl('chart', { w: 720, h: 420, chart: defaultChart(kind as never), font: 'body', color: 'th:text', name: 'Chart' }));
export const addTable = (rows = 4, cols = 3) => addElement(newEl('table', { w: 760, h: 60 * rows, font: 'body', color: 'th:text', name: 'Table', table: { rows: Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => (r === 0 ? `Heading ${c + 1}` : ''))), hdr: true, band: true, hc: 'th:a1', hf: '#ffffff', bc: 'th:card', bf: 'th:text', line: 'th:mute', size: 24 } }));
export const addEmbed = (url: string) => addElement(newEl('embed', { w: 640, h: 360, url, name: 'Web page' }));

/** Reads a picture, shrinks big photos, stores it and returns its media reference. */
export async function readImage(file: Blob, max = 2000): Promise<{ src: string; w: number; h: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('That file is not a picture the browser can open.')); i.src = url; });
    let { naturalWidth: w, naturalHeight: h } = img;
    if (!w || !h) { w = 800; h = 600; }
    const k = Math.min(1, max / Math.max(w, h));
    if (k === 1 && (file.type === 'image/svg+xml' || file.type === 'image/gif' || file.size < 400_000)) {
      const data = await new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(file); });
      return { src: addMedia(data), w, h };
    }
    const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    const png = file.type === 'image/png' || file.type === 'image/webp';
    return { src: addMedia(c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.9)), w: c.width, h: c.height };
  } finally { URL.revokeObjectURL(url); }
}
export async function addImageFile(file: Blob, at?: { x: number; y: number }) {
  const r = await readImage(file); const k = Math.min(1, (S.deck.w * 0.6) / r.w, (S.deck.h * 0.7) / r.h);
  return addElement(newEl('image', { src: r.src, w: Math.round(r.w * k), h: Math.round(r.h * k), fit: 'cover', name: 'Picture' }), at);
}
export async function setBackgroundImage(file: Blob) { const r = await readImage(file); S.slide.bg = { ...S.slide.bg, img: r.src, own: true }; commit(); }

export function deleteSelection() {
  const ids = new Set(S.sel); if (!ids.size) return;
  S.slide.els = S.slide.els.filter((e) => !ids.has(e.id) || e.lock); S.slide.anims = S.slide.anims.filter((a) => !ids.has(a.el)); select([]); commit();
}
export function copySelection() { S.clip = S.els().map((e) => clone(e)); }
export function pasteClip(offset = 24) {
  if (!S.clip.length) return false;
  const gmap = new Map<string, string>();
  const made = S.clip.map((e) => { const c = clone(e); c.id = uid(); c.x += offset; c.y += offset; delete c.mk; if (c.grp) { if (!gmap.has(c.grp)) gmap.set(c.grp, uid('g')); c.grp = gmap.get(c.grp); } return c; });
  S.clip = S.clip.map((e) => ({ ...e, x: e.x + offset, y: e.y + offset }));
  S.slide.els.push(...made); select(made.map((e) => e.id)); commit(); return true;
}
export function duplicateSelection() { const keep = S.clip; copySelection(); pasteClip(); S.clip = keep; }
export function cutSelection() { copySelection(); deleteSelection(); }

export type Z = 'front' | 'back' | 'forward' | 'backward';
export function reorder(z: Z) {
  const ids = new Set(S.sel), a = S.slide.els; if (!ids.size) return;
  const sel = a.filter((e) => ids.has(e.id)), rest = a.filter((e) => !ids.has(e.id));
  if (z === 'front') S.slide.els = [...rest, ...sel]; else if (z === 'back') S.slide.els = [...sel, ...rest];
  else {
    const arr = [...a]; const idx = arr.map((e, i) => (ids.has(e.id) ? i : -1)).filter((i) => i >= 0);
    if (z === 'forward') for (const i of idx.reverse()) { if (i < arr.length - 1 && !ids.has(arr[i + 1]!.id)) [arr[i], arr[i + 1]] = [arr[i + 1]!, arr[i]!]; }
    else for (const i of idx) { if (i > 0 && !ids.has(arr[i - 1]!.id)) [arr[i], arr[i - 1]] = [arr[i - 1]!, arr[i]!]; }
    S.slide.els = arr;
  }
  commit();
}
export type Al = 'l' | 'c' | 'r' | 't' | 'm' | 'b';
export function align(how: Al) {
  const els = S.els(); if (!els.length) return;
  const box = els.length === 1 ? { l: 0, t: 0, r: S.deck.w, b: S.deck.h } : { l: Math.min(...els.map((e) => e.x)), t: Math.min(...els.map((e) => e.y)), r: Math.max(...els.map((e) => e.x + e.w)), b: Math.max(...els.map((e) => e.y + e.h)) };
  for (const e of els) {
    if (how === 'l') e.x = box.l; else if (how === 'r') e.x = box.r - e.w; else if (how === 'c') e.x = (box.l + box.r) / 2 - e.w / 2;
    else if (how === 't') e.y = box.t; else if (how === 'b') e.y = box.b - e.h; else e.y = (box.t + box.b) / 2 - e.h / 2;
  }
  commit();
}
export function distribute(axis: 'h' | 'v') {
  const els = [...S.els()].sort((a, b) => (axis === 'h' ? a.x - b.x : a.y - b.y)); if (els.length < 3) return;
  const first = els[0]!, last = els[els.length - 1]!;
  if (axis === 'h') { const total = last.x + last.w - first.x - els.reduce((a, e) => a + e.w, 0), gap = total / (els.length - 1); let x = first.x; els.forEach((e) => { e.x = x; x += e.w + gap; }); }
  else { const total = last.y + last.h - first.y - els.reduce((a, e) => a + e.h, 0), gap = total / (els.length - 1); let y = first.y; els.forEach((e) => { e.y = y; y += e.h + gap; }); }
  commit();
}
export function matchSize(dim: 'w' | 'h' | 'both') { const els = S.els(); if (els.length < 2) return; const f = els[0]!; els.forEach((e) => { if (dim !== 'h') e.w = f.w; if (dim !== 'w') e.h = f.h; }); commit(); }
export function flip(axis: 'x' | 'y') { S.els().forEach((e) => { if (axis === 'x') e.fx = !e.fx; else e.fy = !e.fy; }); commit(); }

/** Patch one or more properties on every selected element. A key merges rapid edits into one undo step. */
export function setProps(p: Partial<El>, key = '') { S.els().forEach((e) => Object.assign(e, clone(p))); commit(key || Object.keys(p).join(',')); }

// ---- text formatting on the whole element (when not editing a selection) ----------------
export const allRuns = (e: El): Run[] => (e.paras ?? []).flatMap((p) => p.runs);
export function toggleRun(key: 'b' | 'i' | 'u' | 's') {
  const els = S.els().filter((e) => e.paras); if (!els.length) return;
  const on = !els.every((e) => allRuns(e).every((r) => r[key]));
  els.forEach((e) => allRuns(e).forEach((r) => { if (on) r[key] = true; else delete r[key]; }));
  commit('run' + key);
}
export function setParaProps(p: Partial<Para>) { S.els().forEach((e) => { if (!e.paras) e.paras = [para('')]; e.paras.forEach((x) => Object.assign(x, p)); }); commit('para'); }
export function clearRunColors() { S.els().forEach((e) => allRuns(e).forEach((r) => { delete r.c; delete r.hl; })); commit(); }

// ---- animation helpers ----------------------------------------------------------------
export function addAnim(fx: string) {
  const f = fxById(fx); if (!f) return;
  const ids = S.sel.length ? S.sel : []; if (!ids.length) return;
  ids.forEach((id, i) => { const a = newAnim(id, fx); if (i > 0) a.trig = 'with'; S.slide.anims.push(a); });
  commit();
}
export function applyLayout(id: string) {
  const l = LAYOUTS.find((x) => x.id === id); if (!l) return;
  const s = S.slide, was = LAYOUTS.find((x) => x.id === s.layout);
  s.els = mergeLayout(s.els, was ? was.build(S.deck) : [], l.build(S.deck));
  const ids = new Set(s.els.map((e) => e.id)); s.anims = s.anims.filter((a) => ids.has(a.el)); s.layout = id; select([]); commit();
}
/** Puts the slide's own layout pieces back where the layout has them. */
export function resetSlide() { const id = S.slide.layout; if (!id || S.master) return false; applyLayout(id); return true; }
export { MEDIA };

// ---- group, format painter, find and replace -------------------------------------------
export function groupSelection() { const els = S.els(); if (els.length < 2) return; const g = uid('g'); els.forEach((e) => { e.grp = g; }); commit('group'); }
export function ungroupSelection() { S.els().forEach((e) => { delete e.grp; }); commit('ungroup'); }
const PAINT: (keyof El)[] = ['fill', 'stroke', 'shadow', 'glow', 'op', 'font', 'size', 'color', 'lh', 'ls', 'va', 'caps', 'tgrad', 'radius', 'blur'] as (keyof El)[];
let painter: Partial<El> | null = null;
export function copyFormat() { const e = S.els()[0]; if (!e) return false; painter = {}; for (const k of PAINT) if (e[k] !== undefined) (painter as Record<string, unknown>)[k] = clone(e[k]); return true; }
export function pasteFormat() { if (!painter) return false; const p = painter; S.els().forEach((e) => { for (const k of PAINT) { if (k in p) (e as unknown as Record<string, unknown>)[k] = clone((p as Record<string, unknown>)[k]); else delete (e as unknown as Record<string, unknown>)[k]; } }); commit('painter'); return true; }
/** Replaces text on every slide (or counts matches when `to` is undefined). */
export function findInDeck(find: string, to?: string, matchCase = false): number {
  if (!find) return 0; let n = 0; const re = new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), matchCase ? 'g' : 'gi');
  for (const s of S.deck.slides) for (const e of s.els) for (const p of e.paras ?? []) for (const r of p.runs) { const m = r.t.match(re); if (m) { n += m.length; if (to !== undefined) r.t = r.t.replace(re, () => to); } }
  if (to !== undefined && n) commit('replace'); return n;
}

/** Joins the two selected objects with an arrow that follows them when they move. */
export function connectSelection() {
  const [a, b] = S.els().filter((e) => !e.cn); if (S.sel.length !== 2 || !a || !b) return false;
  const c = newEl('shape', { shape: 'arrowline', x: a.x, y: a.y, w: 40, h: 8, fill: null, stroke: { c: 'th:a1', w: 5 }, name: 'Connector' }); c.cn = [a.id, b.id];
  S.slide.els.push(c); fixConnectors(); select([c.id]); commit('connect'); return true;
}

/** Changes the case of all text in the selected objects. */
export function changeCase(how: Case) { S.els().forEach((e) => e.paras?.forEach((p) => p.runs.forEach((r) => { r.t = caseText(r.t, how); }))); commit(); }
/** Back to plain text: no bold, colours, sizes, effects or spacing. */
export function clearFormatting() {
  S.els().forEach((e) => { if (!e.paras) return; e.paras.forEach((p) => { p.runs = [{ t: p.runs.map((r) => r.t).join('') }]; }); for (const k of ['tgrad', 'tstroke', 'tshadow', 'caps', 'ls'] as const) delete e[k]; e.color = e.k === 'shape' ? '#ffffff' : 'th:text'; });
  commit();
}
export function indent(by: 1 | -1) { S.els().forEach((e) => e.paras?.forEach((p) => { p.lvl = Math.max(0, Math.min(5, (p.lvl ?? 0) + by)); })); commit('lvl'); }
/** Edits this deck's own copy of the theme, starting from the one in use. */
export function editTheme(f: (t: Theme) => void) { const d = S.deck, t = d.customTheme ?? { ...clone(themeOf(d)), id: 'custom', name: 'My theme' }; f(t); d.customTheme = t; d.theme = 'custom'; commit('theme'); }
export function useTheme(id: string) { S.deck.theme = id; S.deck.customTheme = null; commit(); }
