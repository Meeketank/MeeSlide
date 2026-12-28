// How a selected object looks: the panels behind the bar over the slide, also used by the Format pane.
import type { El, ImageFilter, ShapeKind, TextFx } from './model';
import { mediaUrl, newEl } from './model';
import { h } from './dom';
import { S } from './store';
import { setProps } from './actions';
import { colorBtn, seg, slider } from './ui';
import { adjust, shapeSvg, svgColors, svgOf, textFx } from './render';
import { col, themeOf } from './themes';

/** A panel gives its parts, and calls `again` when a choice changes which parts it needs. */
export type Panel = (again: () => void) => (Node | null)[];
export const panelBox = (p: Panel) => { const box = h('div.look'), draw = () => { const top = box.parentElement?.scrollTop ?? 0; box.replaceChildren(...p(draw).filter((n): n is Node => !!n)); if (box.parentElement) box.parentElement.scrollTop = top; }; draw(); return box; };

const one = () => S.els()[0]!;
const single = (k: El['k']) => S.sel.length === 1 && S.els()[0]?.k === k;
const clean = (f: ImageFilter) => { const o = Object.fromEntries(Object.entries(f).filter(([k, v]) => v !== undefined && !(typeof v === 'number' && v === (k === 'br' || k === 'co' || k === 'sa' ? 100 : 0)))); return Object.keys(o).length ? (o as ImageFilter) : undefined; };
const setF = (p: ImageFilter, key: string) => setProps({ filter: clean({ ...(one().filter ?? {}), ...p }) }, 'flt' + key);

export const opacityPanel: Panel = () => [slider('Opacity', Math.round((one().op ?? 1) * 100), 0, 100, 1, (v) => setProps({ op: v / 100 }, 'op'), '%')];

export const blurPanel: Panel = (again) => {
  const e = one(), f = e.filter ?? {};
  if (!single('image')) return [slider('Blur', e.blur ?? 0, 0, 40, 1, (v) => setProps({ blur: v || undefined }, 'blur')), h('div.chips', ...([['None', 0], ['Light', 4], ['Medium', 10], ['Strong', 22]] as const).map(([n, v]) => h('button.chip', { onclick: () => { setProps({ blur: v || undefined }); again(); } }, n)))];
  const mode = e.blur ? 'soft' : f.fo ? 'spot' : 'all', v = e.blur || f.bl || 0;
  const put = (m: string, n: number) => setProps(m === 'soft' ? { blur: n || undefined, filter: clean({ ...f, bl: 0, fo: 0 }) } : { blur: undefined, filter: clean({ ...one().filter, bl: n, fo: m === 'spot' ? one().filter?.fo || 45 : 0 }) }, 'blur');
  return [seg([{ v: 'all', label: 'Whole picture' }, { v: 'spot', label: 'Background' }, { v: 'soft', label: 'Soft edges' }], mode, (m) => { put(m, v || 10); again(); }),
    slider('Blur', v, 0, 40, 1, (n) => put(mode, n)),
    ...(mode === 'spot' ? [slider('Clear spot', f.fo ?? 45, 10, 100, 1, (n) => setF({ fo: n }, 'fo'), '%'), slider('Across', f.fx ?? 50, 0, 100, 1, (n) => setF({ fx: n }, 'fx'), '%'), slider('Down', f.fy ?? 50, 0, 100, 1, (n) => setF({ fy: n }, 'fy'), '%')] : [])];
};

export const adjustPanel: Panel = (again) => {
  const f = one().filter ?? {}, s = (label: string, k: 'br' | 'co' | 'sa' | 'hi' | 'sh' | 'wa' | 'ti' | 'hu' | 'vg' | 'sp', min: number, max: number, zero = 0) => slider(label, (f[k] ?? zero) - zero, min, max, 1, (v) => setF({ [k]: v + zero }, k));
  return [h('div.sec', 'Light'), s('Brightness', 'br', -80, 100, 100), s('Contrast', 'co', -80, 100, 100), s('Highlights', 'hi', -100, 100), s('Shadows', 'sh', -100, 100),
    h('div.sec', 'Colour'), s('Saturation', 'sa', -100, 200, 100), s('Warmth', 'wa', -100, 100), s('Tint', 'ti', -100, 100), s('Hue', 'hu', 0, 360),
    h('div.sec', 'Detail'), s('Sharpen', 'sp', 0, 100), s('Dark edges', 'vg', 0, 100),
    h('button.btn.sm.full', { onclick: () => { const { bl, fo, fx, fy } = f; setProps({ filter: clean({ bl, fo, fx, fy }) }); again(); } }, 'Reset picture')];
};

const FILTERS: [string, ImageFilter][] = [
  ['None', {}], ['Vivid', { sa: 145, co: 112 }], ['Pop', { sa: 175, co: 122, sp: 25 }], ['Warm', { wa: 38, sa: 112 }], ['Golden', { wa: 70, br: 106, hi: 20 }], ['Cool', { wa: -42, sa: 108 }], ['Arctic', { wa: -75, br: 108, co: 94 }], ['Rose', { ti: 45, wa: 18, br: 104 }], ['Forest', { ti: -38, sa: 116, sh: -14 }],
  ['Fade', { co: 78, br: 110, sa: 78 }], ['Matte', { co: 86, sh: 65, sa: 88 }], ['Film', { wa: 24, co: 92, sh: 40, vg: 40 }], ['Drama', { co: 140, sa: 82, vg: 55 }], ['Dusk', { br: 78, wa: -28, ti: 24, vg: 45 }], ['Dream', { br: 112, sa: 125, co: 88, ti: 14 }],
  ['Mono', { gr: 100 }], ['Noir', { gr: 100, co: 155, vg: 50 }], ['Silver', { gr: 100, br: 115, co: 88 }], ['Sepia', { se: 85 }], ['Retro', { se: 45, co: 92, sa: 130, vg: 30 }], ['Invert', { inv: 100 }],
];
const DUOS: [string, [string, string]][] = [['Theme', ['th:a1', 'th:bg']], ['Ocean', ['#06264d', '#7fe7ff']], ['Sunset', ['#4b1248', '#ffb86b']], ['Grape', ['#2a0a5e', '#f3b0ff']], ['Mint', ['#053b3a', '#b8ffd9']], ['Cherry', ['#4a0417', '#ffc2cf']], ['Gold', ['#2b1a02', '#ffe08a']], ['Ink', ['#0b1020', '#e9edf5']], ['Neon', ['#1b0060', '#39ffb6']], ['Coral', ['#16324f', '#ff8f6b']]];
/** A small copy of the picture, so that a row of thumbnails does not draw the full photo many times. */
const minis = new Map<string, Promise<string>>();
const mini = (src: string) => { let p = minis.get(src); if (!p) { p = new Promise((res) => { const i = new Image(); i.onload = () => { const k = 150 / Math.max(i.naturalWidth || 150, i.naturalHeight || 150), c = document.createElement('canvas'); c.width = Math.max(1, Math.round((i.naturalWidth || 150) * k)); c.height = Math.max(1, Math.round((i.naturalHeight || 150) * k)); c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height); res(c.toDataURL('image/webp', 0.8)); }; i.onerror = () => res(''); i.src = mediaUrl(src); }); if (minis.size > 20) minis.clear(); minis.set(src, p); } return p; };
export const filterPanel: Panel = (again) => {
  const e = one(), f = e.filter ?? {}, { bl, fo, fx, fy, ...look } = f, now = JSON.stringify(clean(look) ?? {}), src = mini(e.src ?? '');
  const tile = (n: string, v: ImageFilter) => { const im = h('img', { alt: '' }), box = h('span.lthumb', im); void src.then((u) => { im.src = u; }); adjust(im, v, themeOf(S.deck), box); return h('button.lt' + (JSON.stringify(clean(v) ?? {}) === now ? '.on' : ''), { title: n, onclick: () => { setProps({ filter: clean({ ...v, bl, fo, fx, fy }) }); again(); } }, box, h('span', n)); };
  return [h('div.lgrid', ...FILTERS.map(([n, v]) => tile(n, v))), h('div.sec', 'Two colours'), h('div.lgrid', ...DUOS.map(([n, d]) => tile(n, { duo: d }))),
    f.duo ? h('div.btns', colorBtn('Dark colour', f.duo[0], (c) => setF({ duo: [c, one().filter!.duo![1]] }, 'duo')), colorBtn('Light colour', f.duo[1], (c) => setF({ duo: [one().filter!.duo![0], c] }, 'duo'))) : null];
};

export const cropPanel: Panel = (again) => {
  const e = one(), c = () => one().crop ?? [1, 50, 50, 0], set = (i: number, v: number) => { const n = [...c()] as NonNullable<El['crop']>; n[i] = v; setProps({ crop: n }, 'crop' + i); };
  const ratio = (r: number) => { const x = one(), cx = x.x + x.w / 2, cy = x.y + x.h / 2, area = Math.sqrt(x.w * x.h), w = Math.round(area * Math.sqrt(r)), hh = Math.round(w / r); setProps({ w, h: hh, x: Math.round(cx - w / 2), y: Math.round(cy - hh / 2), fit: 'cover' }); again(); };
  return [seg([{ v: 'cover', label: 'Fill the box' }, { v: 'contain', label: 'Show all' }, { v: 'fill', label: 'Stretch' }], e.fit ?? 'cover', (v) => setProps({ fit: v })),
    slider('Zoom', c()[0], 1, 4, 0.05, (v) => set(0, v)), slider('Across', c()[1], 0, 100, 1, (v) => set(1, v), '%'), slider('Down', c()[2], 0, 100, 1, (v) => set(2, v), '%'),
    h('div.sec', 'Box shape'), h('div.chips', ...([['Square', 1], ['4:3', 4 / 3], ['3:4', 3 / 4], ['3:2', 1.5], ['16:9', 16 / 9], ['Wide', 2.4]] as const).map(([n, r]) => h('button.chip', { onclick: () => ratio(r) }, n)))];
};

const MASKS: (ShapeKind | undefined)[] = [undefined, 'round', 'ellipse', 'pill', 'arch', 'heart', 'star', 'hexagon', 'octagon', 'diamond', 'triangle', 'pentagon', 'parallelogram', 'trapezoid', 'blob1', 'blob2', 'blob3', 'cloud', 'flower', 'burst', 'star8', 'sparkle', 'teardrop', 'shield', 'ticket', 'bubble', 'moon', 'ring'];
export const maskPanel: Panel = (again) => {
  const e = one(), t = themeOf(S.deck);
  return [h('div.lshapes', ...MASKS.map((k) => { const b = h('button.lsh' + (e.mask === k ? '.on' : ''), { 'aria-label': k ? 'Cut to ' + k : 'No cut-out', onclick: () => { setProps({ mask: k }); again(); } }); b.innerHTML = shapeSvg(newEl('shape', { shape: k ?? 'rect', w: 40, h: 40, fill: k ? 'th:a1' : 'th:mute' }), t); return b; }))];
};

/** The colours of a vector picture or an illustration. */
export const hasColors = (e: El) => e.k === 'ill' || (e.k === 'image' && !!svgOf(e.src));
export const colorsPanel: Panel = (again) => {
  const e = one();
  if (e.k === 'ill') return [h('div.btns', colorBtn('Colour 1', e.c1, (c) => setProps({ c1: c })), colorBtn('Colour 2', e.c2, (c) => setProps({ c2: c })), colorBtn('Colour 3', e.c3, (c) => setProps({ c3: c })))];
  const all = svgColors(svgOf(e.src)), shown = all.slice(0, 14), t = themeOf(S.deck), light = (c: string) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 3 + ((n >> 8) & 255) * 6 + (n & 255)) / 2550; };
  const toTheme = () => { const map: Record<string, string> = {}; let i = 0; for (const c of all) { const l = light(c); map[c] = l > 0.94 ? c : l < 0.14 ? 'th:text' : 'th:a' + ((i++ % 4) + 1); } setProps({ cmap: map }); again(); };
  return [shown.length ? h('div.btns', ...shown.map((c, i) => { const b = colorBtn('Colour ' + (i + 1), e.cmap?.[c] ?? c, (n) => setProps({ cmap: { ...(one().cmap ?? {}), [c]: n } }, 'cmap' + c)); b.querySelector('i')!.style.background = col(e.cmap?.[c] ?? c, t); return b; })) : h('p.hint', 'This picture has no plain colours to change. Try Filters.'),
    h('div.btns', h('button.btn.sm', { onclick: toTheme }, 'Use the theme colours'), h('button.btn.sm', { onclick: () => { setProps({ cmap: undefined }); again(); } }, 'Original colours'))];
};

const SHADOWS: [string, El['shadow']][] = [['None', null], ['Soft', { x: 0, y: 10, b: 24, c: 'rgba(0,0,0,.35)' }], ['Lift', { x: 0, y: 24, b: 40, c: 'rgba(0,0,0,.45)' }], ['Hard', { x: 10, y: 10, b: 0, c: '#1f1b3a' }], ['Below', { x: 0, y: 34, b: 26, c: 'rgba(0,0,0,.3)' }]];
export const effectsPanel: Panel = (again) => {
  const e = one(), sh = e.shadow, box = e.k !== 'chart' && e.k !== 'table';
  const sset = (p: Partial<NonNullable<El['shadow']>>, k: string) => setProps({ shadow: { ...one().shadow!, ...p } }, 'sh' + k);
  return [h('div.sec', 'Shadow'), h('div.chips', ...SHADOWS.map(([n, v]) => h('button.chip' + (JSON.stringify(v ?? null) === JSON.stringify(sh ?? null) ? '.on' : ''), { onclick: () => { setProps({ shadow: v }); again(); } }, n))),
    ...(sh ? [slider('Across', sh.x, -80, 80, 1, (v) => sset({ x: v }, 'x')), slider('Down', sh.y, -80, 80, 1, (v) => sset({ y: v }, 'y')), slider('Softness', sh.b, 0, 100, 1, (v) => sset({ b: v }, 'b')), h('div.btns', colorBtn('Shadow colour', sh.c, (c) => sset({ c }, 'c')))] : []),
    h('div.sec', 'Glow'), h('div.chips', h('button.chip' + (e.glow ? '' : '.on'), { onclick: () => { setProps({ glow: undefined }); again(); } }, 'None'), h('button.chip' + (e.glow ? '.on' : ''), { onclick: () => { setProps({ glow: e.glow ?? 'th:a2' }); again(); } }, 'Glow')),
    ...(e.glow ? [slider('Size', e.gsize ?? 12, 2, 60, 1, (v) => setProps({ gsize: v }, 'gsize')), h('div.btns', colorBtn('Glow colour', e.glow, (c) => setProps({ glow: c })))] : []),
    ...(box && e.k !== 'ill' && e.k !== 'media' && !e.mask ? [h('div.sec', 'Border and corners'), h('div.btns', colorBtn('Border', e.stroke?.c, (c) => { setProps({ stroke: c ? { ...(one().stroke ?? { w: 6 }), c } : null }); again(); }, { none: true })),
      e.stroke ? slider('Border width', e.stroke.w, 1, 40, 1, (v) => setProps({ stroke: { ...one().stroke!, w: v } }, 'sw')) : null, e.k !== 'shape' || e.shape === 'rect' || e.shape === 'round' ? slider('Round corners', e.rad ?? 0, 0, 200, 1, (v) => setProps({ rad: v }, 'rad')) : null] : [])];
};

export const TEXT_FX: [TextFx | undefined, string][] = [[undefined, 'None'], ['lift', 'Lift'], ['hollow', 'Hollow'], ['splice', 'Splice'], ['echo', 'Echo'], ['glitch', 'Glitch'], ['neon', 'Neon'], ['block', 'Block']];
export const textFxPanel: Panel = (again) => {
  const e = S.els().find((x) => x.k === 'text' || x.k === 'shape') ?? one(), t = themeOf(S.deck);
  return [h('div.lgrid', ...TEXT_FX.map(([k, n]) => { const s = h('span.lfx', 'Ag'); s.style.cssText = `color:${col(e.color ?? 'th:text', t)};background:${col('th:bg', t)};${textFx({ ...e, tfx: k }, t)}`; return h('button.lt' + (e.tfx === k ? '.on' : ''), { onclick: () => { setProps({ tfx: k, ...(k ? { tshadow: null, tstroke: null } : {}) }); again(); } }, s, h('span', n)); })),
    e.tfx && ['splice', 'echo', 'neon', 'block'].includes(e.tfx) ? h('div.btns', colorBtn('Effect colour', e.tfxc ?? 'th:a2', (c) => setProps({ tfxc: c }))) : null];
};
export const spacingPanel: Panel = () => { const e = one(); return [slider('Letters', e.ls ?? 0, -0.1, 0.5, 0.01, (v) => setProps({ ls: v }, 'ls')), slider('Lines', e.lh ?? 1.2, 0.8, 2.4, 0.05, (v) => setProps({ lh: v }, 'lh')), h('label.chk', h('input', { type: 'checkbox', checked: !!e.caps, onchange: (ev: Event) => { setProps({ caps: (ev.target as HTMLInputElement).checked }); } }), 'All capitals')]; };
