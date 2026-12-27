// Live sync: while a deck is open from Google Drive with sharing turned on, edits are saved after a short pause and
// newer copies from collaborators are pulled in. The newest save wins (no merging), so two people should not type in
// the same box at once. Nothing goes through our servers; the file lives in the owner's Drive.
import { S, on, openDeck } from './store';
import { driveHasNewer, openFromDrive, saveToDrive } from './drive';
import { toast } from './dom';

let timer = 0, poll = 0, saving = false, started = false;
export function startSync() {
  if (started) return; started = true;
  on('change', () => {
    if (!S.deck?.drive?.live) return;
    clearTimeout(timer); timer = window.setTimeout(async () => {
      if (saving || !S.deck.drive?.live) return; saving = true;
      try { if (await driveHasNewer(S.deck.drive.id)) toast('Someone saved a newer copy. Your changes are saved over it.'); await saveToDrive(S.deck); } catch { /* offline or signed out: the next change tries again */ }
      saving = false;
    }, 4000);
  });
  poll = window.setInterval(async () => {
    const id = S.deck?.drive?.id; if (!id || !S.deck.drive?.live || saving || S.dirty && timer) return;
    try {
      if (!(await driveHasNewer(id))) return;
      const d = await openFromDrive(id), cur = S.cur; d.drive = { id, live: true }; openDeck(d); S.cur = Math.min(cur, d.slides.length - 1); toast('Updated with a collaborator\u2019s changes.');
    } catch { /* ignore, try again next time */ }
  }, 15000);
  void poll;
}
