// The shared MeeBuilds environment: pictures made in other MeeBuilds Applications (MeePic, MeeDraw ...) show up here, and
// "Edit" on one opens the project in its own app. Each app keeps a PNG preview next to its Drive project (appProperties
// kind=preview, app=<id>, src=<project file id>); nothing is stored in Firebase. Needs Drive allowed once (drive.file, shared).
import { h, toast } from './dom';
import { modal } from './ui';
import { driveCall } from './drive';
import { addElement, readImage } from './actions';
import { newEl, type El } from './model';
import { S, commit, openDeck } from './store';
import { deckFromText } from './io/misc';
import { MEE_APPS } from './apps';

export interface Asset { id: string; name: string; app: string; src: string; at: string }
export const meeAppName = (id: string) => MEE_APPS.find((a) => a.id === id)?.name ?? id;
export const sourceUrl = (app: string, src: string) => `${MEE_APPS.find((a) => a.id === app)?.url ?? 'https://meebuilds.meeket.in'}/?open=${encodeURIComponent(src)}`;
const API = 'https://www.googleapis.com/drive/v3';
const PREVIEW = "appProperties has { key='kind' and value='preview' }";

export async function listAssets(): Promise<Asset[]> {
  const q = encodeURIComponent(`${PREVIEW} and trashed=false`);
  const j = await (await driveCall(`${API}/files?q=${q}&orderBy=modifiedTime desc&pageSize=100&fields=files(id,name,modifiedTime,appProperties)`)).json() as { files: { id: string; name: string; modifiedTime: string; appProperties?: Record<string, string> }[] };
  return j.files.filter((f) => f.appProperties?.app && f.appProperties.src && f.appProperties.app !== 'meeslide').map((f) => ({ id: f.id, name: f.name.replace(/\.png$/i, ''), app: f.appProperties!.app!, src: f.appProperties!.src!, at: f.modifiedTime }));
}
const blobOf = async (id: string) => (await driveCall(`${API}/files/${id}?alt=media`)).blob();
async function latest(app: string, src: string): Promise<Asset | null> {
  const q = encodeURIComponent(`${PREVIEW} and appProperties has { key='app' and value='${app.replace(/[^\w]/g, '')}' } and appProperties has { key='src' and value='${src.replace(/[^\w-]/g, '')}' } and trashed=false`);
  const j = await (await driveCall(`${API}/files?q=${q}&orderBy=modifiedTime desc&pageSize=1&fields=files(id,name,modifiedTime,appProperties)`)).json() as { files: { id: string; name: string; modifiedTime: string }[] };
  const f = j.files[0]; return f ? { id: f.id, name: f.name, app, src, at: f.modifiedTime } : null;
}

async function insert(a: Asset) {
  const r = await readImage(await blobOf(a.id)), k = Math.min(1, (S.deck.w * 0.6) / r.w, (S.deck.h * 0.7) / r.h);
  addElement(newEl('image', { src: r.src, w: Math.round(r.w * k), h: Math.round(r.h * k), fit: 'contain', name: a.name, alt: a.name, mee: { app: a.app, src: a.src, at: a.at } }));
}
/** Insert, From MeeBuilds: everything the other applications saved to this person's Drive. */
export function meeAssets() {
  const grid = h('div.mlgrid', h('p.note', 'Looking in your Google Drive…')), chips = h('div.mlchips');
  let all: Asset[] = [], pick = '';
  const close = modal('From your MeeBuilds Applications', h('div', h('p.note', 'Pictures and diagrams you made in MeePic, MeeDraw and the other applications. Click one to add it. Right-click it later to edit it in the app that made it.'), chips, grid), { wide: true });
  const paint = () => {
    chips.replaceChildren(...[['', 'All'], ...[...new Set(all.map((a) => a.app))].map((id) => [id, meeAppName(id)] as const)].map(([id, n]) => h('button.chip' + (pick === id ? '.on' : ''), { type: 'button', onclick: () => { pick = id!; paint(); } }, n)));
    const list = all.filter((a) => !pick || a.app === pick);
    grid.replaceChildren(...(list.length ? list.map((a) => {
      const img = h('img', { alt: a.name, loading: 'lazy' }) as HTMLImageElement;
      blobOf(a.id).then((b) => { img.src = URL.createObjectURL(b); }).catch(() => undefined);
      return h('button.mlcard', { type: 'button', onclick: async () => { close(); try { await insert(a); toast(`Added ${a.name} from ${meeAppName(a.app)}.`); } catch (e) { toast((e as Error).message, 'err'); } } }, h('div.mlimg', img), h('b', a.name), h('small', meeAppName(a.app)));
    }) : [h('p.note', 'Nothing here yet. Save a picture to Google Drive in MeePic, or a diagram in MeeDraw, and it appears here by itself.')]));
  };
  listAssets().then((l) => { all = l; paint(); }).catch((e: Error) => { grid.replaceChildren(h('p.note', /link|allow|sign/i.test(e.message) ? 'Sign in and allow Google Drive once (File, Save to Google Drive) to see your pictures here.' : e.message)); });
}

/** Replaces a linked picture with the newest preview from its app. Returns true when it changed. */
export async function refreshLinked(el: El, quiet = false): Promise<boolean> {
  if (!el.mee) return false;
  try {
    const a = await latest(el.mee.app, el.mee.src); if (!a || a.at <= el.mee.at) { if (!quiet) toast('Already the newest version.'); return false; }
    const r = await readImage(await blobOf(a.id)); el.src = r.src; el.mee = { ...el.mee, at: a.at }; commit(); toast(`Updated from ${meeAppName(el.mee.app)}.`); return true;
  } catch (e) { if (!quiet) toast((e as Error).message, 'err'); return false; }
}
/** When the person comes back from editing in the other application, bring every linked picture up to date. */
export function watchLinked() {
  let last = 0;
  const go = async () => { if (document.hidden || Date.now() - last < 8000 || !S.deck) return; last = Date.now(); for (const s of S.deck.slides) for (const e of s.els) if (e.mee) await refreshLinked(e, true); };
  addEventListener('focus', () => void go()); document.addEventListener('visibilitychange', () => void go());
}

// ---- MeeDoc to MeeSlide: the headings of a document become slides -------------------------------------------------------
/** Headings become slides and paragraphs and list items become points. */
export function outlineFromHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html'), out: string[] = []; let any = false;
  for (const e of Array.from(doc.body.querySelectorAll('h1,h2,h3,p,li'))) {
    const t = (e.textContent ?? '').replace(/\s+/g, ' ').trim(); if (!t) continue;
    if (/^H[1-3]$/.test(e.tagName)) { out.push(`# ${t.slice(0, 90)}`); any = true; } else if (any || out.length) out.push(`- ${t.length > 160 ? t.slice(0, 157) + '...' : t}`); else out.push(`# ${t.slice(0, 90)}`);
  }
  return out.slice(0, 400).join('\n');
}
export function docsDialog() {
  const list = h('div.mlgrid', h('p.note', 'Looking in your Google Drive…'));
  const close = modal('Make slides from a MeeDoc', h('div', h('p.note', 'Pick a document you wrote in MeeDoc. Each heading becomes a slide and the lines under it become its points.'), list), { wide: true });
  (async () => {
    const q = encodeURIComponent("appProperties has { key='app' and value='meedoc' } and not appProperties has { key='kind' and value='preview' } and trashed=false");
    const j = await (await driveCall(`${API}/files?q=${q}&orderBy=modifiedTime desc&pageSize=60&fields=files(id,name,modifiedTime)`)).json() as { files: { id: string; name: string; modifiedTime: string }[] };
    list.replaceChildren(...(j.files.length ? j.files.map((f) => h('button.mlcard', { type: 'button', onclick: async () => {
      close();
      try {
        const doc = JSON.parse(await (await driveCall(`${API}/files/${f.id}?alt=media`)).text()) as { title?: string; html?: string };
        const text = outlineFromHtml(String(doc.html ?? '')); if (!text) throw new Error('That document is empty.');
        openDeck(deckFromText(text, (doc.title || f.name).replace(/\.meedoc$/i, '')));
        toast('Made slides from ' + (doc.title || f.name) + '.');
      } catch (e) { toast((e as Error).message, 'err'); }
    } }, h('b', f.name.replace(/\.meedoc$/i, '')), h('small', new Date(f.modifiedTime).toLocaleDateString()))) : [h('p.note', 'No MeeDoc documents in your Drive yet. In MeeDoc, turn on Save to Drive first.')]));
  })().catch((e: Error) => list.replaceChildren(h('p.note', e.message)));
}
