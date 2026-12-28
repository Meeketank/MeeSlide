import type { Deck, El, Slide } from './model';
import { newDeck, newEl, newSlide, para, paras, plain, SIZES, uid } from './model';
import { ILLUSTRATIONS } from './illustrations';
import { defaultChart } from './charts';
import { THEMES } from './themes';

export interface Layout { id: string; name: string; build: (d: Deck) => El[] }

const txt = (t: string, x: number, y: number, w: number, h: number, o: Partial<El> = {}): El =>
  newEl('text', { x, y, w, h, paras: paras(t), font: 'body', size: 30, color: 'th:text', va: 't', auto: true, ...o });
export const heading = (t: string, d: Deck, o: Partial<El> = {}) => txt(t, d.w * 0.07, d.h * 0.07, d.w * 0.86, d.h * 0.17, { font: 'head', size: Math.round(d.h * 0.075), va: 'm', name: 'Title', ...o });
const bullets = (items: string[], x: number, y: number, w: number, h: number, size: number, o: Partial<El> = {}): El =>
  newEl('text', { x, y, w, h, paras: items.map((t) => para(t, { bul: 'dot' })), font: 'body', size, color: 'th:text', lh: 1.3, auto: true, name: 'Body', ...o });
const shape = (kind: El['shape'], x: number, y: number, w: number, h: number, fill: El['fill'], o: Partial<El> = {}): El => newEl('shape', { x, y, w, h, shape: kind, fill, ...o });
const ill = (id: string, x: number, y: number, s: number, o: Partial<El> = {}): El => newEl('ill', { x, y, w: s, h: s, ill: id, c1: 'th:a1', c2: 'th:a2', c3: 'th:a3', loop: ILLUSTRATIONS.find((i) => i.id === id)?.loop ?? 'float', ...o });

export const LAYOUTS: Layout[] = [
  { id: 'title', name: 'Title', build: (d) => [
    shape('blob1', d.w * 0.6, -d.h * 0.1, d.w * 0.5, d.h * 0.8, { g: ['th:a1', 'th:a2'], a: 135 }, { op: 0.9, name: 'Blob', mk: 'blob' }),
    ill('rocket', d.w * 0.68, d.h * 0.2, d.h * 0.55, { mk: 'hero' }),
    txt('Your big idea', d.w * 0.07, d.h * 0.28, d.w * 0.6, d.h * 0.28, { font: 'head', size: Math.round(d.h * 0.12), va: 'b', name: 'Title', mk: 'title' }),
    txt('Say it in one line', d.w * 0.07, d.h * 0.58, d.w * 0.55, d.h * 0.12, { size: Math.round(d.h * 0.045), color: 'th:mute', name: 'Subtitle' })] },
  { id: 'content', name: 'Title and points', build: (d) => [heading('A clear headline', d), bullets(['First thing worth knowing', 'Second thing, short and punchy', 'Third thing that makes people nod'], d.w * 0.07, d.h * 0.28, d.w * 0.86, d.h * 0.6, Math.round(d.h * 0.055))] },
  { id: 'section', name: 'Section break', build: (d) => [
    shape('burst', d.w * 0.62, d.h * 0.12, d.h * 0.76, d.h * 0.76, { g: ['th:a3', 'th:a4'], a: 135 }, { name: 'Burst', mk: 'burst', op: 0.95 }),
    txt('01', d.w * 0.07, d.h * 0.18, d.w * 0.4, d.h * 0.2, { font: 'head', size: Math.round(d.h * 0.18), color: 'th:a1', name: 'Number' }),
    txt('Section name', d.w * 0.07, d.h * 0.42, d.w * 0.55, d.h * 0.3, { font: 'head', size: Math.round(d.h * 0.095), va: 't', name: 'Title', mk: 'title' })] },
  { id: 'two', name: 'Two columns', build: (d) => [heading('Two sides of it', d),
    shape('round', d.w * 0.07, d.h * 0.28, d.w * 0.41, d.h * 0.6, 'th:card', { name: 'Card', rad: 28 }), shape('round', d.w * 0.52, d.h * 0.28, d.w * 0.41, d.h * 0.6, 'th:card', { name: 'Card', rad: 28 }),
    bullets(['Left point', 'Another one'], d.w * 0.09, d.h * 0.31, d.w * 0.37, d.h * 0.54, Math.round(d.h * 0.045)), bullets(['Right point', 'Another one'], d.w * 0.54, d.h * 0.31, d.w * 0.37, d.h * 0.54, Math.round(d.h * 0.045))] },
  { id: 'stats', name: 'Big numbers', build: (d) => [heading('Numbers that matter', d), ...[0, 1, 2].flatMap((i) => [
    shape('round', d.w * (0.07 + i * 0.295), d.h * 0.3, d.w * 0.265, d.h * 0.5, 'th:card', { rad: 30, name: 'Card' }),
    txt(['82%', '3.4x', '120k'][i]!, d.w * (0.07 + i * 0.295), d.h * 0.36, d.w * 0.265, d.h * 0.22, { font: 'head', size: Math.round(d.h * 0.12), color: `th:a${i + 1}`, name: 'Stat' }),
    txt(['of people loved it', 'faster than before', 'views this month'][i]!, d.w * (0.07 + i * 0.295), d.h * 0.6, d.w * 0.265, d.h * 0.12, { size: Math.round(d.h * 0.035), color: 'th:mute', name: 'Label' })].map((e) => (e.k === 'text' ? { ...e, paras: e.paras!.map((p) => ({ ...p, al: 'c' as const })) } : e)))] },
  { id: 'quote', name: 'Quote', build: (d) => [
    txt('“', d.w * 0.07, d.h * 0.04, d.w * 0.2, d.h * 0.4, { font: 'head', size: Math.round(d.h * 0.5), color: 'th:a2', name: 'Mark', auto: false }),
    txt('Something someone said that you will not forget.', d.w * 0.12, d.h * 0.28, d.w * 0.76, d.h * 0.32, { font: 'head', size: Math.round(d.h * 0.07), va: 'm', name: 'Quote' }),
    txt('Name, role', d.w * 0.12, d.h * 0.66, d.w * 0.5, d.h * 0.1, { size: Math.round(d.h * 0.038), color: 'th:mute', name: 'Source' })] },
  { id: 'image', name: 'Image and text', build: (d) => [
    shape('round', d.w * 0.06, d.h * 0.1, d.w * 0.44, d.h * 0.8, { g: ['th:a1', 'th:a4'], a: 150 }, { rad: 40, name: 'Picture frame' }),
    ill('planet', d.w * 0.14, d.h * 0.27, d.h * 0.46, { mk: 'hero' }),
    txt('Show, then tell', d.w * 0.55, d.h * 0.14, d.w * 0.38, d.h * 0.24, { font: 'head', size: Math.round(d.h * 0.07), va: 'm', name: 'Title' }),
    bullets(['Drop a picture on the frame', 'Add one idea per slide'], d.w * 0.55, d.h * 0.42, d.w * 0.38, d.h * 0.4, Math.round(d.h * 0.042))] },
  { id: 'steps', name: 'Steps', build: (d) => [heading('How it works', d), ...[0, 1, 2].flatMap((i) => [
    shape('ellipse', d.w * (0.1 + i * 0.3), d.h * 0.34, d.h * 0.16, d.h * 0.16, `th:a${i + 1}`, { name: 'Step dot' }),
    { ...txt(String(i + 1), d.w * (0.1 + i * 0.3), d.h * 0.34, d.h * 0.16, d.h * 0.16, { font: 'head', size: Math.round(d.h * 0.08), va: 'm', color: '#ffffff', name: 'Step number' }), paras: [para(String(i + 1), { al: 'c' })] },
    txt(['Start here', 'Then this', 'Finish with this'][i]!, d.w * (0.07 + i * 0.3), d.h * 0.56, d.w * 0.27, d.h * 0.1, { font: 'head', size: Math.round(d.h * 0.048), name: 'Step title' }),
    txt('One short line about this step.', d.w * (0.07 + i * 0.3), d.h * 0.67, d.w * 0.27, d.h * 0.18, { size: Math.round(d.h * 0.036), color: 'th:mute', name: 'Step text' })])] },
  { id: 'compare', name: 'Versus', build: (d) => [heading('This or that', d),
    shape('round', d.w * 0.07, d.h * 0.28, d.w * 0.4, d.h * 0.6, { g: ['th:a1', 'th:a2'], a: 140 }, { rad: 30, op: 0.18, name: 'Card' }), shape('round', d.w * 0.53, d.h * 0.28, d.w * 0.4, d.h * 0.6, { g: ['th:a3', 'th:a4'], a: 140 }, { rad: 30, op: 0.18, name: 'Card' }),
    shape('pill', d.w * 0.455, d.h * 0.52, d.w * 0.09, d.h * 0.1, 'th:a5', { name: 'VS pill' }),
    txt('Option A', d.w * 0.09, d.h * 0.31, d.w * 0.36, d.h * 0.1, { font: 'head', size: Math.round(d.h * 0.055) }), txt('Option B', d.w * 0.55, d.h * 0.31, d.w * 0.36, d.h * 0.1, { font: 'head', size: Math.round(d.h * 0.055) }),
    bullets(['Good for this', 'Costs that'], d.w * 0.09, d.h * 0.43, d.w * 0.36, d.h * 0.42, Math.round(d.h * 0.04)), bullets(['Good for that', 'Costs this'], d.w * 0.55, d.h * 0.43, d.w * 0.36, d.h * 0.42, Math.round(d.h * 0.04))] },
  { id: 'chart', name: 'Chart', build: (d) => [heading('What the data says', d), newEl('chart', { x: d.w * 0.07, y: d.h * 0.27, w: d.w * 0.86, h: d.h * 0.65, chart: defaultChart('bar'), font: 'body', color: 'th:text', name: 'Chart' })] },
  { id: 'thanks', name: 'Thank you', build: (d) => [
    ill('sparkles', d.w * 0.62, d.h * 0.12, d.h * 0.6, { mk: 'hero' }),
    txt('Thank you!', d.w * 0.07, d.h * 0.28, d.w * 0.6, d.h * 0.25, { font: 'head', size: Math.round(d.h * 0.13), va: 'b', name: 'Title', mk: 'title' }),
    txt('Questions? Say hi at name@example.com', d.w * 0.07, d.h * 0.56, d.w * 0.55, d.h * 0.1, { size: Math.round(d.h * 0.04), color: 'th:mute', name: 'Contact' })] },
  { id: 'titleonly', name: 'Title only', build: (d) => [heading('Just a headline', d)] },
  { id: 'blank', name: 'Blank', build: () => [] },
];
export const layoutById = (id: string) => LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0]!;

/** Puts a slide onto another layout. What the person wrote or added stays; only untouched sample pieces of the old layout go. */
export function mergeLayout(cur: El[], old: El[], fresh: El[]): El[] {
  const same = (a: El, b: El) => a.k === b.k && a.name === b.name;
  const body = (e: El) => JSON.stringify([plain(e.paras), e.chart ?? null, e.table ?? null, e.src ?? null, e.ill ?? null]);
  const rest = [...cur], samples = [...old], out: El[] = [];
  const sample = new Set<El>();
  for (const e of cur) { const i = samples.findIndex((o) => same(o, e)); if (i >= 0) { if (body(samples[i]!) === body(e)) sample.add(e); samples.splice(i, 1); } }
  for (const n of fresh) {
    const i = rest.findIndex((e) => same(e, n) && !!e.name); const e = i >= 0 ? rest.splice(i, 1)[0]! : undefined;
    out.push(e ? { ...n, id: e.id, ...(sample.has(e) ? {} : { ...(e.paras ? { paras: e.paras } : {}), ...(e.chart ? { chart: e.chart } : {}), ...(e.table ? { table: e.table } : {}), ...(e.ill ? { ill: e.ill } : {}) }) } : { ...n, id: uid() });
  }
  return [...out, ...rest.filter((e) => !sample.has(e))];
}
/** The slide's main text or chart, if it still holds only the sample words of its layout: new things may take its place. */
export function untouched(s: Slide, d: Deck): El | undefined {
  if (!s.layout) return undefined; const old = layoutById(s.layout).build(d);
  return s.els.find((e) => (e.k === 'text' || e.k === 'chart') && e.w * e.h > d.w * d.h * 0.2 && !/title/i.test(e.name ?? '') && old.some((o) => o.k === e.k && o.name === e.name && plain(o.paras) === plain(e.paras) && JSON.stringify(o.chart ?? null) === JSON.stringify(e.chart ?? null)));
}
export function slideFromLayout(id: string, d: Deck): Slide {
  const l = layoutById(id);
  const s = newSlide({ layout: id, els: l.build(d).map((e) => ({ ...e, id: uid() })) });
  if (id === 'title' || id === 'thanks' || id === 'section') s.tr = { fx: 'dissolve', dur: 700 };
  return s;
}

/** Picks an illustration that fits some words. */
export function pickIllustration(text: string, skip = 0): string {
  const words = text.toLowerCase().match(/[a-z]{3,}/g) ?? [];
  let best = '', bs = 0;
  for (const il of ILLUSTRATIONS) { const tags = (il.tags + ' ' + il.name.toLowerCase()).split(' '); let sc = 0; for (const w of words) if (tags.some((t) => t === w || (w.length > 4 && (t.startsWith(w.slice(0, 5)) || w.startsWith(t.slice(0, 5)))))) sc += 1; if (sc > bs) { bs = sc; best = il.id; } }
  return best || ILLUSTRATIONS[(skip * 7 + text.length) % ILLUSTRATIONS.length]!.id;
}

/** Turns a plain outline into a styled deck: "# Title" starts a slide, "- point" adds bullets, "> quote" makes a quote slide. */
export interface OutlineLook { flavor?: number; hero?: string; ills?: string; title?: number }
/** Rearranges the title slide so decks do not all open the same way. */
function titleVariant(s: Slide, d: Deck, v: number) {
  const [blob, hero, title, sub] = s.els as [El, El, El, El]; if (!blob || !hero || !title || !sub) return;
  title.auto = true; sub.auto = true; // long titles shrink to fit their box instead of running into the picture
  const set = (e: El, x: number, y: number, w: number, h: number) => { e.x = Math.round(x); e.y = Math.round(y); e.w = Math.round(w); e.h = Math.round(h); };
  const W = d.w, H = d.h, clip = () => { const edge = Math.min(blob.x, hero.x); [title, sub].forEach((e) => { if (e.x < edge && e.x + e.w > edge && e.y < hero.y + hero.h && e.y + e.h > hero.y) e.w = Math.max(W * 0.2, Math.round(edge - e.x - W * 0.02)); }); }, centre = () => [title, sub].forEach((e) => e.paras?.forEach((p) => { p.al = 'c'; }));
  if (!v) { clip(); return; }
  if (v === 1) { set(blob, W * 0.5 - H * 0.26, -H * 0.12, H * 0.52, H * 0.52); set(hero, W * 0.5 - H * 0.15, H * 0.04, H * 0.3, H * 0.3); set(title, W * 0.1, H * 0.34, W * 0.8, H * 0.28); set(sub, W * 0.15, H * 0.64, W * 0.7, H * 0.12); centre(); }
  else if (v === 2) { set(blob, -W * 0.1, H * 0.05, W * 0.5, H * 0.9); set(hero, W * 0.06, H * 0.22, H * 0.55, H * 0.55); set(title, W * 0.52, H * 0.28, W * 0.43, H * 0.28); set(sub, W * 0.52, H * 0.58, W * 0.4, H * 0.12); title.size = Math.round(H * 0.1); }
  else if (v === 3) { set(title, W * 0.07, H * 0.08, W * 0.86, H * 0.26); set(sub, W * 0.07, H * 0.36, W * 0.7, H * 0.1); set(blob, W * 0.3, H * 0.5, W * 0.75, H * 0.65); set(hero, W * 0.62, H * 0.48, H * 0.46, H * 0.46); }
  else if (v === 4) { blob.shape = 'rect'; blob.op = 1; set(blob, W * 0.62, 0, W * 0.38, H); set(hero, W * 0.62 + (W * 0.38 - H * 0.5) / 2, H * 0.25, H * 0.5, H * 0.5); set(title, W * 0.06, H * 0.26, W * 0.52, H * 0.3); set(sub, W * 0.06, H * 0.58, W * 0.5, H * 0.12); title.size = Math.round(H * 0.105); clip(); }
}
export function deckFromOutline(src: string, themeId = 'aurora', size = 'wide', title?: string, look: OutlineLook = {}): Deck {
  const d = newDeck(title ?? 'Untitled deck', themeId, size);
  const lines = src.replace(/\r/g, '').split('\n');
  type Blk = { title: string; items: string[]; quote?: string; notes: string[] };
  const blocks: Blk[] = []; let cur: Blk | null = null;
  for (const raw of lines) {
    const line = raw.trim(); if (!line) continue;
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) { cur = { title: h[2]!, items: [], notes: [] }; blocks.push(cur); continue; }
    if (!cur) { cur = { title: line, items: [], notes: [] }; blocks.push(cur); continue; }
    if (/^>\s*/.test(line)) cur.quote = line.replace(/^>\s*/, ''); else if (/^(note|notes|speaker):/i.test(line)) cur.notes.push(line.replace(/^[a-z]+:\s*/i, '')); else cur.items.push(line.replace(/^([-*•]|\d+[.)])\s+/, ''));
  }
  if (!blocks.length) blocks.push({ title: d.title, items: [], notes: [] });
  if (!title && blocks[0]) d.title = blocks[0].title;
  blocks.forEach((b, i) => {
    let s: Slide;
    const last = i === blocks.length - 1 && blocks.length > 2 && /thank|question|q&a|contact/i.test(b.title);
    if (i === 0) { s = slideFromLayout('title', d); s.els.find((e) => e.name === 'Title')!.paras = paras(b.title); const sub = s.els.find((e) => e.name === 'Subtitle'); if (sub) sub.paras = paras(b.items[0] ?? ''); const h = s.els.find((e) => e.k === 'ill'); if (h) h.ill = pickIllustration(b.title + ' ' + b.items.join(' ')); titleVariant(s, d, look.title ?? 0); }
    else if (last) { s = slideFromLayout('thanks', d); s.els.find((e) => e.name === 'Title')!.paras = paras(b.title); const c = s.els.find((e) => e.name === 'Contact'); if (c) c.paras = paras(b.items[0] ?? ''); }
    else if (b.quote) { s = slideFromLayout('quote', d); s.els.find((e) => e.name === 'Quote')!.paras = paras(b.quote); s.els.find((e) => e.name === 'Source')!.paras = paras(b.title); }
    else if (!b.items.length) { s = slideFromLayout('section', d); s.els.find((e) => e.name === 'Title')!.paras = paras(b.title); s.els.find((e) => e.name === 'Number')!.paras = paras(String(blocks.slice(0, i).filter((x) => !x.items.length).length + 1).padStart(2, '0')); }
    else if (b.items.length === 3 && b.items.every((x) => /^[\d.,$%x+kKmM]+\b/.test(x))) {
      s = slideFromLayout('stats', d); s.els.find((e) => e.name === 'Title')!.paras = paras(b.title);
      const st = s.els.filter((e) => e.name === 'Stat'), lb = s.els.filter((e) => e.name === 'Label');
      b.items.forEach((it, k) => { const m = /^(\S+)\s*(.*)$/.exec(it)!; st[k]!.paras = [para(m[1]!, { al: 'c' })]; lb[k]!.paras = [para(m[2] ?? '', { al: 'c' })]; });
    } else {
      const fl = look.flavor ?? 0, wantImage = b.items.length > 1 && (fl === 2 || (fl === 3 ? i % 2 === 0 : fl === 0 && i % 2 === 1));
      s = slideFromLayout(wantImage ? 'image' : 'content', d);
      if (wantImage && (fl === 3 || (fl === 2 && i % 2 === 0))) for (const e of s.els) e.x += e.name === 'Picture frame' || e.k === 'ill' ? d.w * 0.44 : -d.w * 0.49; // picture on the right, words on the left
      const t = s.els.find((e) => e.name === 'Title'); if (t) t.paras = paras(b.title);
      const body = s.els.find((e) => e.name === 'Body'); if (body) body.paras = b.items.map((x) => para(x, { bul: 'dot' }));
      const hero = s.els.find((e) => e.k === 'ill'); if (hero) hero.ill = pickIllustration(b.title + ' ' + b.items.join(' '), i);
    }
    s.notes = b.notes.join('\n'); d.slides.push(s);
  });
  if (look.hero) { const h0 = d.slides[0]?.els.find((e) => e.k === 'ill'); if (h0) h0.ill = look.hero; }
  if (look.ills) d.slides.forEach((sl) => sl.els.forEach((e) => { if (e.k === 'ill') e.ills = look.ills; }));
  return d;
}

export interface Starter { id: string; name: string; blurb: string; theme: string; size?: string; outline: string }
export const STARTERS: Starter[] = [
  { id: 'pitch', name: 'Startup pitch', blurb: 'Problem, fix, proof, ask', theme: 'aurora', outline: '# Your startup\n- One line that makes people lean in\n# The problem\n- People waste hours on this\n- Nothing good exists yet\n- It keeps getting worse\n# Our fix\n- Simple to start\n- Fast to use\n- Fun to share\n# Traction\n- 12k users\n- 3.4x growth\n- 82% come back\n# Where we go next\n- Launch in new cities\n- Hire two builders\n- Reach 100k users\n# Thank you\n- hello@example.com' },
  { id: 'class', name: 'Class project', blurb: 'Explain a topic clearly', theme: 'bubblegum', outline: '# My topic\n- A project by me\n# Why it matters\n- It affects everyday life\n- People often get it wrong\n# Key facts\n- Fact one in plain words\n- Fact two with an example\n- Fact three to remember\n# What I learned\n- The big idea\n- One surprise\n# Thank you\n- Any questions?' },
  { id: 'party', name: 'Party invite', blurb: 'Animated invite for friends', theme: 'mango', outline: '# You are invited!\n- Saturday, 7 pm\n# The plan\n- Music and snacks\n- Games after dark\n- Bring a friend\n# Where\n- My place, the rooftop\n# Thank you\n- RSVP by Thursday' },
  { id: 'study', name: 'Study notes', blurb: 'Revise one chapter', theme: 'lofi', outline: '# Chapter notes\n- Revision deck\n# Big ideas\n- Idea one in my own words\n- Idea two with a diagram\n# Remember this\n> The one line that explains everything\n# Practice\n- Question one\n- Question two\n# Thank you\n- Good luck on the test' },
  { id: 'update', name: 'Weekly update', blurb: 'Team status in 5 slides', theme: 'slate', outline: '# Weekly update\n- Week 52\n# Wins\n- Shipped the new onboarding\n- Closed two big customers\n# Numbers\n- 4.2k signups\n- 96% uptime\n- 18 ms response\n# Next week\n- Fix the top three bugs\n- Plan the launch\n# Thank you\n- Questions in the channel' },
];
export const defaultSizeOf = (id: string) => SIZES[id] ?? SIZES.wide!;
export const themeIds = THEMES.map((t) => t.id);
