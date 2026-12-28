// The parts every ribbon tab is made of: buttons, split buttons, menus, galleries, groups, and the fitting that folds groups when the window is narrow.
import { h, sleep } from './dom';
import { icon } from './icons';
import { closePops, colorMenu, popover } from './ui';
import { S, on } from './store';
import { col, themeOf } from './themes';

export type Need = 'sel' | 'text' | 'two' | 'three' | 'group' | 'anim';
export interface Opt { tip?: string; need?: Need; on?: () => boolean; menu?: boolean; cls?: string }
type Run = (b: HTMLElement) => void;

// ---- keeping buttons in step with the selection ------------------------------------------
const NEED: Record<Need, () => boolean> = {
  sel: () => S.els().length > 0, text: () => S.els().some((e) => e.k === 'text' || e.k === 'shape'), two: () => S.els().length > 1, three: () => S.els().length > 2,
  group: () => S.els().some((e) => e.grp), anim: () => S.slide.anims.some((a) => S.sel.includes(a.el)),
};
const syncs = new Set<() => void>(); let queued = false;
export const bind = (f: () => void) => { syncs.add(f); };
export function sync() { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; if (S.deck) syncs.forEach((f) => f()); }); }
for (const e of ['sel', 'change', 'slide', 'deck'] as const) on(e, sync);
document.addEventListener('selectionchange', sync);
const track = (b: HTMLElement, o: Opt) => {
  if (o.need) bind(() => b.toggleAttribute('disabled', !NEED[o.need!]()));
  if (o.on) bind(() => { const v = o.on!(); b.classList.toggle('on', v); b.setAttribute('aria-pressed', String(v)); });
};

// ---- buttons ------------------------------------------------------------------------------
const chev = () => { const s = icon('chev', 10); s.classList.add('cv'); return s; };
const make = (kind: string, size: number) => (name: string, label: string, f: Run, o: Opt = {}) => {
  const b = h('button.rb.' + kind + (o.cls ? '.' + o.cls : ''), { type: 'button', title: o.tip ?? label, 'aria-label': label, 'aria-haspopup': o.menu ? 'menu' : undefined, onclick: () => f(b) }, icon(name, size), kind === 'mini' ? null : h('span', label), o.menu ? chev() : null);
  track(b, o); return b;
};
export const big = make('big', 30), small = make('sm', 18), mini = make('mini', 18);
/** Icon that acts at once, with an arrow beside it for the other choices. */
export const split = (name: string, label: string, f: Run, menu: Run, o: Opt = {}) => {
  const more = h('button.rb.arrow', { type: 'button', title: label + ' options', 'aria-label': label + ' options', 'aria-haspopup': 'menu', onclick: () => menu(more) }, chev()); track(more, { need: o.need });
  return h('div.rsplit', mini(name, label, f, o), more);
};
/** Colour button: the bar shows the last colour, a click uses it again, the arrow opens the full chooser. */
export const colour = (name: string, label: string, first: string, pick: (c: string) => void, o: Opt & { none?: string; extra?: () => HTMLElement; wide?: boolean } = {}) => {
  let cur = first; const bar = () => w.style.setProperty('--bar', cur ? col(cur, themeOf(S.deck)) : 'transparent');
  const use = (c: string) => { cur = c; bar(); pick(c); };
  const menu = (b: HTMLElement) => { const x = h('div', o.none ? h('button.btn.sm.full', { onclick: () => { use(''); closePops(); } }, o.none) : null, o.extra?.() ?? null); popover(b, h('div.cpick', x, colorMenu(cur || 'th:a1', use)), { w: 300 }); };
  const w = o.wide ? h('div.rsplit.lab', small(name, label, () => { if (cur) pick(cur); else menu(w); }, o), (() => { const m = h('button.rb.arrow', { type: 'button', title: label + ' options', 'aria-label': label + ' options', onclick: () => menu(m) }, chev()); track(m, { need: o.need }); return m; })()) : split(name, label, () => { if (cur) pick(cur); }, menu, o);
  bind(bar); return w;
};

// ---- menus ---------------------------------------------------------------------------------
export type Item = '-' | string | { icon?: string | Node; label: string; sub?: string; on?: boolean; off?: boolean; style?: Record<string, string>; f: () => void };
/** '-' draws a line, any other string is a heading. */
export const menuBox = (items: Item[]) => h('div.menu', { role: 'menu' }, ...items.map((i) => i === '-' ? h('hr') : typeof i === 'string' ? h('div.mh', i)
  : h('button.mi' + (i.on ? '.on' : ''), { type: 'button', role: 'menuitem', disabled: i.off, onclick: () => { closePops(); i.f(); } }, i.icon ? (typeof i.icon === 'string' ? icon(i.icon, 18) : i.icon) : null, h('span', { style: i.style ?? {} }, i.label), i.sub ? h('small', i.sub) : null)));
export const menu = (anchor: HTMLElement, items: Item[]) => popover(anchor, menuBox(items), { w: 'auto' });

// ---- galleries --------------------------------------------------------------------------------
export interface GalOpt { cell: [number, number]; rows?: number; min: number; label: string; more: (a: HTMLElement) => void }
/** A strip of pictures that shows as many as fit, with arrows to page and a button for the full set. */
export function gallery(items: HTMLElement[], o: GalOpt) {
  const [cw, ch] = o.cell, rows = o.rows ?? 1, page = ch * rows;
  const view = h('div.rgv', { style: { gridTemplateColumns: `repeat(auto-fill, ${cw}px)`, gridAutoRows: ch + 'px', height: page + 'px' } }, ...items);
  const go = (d: number) => view.scrollTo({ top: Math.round(view.scrollTop / page + d) * page, behavior: 'smooth' });
  const up = h('button.rb', { type: 'button', title: 'Previous', 'aria-label': `${o.label}: previous`, onclick: () => go(-1) }, icon('chevup', 11)), down = h('button.rb', { type: 'button', title: 'Next', 'aria-label': `${o.label}: next`, onclick: () => go(1) }, icon('chev', 11));
  const all = h('button.rb', { type: 'button', title: `All ${o.label.toLowerCase()}`, 'aria-label': `All ${o.label.toLowerCase()}`, onclick: () => o.more(g) }, icon('more', 13));
  const g = h('div.rgal', view, h('div.rgs', up, down, all));
  const ends = () => { up.toggleAttribute('disabled', view.scrollTop < 2); down.toggleAttribute('disabled', view.scrollTop + page >= view.scrollHeight - 2); };
  view.addEventListener('scroll', ends); new ResizeObserver(ends).observe(view);
  g.dataset.cell = String(cw); g.dataset.min = String(o.min); g.dataset.max = String(Math.ceil(items.length / rows));
  let seen: Element | null = null;
  bind(() => { const c = view.querySelector<HTMLElement>('.on'); if (c && c !== seen && view.clientHeight) view.scrollTop = Math.floor((c.offsetTop - view.offsetTop) / page) * page; seen = c; });
  return g;
}

// ---- groups --------------------------------------------------------------------------------------
export interface GrpOpt { icon: string; keep: number; launch?: [string, () => void]; compact?: boolean; open?: (b: HTMLElement) => void }
/** keep: groups with a low number fold first. compact: there is a halfway size (labels off, big buttons small). */
export function group(name: string, o: GrpOpt, ...kids: (Node | null)[]) {
  const body = h('div.rgb', ...kids);
  const fold = big(o.icon, name, (b) => {
    if (o.open) { o.open(b); return; }
    popover(b, h('div.rg.rfly', { 'data-lv': '0' }, body), { w: 'auto', onClose: () => g.prepend(body) });
  }, { menu: true, cls: 'fold' });
  const g: HTMLDivElement = h('div.rg', { role: 'group', 'aria-label': name }, body, fold, h('div.rgn', h('span', name), o.launch ? h('button.rb.launch', { type: 'button', title: o.launch[0], 'aria-label': o.launch[0], onclick: o.launch[1] }, icon('launch', 9)) : null));
  g.dataset.keep = String(o.keep); if (o.compact) g.dataset.c = '1';
  return g;
}
export const col3 = (...k: (Node | null)[]) => h('div.rcol', ...k), row = (...k: (Node | null)[]) => h('div.rrow', ...k), rows = (...k: (Node | null)[]) => h('div.rrows', ...k), line = () => h('i.rline');

const size = (gal: HTMLElement, n: number) => { gal.style.width = n * Number(gal.dataset.cell) + 26 + 'px'; };
/** Folds the least needed groups until the tab fits on one row, then gives spare room back to groups and galleries. */
export function fit(panel: HTMLElement) {
  if (!panel.clientWidth) return;
  const gs = [...panel.children] as HTMLElement[]; const order = [...gs].sort((a, b) => Number(a.dataset.keep) - Number(b.dataset.keep));
  const spare = () => panel.clientWidth - (innerWidth <= 600 ? 6 : 28) - gs.reduce((a, g) => a + g.offsetWidth, 0);
  const gals = [...panel.querySelectorAll<HTMLElement>('.rgal')]; gals.forEach((g) => size(g, Number(g.dataset.min))); // On a phone a stack of three small rows is too small to tap, so those groups always open as a sheet.
  const phone = innerWidth <= 600, tiny = (g: HTMLElement) => phone && !!g.querySelector(':scope > .rgb > :is(.rcol, .rrows, .rgal)');
  gs.forEach((g) => { g.dataset.lv = tiny(g) ? '2' : '0'; });
  const steps = [...order.filter((g) => g.dataset.c && !phone).map((g) => [g, '1'] as const), ...order.map((g) => [g, '2'] as const)];
  for (const [g, lv] of steps) { if (spare() >= 0) break; g.dataset.lv = lv; }
  for (const g of [...order].reverse()) for (const lv of ['0', '1']) { const was = g.dataset.lv!; if (was <= lv || tiny(g) || (lv === '1' && (phone || !g.dataset.c))) continue; g.dataset.lv = lv; if (spare() >= 0) break; g.dataset.lv = was; }
  for (const g of gals) { const cw = Number(g.dataset.cell), min = Number(g.dataset.min); size(g, Math.max(min, Math.min(Number(g.dataset.max), min + Math.floor(spare() / cw)))); }
}
export const keepFitted = (panel: () => HTMLElement, host: HTMLElement) => { let w = 0; new ResizeObserver(() => { if (!host.clientWidth || host.clientWidth === w) return; w = host.clientWidth; closePops(); fit(panel()); }).observe(host); void document.fonts?.ready.then(() => sleep(0)).then(() => fit(panel())); };
