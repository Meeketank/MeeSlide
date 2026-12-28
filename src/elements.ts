// The picture library: about 5,800 free drawings, icons, 3D pictures and flags, plus MeeSlide's own moving art. Files come from public/art (scripts/art.mjs).
import type { El } from './model';
import { newEl } from './model';
import { h, toast } from './dom';
import { S } from './store';
import { themeOf } from './themes';
import { addElement, addIllustration, readImage, setProps } from './actions';
import { ILLUSTRATIONS, illSvg } from './illustrations';
import { modal } from './ui';
import { score, type Item } from './artsearch';

interface Pack { id: string; name: string; ext: string; map?: Record<string, string>; ink?: string; items: Item[] }
let packs: Promise<Pack[]> | null = null;
const load = () => (packs ??= fetch('/art/index.json').then(async (r) => {
  if (!r.ok) throw new Error('library');
  const p = (await r.json()) as Pack[]; p.splice(2, 0, { id: 'moving', name: 'Moving art', ext: '', items: ILLUSTRATIONS.map((i) => [i.id, i.name, i.tags]) }); return p;
}).catch((e) => { packs = null; throw e; }));

const IDEAS = ['Business', 'Money', 'Team', 'Travel', 'Food', 'Party', 'Nature', 'Animal', 'Sport', 'School', 'Heart', 'Star', 'Arrow', 'Computer', 'Health', 'Music'];

/** Opens the library. With `swap` the chosen picture takes the place of the selected one. */
export function openElements(o: { swap?: boolean; q?: string } = {}) {
  const q = h('input.libq', { type: 'search', placeholder: 'Search 5,800 pictures: rocket, team, money, cat…', 'aria-label': 'Search pictures', value: o.q ?? '' }), chips = h('div.tcats'), out = h('div.elout'), note = h('p.hint.elnote', { 'aria-live': 'polite' });
  let cur = '', all: Pack[] = [], turn = 0;
  const close = modal(o.swap ? 'Swap picture' : 'Elements', h('div.elbox', h('div.elhead', q, chips), note, out), { wide: true, onClose: () => seen.disconnect() });
  const choose = async (p: Pack, it: Item, b: HTMLElement) => {
    if (p.id === 'moving') { close(); const il = ILLUSTRATIONS.find((x) => x.id === it[0])!; if (o.swap && S.els()[0]?.k === 'ill') setProps({ ill: il.id }); else addIllustration(il.id, il.loop); return; }
    b.classList.add('wait');
    try {
      const r = await fetch(`/art/${p.id}/${it[0]}.${p.ext}`); if (!r.ok) throw new Error();
      const { src, w, h: hh } = await readImage(await r.blob()), k = Math.min(1.4, (S.deck.h * (p.id === 'scenes' || p.id === 'people' ? 0.6 : 0.36)) / Math.max(w, hh));
      const ink = p.id === 'scenes' || p.id === 'people' ? { '#111827': 'th:text', ...(themeOf(S.deck).dark ? { '#ffffff': 'th:bg' } : {}) } : null; // so the lines show on a dark slide too
      const look: Partial<El> = { src, cmap: p.map || ink ? { ...p.map, ...ink } : undefined, fit: 'contain', name: it[1], alt: it[1] };
      close(); if (o.swap && S.els()[0]?.k === 'image') setProps({ ...look, crop: undefined, mee: undefined }); else addElement(newEl('image', { ...look, w: Math.round(w * k), h: Math.round(hh * k) }));
    } catch { b.classList.remove('wait'); toast('That picture did not load. Check your connection and try again.', 'err'); }
  };
  const tile = (p: Pack, it: Item) => {
    const b = h('button.eltile.' + 'pk-' + p.id, { title: it[1], 'aria-label': it[1], onclick: () => void choose(p, it, b) });
    if (p.id === 'moving') b.innerHTML = illSvg(it[0], '#7c5cff', '#22d3ee', '#f472b6', ''); else b.append(h('img', { loading: 'lazy', decoding: 'async', alt: '', src: `/art/${p.id}/${it[0]}.${p.ext}` }));
    return b;
  };
  // long lists are drawn a screen at a time as you scroll
  let more: (() => void) | null = null;
  const end = h('i.elend'), seen = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) more?.(); }, { rootMargin: '600px' });
  const list = (rows: [Pack, Item][]) => {
    const grid = h('div.elgrid'); let at = 0; const t = turn;
    more = () => { if (t !== turn) return; grid.append(...rows.slice(at, at + 84).map(([p, it]) => tile(p, it))); at += 84; seen.unobserve(end); if (at < rows.length) seen.observe(end); else more = null; };
    out.replaceChildren(grid, end); more();
  };
  const draw = () => {
    turn++; more = null; seen.disconnect();
    chips.replaceChildren(...[{ id: '', name: 'All' }, ...all].map((p) => h('button.chip' + (p.id === cur ? '.on' : ''), { onclick: () => { cur = p.id; draw(); out.closest('.mbody')?.scrollTo(0, 0); } }, p.name)));
    const w = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean), from = all.filter((p) => !cur || p.id === cur);
    if (w.length) {
      const hit = (ws: string[]) => from.flatMap((p, pi) => p.items.map((it) => ({ p, it, s: score(it, ws), pi }))).filter((x) => x.s);
      let r = hit(w); if (!r.length) r = hit(w.map((x) => (x.length > 3 ? x.replace(/(ies|es|s|ing)$/, '') : x)));
      r.sort((a, b) => b.s - a.s || a.pi - b.pi); note.textContent = r.length ? `${r.length.toLocaleString()} found` : 'Nothing matches. Try a simpler word, or one of these.';
      if (r.length) list(r.map((x) => [x.p, x.it])); else out.replaceChildren(h('div.chips', ...IDEAS.map((i) => h('button.chip', { onclick: () => { q.value = i; draw(); } }, i))));
      return;
    }
    note.textContent = cur ? `${from[0]!.items.length.toLocaleString()} pictures` : '';
    if (cur) { list(from[0]!.items.map((it) => [from[0]!, it])); return; }
    out.replaceChildren(h('div.chips.elideas', ...IDEAS.map((i) => h('button.chip', { onclick: () => { q.value = i; draw(); } }, i))),
      ...all.map((p) => h('section.elrow', h('div.elrh', h('b', p.name), h('small', p.items.length.toLocaleString()), h('button', { onclick: () => { cur = p.id; draw(); } }, 'See all')), h('div.elstrip', ...p.items.filter((_, i) => i % Math.max(1, Math.floor(p.items.length / 14)) === 0).slice(0, 14).map((it) => tile(p, it))))));
  };
  let wait = 0; q.oninput = () => { clearTimeout(wait); wait = window.setTimeout(draw, 140); };
  note.textContent = 'Opening the library…';
  load().then((p) => { all = p; note.textContent = ''; draw(); }, () => { note.textContent = 'The library did not load. Check your connection, then open it again.'; });
}
