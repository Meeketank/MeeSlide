// Automatic saving to Google Drive. While someone is signed in, every deck they edit is saved to their own Drive after a
// short pause, and newer copies from their other devices or collaborators are pulled in. The newest save wins (no merging);
// a Drive copy that gets replaced is kept under Earlier versions. The file lives in the owner's Drive, not on our servers.
import { S, linkDrive, listDecks, loadDeck, on, openDeck, saveNow } from './store';
import { DriveNeedsLink, DriveSignIn, driveHasNewer, openFromDrive, saveToDrive } from './drive';
import { getState, subscribe } from './account/account';
import { needsCloud, type Deck } from './model';
import { keepVersion } from './versions';
import { toast } from './dom';

export type Cloud = 'off' | 'saving' | 'saved' | 'allow' | 'retry';
const waiting = new Map<string, Deck>(), subs = new Set<() => void>();
let running: Promise<void> | null = null, timer = 0, blocked = false, lastErr: unknown = null, took = 0, fails = 0, retryAt = 0, seen = '';
export const onCloud = (f: () => void) => { subs.add(f); };
const tell = () => subs.forEach((f) => f());
const signedIn = () => !!getState().user;
export function cloudState(): Cloud {
  const d = S.deck; if (!d || !signedIn()) return 'off';
  if (waiting.has(d.id) || running) return blocked ? 'allow' : lastErr ? 'retry' : 'saving';
  return d.drive?.saved ? 'saved' : 'off';
}

async function upload() {
  for (const [id, d] of [...waiting]) {
    waiting.delete(id); const t = Date.now();
    try {
      if (d.drive?.id && await driveHasNewer(d)) { await keepVersion(true, await openFromDrive(d.drive.id), id); toast('This deck was also changed somewhere else. That copy is under File, Earlier versions.'); }
      const link = await saveToDrive(d), again = waiting.get(id); if (again) again.drive = link; await linkDrive(id, link); lastErr = null; fails = 0; took = Date.now() - t;
    } catch (e) { if (!waiting.has(id)) waiting.set(id, d); lastErr = e; retryAt = Date.now() + Math.min(600_000, 15_000 * 2 ** fails++); blocked = e instanceof DriveNeedsLink; return; }
  }
}
function push(): Promise<void> {
  clearTimeout(timer); timer = 0;
  if (running) return running;
  if (blocked || !waiting.size || !signedIn()) return Promise.resolve();
  running = upload().finally(() => { running = null; if (waiting.size && !lastErr) soon(); tell(); }); tell();
  return running;
}
/** Waits for a pause in the editing. Decks that take long to upload are sent less often. */
function soon() { clearTimeout(timer); timer = window.setTimeout(() => void push(), Math.max(4000, took * 4)); }
/** Saves a deck to Drive right now. Throws what went wrong, so the person can be told. */
export async function saveCloudNow(d: Deck) {
  if (!signedIn()) throw new DriveSignIn();
  if (running) await running;
  blocked = false; lastErr = null; waiting.set(d.id, S.deck?.id === d.id ? S.deck : d); await push(); if (lastErr) throw lastErr;
}
async function pull() {
  const d = S.deck; if (!d?.drive?.id || running || timer || waiting.size || !signedIn() || document.hidden || (document.activeElement as HTMLElement | null)?.isContentEditable) return;
  try {
    if (!(await driveHasNewer(d))) return;
    const n = await openFromDrive(d.drive.id), cur = S.cur; if (S.deck !== d || waiting.size) return; // edited meanwhile: the next save sorts it out
    n.id = d.id; n.created = d.created; openDeck(n); await saveNow(); S.cur = Math.min(cur, n.slides.length - 1); toast('Updated with the newer copy from Google Drive.');
  } catch { /* offline or not allowed: try again next time */ }
}
export function startSync() {
  on('change', () => {
    const d = S.deck, opened = seen !== d.id; seen = d.id;
    if (S.dirty || (opened && needsCloud(d))) { waiting.set(d.id, d); if (signedIn() && !blocked) soon(); }
    else if (opened) void pull();
    tell();
  });
  let was = false;
  subscribe(() => {
    const now = signedIn(); if (now === was) return; was = now; blocked = false; lastErr = null; tell(); if (!now) { waiting.clear(); return; }
    void (async () => { // edits that did not reach Drive before the last visit ended
      for (const s of await listDecks()) if (s.deck.drive && needsCloud(s.deck) && !waiting.has(s.id) && s.id !== S.deck?.id) { const d = await loadDeck(s.id); if (d) waiting.set(d.id, d); }
      await push(); void pull();
    })();
  });
  addEventListener('online', () => void push()); addEventListener('focus', () => void push());
  document.addEventListener('visibilitychange', () => { if (document.hidden) void push(); });
  setInterval(() => { if (waiting.size) { if (!timer && Date.now() > retryAt) void push(); } else void pull(); }, 15000);
}
