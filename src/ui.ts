// Small UI building blocks: modal, popover, sliders, colour and gradient pickers.
import type { Paint } from './model';
import { h, ic } from './dom';
import { GRADIENTS, PALETTES, col, harmonies, hexToHsl, hexToRgb, hslToHex, rgbToHex, shades, themeOf } from './themes';
import { S } from './store';

export function modal(title: string, body: HTMLElement, o: { wide?: boolean; foot?: HTMLElement | null; onClose?: () => void } = {}) {
  const close = () => { document.removeEventListener('keydown', esc, true); box.classList.add('out'); setTimeout(() => { back.remove(); o.onClose?.(); }, 140); };
  const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  const box = h('div.mbox' + (o.wide ? '.wide' : ''), { role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, h('div.mhead', h('h3', title), h('button.ib', { 'aria-label': 'Close', onclick: close }, ic('x'))), h('div.mbody', body), o.foot ?? null);
  const back = h('div.mback', { onclick: (e: Event) => { if (e.target === back) close(); } }, box);
  document.addEventListener('keydown', esc, true); document.body.append(back);
  box.querySelector<HTMLElement>('input,textarea,button.pri')?.focus({ preventScroll: true });
  return close;
}

// Open popovers, outermost first. One opened from inside another (a colour menu in a flyout) stacks on top of it.
const pops: { el: HTMLElement; close: () => void }[] = [];
export const closePops = () => { while (pops.length) pops[pops.length - 1]!.close(); };
/** Width in pixels, or 'auto' to fit the content. */
export function popover(anchor: HTMLElement, content: HTMLElement, o: { w?: number | 'auto'; cls?: string; sheet?: boolean; onClose?: () => void } = {}) {
  while (pops.length && !pops[pops.length - 1]!.el.contains(anchor)) pops[pops.length - 1]!.close();
  const r = anchor.getBoundingClientRect();
  const p = h('div.pop' + (o.cls ? '.' + o.cls : ''), { style: { width: o.w === 'auto' ? 'max-content' : `min(${o.w ?? 280}px, calc(100vw - 16px))` } }, content);
  const back = o.sheet ? h('div.popback', { onclick: () => me.close() }) : null; // a tap beside a sheet only closes it
  document.body.append(...(back ? [back] : []), p);
  const place = () => {
    if (o.sheet) return; // style.css puts it along the bottom of the screen
    const pw = p.offsetWidth, ph = p.offsetHeight, below = r.bottom + 4;
    p.style.left = Math.max(8, Math.min(innerWidth - pw - 8, r.left)) + 'px';
    p.style.top = (below + ph <= innerHeight - 8 ? below : r.top - ph - 4 >= 8 ? r.top - ph - 4 : Math.max(8, innerHeight - ph - 8)) + 'px';
  };
  place(); requestAnimationFrame(place);
  const me = { el: p, close: () => {
    const i = pops.indexOf(me); if (i < 0) return;
    while (pops.length > i + 1) pops[pops.length - 1]!.close();
    pops.splice(i, 1); p.remove(); back?.remove(); document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', esc, true); o.onClose?.();
  } };
  const away = (e: Event) => { const t = e.target as Node; if (t !== back && !anchor.contains(t) && !pops.slice(pops.indexOf(me)).some((x) => x.el.contains(t))) me.close(); };
  const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && pops[pops.length - 1] === me) { e.stopImmediatePropagation(); me.close(); anchor.focus?.({ preventScroll: true }); } };
  pops.push(me);
  setTimeout(() => { if (pops.includes(me)) { document.addEventListener('pointerdown', away, true); document.addEventListener('keydown', esc, true); } }, 0);
  return me.close;
}
/** A popover at a point, for right-click menus. */
export function popAt(x: number, y: number, content: HTMLElement) {
  const a = h('span', { style: { position: 'fixed', left: x + 'px', top: y + 'px', width: '0', height: '0' } }); document.body.append(a);
  return popover(a, content, { w: 'auto', onClose: () => a.remove(), ...(innerWidth <= 640 && matchMedia('(pointer: coarse)').matches ? { sheet: true, cls: 'sheet' } : {}) });
}

export function slider(label: string, v: number, min: number, max: number, step: number, on: (v: number) => void, unit = '') {
  const num = h('input.num', { type: 'number', value: String(v), min: String(min), max: String(max), step: String(step) });
  const rng = h('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(v) });
  rng.oninput = () => { num.value = rng.value; on(+rng.value); };
  num.onchange = () => { const x = Math.min(max, Math.max(min, +num.value || 0)); rng.value = String(x); num.value = String(x); on(x); };
  return h('label.row', h('span', label + (unit ? ` (${unit})` : '')), rng, num);
}
export function seg<T extends string>(opts: { v: T; label: string | HTMLElement; title?: string }[], cur: T | undefined, on: (v: T) => void) {
  const g = h('div.seg');
  opts.forEach((o) => g.append(h('button' + (o.v === cur ? '.on' : ''), { title: o.title ?? (typeof o.label === 'string' ? o.label : ''), 'aria-label': o.title ?? '', onclick: () => { g.querySelectorAll('button').forEach((b) => b.classList.remove('on')); (g.children[opts.indexOf(o)] as HTMLElement).classList.add('on'); on(o.v); } }, o.label)));
  return g;
}

const RECENT = 'meeslide.recentColors';
const recent = (): string[] => { try { return JSON.parse(localStorage.getItem(RECENT) ?? '[]'); } catch { return []; } };
const pushRecent = (c: string) => { if (c.startsWith('th:')) return; const r = [c, ...recent().filter((x) => x !== c)].slice(0, 12); try { localStorage.setItem(RECENT, JSON.stringify(r)); } catch { /* private mode */ } };
const TOKENS: [string, string][] = [['th:text', 'Text'], ['th:a1', 'Accent 1'], ['th:a2', 'Accent 2'], ['th:a3', 'Accent 3'], ['th:a4', 'Accent 4'], ['th:a5', 'Accent 5'], ['th:mute', 'Muted'], ['th:card', 'Card'], ['th:bg', 'Background']];
const cssHex = (c: string) => { const t = themeOf(S.deck); const v = col(c, t); return /^#[0-9a-f]{6}/i.test(v) ? v.slice(0, 7) : '#000000'; };
const sw = (c: string, on: () => void, title = '') => h('button.sw', { style: { background: c.startsWith('th:') ? col(c, themeOf(S.deck)) : c }, title: title || c, 'aria-label': title || c, onclick: on });

/** Colour chooser: theme colours, ready palettes, nine shades, matching colours, a hex box and the eyedropper. */
export function colorMenu(cur: string | null | undefined, pick: (c: string) => void, extra?: HTMLElement) {
  const t = themeOf(S.deck);
  const root = h('div.cmenu');
  const base = cssHex(cur ?? 'th:a1');
  const choose = (c: string) => { pushRecent(c); pick(c); };
  root.append(h('div.sec', 'Theme colours'), h('div.swrow', ...TOKENS.map(([k, n]) => sw(k, () => choose(k), n))));
  const shadeRow = h('div.swrow'); const harm = h('div.harm');
  const fill = (hex: string) => { shadeRow.replaceChildren(...shades(hex, 9).map((c) => sw(c, () => choose(c)))); harm.replaceChildren(...Object.entries(harmonies(hex)).map(([n, cs]) => h('div.hrow', h('em', n), ...cs.map((c) => sw(c, () => choose(c)))))); };
  fill(base);
  root.append(h('div.sec', 'Shades'), shadeRow);
  const rec = recent(); if (rec.length) root.append(h('div.sec', 'Recent'), h('div.swrow', ...rec.map((c) => sw(c, () => choose(c)))));
  const hex = h('input.hex', { type: 'text', value: base, maxLength: 7, 'aria-label': 'Hex colour' });
  const native = h('input', { type: 'color', value: base, 'aria-label': 'Pick any colour' }); native.oninput = () => { hex.value = native.value; fill(native.value); choose(native.value); };
  hex.onchange = () => { let v = hex.value.trim(); if (!v.startsWith('#')) v = '#' + v; if (/^#[0-9a-f]{6}$/i.test(v) || /^#[0-9a-f]{3}$/i.test(v)) { const n = rgbToHex(...hexToRgb(v)); native.value = n; fill(n); choose(n); } };
  const eye = (window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
  const tools = h('div.crow', native, hex);
  if (eye) tools.append(h('button.btn.sm', { onclick: async () => { try { const r = await new eye().open(); hex.value = r.sRGBHex; native.value = r.sRGBHex; fill(r.sRGBHex); choose(r.sRGBHex); } catch { /* cancelled */ } } }, 'Pick from screen'));
  root.append(h('div.sec', 'Any colour'), tools);
  // hue ribbon: quick vivid shades
  const [hh0] = hexToHsl(base);
  root.append(h('div.sec', 'Vivid ribbon'), h('div.swrow', ...Array.from({ length: 12 }, (_, i) => hslToHex(hh0 + i * 30, 85, 55)).map((c) => sw(c, () => choose(c)))));
  root.append(h('div.sec', 'Harmonies'), harm);
  root.append(h('div.sec', 'Palettes'));
  const pals = h('div.pals'); PALETTES.forEach((p) => pals.append(h('div.pal', { title: p.name }, h('em', p.name), h('div.swrow.tight', ...p.c.map((c) => sw(c, () => choose(c))))))); root.append(pals);
  if (extra) root.append(extra);
  void t; return root;
}

/** A swatch button that opens the colour menu. */
export function colorBtn(label: string, cur: string | undefined, on: (c: string) => void, o: { none?: boolean } = {}) {
  const t = themeOf(S.deck);
  const b = h('button.cbtn', { title: label, 'aria-label': label }, h('i', { style: { background: cur ? col(cur, t) : 'transparent' } }), h('span', label));
  b.onclick = () => popover(b, colorMenu(cur, (c) => { on(c); const i = b.querySelector('i')!; i.style.background = col(c, t); cur = c; }, o.none ? h('button.btn.sm.full', { onclick: () => on('') }, 'No colour') : undefined), { w: 300 });
  return b;
}

/** Fill chooser: none, solid, gradient (presets plus your own two colours and angle). */
export function paintBtn(label: string, cur: Paint | undefined, on: (p: Paint) => void, o: { none?: boolean } = {}) {
  const t = themeOf(S.deck);
  const css = () => (cur === undefined || cur === null ? 'repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0/10px 10px' : typeof cur === 'string' ? col(cur, t) : `linear-gradient(${cur.a}deg, ${cur.g.map((c) => col(c, t)).join(',')})`);
  const sp = h('i', { style: { background: css() } });
  const b = h('button.cbtn', { title: label, 'aria-label': label }, sp, h('span', label));
  const set = (p: Paint) => { cur = p; sp.style.background = css(); on(p); };
  b.onclick = () => {
    const box = h('div.pbox');
    const tabs = h('div.seg'), body = h('div');
    const solid = () => { body.replaceChildren(colorMenu(typeof cur === 'string' ? cur : 'th:a1', (c) => set(c))); };
    const grad = () => {
      const g = typeof cur === 'object' && cur ? cur : { g: ['th:a1', 'th:a2'], a: 135 };
      const stops = [...g.g]; let angle = g.a;
      const apply = () => set({ g: [...stops], a: angle });
      const pv = h('div.gpreview', { style: { background: `linear-gradient(${angle}deg, ${stops.map((c) => col(c, t)).join(',')})` } });
      const refresh = () => { pv.style.background = `linear-gradient(${angle}deg, ${stops.map((c) => col(c, t)).join(',')})`; apply(); };
      const stopBtns = h('div.crow');
      const draw = () => { stopBtns.replaceChildren(...stops.map((c, i) => colorBtn('Stop ' + (i + 1), c, (nc) => { stops[i] = nc; refresh(); })), h('button.btn.sm', { onclick: () => { if (stops.length < 4) { stops.push('th:a' + (stops.length + 1)); draw(); refresh(); } } }, '+ stop'), h('button.btn.sm', { onclick: () => { if (stops.length > 2) { stops.pop(); draw(); refresh(); } } }, '− stop')); };
      draw();
      const gl = h('div.swrow.gl', ...GRADIENTS.map((x) => h('button.sw.g', { title: x.name, 'aria-label': x.name, style: { background: `linear-gradient(${x.a}deg, ${x.g.join(',')})` }, onclick: () => { stops.splice(0, stops.length, ...x.g); angle = x.a; draw(); refresh(); } })));
      body.replaceChildren(pv, stopBtns, slider('Angle', angle, 0, 360, 5, (v) => { angle = v; refresh(); }, '°'), h('div.sec', 'Gradient presets'), gl);
    };
    const mk = (n: string, f: () => void) => { const x = h('button', { onclick: () => { tabs.querySelectorAll('button').forEach((q) => q.classList.remove('on')); x.classList.add('on'); f(); } }, n); return x; };
    const tNone = mk('None', () => { set(null); body.replaceChildren(h('p.hint', 'No fill.')); });
    const tSolid = mk('Solid', solid), tGrad = mk('Gradient', grad);
    tabs.append(...(o.none ? [tNone] : []), tSolid, tGrad);
    box.append(tabs, body); (typeof cur === 'object' && cur ? tGrad : tSolid).click();
    popover(b, box, { w: 310 });
  };
  return b;
}
