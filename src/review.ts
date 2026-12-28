// Small dialogs behind the ribbon: link, header and footer, symbols, word count, accessibility check and the object list.
import { h, toast } from './dom';
import { S, commit, goSlide, on, select } from './store';
import { modal, popover } from './ui';
import { icon } from './icons';
import { addText, setProps } from './actions';
import { plain, type El } from './model';
import type { Canvas } from './canvas';

const KIND: Record<El['k'], string> = { text: 'Text', shape: 'Shape', image: 'Picture', ill: 'Illustration', table: 'Table', chart: 'Chart', embed: 'Web page', media: 'Sound or video' };
export const nameOf = (e: El) => plain(e.paras).replace(/\s+/g, ' ').trim().slice(0, 40) || e.name || KIND[e.k];

export const badLink = (v: string) => !!v && !/^(https?:\/\/|mailto:|#\d+$)/i.test(v);
export function linkDialog() {
  const inp = h('input.wide', { value: S.els()[0]?.url ?? '', placeholder: 'https://… or #3 for slide 3', 'aria-label': 'Link address' });
  const apply = () => { const v = inp.value.trim(); if (badLink(v)) { toast('Links start with https://, mailto: or # and a slide number.', 'err'); return; } setProps({ url: v || undefined }); close(); };
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') apply(); });
  const close = modal('Link', h('div.fr', h('p.hint', 'Clicking the object while presenting opens this address or jumps to that slide.'), inp, h('div.dfoot', h('button.btn', { onclick: () => { inp.value = ''; apply(); } }, 'Remove link'), h('button.btn.pri', { onclick: apply }, 'Apply'))));
}
export function footerDialog() {
  const f = S.deck.foot ?? {}; const num = h('input', { type: 'checkbox', checked: !!f.num }), skip = h('input', { type: 'checkbox', checked: !!f.skipFirst }), text = h('input.wide', { value: f.text ?? '', placeholder: 'Footer text', 'aria-label': 'Footer text' });
  const close = modal('Header and footer', h('div.fr', h('label.chk', num, 'Slide number'), h('label.chk', skip, "Don't show on the first slide"), h('label.afield', h('span', 'Footer text, on every slide'), text), h('div.dfoot', h('button.btn', { onclick: () => close() }, 'Cancel'), h('button.btn.pri', { onclick: () => { S.deck.foot = { num: num.checked, skipFirst: skip.checked, text: text.value.trim() }; commit(); close(); } }, 'Apply to all'))));
}
const SYMBOLS: [string, string][] = [['Common', '©®™°•·…–—§¶†‡№'], ['Money', '₹$€£¥¢₿'], ['Maths', '±×÷=≠≈<>≤≥∞√∑∏∫∂∆πµ%‰'], ['Fractions and powers', '½⅓⅔¼¾⅛¹²³⁴ⁿ₁₂₃'], ['Arrows', '←↑→↓↔↕↗↘⇐⇒⇔↺↻'], ['Marks', '✓✔✗✘★☆♥♦♣♠●○■□▲△▼▽'], ['Greek', 'αβγδεζηθλμξρσφχψωΓΔΘΛΣΦΨΩ']];
export function symbolMenu(anchor: HTMLElement, cv: Canvas) {
  const put = (c: string) => { if (cv.editing) cv.exec('insertText', c); else addText(c, { w: 160, h: 140, size: 96 }); };
  popover(anchor, h('div.symbols', h('p.hint', 'While typing, a symbol goes in at the cursor. Otherwise it becomes its own text box.'), ...SYMBOLS.map(([n, cs]) => h('div', h('div.mh', n), h('div.symrow', ...[...cs].map((c) => h('button.rb', { type: 'button', 'aria-label': 'Insert ' + c, onmousedown: (e: Event) => e.preventDefault(), onclick: () => put(c) }, c)))))), { w: 330 });
}
export function countDialog() {
  let words = 0, chars = 0, notes = 0, pics = 0, objs = 0; const w = (t: string) => (t.match(/\S+/g) ?? []).length;
  for (const s of S.deck.slides) { notes += w(s.notes); for (const e of s.els) { objs++; if (e.k === 'image' || e.k === 'ill') pics++; const t = plain(e.paras) + (e.table ? ' ' + e.table.rows.flat().join(' ') : ''); words += w(t); chars += t.replace(/\s/g, '').length; } }
  const mins = Math.max(1, Math.round((notes || words) / 130));
  modal('Deck statistics', h('table.keys', ...([['Slides', S.deck.slides.length], ['Words on slides', words], ['Characters (no spaces)', chars], ['Words in notes', notes], ['Pictures and illustrations', pics], ['Objects', objs], ['Reading aloud takes about', mins + ' min']] as [string, string | number][]).map(([k, v]) => h('tr', h('td', k), h('td', String(v))))));
}
export function accessDialog(edit: () => void) {
  const out: { i: number; id?: string; t: string }[] = [];
  S.deck.slides.forEach((s, i) => {
    if (s.els.length && !s.els.some((e) => e.paras && (e.name === 'Title' || e.font === 'head') && plain(e.paras).trim())) out.push({ i, t: 'No title on this slide' });
    for (const e of s.els) { if (e.k === 'image' && e.name !== 'Drawing' && !e.alt?.trim()) out.push({ i, id: e.id, t: 'Picture has no description' }); if (e.paras && plain(e.paras).trim() && (e.size ?? 32) < 16) out.push({ i, id: e.id, t: `Small text: ${nameOf(e)}` }); }
  });
  const close = modal('Accessibility check', h('div.dlist', ...(out.length ? out.map((o) => h('button.dopen', { onclick: () => { close(); goSlide(o.i); if (o.id) { select([o.id]); edit(); } } }, icon('access', 18), h('span', o.t), h('small', `Slide ${o.i + 1}`))) : [h('p', 'Nothing to fix. Every slide has a title, pictures have descriptions and the text is big enough to read.')])));
}
/** The list of everything on the slide, top first: pick, hide or lock things that are hard to click. */
export function objectList(anchor: HTMLElement) {
  const list = h('div.objs');
  const draw = () => list.replaceChildren(...(S.slide.els.length ? [...S.slide.els].reverse().map((e) => h('div.obj' + (S.sel.includes(e.id) ? '.on' : ''), h('button.mi', { type: 'button', onclick: (ev: MouseEvent) => select(ev.shiftKey ? [...S.sel, e.id] : [e.id]) }, icon({ text: 'textbox', shape: 'shapes', image: 'picture', ill: 'art', table: 'table', chart: 'chart', embed: 'webpage', media: 'film' }[e.k], 18), h('span', nameOf(e))),
    h('button.ib' + (e.hide ? '.off' : ''), { title: e.hide ? 'Show' : 'Hide', 'aria-label': (e.hide ? 'Show ' : 'Hide ') + nameOf(e), onclick: () => { e.hide = !e.hide || undefined; commit(); } }, icon(e.hide ? 'eyeoff' : 'eye', 16)), h('button.ib' + (e.lock ? '.on' : ''), { title: e.lock ? 'Unlock' : 'Lock', 'aria-label': (e.lock ? 'Unlock ' : 'Lock ') + nameOf(e), onclick: () => { e.lock = !e.lock || undefined; commit(); } }, icon('lock', 16)))) : [h('p.hint', 'Nothing on this slide yet.')]));
  const off = [on('sel', draw), on('change', draw), on('slide', draw)]; draw();
  popover(anchor, h('div', h('div.mh', 'On this slide, front to back'), list), { w: 300, onClose: () => off.forEach((f) => f()) });
}
