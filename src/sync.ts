// Automatic sync: once a deck is saved to Google Drive, edits are saved after a short pause and
// newer copies from collaborators are pulled in. The newest save wins (no merging), so two people should not type in
// the same box at once. Nothing goes through our servers; the file lives in the owner's Drive.
import { S, on, openDeck } from './store';
import { driveHasNewer, openFromDrive, saveToDrive } from './drive';
import { toast } from './dom';

let timer = 0, poll = 0, saving = false, started = false, pending = false;
const linked = () => !!S.deck?.drive?.id;
async function push() {
  if (saving || !pending || !linked()) return; saving = true;
  try { if (await driveHasNewer(S.deck.drive!.id)) toast('Someone saved a newer copy. Your changes are saved over it.'); await saveToDrive(S.deck); pending = false; } catch { /* offline, signed out or token trouble: the next tick tries again, forever */ }
  saving = false;
}
export function startSync() {
  if (started) return; started = true;
  on('change', () => {
    if (!linked()) return; pending = true;
    clearTimeout(timer); timer = window.setTimeout(() => { timer = 0; void push(); }, 4000);
  });
  addEventListener('online', () => void push()); addEventListener('focus', () => void push());
  poll = window.setInterval(async () => {
    const id = S.deck?.drive?.id; if (!id || saving || document.hidden) return;
    if (pending) return void push();
    if (timer) return;
    try {
      if (!(await driveHasNewer(id))) return;
      const d = await openFromDrive(id), cur = S.cur; d.drive = { ...S.deck.drive!, id }; openDeck(d); S.cur = Math.min(cur, d.slides.length - 1); toast('Updated with a collaborator\u2019s changes.');
    } catch { /* ignore, try again next time */ }
  }, 15000);
  void poll;
}
