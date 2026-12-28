// The right-hand panel: Design, Animate, Slide and Theme tabs.
import type { El, ImageFilter, ShapeKind } from './model';
import { SIZES, clone, mediaBlobUrl, newSlide, para } from './model';
import { h, ic, toast } from './dom';
import { S, commit, on, select } from './store';
import { align, addAnim, allRuns, applyLayout, deleteSelection, distribute, duplicateSelection, flip, matchSize, readImage, reorder, setBackgroundImage, setParaProps, setProps, toggleRun } from './actions';
import { colorBtn, modal, paintBtn, seg, slider } from './ui';
import { FX, EASES, TRANSITIONS, fxById, previewSlide } from './anim';
import { THEMES, col, themeById, themeOf } from './themes';
import { ILL_STYLES, ILLUSTRATIONS } from './illustrations';
import { SHAPE_LIST } from './shapes';
import { icon, fxIcon, trIcon } from './icons';
import { layoutGallery } from './layoutpick';
import { defaultChart } from './charts';
import type { Canvas } from './canvas';
import type { ChartKind } from './model';

export const FONTS: { v: string; label: string }[] = [
  { v: 'body', label: 'Theme body' }, { v: 'head', label: 'Theme heading' },
  { v: 'Inter Variable', label: 'Inter' }, { v: 'Poppins', label: 'Poppins' }, { v: 'Outfit', label: 'Outfit' }, { v: 'Fredoka', label: 'Fredoka (bubbly)' }, { v: 'Space Grotesk', label: 'Space Grotesk' },
  { v: 'Syne', label: 'Syne (artsy)' }, { v: 'Bungee', label: 'Bungee (loud)' }, { v: 'Caveat', label: 'Caveat (handwritten)' }, { v: 'DM Serif Display', label: 'DM Serif' }, { v: 'Playfair Display', label: 'Playfair' },
  { v: 'Manrope', label: 'Manrope (corporate)' }, { v: 'Sora', label: 'Sora (tech)' }, { v: 'Plus Jakarta Sans', label: 'Jakarta (friendly pro)' }, { v: 'Libre Franklin', label: 'Libre Franklin (boardroom)' },
  { v: 'Work Sans', label: 'Work Sans' }, { v: 'DM Sans', label: 'DM Sans' }, { v: 'Archivo', label: 'Archivo (swiss)' }, { v: 'Montserrat', label: 'Montserrat' }, { v: 'Raleway', label: 'Raleway (elegant)' },
  { v: 'Jost', label: 'Jost (geometric)' }, { v: 'Lexend', label: 'Lexend (readable)' }, { v: 'Urbanist', label: 'Urbanist (saas)' }, { v: 'Nunito', label: 'Nunito (rounded)' }, { v: 'Quicksand', label: 'Quicksand (soft)' },
  { v: 'Comfortaa', label: 'Comfortaa (rounded display)' }, { v: 'Fraunces', label: 'Fraunces (editorial serif)' }, { v: 'Lora', label: 'Lora (serif)' }, { v: 'Merriweather', label: 'Merriweather (academic)' },
  { v: 'Crimson Pro', label: 'Crimson Pro (legal serif)' }, { v: 'Cinzel', label: 'Cinzel (luxury)' }, { v: 'Oswald', label: 'Oswald (condensed)' }, { v: 'Bebas Neue', label: 'Bebas Neue (poster)' },
  { v: 'Anton', label: 'Anton (bold poster)' }, { v: 'IBM Plex Sans', label: 'IBM Plex (enterprise)' }, { v: 'JetBrains Mono', label: 'JetBrains Mono' }, { v: 'Space Mono', label: 'Space Mono' },
  { v: 'Dancing Script', label: 'Dancing Script' }, { v: 'Pacifico', label: 'Pacifico (retro script)' }, { v: 'Permanent Marker', label: 'Permanent Marker' },
  { v: 'Georgia', label: 'Georgia' }, { v: 'Arial', label: 'Arial' }, { v: 'Courier New', label: 'Courier New' }, { v: 'Impact', label: 'Impact' },
];
export const TEXT_STYLES: { name: string; p: Partial<El> }[] = [
  { name: 'Plain', p: { tgrad: undefined, tstroke: null, tshadow: null } },
  { name: 'Sunset', p: { tgrad: ['#ff9a44', '#ff3d77', '#7c3aed'], tstroke: null, tshadow: null } },
  { name: 'Aurora', p: { tgrad: ['#22d3ee', '#a78bfa', '#f472b6'], tstroke: null, tshadow: null } },
  { name: 'Mint', p: { tgrad: ['#34d399', '#22d3ee'], tstroke: null, tshadow: null } },
  { name: 'Neon', p: { tgrad: undefined, color: '#39ff14', tshadow: { x: 0, y: 0, b: 18, c: '#39ff14' }, tstroke: null } },
  { name: 'Pink glow', p: { tgrad: undefined, color: '#ffffff', tshadow: { x: 0, y: 0, b: 20, c: '#ff2bd6' }, tstroke: null } },
  { name: 'Outline', p: { tgrad: undefined, color: 'transparent', tstroke: { c: '#ffffff', w: 2 }, tshadow: null } },
  { name: 'Sticker', p: { tgrad: undefined, color: '#ffffff', tstroke: { c: '#1f1b3a', w: 6 }, tshadow: { x: 4, y: 5, b: 0, c: '#1f1b3a' } } },
  { name: 'Retro', p: { tgrad: undefined, color: '#ffd23f', tshadow: { x: 4, y: 4, b: 0, c: '#e63946' }, tstroke: null } },
  { name: 'Chrome', p: { tgrad: ['#ffffff', '#9ca3af', '#ffffff', '#6b7280'], tstroke: null, tshadow: null } },
];

const layoutThumbs = () => layoutGallery(applyLayout, S.slide.layout);
const sec = (t: string, ...k: (Node | null)[]) => h('section.isec', h('h4', t), ...k);
const row = (label: string, ...c: (Node | null)[]) => h('div.row2', h('span', label), ...c);

export class Inspector {
  tab: 'design' | 'animate' | 'slide' | 'theme' = 'design';
  root = h('div.insp');
  body = h('div.ibody');
  constructor(host: HTMLElement, private cv: Canvas) {
    const tabs = h('div.itabs');
    ([['design', 'Format'], ['animate', 'Animate'], ['slide', 'Slide'], ['theme', 'Theme']] as const).forEach(([k, n]) => {
      const b = h('button', { 'data-tab': k, onclick: () => { this.tab = k; this.render(); } }, h('span', n)); tabs.append(b);
    });
    this.root.append(tabs, this.body); host.append(this.root);
    const re = () => this.render();
    on('sel', re); on('slide', re); on('deck', re);
    on('change', () => { if (!this.root.contains(document.activeElement) || (document.activeElement as HTMLElement).tagName === 'BODY') this.render(); });
    this.render();
  }
  go(tab: Inspector['tab']) { this.tab = tab; this.render(); }
  render() {
    if (!S.deck) return;
    this.root.querySelectorAll<HTMLElement>('.itabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === this.tab));
    const sc = this.body.scrollTop; this.body.replaceChildren();
    if (this.tab === 'design') this.design(); else if (this.tab === 'animate') this.animate(); else if (this.tab === 'slide') this.slide(); else this.theme();
    this.body.scrollTop = sc;
  }

  // ---------------------------------------------------------------- design
  private design() {
    const els = S.els(), b = this.body;
    if (!els.length) {
      b.append(h('div.empty', icon('pointer', 40), h('p', 'Click something on the slide to change how it looks.')), sec('Slide layout', layoutThumbs()));
      return;
    }
    const e = els[0]!, multi = els.length > 1;
    b.append(h('div.selname', h('b', multi ? `${els.length} things selected` : e.name || ({ text: 'Text', shape: 'Shape', image: 'Picture', ill: 'Illustration', table: 'Table', chart: 'Chart', embed: 'Web page', media: e.vid ? 'Video' : 'Sound' })[e.k]),
      h('input.nm', { value: multi ? '' : e.name ?? '', placeholder: 'Name it', 'aria-label': 'Name', onchange: (ev: Event) => setProps({ name: (ev.target as HTMLInputElement).value }) })));
    b.append(this.arrange(els, multi));
    if (!multi) b.append(this.geometry(e));
    const texty = els.every((x) => x.k === 'text' || x.k === 'shape');
    if (els.some((x) => x.k === 'text') || (!multi && e.k === 'shape')) b.append(this.textSec(els));
    if (els.every((x) => x.k === 'shape' || x.k === 'text')) b.append(this.fillSec(els, e));
    if (!multi && e.k === 'image') b.append(this.imageSec(e));
    if (!multi && e.k === 'ill') b.append(this.illSec(e));
    if (!multi && e.k === 'table') b.append(this.tableSec(e));
    if (!multi && e.k === 'chart') b.append(this.chartSec(e));
    if (!multi && e.k === 'embed') b.append(sec('Web page', h('input.wide', { value: e.url ?? '', placeholder: 'https://…', onchange: (ev: Event) => { const v = (ev.target as HTMLInputElement).value.trim(); if (v && !/^https:\/\//i.test(v)) { toast('Use an https:// address.', 'err'); return; } setProps({ url: v }); } }), h('p.hint', 'Videos, maps and sites that allow embedding play inside the slide while presenting.')));
    if (!multi && e.k === 'media') b.append(this.mediaSec(e));
    b.append(this.effects(els, texty));
    if (!multi && e.k !== 'embed' && e.k !== 'media') b.append(sec('Link', h('input.wide', { value: e.url ?? '', placeholder: 'https://… or #3 for slide 3', onchange: (ev: Event) => { const v = (ev.target as HTMLInputElement).value.trim(); if (v && !/^(https?:\/\/|mailto:|#\d+$)/i.test(v)) { toast('Links start with https://, mailto: or #slide number.', 'err'); return; } setProps({ url: v || undefined }); } }), h('p.hint', 'Click it while presenting to open it.')));
  }
  private arrange(els: El[], multi: boolean) {
    const btn = (i: string, t: string, f: () => void) => h('button.ib', { title: t, 'aria-label': t, onclick: f }, icon(i, 17));
    const e = els[0]!;
    return sec('Arrange', h('div.btns',
      btn('front', 'Bring to front', () => reorder('front')), btn('forward', 'Bring forward', () => reorder('forward')), btn('back', 'Send to back', () => reorder('back')),
      btn('copy', 'Duplicate', () => duplicateSelection()), btn(e.lock ? 'lock' : 'lock', e.lock ? 'Unlock' : 'Lock', () => { setProps({ lock: !e.lock }); }), btn(e.hide ? 'eyeoff' : 'eye', e.hide ? 'Show' : 'Hide', () => { setProps({ hide: !e.hide }); }), btn('trash', 'Delete', () => deleteSelection())),
      h('div.btns', ...(['l', 'c', 'r', 't', 'm', 'b'] as const).map((a, i) => h('button.ib', { title: 'Align ' + ['left', 'centre', 'right', 'top', 'middle', 'bottom'][i], 'aria-label': 'Align ' + ['left', 'centre', 'right', 'top', 'middle', 'bottom'][i], onclick: () => align(a) }, icon(['oleft', 'ocentre', 'oright', 'otop', 'omiddle', 'obottom'][i]!, 17)))),
      multi ? h('div.btns', h('button.btn.sm', { onclick: () => distribute('h') }, 'Space across'), h('button.btn.sm', { onclick: () => distribute('v') }, 'Space down'), h('button.btn.sm', { onclick: () => matchSize('both') }, 'Same size')) : null,
      h('div.btns', h('button.btn.sm', { onclick: () => flip('x') }, icon('fliph', 16), 'Flip across'), h('button.btn.sm', { onclick: () => flip('y') }, icon('flipv', 16), 'Flip down')));
  }
  private geometry(e: El) {
    const num = (label: string, v: number, key: 'x' | 'y' | 'w' | 'h' | 'r') => h('label.n', h('span', label), h('input', { type: 'number', value: String(Math.round(v)), onchange: (ev: Event) => { let x = +(ev.target as HTMLInputElement).value || 0; if (key === 'w' || key === 'h') x = Math.max(8, x); setProps({ [key]: x } as Partial<El>, 'geo'); } }));
    return sec('Position and size', h('div.ngrid', num('X', e.x, 'x'), num('Y', e.y, 'y'), num('W', e.w, 'w'), num('H', e.h, 'h'), num('Angle', e.r, 'r')));
  }
  /** Font size: a number box with steppers and presets. Changes the selected words while editing, else the whole box. */
  setSize(px: number) { px = Math.max(6, Math.min(400, Math.round(px))); if (this.cv.hasSel()) this.cv.setSize(px); else setProps({ size: px }, 'size'); }
  script(v: 'sup' | 'sub') { if (this.cv.editing) this.cv.exec(v === 'sup' ? 'superscript' : 'subscript'); else { const rs = S.els().flatMap(allRuns); const on = !rs.every((r) => r.v === v); rs.forEach((r) => { if (on) r.v = v; else delete r.v; }); commit('script'); } }
  private sizeRow(e: El) {
    const cur = Math.round(e.size ?? 32);
    const inp = h('input', { type: 'number', min: 6, max: 400, value: String(cur), 'aria-label': 'Font size', onchange: () => this.setSize(Number(inp.value) || cur) });
    const pre = h('select', { 'aria-label': 'Size presets', onchange: (ev: Event) => { const v = Number((ev.target as HTMLSelectElement).value); if (v) this.setSize(v); (ev.target as HTMLSelectElement).value = ''; } }, h('option', { value: '' }, 'Presets'), ...[8, 10, 12, 14, 18, 24, 28, 32, 36, 44, 54, 72, 96, 120, 160, 200].map((n) => h('option', { value: String(n) }, String(n))));
    return h('div.sizerow', h('span', 'Size'), h('button.ib', { title: 'Smaller (Ctrl+Shift+<)', onclick: () => this.setSize((Number(inp.value) || cur) - (cur > 48 ? 4 : 2)) }, '−'), inp, h('button.ib', { title: 'Bigger (Ctrl+Shift+>)', onclick: () => this.setSize((Number(inp.value) || cur) + (cur >= 48 ? 4 : 2)) }, '+'), pre);
  }
  private textSec(els: El[]) {
    const e = els.find((x) => x.paras) ?? els[0]!;
    const withText = els.filter((x) => x.k === 'text' || x.k === 'shape');
    const sel = h('select', { 'aria-label': 'Font', onchange: (ev: Event) => { const v = (ev.target as HTMLSelectElement).value; if (this.cv.hasSel() && v !== 'body' && v !== 'head') this.cv.exec('fontName', v); else setProps({ font: v }); } }, ...FONTS.map((f) => h('option', { value: f.v, selected: (e.font ?? 'body') === f.v }, f.label)));
    const runs = withText.flatMap(allRuns);
    const all = (k: 'b' | 'i' | 'u' | 's') => runs.length > 0 && runs.every((r) => r[k]);
    const tb = (i: string, t: string, k: 'b' | 'i' | 'u' | 's') => h('button.ib' + (all(k) ? '.on' : ''), { title: t, 'aria-label': t, onclick: () => { if (this.cv.editing) { this.cv.exec({ b: 'bold', i: 'italic', u: 'underline', s: 'strikeThrough' }[k]); } else toggleRun(k); } }, ic(i, 17));
    const al = (i: string, t: string, a: 'l' | 'c' | 'r' | 'j') => h('button.ib', { title: t, 'aria-label': t, onclick: () => { if (this.cv.editing) this.cv.exec({ l: 'justifyLeft', c: 'justifyCenter', r: 'justifyRight', j: 'justifyFull' }[a]); else setParaProps({ al: a }); } }, ic(i, 17));
    const bul = (i: string, t: string, k: 'dot' | 'num' | null) => h('button.ib', { title: t, 'aria-label': t, onclick: () => { const on = withText[0]!.paras?.every((p) => p.bul === k); setParaProps({ bul: on ? null : k }); } }, ic(i, 17));
    const colour = colorBtn('Text colour', e.color ?? 'th:text', (c) => { if (this.cv.hasSel()) this.cv.exec('foreColor', col(c, themeOf(S.deck)).slice(0, 7)); else { setProps({ color: c }); withText.forEach((x) => allRuns(x).forEach((r) => delete r.c)); commit(); } });
    const hl = colorBtn('Highlight', undefined, (c) => { if (this.cv.editing) this.cv.exec('hiliteColor', col(c, themeOf(S.deck)).slice(0, 7)); else { withText.forEach((x) => allRuns(x).forEach((r) => { if (c) r.hl = c; else delete r.hl; })); commit(); } }, { none: true });
    const styles = h('div.chips', ...TEXT_STYLES.map((s) => h('button.chip', { onclick: () => { const p = clone(s.p); if (s.name === 'Plain') { p.color = 'th:text'; } setProps({ ...p, tgrad: s.p.tgrad ? [...s.p.tgrad] : undefined }, 'tstyle'); if (!s.p.tgrad) withText.forEach((x) => { delete x.tgrad; }); commit(); } }, s.name)));
    return sec('Text', h('div.row2', sel), h('div.btns', tb('bold', 'Bold', 'b'), tb('italic', 'Italic', 'i'), tb('underline', 'Underline', 'u'), tb('strike', 'Strikethrough', 's'), colour, hl),
      h('div.btns', al('alignl', 'Align left', 'l'), al('alignc', 'Centre', 'c'), al('alignr', 'Align right', 'r'), al('alignj', 'Justify', 'j'), bul('list', 'Bullets', 'dot'), bul('listn', 'Numbers', 'num')),
      this.sizeRow(e),
      row('Columns', seg([{ v: '1', label: '1' }, { v: '2', label: '2' }, { v: '3', label: '3' }, { v: '4', label: '4' }], String(e.cols ?? 1), (v) => setProps({ cols: Number(v) }, 'cols'))),
      h('div.btns', h('button.ib', { title: 'Superscript (Ctrl+.)', onclick: () => this.script('sup') }, 'x²'), h('button.ib', { title: 'Subscript (Ctrl+,)', onclick: () => this.script('sub') }, 'x₂')),
      slider('Line spacing', e.lh ?? 1.2, 0.8, 2.4, 0.05, (v) => setProps({ lh: v }, 'lh')), slider('Letter spacing', e.ls ?? 0, -0.1, 0.5, 0.01, (v) => setProps({ ls: v }, 'ls'), 'em'),
      row('Vertical', seg([{ v: 't', label: 'Top' }, { v: 'm', label: 'Middle' }, { v: 'b', label: 'Bottom' }], e.va ?? 't', (v) => setProps({ va: v }))),
      h('label.chk', h('input', { type: 'checkbox', checked: !!e.auto, onchange: (ev: Event) => setProps({ auto: (ev.target as HTMLInputElement).checked }) }), 'Shrink text to fit the box'),
      h('label.chk', h('input', { type: 'checkbox', checked: !!e.caps, onchange: (ev: Event) => setProps({ caps: (ev.target as HTMLInputElement).checked }) }), 'ALL CAPS'),
      h('div.sec', 'Text styles'), styles);
  }
  private fillSec(els: El[], e: El) {
    const shapeK = els.length === 1 && e.k === 'shape';
    return sec(e.k === 'text' ? 'Box' : 'Shape', shapeK ? h('select', { 'aria-label': 'Shape', onchange: (ev: Event) => setProps({ shape: (ev.target as HTMLSelectElement).value as ShapeKind }) }, ...SHAPE_LIST.map((s) => h('option', { value: s.k, selected: e.shape === s.k }, s.label))) : null,
      h('div.btns', paintBtn('Fill', e.fill, (p) => setProps({ fill: p }, 'fill'), { none: true }), colorBtn('Outline', e.stroke?.c, (c) => setProps({ stroke: c ? { c, w: e.stroke?.w ?? 4, dash: e.stroke?.dash } : null }, 'stroke'), { none: true })),
      e.stroke ? slider('Outline width', e.stroke.w, 1, 40, 1, (v) => setProps({ stroke: { ...e.stroke!, w: v } }, 'sw'), 'px') : null,
      e.stroke ? row('Line', seg([{ v: 'solid', label: '━' }, { v: 'dash', label: '╌' }, { v: 'dot', label: '┄' }], e.stroke.dash ?? 'solid', (v) => setProps({ stroke: { ...e.stroke!, dash: v } }))) : null,
      e.shape === 'round' || e.shape === 'rect' || e.k === 'text' ? slider('Corner radius', e.rad ?? (e.shape === 'round' ? 40 : 0), 0, 200, 1, (v) => setProps({ rad: v }, 'rad'), 'px') : null);
  }
  private effects(els: El[], _t: boolean) {
    const e = els[0]!;
    const sh = (n: string, v: El['shadow']) => h('button.chip', { onclick: () => setProps({ shadow: v }) }, n);
    return sec('Effects', slider('Opacity', Math.round((e.op ?? 1) * 100), 0, 100, 1, (v) => setProps({ op: v / 100 }, 'op'), '%'),
      h('div.chips', sh('No shadow', null), sh('Soft', { x: 0, y: 10, b: 24, c: 'rgba(0,0,0,.35)' }), sh('Hard', { x: 8, y: 8, b: 0, c: '#1f1b3a' }), sh('Lift', { x: 0, y: 24, b: 40, c: 'rgba(0,0,0,.45)' }),
        h('button.chip', { onclick: () => setProps({ glow: e.glow ? undefined : 'th:a2' }) }, e.glow ? 'Glow off' : 'Glow on')),
      e.glow ? colorBtn('Glow colour', e.glow, (c) => setProps({ glow: c })) : null,
      slider('Blur', e.blur ?? 0, 0, 30, 1, (v) => setProps({ blur: v }, 'blur'), 'px'));
  }
  private mediaSec(e: El) {
    const p = e.play ?? {}, opt = (k: 'auto' | 'loop' | 'all' | 'hide', label: string) => h('label.chk', h('input', { type: 'checkbox', checked: !!p[k], onchange: (ev: Event) => setProps({ play: { ...(e.play ?? {}), [k]: (ev.target as HTMLInputElement).checked || undefined } }) }), label);
    const m = h(e.vid ? 'video' : 'audio', { src: mediaBlobUrl(e.src), controls: true, preload: 'metadata', style: { width: '100%', borderRadius: '8px' } }) as HTMLElement;
    return sec(e.vid ? 'Video' : 'Sound', m, opt('auto', 'Start by itself'), opt('loop', 'Repeat until stopped'), ...(e.vid ? [] : [opt('all', 'Keep playing on the next slides'), opt('hide', 'Hide the icon while presenting')]),
      slider('Loudness', Math.round((p.vol ?? 1) * 100), 0, 100, 5, (v) => setProps({ play: { ...(e.play ?? {}), vol: v / 100 } }, 'vol'), '%'), h('p.hint', 'Without Start by itself, click it while presenting to play or pause.'));
  }
  private imageSec(e: El) {
    const f = e.filter ?? {}; const set = (k: keyof ImageFilter, v: number) => { const nf = { ...(e.filter ?? {}), [k]: v }; setProps({ filter: nf }, 'flt' + k); };
    const maskBtn = (k: ShapeKind | undefined, label: string) => h('button.chip' + (e.mask === k ? '.on' : ''), { onclick: () => setProps({ mask: k }) }, label);
    const file = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async (ev: Event) => { const fl = (ev.target as HTMLInputElement).files?.[0]; if (fl) { try { const r = await readImage(fl); setProps({ src: r.src }); } catch (er) { toast((er as Error).message, 'err'); } } } });
    return sec('Picture', h('div.btns', h('button.btn.sm', { onclick: () => file.click() }, 'Replace picture'), file, seg([{ v: 'cover', label: 'Fill' }, { v: 'contain', label: 'Fit' }, { v: 'fill', label: 'Stretch' }], e.fit ?? 'cover', (v) => setProps({ fit: v }))),
      slider('Zoom', e.crop?.[0] ?? 1, 1, 4, 0.05, (v) => setProps({ crop: [v, e.crop?.[1] ?? 50, e.crop?.[2] ?? 50, 0] }, 'zoom')),
      slider('Move left/right', e.crop?.[1] ?? 50, 0, 100, 1, (v) => setProps({ crop: [e.crop?.[0] ?? 1, v, e.crop?.[2] ?? 50, 0] }, 'cx')), slider('Move up/down', e.crop?.[2] ?? 50, 0, 100, 1, (v) => setProps({ crop: [e.crop?.[0] ?? 1, e.crop?.[1] ?? 50, v, 0] }, 'cy')),
      h('div.sec', 'Crop to shape'), h('div.chips', maskBtn(undefined, 'None'), maskBtn('round', 'Rounded'), maskBtn('ellipse', 'Circle'), maskBtn('pill', 'Pill'), maskBtn('heart', 'Heart'), maskBtn('star', 'Star'), maskBtn('hexagon', 'Hexagon'), maskBtn('blob1', 'Blob'), maskBtn('cloud', 'Cloud'), maskBtn('burst', 'Burst')),
      h('div.sec', 'Filters'),
      h('div.chips', ...[['Normal', {}], ['Vivid', { sa: 150, co: 110 }], ['Warm', { se: 30, sa: 120, hu: -10 }], ['Cool', { hu: 15, sa: 110 }], ['B&W', { gr: 100 }], ['Fade', { co: 85, br: 110, sa: 80 }], ['Retro', { se: 60, co: 90 }], ['Dreamy', { bl: 1, br: 112, sa: 130 }], ['Invert', { inv: 100 }]].map(([n, v]) => h('button.chip', { onclick: () => setProps({ filter: v as ImageFilter }) }, n as string))),
      slider('Brightness', f.br ?? 100, 20, 200, 1, (v) => set('br', v), '%'), slider('Contrast', f.co ?? 100, 20, 200, 1, (v) => set('co', v), '%'), slider('Saturation', f.sa ?? 100, 0, 300, 1, (v) => set('sa', v), '%'), slider('Hue', f.hu ?? 0, 0, 360, 1, (v) => set('hu', v), '°'),
      h('input.wide', { value: e.alt ?? '', placeholder: 'Describe the picture for screen readers', 'aria-label': 'Alt text', onchange: (ev: Event) => setProps({ alt: (ev.target as HTMLInputElement).value }) }));
  }
  private illSec(e: El) {
    const loops = ['none', 'float', 'spin', 'pulse', 'beat', 'wiggle', 'bounce', 'fly'];
    return sec('Illustration', h('select', { onchange: (ev: Event) => setProps({ ill: (ev.target as HTMLSelectElement).value }) }, ...ILLUSTRATIONS.map((i) => h('option', { value: i.id, selected: e.ill === i.id }, i.name))),
      row('Look', h('select', { 'aria-label': 'Illustration look', onchange: (ev: Event) => setProps({ ills: (ev.target as HTMLSelectElement).value }, 'ills') }, ...ILL_STYLES.map((o) => h('option', { value: o.id, selected: (e.ills ?? 'sticker') === o.id }, o.label)))),
      h('div.btns', colorBtn('Colour 1', e.c1, (c) => setProps({ c1: c })), colorBtn('Colour 2', e.c2, (c) => setProps({ c2: c })), colorBtn('Colour 3', e.c3, (c) => setProps({ c3: c }))),
      row('Always moving', h('select', { onchange: (ev: Event) => setProps({ loop: (ev.target as HTMLSelectElement).value }) }, ...loops.map((l) => h('option', { value: l, selected: (e.loop ?? 'none') === l }, l === 'none' ? 'Still' : l[0]!.toUpperCase() + l.slice(1))))),
      h('p.hint', 'Pieces of the picture, like flames, stars and rays, move on their own while the slide is open.'));
  }
  private tableSec(e: El) {
    const t = e.table!; const upd = () => commit('table');
    return sec('Table', h('div.btns', h('button.btn.sm', { onclick: () => this.cv.onTable?.(e) }, 'Edit cells'), h('button.btn.sm', { onclick: () => { t.rows.push(t.rows[0]!.map(() => '')); e.h += 56; upd(); } }, '+ Row'), h('button.btn.sm', { onclick: () => { if (t.rows.length > 1) { t.rows.pop(); e.h = Math.max(60, e.h - 56); upd(); } } }, '− Row'),
      h('button.btn.sm', { onclick: () => { t.rows.forEach((r) => r.push('')); upd(); } }, '+ Col'), h('button.btn.sm', { onclick: () => { if (t.rows[0]!.length > 1) { t.rows.forEach((r) => r.pop()); upd(); } } }, '− Col')),
      h('div.btns', colorBtn('Header', t.hc, (c) => { t.hc = c; upd(); }), colorBtn('Stripes', t.bc, (c) => { t.bc = c; upd(); }), colorBtn('Lines', t.line, (c) => { t.line = c; upd(); })),
      slider('Text size', t.size, 10, 60, 1, (v) => { t.size = v; upd(); }, 'px'),
      h('label.chk', h('input', { type: 'checkbox', checked: t.hdr, onchange: (ev: Event) => { t.hdr = (ev.target as HTMLInputElement).checked; upd(); } }), 'Header row'), h('label.chk', h('input', { type: 'checkbox', checked: t.band, onchange: (ev: Event) => { t.band = (ev.target as HTMLInputElement).checked; upd(); } }), 'Striped rows'));
  }
  private chartSec(e: El) {
    const c = e.chart!; const upd = () => commit('chart');
    const kinds: [ChartKind, string][] = [['bar', 'Columns'], ['hbar', 'Bars'], ['line', 'Line'], ['area', 'Area'], ['pie', 'Pie'], ['donut', 'Donut'], ['stacked', 'Stacked'], ['radar', 'Radar'], ['scatter', 'Dots']];
    const csv = h('textarea.csv', { rows: 7, spellcheck: false, 'aria-label': 'Chart data' }); csv.value = [['', ...c.series.map((s) => s.name)].join(','), ...c.labels.map((l, i) => [l, ...c.series.map((s) => s.vals[i] ?? 0)].join(','))].join('\n');
    const apply = h('button.btn.sm.pri', { onclick: () => {
      const rows = csv.value.trim().split('\n').map((r) => r.split(',').map((x) => x.trim())); if (rows.length < 2) { toast('Add a header row and at least one data row.', 'err'); return; }
      const head = rows[0]!, data = rows.slice(1);
      c.labels = data.map((r) => r[0] ?? ''); c.series = head.slice(1).map((n, si) => ({ name: n || `Series ${si + 1}`, vals: data.map((r) => parseFloat(r[si + 1] ?? '0') || 0) }));
      if (!c.series.length) c.series = [{ name: 'Values', vals: data.map(() => 0) }]; upd();
    } }, 'Update chart');
    return sec('Chart', h('div.chips', ...kinds.map(([k, n]) => h('button.chip' + (c.kind === k ? '.on' : ''), { onclick: () => { c.kind = k; upd(); } }, n))),
      h('div.sec', 'Data (first row = names, first column = labels)'), csv, apply,
      h('input.wide', { value: c.title ?? '', placeholder: 'Chart title', onchange: (ev: Event) => { c.title = (ev.target as HTMLInputElement).value || undefined; upd(); } }),
      h('div.btns', ...[0, 1, 2, 3, 4].map((i) => colorBtn('Series ' + (i + 1), c.colors[i], (x) => { c.colors[i] = x; upd(); }))),
      h('label.chk', h('input', { type: 'checkbox', checked: c.legend, onchange: (ev: Event) => { c.legend = (ev.target as HTMLInputElement).checked; upd(); } }), 'Legend'), h('label.chk', h('input', { type: 'checkbox', checked: c.values, onchange: (ev: Event) => { c.values = (ev.target as HTMLInputElement).checked; upd(); } }), 'Show values'),
      h('button.btn.sm', { onclick: () => { e.chart = defaultChart(c.kind); upd(); } }, 'Reset sample data'));
  }
  // ---------------------------------------------------------------- animate
  private animate() {
    const s = S.slide, b = this.body, els = S.els();
    const mkgrid = (kind: 'in' | 'emph' | 'out', title: string) => sec(title, h('div.fxgrid', ...FX.filter((f) => f.kind === kind).map((f) => h('button.fxb', { title: f.label, disabled: !els.length, onclick: () => { addAnim(f.id); void this.preview(); } }, fxIcon(f.id, f.kind), h('span', f.label)))));
    b.append(h('div.hint.pad', els.length ? 'Pick an effect to add it to the selected object. It plays when you present.' : 'Select an object on the slide, then pick an effect.'),
      h('div.btns.pad', h('button.btn.pri', { onclick: () => void this.preview() }, ic('play', 15), ' Preview animations')),
      sec('Animation order', this.animList()), mkgrid('in', 'Entrance'), mkgrid('emph', 'Emphasis'), mkgrid('out', 'Exit'));
    void s;
  }
  async preview() { if (this.cv.slideEl) { this.cv.stopEdit(); this.cv.render(); await previewSlide(this.cv.slideEl, S.slide); } }
  private animList() {
    const s = S.slide;
    if (!s.anims.length) return h('p.hint', 'Nothing animates yet.');
    const list = h('div.alist');
    s.anims.forEach((a, i) => {
      const el = s.els.find((e) => e.id === a.el); const f = fxById(a.fx);
      const open = this.openAnim === a.id;
      const item = h('div.aitem' + (S.sel.includes(a.el) ? '.sel' : ''),
        h('div.ahead', { onclick: () => { this.openAnim = open ? '' : a.id; if (el) select([el.id]); this.render(); } }, h('span.n', String(i + 1)), fxIcon(a.fx, a.kind, 22), h('div.t', h('b', f?.label ?? a.fx), h('small', (el?.name || el?.k || '?') + ' · ' + ({ click: 'On click', with: 'With previous', after: 'After previous' })[a.trig])),
          h('button.ib', { 'aria-label': 'Move up', onclick: (ev: Event) => { ev.stopPropagation(); if (i > 0) { [s.anims[i - 1], s.anims[i]] = [s.anims[i]!, s.anims[i - 1]!]; commit(); this.render(); } } }, ic('up', 14)),
          h('button.ib', { 'aria-label': 'Move down', onclick: (ev: Event) => { ev.stopPropagation(); if (i < s.anims.length - 1) { [s.anims[i + 1], s.anims[i]] = [s.anims[i]!, s.anims[i + 1]!]; commit(); this.render(); } } }, ic('down', 14)),
          h('button.ib', { 'aria-label': 'Remove', onclick: (ev: Event) => { ev.stopPropagation(); s.anims.splice(i, 1); commit(); this.render(); } }, ic('x', 14))));
      if (open) item.append(h('div.adet',
        row('Start', h('select', { onchange: (ev: Event) => { a.trig = (ev.target as HTMLSelectElement).value as typeof a.trig; commit(); this.render(); } }, h('option', { value: 'click', selected: a.trig === 'click' }, 'On click'), h('option', { value: 'with', selected: a.trig === 'with' }, 'With previous'), h('option', { value: 'after', selected: a.trig === 'after' }, 'After previous'))),
        slider('Duration', a.dur, 100, 5000, 50, (v) => { a.dur = v; commit('adur'); }, 'ms'), slider('Delay', a.delay, 0, 5000, 50, (v) => { a.delay = v; commit('adel'); }, 'ms'),
        row('Feel', h('select', { onchange: (ev: Event) => { a.ease = (ev.target as HTMLSelectElement).value; commit(); } }, ...Object.entries(EASES).map(([n, v]) => h('option', { value: v, selected: a.ease === v }, n)))),
        a.kind === 'in' ? row('Text by', h('select', { onchange: (ev: Event) => { a.by = (ev.target as HTMLSelectElement).value as 'all'; commit(); } }, h('option', { value: 'all', selected: !a.by || a.by === 'all' }, 'Whole object'), h('option', { value: 'word', selected: a.by === 'word' }, 'Word by word'), h('option', { value: 'letter', selected: a.by === 'letter' }, 'Letter by letter'))) : null,
        a.kind === 'emph' ? row('Repeat', h('select', { onchange: (ev: Event) => { a.rep = +(ev.target as HTMLSelectElement).value; commit(); } }, ...[[1, 'Once'], [2, 'Twice'], [3, '3 times'], [0, 'Forever']].map(([v, n]) => h('option', { value: String(v), selected: (a.rep ?? 1) === v }, String(n))))) : null,
        h('button.btn.sm', { onclick: () => void this.preview() }, 'Play')));
      list.append(item);
    });
    return list;
  }
  openAnim = '';

  // ---------------------------------------------------------------- slide
  private slide() {
    const s = S.slide, b = this.body, d = S.deck;
    const bgBtn = paintBtn('Background', s.bg.paint === 'th:bg' ? themeOf(d).bg : s.bg.paint, (p) => { s.bg = { ...s.bg, paint: p }; commit('bg'); }, {});
    const imgIn = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: (ev: Event) => { const f = (ev.target as HTMLInputElement).files?.[0]; if (f) void setBackgroundImage(f); } });
    const fxList: [string, string][] = [['theme', 'Theme default'], ['none', 'None'], ['aurora', 'Aurora glow'], ['blobs', 'Floating blobs'], ['orbs', 'Glass orbs'], ['stars', 'Twinkling stars'], ['sparkle', 'Sparkles'], ['confetti', 'Confetti'], ['grid', 'Retro grid'], ['waves', 'Waves'], ['noise', 'Film grain'], ['scan', 'Scanlines']];
    b.append(sec('Background', h('div.btns', bgBtn, h('button.btn.sm', { onclick: () => imgIn.click() }, 'Picture'), imgIn, s.bg.img ? h('button.btn.sm', { onclick: () => { s.bg = { ...s.bg, img: undefined }; commit(); } }, 'Remove picture') : null),
      h('div.sec', 'Moving background'), h('div.chips', ...fxList.map(([k, n]) => h('button.chip' + ((s.bg.fx ?? 'theme') === k ? '.on' : ''), { onclick: () => { s.bg = { ...s.bg, fx: k }; commit(); } }, n))),
      h('div.btns', colorBtn('Effect colour', s.bg.fxc?.[0], (c) => { s.bg = { ...s.bg, fxc: [c, s.bg.fxc?.[1] ?? 'th:a2', s.bg.fxc?.[2] ?? 'th:a3'] }; commit(); })),
      h('button.btn.sm', { onclick: () => { d.slides.forEach((x) => { x.bg = clone(s.bg); }); commit(); toast('Background applied to every slide.'); } }, 'Use on all slides')));
    const tr = s.tr;
    b.append(sec('Transition', h('div.trgrid', ...TRANSITIONS.map((t) => h('button.trb' + (tr.fx === t.id ? '.on' : '') + (t.hot ? '.hot' : ''), { title: t.label, onclick: () => { s.tr = { ...tr, fx: t.id, dir: t.dirs ? tr.dir ?? 'l' : undefined }; commit(); void this.tryTransition(); } }, trIcon(t.id, 38), h('span', t.label)))),
      TRANSITIONS.find((t) => t.id === tr.fx)?.dirs ? row('From', seg([{ v: 'l', label: '→', title: 'From the right' }, { v: 'r', label: '←', title: 'From the left' }, { v: 'u', label: '↑', title: 'From the bottom' }, { v: 'd', label: '↓', title: 'From the top' }], tr.dir ?? 'l', (v) => { s.tr = { ...tr, dir: v }; commit(); })) : null,
      tr.fx === 'morph' ? h('p.hint', 'Morph glides matching objects from the last slide into place. Duplicate a slide and move things: they match automatically.') : null,
      slider('Speed (length)', tr.dur, 100, 3000, 50, (v) => { s.tr = { ...tr, dur: v }; commit('trdur'); }, 'ms'),
      slider('Auto-advance after', tr.auto ?? 0, 0, 60, 1, (v) => { s.tr = { ...tr, auto: v || null }; commit('trauto'); }, 's'),
      h('div.btns', h('button.btn.sm', { onclick: () => void this.tryTransition() }, 'Try it'), h('button.btn.sm', { onclick: () => { d.slides.forEach((x) => { x.tr = clone(s.tr); }); commit(); toast('Transition applied to every slide.'); } }, 'Use on all slides'))));
    b.append(sec('Layout', layoutThumbs()));
    b.append(sec('Slide options', h('label.chk', h('input', { type: 'checkbox', checked: !!s.hide, onchange: (ev: Event) => { s.hide = (ev.target as HTMLInputElement).checked; commit(); } }), 'Hide this slide while presenting'),
      row('Slide numbers', h('input', { type: 'checkbox', checked: !!S.deck.foot?.num, onchange: (ev: Event) => { S.deck.foot = { ...S.deck.foot, num: (ev.target as HTMLInputElement).checked }; commit('foot'); } })),
      row('Footer text', h('input', { value: S.deck.foot?.text ?? '', placeholder: 'Shown on every slide', onchange: (ev: Event) => { S.deck.foot = { ...S.deck.foot, text: (ev.target as HTMLInputElement).value }; commit('foot'); } })),
      row('Slide size', h('select', { onchange: (ev: Event) => this.resize((ev.target as HTMLSelectElement).value) }, ...Object.entries(SIZES).map(([k, v]) => h('option', { value: k, selected: v.w === d.w && v.h === d.h }, v.label))))));
  }
  async tryTransition() {
    const i = S.cur; if (i === 0) { toast('Pick a slide after the first one to see how it arrives.'); return; }
    const { renderSlide } = await import('./render'); const { runTransition } = await import('./anim');
    const st = this.cv.stage; const from = renderSlide(S.deck.slides[i - 1]!, S.deck, { still: true }), to = renderSlide(S.slide, S.deck, { still: true });
    for (const n of [from, to]) { n.style.position = 'absolute'; n.style.left = '0'; n.style.top = '0'; }
    const keep = st.firstChild; st.replaceChildren(from, to); await runTransition(st, from, to, S.slide.tr, true, S.deck.w, S.deck.h); st.replaceChildren(keep!);
  }
  resize(k: string) {
    const z = SIZES[k]; if (!z) return; const d = S.deck, fx = z.w / d.w, fy = z.h / d.h, fs = Math.min(fx, fy);
    d.slides.forEach((s) => s.els.forEach((e) => { e.x = Math.round(e.x * fx); e.y = Math.round(e.y * fy); e.w = Math.round(e.w * fx); e.h = Math.round(e.h * fy); if (e.size) e.size = Math.round(e.size * fs); }));
    d.w = z.w; d.h = z.h; commit(); this.cv.render(); toast('Slide size changed. Check each slide.');
  }

  // ---------------------------------------------------------------- theme
  private theme() {
    const d = S.deck, b = this.body, cur = themeOf(d);
    const apply = (id: string) => { d.theme = id; d.customTheme = null; commit(); };
    b.append(sec('Pick a vibe', h('div.thgrid', ...THEMES.map((t) => h('button.thc' + (d.theme === t.id && !d.customTheme ? '.on' : ''), { onclick: () => apply(t.id), title: t.mood },
      h('div.prev', { style: { background: typeof t.bg === 'string' ? t.bg : `linear-gradient(${t.bg?.a}deg, ${t.bg?.g.join(',')})` } }, h('b', { style: { color: t.c.text, fontFamily: `'${t.head}'`, fontWeight: String(t.headW) } }, 'Aa'), h('div.dots', ...[t.c.a1, t.c.a2, t.c.a3, t.c.a4].map((c) => h('i', { style: { background: c } })))),
      h('span', t.name), h('small', t.mood))))));
    const custom = d.customTheme ?? clone(cur);
    const edit = (f: (t: typeof custom) => void) => { const t = d.customTheme ?? { ...clone(cur), id: 'custom', name: 'My theme' }; f(t); d.customTheme = t; d.theme = 'custom'; commit('theme'); };
    const cs: [keyof typeof custom.c, string][] = [['bg', 'Background'], ['text', 'Text'], ['a1', 'Accent 1'], ['a2', 'Accent 2'], ['a3', 'Accent 3'], ['a4', 'Accent 4'], ['a5', 'Accent 5'], ['mute', 'Muted'], ['card', 'Cards']];
    const fonts = (k: 'head' | 'body') => h('select', { 'aria-label': k + ' font', onchange: (ev: Event) => edit((t) => { t[k] = (ev.target as HTMLSelectElement).value; }) }, ...FONTS.slice(2).map((f) => h('option', { value: f.v, selected: custom[k] === f.v }, f.label)));
    b.append(sec('Make it yours', h('div.btns', ...cs.map(([k, n]) => colorBtn(n, custom.c[k], (c) => edit((t) => { t.c[k] = c; if (k === 'bg') t.bg = c; })))),
      row('Heading font', fonts('head')), row('Body font', fonts('body')),
      h('p.hint', 'Everything that uses theme colours updates at once. Your own colours stay as you set them.'),
      d.customTheme ? h('button.btn.sm', { onclick: () => { d.customTheme = null; d.theme = THEMES[0]!.id; commit(); } }, 'Back to a ready-made theme') : null));
    b.append(sec('Whole-deck tools', h('div.btns', h('button.btn.sm', { onclick: () => { const t = themeById(d.theme, d); d.slides.forEach((s) => { s.bg = { paint: 'th:bg', fx: 'theme' }; }); commit(); toast(`Backgrounds reset to ${t.name}.`); } }, 'Reset backgrounds to theme'),
      h('button.btn.sm', { onclick: () => { const k = d.slides.length; d.slides.push(newSlide()); d.slides.pop(); void k; this.shuffleColors(); } }, 'Surprise me'))));
  }
  private shuffleColors() {
    const d = S.deck; const picks = THEMES.filter((t) => !t.dark === !themeOf(d).dark); const t = picks[Math.floor(Math.random() * picks.length)]!;
    d.theme = t.id; d.customTheme = null; commit(); toast('Now using ' + t.name + '. Press Ctrl+Z to undo.');
  }
}
void para; void modal;
