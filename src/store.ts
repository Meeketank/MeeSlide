// Editor state: the open deck, selection, undo/redo and autosave to this browser (IndexedDB).
import type { Deck, DriveLink, El, Slide } from './model';
import { emSpacing, MEDIA, clone, uid } from './model';

type Ev = 'change' | 'sel' | 'slide' | 'deck' | 'saved';
const subs: Record<Ev, Set<() => void>> = { change: new Set(), sel: new Set(), slide: new Set(), deck: new Set(), saved: new Set() };
export const on = (e: Ev, f: () => void) => { subs[e].add(f); return () => subs[e].delete(f); };
const emit = (e: Ev) => subs[e].forEach((f) => f());

export const S = {
  deck: null as unknown as Deck,
  cur: 0,
  sel: [] as string[],
  clip: [] as El[],
  dirty: false,
  lastSaved: 0,
  master: false,
  get slide(): Slide { if (this.master) return (this.deck.master ??= { id: 'master', els: [], bg: { paint: 'th:bg' }, tr: { fx: 'none', dur: 0 }, notes: '', anims: [] }); return this.deck.slides[Math.min(this.cur, this.deck.slides.length - 1)]!; },
  els(): El[] { return this.sel.map((id) => this.slide.els.find((e) => e.id === id)).filter(Boolean) as El[]; },
};

// ---- history ---------------------------------------------------------------------
let past: string[] = [], future: string[] = [], lastKey = '', lastAt = 0;
const snap = () => JSON.stringify(S.deck);
export function openDeck(d: Deck) {
  for (const s of d.slides) for (const e of s.els) { // decks saved from templates that had spacing and heading sizes in the wrong unit
    if (e.ls && e.ls >= 1) e.ls = emSpacing(e.ls, e.size ?? 32);
    e.paras?.forEach((p) => p.runs.forEach((r) => { if (r.z && r.z < 2) r.z = Math.round(r.z * (e.size ?? 32)); }));
  }
  for (const s of d.slides) { // and from templates that gave animation times in seconds, so nothing was seen to move
    if (s.tr.dur && s.tr.dur < 20) s.tr.dur = Math.round(s.tr.dur * 1000);
    s.anims.forEach((a, i) => { if (a.dur >= 20) return; a.dur = Math.round(a.dur * 1000); a.delay = Math.round(a.delay * 1000); if (i && a.trig === 'after') { a.trig = 'with'; a.delay = 90; } });
  }
  S.deck = d; S.cur = 0; S.sel = []; past = []; future = []; S.dirty = false; lastKey = ''; prev = snap();
  emit('deck'); emit('slide'); emit('sel'); emit('change');
}
/** Call after changing S.deck. Pass a key to merge a burst of edits (typing, dragging a slider) into one undo step. */
/** Keeps connector lines glued to the two objects they join. Returns the lines that moved. */
export function fixConnectors(sl: Slide = S.slide): El[] {
  const moved: El[] = [];
  for (const c of sl.els) {
    if (!c.cn) continue; const a = sl.els.find((x) => x.id === c.cn![0]), b = sl.els.find((x) => x.id === c.cn![1]); if (!a || !b) continue;
    const ca = { x: a.x + a.w / 2, y: a.y + a.h / 2 }, cb = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    const edge = (e: El, f: { x: number; y: number }, t: { x: number; y: number }) => { const dx = t.x - f.x, dy = t.y - f.y; const k = Math.min(dx ? e.w / 2 / Math.abs(dx) : Infinity, dy ? e.h / 2 / Math.abs(dy) : Infinity, 1); return { x: f.x + dx * k, y: f.y + dy * k }; };
    const p1 = edge(a, ca, cb), p2 = edge(b, cb, ca), len = Math.max(8, Math.hypot(p2.x - p1.x, p2.y - p1.y)), mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
    const n = { x: Math.round(mx - len / 2), y: Math.round(my - c.h / 2), w: Math.round(len), r: Math.round((Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI + 360) % 360 };
    if (n.x !== c.x || n.y !== c.y || n.w !== c.w || n.r !== c.r) { Object.assign(c, n); moved.push(c); }
  }
  return moved;
}
export function commit(key = '') {
  fixConnectors();
  const now = Date.now();
  if (!(key && key === lastKey && now - lastAt < 900)) { past.push(prev); if (past.length > 120) past.shift(); future = []; }
  lastKey = key; lastAt = now;
  S.deck.modified = now; S.dirty = true; prev = snap();
  emit('change'); scheduleSave();
}
let prev = '';
export function baseline() { prev = snap(); }
export function undo() { const p = past.pop(); if (p === undefined) return false; future.push(snap()); restore(p); return true; }
export function redo() { const f = future.pop(); if (f === undefined) return false; past.push(snap()); restore(f); return true; }
/** Swaps in another version of this deck as one step that can be undone. */
export async function replaceDeck(d: Deck) { await loadMedia(d); past.push(prev); future = []; restore(JSON.stringify({ ...d, id: S.deck.id, drive: S.deck.drive, modified: Date.now() })); }
export const canUndo = () => past.length > 0;
export const canRedo = () => future.length > 0;
function restore(js: string) {
  const d = JSON.parse(js) as Deck; d.drive = S.deck.drive; S.deck = d; prev = js; lastKey = '';
  S.cur = Math.min(S.cur, d.slides.length - 1);
  S.sel = S.sel.filter((id) => S.slide.els.some((e) => e.id === id));
  S.dirty = true; emit('deck'); emit('slide'); emit('sel'); emit('change'); scheduleSave();
}

export function select(ids: string[]) {
  // a click on one member of a group takes the whole group
  const gs = new Set(S.slide?.els.filter((e) => e.grp && ids.includes(e.id)).map((e) => e.grp)); if (gs.size) ids = [...new Set([...ids, ...S.slide.els.filter((e) => gs.has(e.grp)).map((e) => e.id)])];
  S.sel = ids; emit('sel');
}
/** Switches between editing the slides and editing the master (objects shown behind every slide). */
export function setMaster(on: boolean) { S.master = on; S.sel = []; emit('slide'); emit('sel'); }
export function goSlide(i: number) {
  if (S.master) return; const n = Math.max(0, Math.min(S.deck.slides.length - 1, i)); if (n === S.cur) return; S.cur = n; S.sel = []; emit('slide'); emit('sel'); }

// ---- slide actions -----------------------------------------------------------------
export function dupSlideData(s: Slide): Slide {
  const c = clone(s); c.id = uid('s'); const map = new Map<string, string>();
  c.els.forEach((e) => { const nid = uid(); map.set(e.id, nid); e.id = nid; });
  c.anims.forEach((a) => { a.id = uid('a'); a.el = map.get(a.el) ?? a.el; });
  return c;
}
export function addSlide(s: Slide, at = S.cur + 1) { S.deck.slides.splice(at, 0, s); S.cur = at; S.sel = []; commit(); emit('slide'); emit('sel'); }
export function duplicateSlide(i = S.cur) { const s = S.deck.slides[i]; if (!s) return; s.els.forEach((e) => { if (!e.mk) e.mk = e.id; }); addSlide(dupSlideData(s), i + 1); }
export function deleteSlide(i = S.cur) {
  if (S.deck.slides.length <= 1) return false;
  S.deck.slides.splice(i, 1); S.cur = Math.min(i, S.deck.slides.length - 1); S.sel = []; commit(); emit('slide'); emit('sel'); return true;
}
export function moveSlide(from: number, to: number) {
  if (from === to || to < 0 || to >= S.deck.slides.length) return;
  const [s] = S.deck.slides.splice(from, 1); S.deck.slides.splice(to, 0, s!); S.cur = to; commit(); emit('slide');
}

// ---- storage -----------------------------------------------------------------------
const DB = 'meeslide';
let dbp: Promise<IDBDatabase> | null = null;
const db = () => dbp ??= new Promise((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('decks', { keyPath: 'id' }); r.result.createObjectStore('media'); };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const tx = async <T>(store: string, mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) => { const d = await db(); return new Promise<T>((res, rej) => { const r = f(d.transaction(store, mode).objectStore(store)); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); };

export interface Saved { id: string; title: string; modified: number; deck: Deck }
export const listDecks = async (): Promise<Saved[]> => { try { const all = await tx<Saved[]>('decks', 'readonly', (s) => s.getAll() as IDBRequest<Saved[]>); return all.sort((a, b) => b.modified - a.modified); } catch { return []; } };
async function loadMedia(d: Deck) {
  const ids = new Set<string>(); JSON.stringify(d, (_, v) => { if (typeof v === 'string' && v.startsWith('m:')) ids.add(v.slice(2)); return v; });
  await Promise.all([...ids].map(async (m) => { if (!MEDIA.has(m)) { const v = await tx<string | undefined>('media', 'readonly', (s) => s.get(m) as IDBRequest<string | undefined>); if (v) MEDIA.set(m, v); } }));
}
export const loadDeck = async (id: string): Promise<Deck | null> => {
  try {
    const r = await tx<Saved | undefined>('decks', 'readonly', (s) => s.get(id) as IDBRequest<Saved | undefined>); if (!r) return null;
    await loadMedia(r.deck); return r.deck;
  } catch { return null; }
};
export const deleteSaved = async (id: string) => { try { await tx('decks', 'readwrite', (s) => s.delete(id)); } catch { /* ignore */ } };
const stored = new Set<string>();
/** Keeps the pictures and sounds a deck uses in this browser and returns the deck as text. */
export async function storeMedia(d: Deck) {
  const used = new Set<string>(); const js = JSON.stringify(d, (_, v) => { if (typeof v === 'string' && v.startsWith('m:')) used.add(v.slice(2)); return v; });
  for (const m of used) if (!stored.has(m) && MEDIA.has(m)) { await tx('media', 'readwrite', (s) => s.put(MEDIA.get(m)!, m)); stored.add(m); }
  return js;
}
let chain: Promise<void> = Promise.resolve();
/** One write at a time, so a slow save can never land on top of a newer one. */
const inTurn = (f: () => Promise<void>) => (chain = chain.then(f).catch(() => undefined)); // storage full or blocked: the person still has Save as file
/** Remembers where a deck lives on Google Drive, also when another deck was opened during the upload. */
export const linkDrive = (id: string, drive: DriveLink) => {
  if (S.deck?.id === id) S.deck.drive = drive;
  return inTurn(async () => { const r = await tx<Saved | undefined>('decks', 'readonly', (s) => s.get(id) as IDBRequest<Saved | undefined>); if (r) { r.deck.drive = drive; await tx('decks', 'readwrite', (s) => s.put(r)); } });
};
export const saveNow = () => inTurn(async () => {
  const d = S.deck; if (!d) return; const at = d.modified;
  const js = await storeMedia(d);
  await tx('decks', 'readwrite', (s) => s.put({ id: d.id, title: d.title, modified: d.modified, deck: JSON.parse(js) }));
  if (S.deck.id === d.id && S.deck.modified === at) S.dirty = false;
  S.lastSaved = Date.now(); emit('saved');
});
let st = 0;
function scheduleSave() { clearTimeout(st); st = window.setTimeout(() => void saveNow(), 900); }
addEventListener('pagehide', () => { if (S.dirty) void saveNow(); });
