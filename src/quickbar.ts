// The bar that appears with a selected object: replace, colours, filters, blur, opacity and the rest, one tap away.
import type { El } from './model';
import { h, ic, toast } from './dom';
import { S, commit, on } from './store';
import { deleteSelection, duplicateSelection, readImage, setProps, toggleRun, allRuns } from './actions';
import { icon } from './icons';
import { closePops, colorBtn, colorMenu, popover } from './ui';
import { menuBox, type Item } from './ribbonkit';
import { alignItems, arrangeItems, turnItems } from './ribbon';
import { FONTS } from './inspector';
import { adjustPanel, blurPanel, colorsPanel, cropPanel, effectsPanel, filterPanel, hasColors, maskPanel, opacityPanel, panelBox, spacingPanel, textFxPanel, type Panel } from './look';
import { openElements } from './elements';
import { chartEditor, chartGallery } from './chartui';
import { meeAppName, sourceUrl } from './meelink';
import { col, themeOf } from './themes';
import type { Canvas } from './canvas';

export interface QuickApi { animate: () => void; format: () => void; table: (e: El) => void; menuAt: (x: number, y: number) => void }

export function swapPicture() {
  const f = h('input', { type: 'file', accept: 'image/*', onchange: async () => { const x = f.files?.[0]; if (!x) return; try { setProps({ src: (await readImage(x)).src, cmap: undefined, crop: undefined, mee: undefined }); } catch (er) { toast((er as Error).message, 'err'); } } }); f.click();
}

export function createQuickBar(host: HTMLElement, stage: HTMLElement, cv: Canvas, api: QuickApi) {
  const strip = h('div.qstrip', { role: 'toolbar', 'aria-label': 'Selected object' }), sheet = h('div.qsheet'), bar = h('div.qbar', sheet, strip); bar.hidden = true; host.append(bar);
  const phone = () => innerWidth <= 900;
  let open = '', key = '';
  const wide = (v: boolean) => host.parentElement!.classList.toggle('qopen', v); // a phone gives the ribbon's room to the slide while a panel is open
  const shut = () => { open = ''; wide(false); sheet.replaceChildren(); strip.querySelectorAll('.on').forEach((b) => b.classList.remove('on')); place(); };
  const show = (b: HTMLElement, title: string, body: () => HTMLElement, w = 320) => {
    if (!phone()) { popover(b, body(), { w }); return; }
    if (open === title) { shut(); return; }
    shut(); open = title; wide(true); b.classList.add('on'); sheet.replaceChildren(h('div.qhead', h('b', title), h('button.ib', { 'aria-label': 'Close', onclick: shut }, ic('x', 18))), h('div.qbody', body())); place(); b.scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  const btn = (i: string, label: string, f: (b: HTMLElement) => void, cls = '') => { const b = h('button.qb' + cls, { type: 'button', title: label, 'aria-label': label, onclick: () => f(b) }, icon(i, 20), h('span', label)); return b; };
  const panel = (i: string, label: string, p: Panel, w?: number) => btn(i, label, (b) => show(b, label, () => panelBox(p), w));
  const items = (i: string, label: string, get: () => Item[]) => btn(i, label, (b) => show(b, label, () => menuBox(get()), 260));
  const color = (label: string, cur: () => string | undefined, pick: (c: string) => void) => { const b = btn('fontcolor', label, (x) => show(x, label, () => h('div.look', colorMenu(cur(), pick)))); const c = cur(); b.querySelector('svg')!.replaceWith(h('i.qdot', { style: { background: c ? col(c, themeOf(S.deck)) : 'transparent' } })); return b; };

  const tools = (els: El[]): (Node | null)[] => {
    const e = els[0]!, one = els.length === 1, all = (...k: El['k'][]) => els.every((x) => k.includes(x.k)), text = all('text') || (one && e.k === 'shape' && !!e.paras?.length);
    if (els.every((x) => x.lock)) return [btn('lock', 'Unlock', () => setProps({ lock: undefined })), btn('dots', 'More', more)];
    const out: (Node | null)[] = [], feel = () => out.push(...(e.k === 'media' || e.k === 'embed' ? [] : [panel('blur', 'Blur', blurPanel)]), panel('opacity', 'Opacity', opacityPanel));
    if (one && e.k === 'chart') out.push(btn('chart', 'Edit chart', () => chartEditor(e), '.key'), btn('swap', 'Design', () => chartGallery(e)));
    if (one && e.k === 'table') out.push(btn('table', 'Edit cells', () => api.table(e), '.key'));
    if (one && e.k === 'ill') out.push(btn('swap', 'Swap', () => openElements({ swap: true })));
    if (one && e.k === 'image' && e.mee) out.push(btn('link', `Edit in ${meeAppName(e.mee.app)}`, () => { window.open(sourceUrl(e.mee!.app, e.mee!.src), '_blank', 'noopener'); toast('Opened. Save there and this picture updates when you come back.'); }, '.key'));
    if (one && e.k === 'image') out.push(items('swap', 'Replace', () => [{ icon: 'picture', label: 'Photo from this device…', f: swapPicture }, { icon: 'art', label: 'From Elements…', f: () => openElements({ swap: true }) }, { icon: 'background', label: 'Use as the slide background', f: asBackground }]));
    if (one && (e.k === 'text' || e.k === 'shape')) out.push(btn('textbox', e.k === 'text' ? 'Edit text' : 'Write', () => cv.startEdit(e.id, false)));
    feel();
    if (text) out.push(btn('fonts', 'Font', (b) => show(b, 'Font', () => h('div.menu.qfonts', ...FONTS.map((f) => h('button.mi' + ((S.els()[0]?.font ?? 'body') === f.v ? '.on' : ''), { onclick: () => { setProps({ font: f.v }); if (!phone()) closePops(); }, style: { fontFamily: f.v === 'body' ? `'${themeOf(S.deck).body}'` : f.v === 'head' ? `'${themeOf(S.deck).head}'` : `'${f.v}'` } }, f.label.replace(/ \(.*/, '')))), 260)),
      btn('bold', 'Bold', () => toggleRun('b')), sizer(),
      color('Colour', () => S.els()[0]?.color ?? 'th:text', (c) => { S.els().forEach((x) => { x.color = c; allRuns(x).forEach((r) => delete r.c); delete x.tgrad; }); commit('color'); }), panel('quickstyle', 'Text effects', textFxPanel), panel('spacing', 'Spacing', spacingPanel));
    if (all('shape')) out.push(color('Fill', () => { const f = S.els()[0]?.fill; return typeof f === 'string' ? f : f?.g[0]; }, (c) => setProps({ fill: c }, 'fill')), btn('outline', 'Outline', (b) => show(b, 'Outline', () => h('div.look', h('div.btns', colorBtn('Outline', S.els()[0]?.stroke?.c, (c) => setProps({ stroke: c ? { ...(S.els()[0]?.stroke ?? { w: 6 }), c } : null }, 'stroke'), { none: true })), widthRow()))));
    if (one && hasColors(e)) out.push(panel('palette', 'Colours', colorsPanel));
    if (one && e.k === 'image') out.push(panel('filters', 'Filters', filterPanel, 340), panel('adjust', 'Adjust', adjustPanel), panel('crop', 'Crop', cropPanel), panel('mask', 'Cut-out', maskPanel));
    if (e.k !== 'media' && e.k !== 'embed') out.push(panel('effects', 'Effects', effectsPanel));
    out.push(btn('sticker', 'Animate', api.animate), items('arrange', 'Position', () => [...arrangeItems(), ...alignItems(), 'Turn', ...turnItems()]), btn('copy', 'Duplicate', duplicateSelection), btn('trash', 'Delete', deleteSelection), btn('dots', 'More', more, '.last'));
    return out;
  };
  const more = (b: HTMLElement) => { const r = b.getBoundingClientRect(); api.menuAt(r.left, r.top); };
  const asBackground = () => { const e = S.els()[0]; if (!e?.src) return; S.slide.bg = { ...S.slide.bg, img: e.src, own: true }; deleteSelection(); toast('The picture is now the background of this slide.'); };
  const widthRow = () => { const r = h('input', { type: 'range', min: 1, max: 40, value: String(S.els()[0]?.stroke?.w ?? 6), 'aria-label': 'Outline width', oninput: () => { const s = S.els()[0]?.stroke; if (s) setProps({ stroke: { ...s, w: +r.value } }, 'sw'); } }); return h('label.row', h('span', 'Width'), r); };
  const sizer = () => {
    const now = () => Math.round(S.els()[0]?.size ?? 32), n = h('b', String(now())), step = (d: number) => () => { const k = now() + d * (now() >= 48 ? 4 : 2), was = now(); S.els().forEach((x) => { x.size = Math.max(6, Math.min(400, Math.round(((x.size ?? 32) * k) / was))); allRuns(x).forEach((r) => { if (r.z) r.z = Math.max(6, Math.round((r.z * k) / was)); }); }); commit('size'); };
    on('change', () => { if (n.isConnected && S.els().length) n.textContent = String(now()); });
    return h('div.qsize', h('div', h('button', { 'aria-label': 'Smaller text', onclick: step(-1) }, '−'), n, h('button', { 'aria-label': 'Bigger text', onclick: step(1) }, '+')), h('span', 'Size'));
  };

  function place() {
    const busy = cv.dragging(); bar.classList.toggle('away', busy); if (bar.hidden || busy) return;
    if (phone()) {
      bar.style.left = bar.style.top = ''; const low = cv.box.getBoundingClientRect().bottom, top = host.getBoundingClientRect().bottom - bar.offsetHeight;
      const pad = open || low > top || parseFloat(stage.style.paddingBottom) > 0 ? bar.offsetHeight : 0;
      stage.style.paddingBottom = pad ? pad + 'px' : ''; return;
    }
    stage.style.paddingBottom = '';
    const st = cv.stage.getBoundingClientRect(), hr = host.getBoundingClientRect(), sr = stage.getBoundingClientRect(), els = S.els(), k = cv.scale; if (!els.length) return;
    const x0 = Math.min(...els.map((e) => e.x)) * k + st.left, x1 = Math.max(...els.map((e) => e.x + e.w)) * k + st.left, y0 = Math.min(...els.map((e) => e.y)) * k + st.top, y1 = Math.max(...els.map((e) => e.y + e.h)) * k + st.top, w = bar.offsetWidth, hh = bar.offsetHeight;
    const under = y1 + 16, over = y0 - 44 - hh, y = under + hh < sr.bottom - 4 ? under : over > sr.top + 4 ? over : sr.bottom - hh - 10;
    bar.style.left = Math.max(sr.left + 6, Math.min(sr.right - w - 6, (x0 + x1) / 2 - w / 2)) - hr.left + 'px'; bar.style.top = y - hr.top + 'px';
  }
  const draw = () => {
    const els = S.deck ? S.els() : [], k = cv.editing || !els.length || document.querySelector('.sorter') ? '' : els.map((e) => e.id + e.k + (e.lock ? 'l' : '') + (e.paras?.length ? 't' : '') + (e.src ?? '')).join() + phone() + S.deck.theme;
    if (k !== key) { key = k; open = ''; wide(false); sheet.replaceChildren(); bar.hidden = !k; if (!k) { stage.style.paddingBottom = ''; return; } if (phone()) host.parentElement!.classList.remove('show-slides'); /* the slide strip sits in the same place */ strip.replaceChildren(...tools(els).filter((n): n is Node => !!n)); strip.scrollLeft = 0; }
    place();
  };
  cv.onPaint = draw; new ResizeObserver(place).observe(bar);
  bar.addEventListener('pointerdown', (e) => e.stopPropagation());
}
