// Earlier versions of each deck, kept in this browser so a mistake found days later can still be undone.
import { S, on, replaceDeck, storeMedia } from './store';
import { h, toast } from './dom';
import { modal } from './ui';
import { thumb } from './render';
import type { Deck } from './model';

const KEEP = 20, EVERY = 10 * 60_000;
interface Version { n?: number; deck: string; at: number; js: string }
let dbp: Promise<IDBDatabase> | null = null;
const db = () => dbp ??= new Promise((ok, no) => { const r = indexedDB.open('meeslide-versions', 1); r.onupgradeneeded = () => r.result.createObjectStore('v', { keyPath: 'n', autoIncrement: true }).createIndex('deck', 'deck'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const run = async <T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) => { const s = (await db()).transaction('v', mode).objectStore('v'); return new Promise<T>((ok, no) => { const r = f(s); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
const list = async (id: string) => (await run<Version[]>('readonly', (s) => s.index('deck').getAll(id))).sort((a, b) => b.at - a.at);

/** Keeps a deck (the open one as it is now, unless told otherwise) as an earlier version, unless a fresh version exists already. */
export async function keepVersion(force = false, d = S.deck, id = d.id) {
  try {
    const js = await storeMedia(d), all = await list(id);
    if (all[0] && (all[0].js === js || (!force && Date.now() - all[0].at < EVERY))) return;
    await run('readwrite', (s) => s.add({ deck: id, at: Date.now(), js })); for (const v of all.slice(KEEP - 1)) await run('readwrite', (s) => s.delete(v.n!));
  } catch { /* storage full or blocked: editing goes on without versions */ }
}
export const watchVersions = () => on('saved', () => void keepVersion());

const when = (t: number) => new Date(t).toLocaleString(undefined, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export async function versionsDialog() {
  let all: Version[] = []; try { all = await list(S.deck.id); } catch { /* shown as empty */ }
  const back = async (v: Version) => { close(); await keepVersion(true); await replaceDeck(JSON.parse(v.js) as Deck); toast('This version is back. Ctrl+Z returns to the newer one.'); };
  const close = modal('Earlier versions', h('div', h('p.hint', `MeeSlide keeps one every 10 minutes while you work, up to ${KEEP}, on this device.`), h('div.vers', ...all.map((v) => { const d = JSON.parse(v.js) as Deck; return h('div.ver', thumb(d.slides[0]!, d, 128), h('div', h('b', when(v.at)), h('small', `${d.slides.length} ${d.slides.length === 1 ? 'slide' : 'slides'}`)), h('button.btn.sm', { onclick: () => void back(v) }, 'Bring back')); })), all.length ? null : h('p', 'No earlier versions yet. The first one is kept as soon as you change something.')), { wide: true });
}
