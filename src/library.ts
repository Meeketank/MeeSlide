// The "Add" drawer: shapes, illustrations, stickers, text styles, charts, tables and web embeds.
import { h, ic, toast } from './dom';
import { S } from './store';
import { addChart, addEmbed, addEmoji, addIllustration, addImageFile, addShape, addTable, addText, addElement } from './actions';
import { ILLUSTRATIONS, STICKERS, illSvg } from './illustrations';
import { SHAPE_LIST, LINEAR } from './shapes';
import { shapeSvg } from './render';
import { newEl } from './model';
import { themeOf } from './themes';
import type { ChartKind } from './model';

export type LibTab = 'text' | 'shapes' | 'art' | 'stickers' | 'charts' | 'tables' | 'more';

export function buildLibrary(tab: LibTab, close: () => void): HTMLElement {
  const root = h('div.libbody');
  const done = (f: () => unknown) => () => { f(); if (innerWidth < 800) close(); };
  if (tab === 'text') {
    const T = (label: string, p: Parameters<typeof addText>[1], t: string, style: Record<string, string>) => h('button.txs', { onclick: done(() => addText(t, p)) }, h('span', { style }, label));
    root.append(h('div.libgrid.one',
      T('Big headline', { font: 'head', size: 84, w: 900, h: 140, va: 'm' }, 'Big headline', { font: '700 28px Outfit, sans-serif' }),
      T('Subheading', { font: 'head', size: 48, w: 760, h: 80 }, 'A smaller headline', { font: '600 20px Outfit, sans-serif' }),
      T('Body text', { size: 32, w: 700, h: 120 }, 'Write your point here.', { font: '16px Inter, sans-serif' }),
      T('Small caption', { size: 22, color: 'th:mute', w: 520, h: 50 }, 'A short caption', { font: '13px Inter, sans-serif', opacity: '.7' }),
      T('Gradient headline', { font: 'head', size: 90, w: 900, h: 150, va: 'm', tgrad: ['#ff9a44', '#ff3d77', '#7c3aed'] }, 'Gradient vibes', { font: '800 26px Outfit, sans-serif', background: 'linear-gradient(90deg,#ff9a44,#ff3d77,#7c3aed)', webkitBackgroundClip: 'text', color: 'transparent' }),
      T('Neon sign', { font: 'Bungee', size: 80, color: '#39ff14', w: 800, h: 130, va: 'm', tshadow: { x: 0, y: 0, b: 20, c: '#39ff14' } }, 'NEON', { font: '26px Bungee, sans-serif', color: '#39ff14', textShadow: '0 0 12px #39ff14' }),
      T('Sticker text', { font: 'Fredoka', size: 90, color: '#ffffff', w: 800, h: 140, va: 'm', tstroke: { c: '#1f1b3a', w: 8 }, tshadow: { x: 5, y: 6, b: 0, c: '#1f1b3a' } }, 'Sticker!', { font: '700 26px Fredoka, sans-serif', color: '#fff', webkitTextStroke: '3px #1f1b3a' }),
      T('Handwritten', { font: 'Caveat', size: 70, w: 700, h: 110, va: 'm', color: 'th:a2' }, 'Scribbled note', { font: '26px Caveat, cursive' }),
      T('Big number', { font: 'head', size: 160, w: 520, h: 220, va: 'm', color: 'th:a1' }, '87%', { font: '800 34px Outfit, sans-serif' }),
      T('Quote', { font: 'DM Serif Display', size: 56, w: 880, h: 200, va: 'm' }, '“Say something unforgettable.”', { font: 'italic 20px "DM Serif Display", serif' })));
  } else if (tab === 'shapes') {
    const t = themeOf(S.deck);
    root.append(h('div.libgrid', ...SHAPE_LIST.map((s) => {
      const el = newEl('shape', { shape: s.k, w: 56, h: LINEAR.has(s.k) ? 16 : 56, fill: LINEAR.has(s.k) ? null : 'th:a1', stroke: LINEAR.has(s.k) ? { c: 'th:a1', w: 4 } : null });
      const b = h('button.libi', { title: s.label, 'aria-label': s.label, onclick: done(() => addShape(s.k)) }); b.innerHTML = shapeSvg(el, t); return b;
    })));
  } else if (tab === 'art') {
    const q = h('input.libq', { type: 'search', placeholder: 'Search: rocket, party, idea, money…', 'aria-label': 'Search illustrations' });
    const grid = h('div.libgrid.art');
    const draw = () => {
      const w = q.value.toLowerCase().trim(); grid.replaceChildren();
      for (const il of ILLUSTRATIONS.filter((i) => !w || (i.name + ' ' + i.tags).toLowerCase().includes(w))) {
        const b = h('button.libi.big', { title: il.name, 'aria-label': il.name, onclick: done(() => addIllustration(il.id, il.loop)) }); b.innerHTML = illSvg(il.id, '#7c5cff', '#22d3ee', '#f472b6', 'loop-' + il.loop); grid.append(b, );
      }
      if (!grid.children.length) grid.append(h('p.hint', 'Nothing matches. Try another word.'));
    };
    q.oninput = draw; draw(); root.append(q, h('p.hint', 'They move on their own, and take your theme colours.'), grid);
  } else if (tab === 'stickers') {
    const q = h('input.libq', { type: 'text', placeholder: 'Paste any emoji here, then tap +', 'aria-label': 'Custom emoji' });
    root.append(h('div.crow', q, h('button.btn.sm', { onclick: () => { const v = q.value.trim(); if (v) addEmoji(v); } }, '+')), h('div.libgrid.emo', ...STICKERS.map((s) => h('button.libi.emoji', { onclick: done(() => addEmoji(s)), 'aria-label': 'Add ' + s }, s))));
  } else if (tab === 'charts') {
    const kinds: [ChartKind, string, string][] = [['bar', 'Columns', '📊'], ['hbar', 'Bars', '📶'], ['line', 'Line', '📈'], ['area', 'Area', '🏔️'], ['pie', 'Pie', '🥧'], ['donut', 'Donut', '🍩'], ['stacked', 'Stacked', '🧱'], ['radar', 'Radar', '🕸️'], ['scatter', 'Dots', '⚬']];
    root.append(h('div.libgrid.one', ...kinds.map(([k, n, e]) => h('button.txs', { onclick: done(() => addChart(k)) }, h('span', `${e}  ${n}`)))), h('p.hint', 'Edit the numbers in the Design tab after adding.'));
  } else if (tab === 'tables') {
    const info = h('p.hint', 'Pick a size'); const g = h('div.tgrid');
    for (let r = 1; r <= 8; r++) for (let c = 1; c <= 8; c++) { const cell = h('i', { onmouseenter: () => { g.querySelectorAll('i').forEach((x, i) => (x as HTMLElement).classList.toggle('on', Math.floor(i / 8) + 1 <= r && (i % 8) + 1 <= c)); info.textContent = `${r} rows × ${c} columns`; }, onclick: done(() => addTable(r, c)) }); g.append(cell); }
    root.append(g, info);
  } else {
    const url = h('input.libq', { type: 'url', placeholder: 'https://… (YouTube, Maps, a website)', 'aria-label': 'Web address' });
    const file = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: async (ev: Event) => { for (const f of (ev.target as HTMLInputElement).files ?? []) { try { await addImageFile(f); } catch (e) { toast((e as Error).message, 'err'); } } if (innerWidth < 800) close(); } });
    root.append(h('section.isec', h('h4', 'Pictures'), h('button.btn.pri.full', { onclick: () => file.click() }, ic('image', 16), ' Add pictures'), file, h('p.hint', 'You can also drop pictures on the slide or paste them with Ctrl+V.')),
      h('section.isec', h('h4', 'Video or web page'), url, h('button.btn.full', { onclick: () => { let v = url.value.trim(); if (!/^https:\/\//i.test(v)) { toast('Use an https:// address.', 'err'); return; } const y = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([\w-]{6,})/.exec(v); if (y) v = `https://www.youtube-nocookie.com/embed/${y[1]}`; addEmbed(v); close(); } }, 'Add to slide'), h('p.hint', 'It plays while presenting online. The exported PowerPoint keeps a link instead.')),
      h('section.isec', h('h4', 'Blank things'), h('div.btns', h('button.btn.sm', { onclick: () => { addElement(newEl('shape', { shape: 'round', w: 520, h: 300, fill: 'th:card', rad: 30, name: 'Card', stroke: null })); } }, 'Glass card'), h('button.btn.sm', { onclick: () => addText('Tap to type', { w: 420, h: 60, size: 30 }) }, 'Text box'))));
  }
  return root;
}
