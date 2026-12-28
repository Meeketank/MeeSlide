// The chart gallery (Insert, Chart) and the chart editor: numbers in a grid, design on the other tab, a live picture of both.
import type { Chart, El } from './model';
import { clone, newEl } from './model';
import { h, ic, toast } from './dom';
import { modal } from './ui';
import { S, commit } from './store';
import { addElement } from './actions';
import { CHART_DESIGNS, CHART_KINDS, ONE, chartSvg } from './charts';
import { col, fontOf, themeOf } from './themes';

const THEME = ['th:a1', 'th:a2', 'th:a3', 'th:a4', 'th:a5'];
/** Colour sets that read well next to each other. The first follows the deck's theme. */
const SETS: [string, string[]][] = [['Theme', THEME], ['Bright', ['#6d5dfc', '#22c1c3', '#ff9f43', '#ff5c8a', '#3ddc97']], ['Berry', ['#7b2ff7', '#f107a3', '#ff6f91', '#ffc75f', '#845ec2']], ['Ocean', ['#0b6e99', '#0ea5c6', '#27c3e6', '#5eead4', '#1e40af']], ['Sunset', ['#ff6b6b', '#ff9f43', '#ffcf56', '#ee5a9e', '#a55eea']], ['Forest', ['#2f855a', '#68b36b', '#b7d968', '#e9b949', '#1f6f78']], ['Corporate', ['#1f3a5f', '#3f72af', '#7fa8d1', '#f0a500', '#6b7a8f']], ['Candy', ['#ff4fa3', '#7cc4ff', '#ffd36e', '#9b8cff', '#5fe0b7']], ['Earth', ['#8d5b4c', '#c9a27a', '#9db08c', '#6f8fa8', '#d98e5f']], ['One colour', ['#4f46e5', '#6d66ec', '#8b86f1', '#aaa6f5', '#c9c7fa']]];
const draw = (box: HTMLElement, c: Chart, w: number, hh: number, live: boolean) => { const t = themeOf(S.deck); box.classList.toggle('chlive', live); box.style.background = col('th:bg', t); box.innerHTML = chartSvg(c, w, hh, t, fontOf('body', t)); const s = box.firstElementChild!; s.setAttribute('width', '100%'); s.setAttribute('height', '100%'); };
const swatches = (cur: string[] | null, pick: (c: string[]) => void) => { const t = themeOf(S.deck), row = h('div.cxsets', ...SETS.map(([n, c]) => h('button.cxset' + (cur && cur.join() === c.join() ? '.on' : ''), { type: 'button', title: n, 'aria-label': n + ' colours', onclick: (e: Event) => { row.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); (e.currentTarget as HTMLElement).classList.add('on'); pick(c); } }, ...c.map((x) => h('i', { style: { background: col(x, t) } })), h('small', n)))); return row; };

/** Every chart design in the deck's own colours. Picking one adds it, or restyles `target` and keeps its numbers. */
export function chartGallery(target?: El) {
  let group = 'All', colors = target?.chart?.colors ?? THEME;
  const grid = h('div.cxgrid'), tabs = h('div.tcats');
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { seen.unobserve(e.target); const i = Number((e.target as HTMLElement).dataset.i); draw(e.target as HTMLElement, { ...CHART_DESIGNS[i]!.chart, colors, legend: false }, 320, 200, true); } }), { rootMargin: '80px' });
  const paint = () => {
    seen.disconnect(); grid.replaceChildren(...CHART_DESIGNS.flatMap((d, i) => {
      if (group !== 'All' && CHART_KINDS.find((k) => k.k === d.chart.kind)!.group !== group) return [];
      const pic = h('div.cxpic', { 'data-i': String(i) }); seen.observe(pic);
      return [h('button.cxcard', { type: 'button', onclick: () => { close(); put(d.chart); }, onpointerenter: (e: PointerEvent) => { if (e.pointerType === 'mouse' && pic.firstChild) draw(pic, { ...d.chart, colors, legend: false }, 320, 200, true); } }, pic, h('b', d.name))];
    }));
  };
  const put = (c: Chart) => {
    const n = clone(c); if (colors !== THEME) n.colors = [...colors];
    if (target) { const old = target.chart!; target.chart = { ...n, labels: old.labels, series: old.series, title: old.title, pre: old.pre, suf: old.suf, still: old.still }; commit(); chartEditor(target); return; }
    chartEditor(addElement(newEl('chart', { w: 720, h: 440, chart: n, font: 'body', color: 'th:text', name: 'Chart' })));
  };
  for (const g of ['All', ...new Set(CHART_KINDS.map((k) => k.group))]) tabs.append(h('button.chip' + (g === group ? '.on' : ''), { type: 'button', onclick: (e: Event) => { group = g; tabs.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); (e.currentTarget as HTMLElement).classList.add('on'); paint(); } }, g));
  const close = modal(target ? 'Change the chart' : 'Add a chart', h('div.cxgal', tabs, swatches(colors, (c) => { colors = c; paint(); }), grid), { wide: true, onClose: () => seen.disconnect() });
  paint();
}

/** Numbers, colours and options of one chart. Everything shows on the slide at once and can be undone. */
export function chartEditor(e: El) {
  const c = e.chart!, t = themeOf(S.deck), pic = h('div.cxprev'), grid = h('div.cxdata'), design = h('div.cxdesign', { hidden: true });
  pic.style.aspectRatio = `${e.w} / ${e.h}`;
  const show = (live = false) => draw(pic, c, e.w, e.h, live), upd = (live = false) => { commit('chart'); show(live); };
  const num = (s: string) => { const v = parseFloat(s.replace(/[^\d.,-]/g, '').replace(/,(?=\d{3}(\D|$))/g, '').replace(',', '.')); return Number.isFinite(v) ? v : 0; };
  const hexOf = (x: string) => { const v = col(x, t); return /^#[0-9a-f]{6}$/i.test(v) ? v : '#6d5dfc'; };
  const dot = (i: number, name: string) => h('input.cxdot', { type: 'color', value: hexOf(c.colors[i % c.colors.length] ?? 'th:a1'), 'aria-label': 'Colour of ' + name, title: 'Colour of ' + name, oninput: (ev: Event) => { while (c.colors.length <= i) c.colors.push(c.colors[c.colors.length % 5] ?? 'th:a1'); c.colors[i] = (ev.target as HTMLInputElement).value; upd(); } });
  /** Pasting cells from Excel or Sheets fills the grid from the box they were pasted in. */
  const paste = (ev: ClipboardEvent, r: number, k: number) => {
    const s = ev.clipboardData?.getData('text/plain') ?? ''; if (!/[\t\n]/.test(s.trim())) return; ev.preventDefault();
    const rows = s.replace(/\r/g, '').replace(/\n+$/, '').split('\n').map((x) => x.split('\t')).slice(0, 200);
    rows.forEach((cells, i) => cells.slice(0, 13).forEach((v, j) => { const rr = r + i, kk = k + j; if (rr >= 0) while (c.labels.length <= rr) { c.labels.push(''); c.series.forEach((x) => x.vals.push(0)); } if (kk >= 0) while (c.series.length <= kk) c.series.push({ name: `Series ${c.series.length + 1}`, vals: c.labels.map(() => 0) }); if (rr < 0) { if (kk >= 0) c.series[kk]!.name = v; } else if (kk < 0) c.labels[rr] = v; else c.series[kk]!.vals[rr] = num(v); }));
    upd(); table();
  };
  const table = () => {
    const one = ONE.has(c.kind) || c.kind === 'pie' || c.kind === 'donut', rows = (one && c.kind !== 'waterfall') || (c.vary && c.series.length < 2), tb = h('table');
    tb.append(h('tr', h('th'), ...c.series.map((s, k) => h('th', h('div.cxh', rows ? null : dot(k, s.name), h('input', { value: s.name, 'aria-label': `Name of column ${k + 1}`, oninput: (ev: Event) => { s.name = (ev.target as HTMLInputElement).value; upd(); }, onpaste: (ev: ClipboardEvent) => paste(ev, -1, k) }), c.series.length > 1 ? h('button.ib', { type: 'button', 'aria-label': 'Remove column ' + s.name, onclick: () => { c.series.splice(k, 1); upd(); table(); } }, ic('x', 13)) : null))), h('th')));
    c.labels.forEach((l, r) => tb.append(h('tr', h('td', h('div.cxh', rows ? dot(r, l) : null, h('input', { value: l, 'aria-label': `Name of row ${r + 1}`, oninput: (ev: Event) => { c.labels[r] = (ev.target as HTMLInputElement).value; upd(); }, onpaste: (ev: ClipboardEvent) => paste(ev, r, -1) }))),
      ...c.series.map((s, k) => h('td', h('input.cxn', { inputMode: 'decimal', value: String(s.vals[r] ?? 0), 'aria-label': `${s.name}, ${l}`, onfocus: (ev: Event) => (ev.target as HTMLInputElement).select(), oninput: (ev: Event) => { s.vals[r] = num((ev.target as HTMLInputElement).value); upd(); }, onpaste: (ev: ClipboardEvent) => paste(ev, r, k) }))),
      h('td', c.labels.length > 1 ? h('button.ib', { type: 'button', 'aria-label': `Remove row ${l}`, onclick: () => { c.labels.splice(r, 1); c.series.forEach((s) => s.vals.splice(r, 1)); upd(); table(); } }, ic('x', 13)) : null))));
    grid.replaceChildren(h('div.cxscroll', tb), h('div.btns', h('button.btn.sm', { type: 'button', onclick: () => { c.labels.push('New'); c.series.forEach((s) => s.vals.push(0)); upd(); table(); } }, ic('plus', 14), ' Row'), h('button.btn.sm', { type: 'button', onclick: () => { if (c.series.length > 11) { toast('A chart holds up to 12 columns.'); return; } c.series.push({ name: `Series ${c.series.length + 1}`, vals: c.labels.map(() => 0) }); upd(); table(); } }, ic('plus', 14), ' Column')),
      h('p.hint', one && c.series.length > 1 ? 'This kind of chart shows the first column only.' : 'You can paste cells straight from Excel or Google Sheets.'));
  };
  const opts = () => {
    const chk = (label: string, on: boolean, f: (v: boolean) => void, live = false) => h('label.chk', h('input', { type: 'checkbox', checked: on, onchange: (ev: Event) => { f((ev.target as HTMLInputElement).checked); upd(live); } }), label);
    const line = (label: string, v: string | undefined, f: (s: string | undefined) => void, ph = '') => h('label.afield', h('span', label), h('input', { value: v ?? '', placeholder: ph, oninput: (ev: Event) => { f((ev.target as HTMLInputElement).value || undefined); upd(); } }));
    const K = c.kind, bars = ['bar', 'hbar', 'stacked', 'hstacked', 'combo', 'waterfall'].includes(K), axis = bars || ['line', 'area', 'scatter', 'lollipop'].includes(K);
    design.replaceChildren(h('div.sec', 'Kind'), h('div.chips', ...CHART_KINDS.map((x) => h('button.chip' + (x.k === K ? '.on' : ''), { type: 'button', onclick: () => { c.kind = x.k; upd(true); opts(); table(); } }, x.name))),
      h('div.sec', 'Colours'), swatches(c.colors, (x) => { c.colors = [...x]; upd(); table(); }),
      h('div.chips', ...([['gradient', 'Gradient'], ['solid', 'Solid'], ['soft', 'Soft']] as const).map(([v, n]) => h('button.chip' + ((c.look ?? 'solid') === v ? '.on' : ''), { type: 'button', onclick: () => { c.look = v; upd(); opts(); } }, n))),
      h('div.cxchk', chk('Numbers', c.values, (v) => { c.values = v; }), chk('Legend', c.legend, (v) => { c.legend = v; }), axis ? chk('Lines and scale', c.grid !== false, (v) => { c.grid = v; }) : null, ['bar', 'hbar'].includes(K) ? chk('A colour for each bar', !!c.vary, (v) => { c.vary = v; table(); }) : null,
        ['line', 'area', 'combo'].includes(K) ? chk('Curved line', !!c.smooth, (v) => { c.smooth = v; }) : null, bars || ['progress', 'ring', 'gauge', 'treemap', 'heat'].includes(K) ? chk('Round corners', !!c.round, (v) => { c.round = v; }) : null, chk('Move in the slide show', !c.still, (v) => { c.still = !v || undefined; }, true)),
      h('div.afields', line('Title', c.title, (s) => { c.title = s; }), h('div.row2', line('Before the number', c.pre, (s) => { c.pre = s; }, '$'), line('After the number', c.suf, (s) => { c.suf = s; }, '%'))));
  };
  const tab = (n: string, on: boolean, f: () => void) => h('button' + (on ? '.on' : ''), { type: 'button', onclick: (ev: Event) => { seg.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); (ev.currentTarget as HTMLElement).classList.add('on'); f(); } }, n);
  const seg: HTMLElement = h('div.seg', tab('Numbers', true, () => { grid.hidden = false; design.hidden = true; }), tab('Design', false, () => { grid.hidden = true; design.hidden = false; }));
  table(); opts(); show(true);
  const close = modal('Edit the chart', h('div.cxedit', h('div.cxleft', pic, h('div.btns', h('button.btn.sm', { type: 'button', onclick: () => { close(); chartGallery(e); } }, 'Other designs…'), h('button.btn.sm', { type: 'button', onclick: () => show(true) }, ic('play', 13), ' Play'))), h('div.cxright', seg, grid, design)), { wide: true, foot: h('div.cxfoot', h('button.btn.pri', { type: 'button', onclick: () => close() }, 'Done')) });
  if (matchMedia('(pointer: coarse)').matches) (document.activeElement as HTMLElement | null)?.blur(); // no keyboard over the chart until a box is tapped
}
