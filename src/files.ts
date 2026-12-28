// Opening, importing, exporting and saving to Google Drive, with progress and plain-English errors.
import { h, ic, toast } from './dom';
import { S, openDeck, commit, saveNow } from './store';
import { modal } from './ui';
import { exportMeeSlide, importMeeSlide } from './io/meeslide';
import { exportPptx } from './io/pptx-export';
import { importPptx } from './io/pptx-import';
import { exportHandout, exportPdf } from './io/pdf';
import { exportVideo, videoMs } from './io/video';
import { mmss } from './media';
import { deckFromCsv, deckFromImages, deckFromPdf, deckFromText, exportHtml, exportMarkdown, exportPngs, exportText } from './io/misc';
import { DriveNeedsLink, DriveSignIn, deleteFromDrive, listDrive, openFromDrive } from './drive';
import { cloudState, saveCloudNow } from './sync';
import { getState } from './account/account';
import { openSignIn } from './account/ui';
import type { Deck } from './model';

export function download(blob: Blob, name: string) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
const safe = (t: string) => t.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'presentation';

/** A small progress dialog around a long task. */
export async function busy<T>(label: string, run: (set: (txt: string) => void) => Promise<T>): Promise<T | undefined> {
  const txt = h('p', label), close = modal(label, h('div.busy', h('div.spin'), txt), { onClose: () => undefined });
  try { return await run((t) => { txt.textContent = t; }); }
  catch (e) { toast((e as Error).message || 'Something went wrong.', 'err'); return undefined; }
  finally { close(); }
}

type Picker = (o: object) => Promise<{ name: string; createWritable(): Promise<{ write(b: Blob): Promise<void>; close(): Promise<void> }> }>;
/** Saves the deck as a .meeslide file. Browsers that can ask let you choose the folder and the name; the others use Downloads. */
export async function saveDeckFile() {
  const name = `${safe(S.deck.title)}.meeslide`, pick = (window as unknown as { showSaveFilePicker?: Picker }).showSaveFilePicker;
  try {
    if (pick) { const f = await pick({ suggestedName: name, types: [{ description: 'MeeSlide presentation', accept: { 'application/x-meeslide': ['.meeslide'] } }] }), w = await f.createWritable(); await w.write(await exportMeeSlide(S.deck)); await w.close(); toast(`Saved as ${f.name}.`); return; }
  } catch (e) { if ((e as Error).name === 'AbortError') return; /* the folder refused: fall back to a download */ }
  download(await exportMeeSlide(S.deck), name); toast('Saved to your downloads. It opens in MeeSlide on any device.');
}
/** The Save button and Ctrl+S: what is saved already, and where else the deck can go. */
export function saveDialog() {
  const card = (icon: string, title: string, sub: string, f: () => void) => h('button.stc', { onclick: () => { close(); f(); } }, ic(icon, 22), h('b', title), h('small', sub));
  void saveNow(); const user = !!getState().user, st = cloudState();
  const now = !user ? 'This deck is saved in this browser as you work. Sign in and it saves itself to your Google Drive too.'
    : st === 'saved' ? 'All changes are saved to your Google Drive and in this browser.' : st === 'allow' ? 'Google Drive needs your permission once. Until then your work is saved in this browser.'
    : st === 'retry' ? 'Google Drive could not be reached. Your work is safe in this browser and MeeSlide keeps trying.' : 'You are signed in, so changes save themselves to your Google Drive and in this browser.';
  const close = modal('Save', h('div', h('p', now), h('div.stgrid',
    card('cloud', user ? 'Google Drive' : 'Sign in and save to Google Drive', user ? 'Save there right now' : 'Then every change saves itself', () => void saveToDriveUi()),
    card('download', 'This device', 'showSaveFilePicker' in window ? 'Choose the folder and the name' : 'A MeeSlide file you can open and edit again', () => void saveDeckFile()),
    card('film', 'PowerPoint', 'A .pptx file for PowerPoint or Google Slides', () => void exportAs('pptx')),
    card('file', 'PDF', 'For printing or sending', () => void exportAs('pdf')))), { wide: true });
}

export type ExportKind = 'video' | 'notes' | `handout${2 | 4 | 6 | 9}` | 'pptx' | 'pdf' | 'png' | 'pngs' | 'html' | 'md' | 'txt';
/** Videos are made in real time, so this one asks first and can be stopped. */
function videoDialog() {
  const d = S.deck, base = safe(d.title), ctl = new AbortController(), txt = h('p', `The video will be ${mmss(videoMs(d))} long and takes about as long to make. Recorded voice and timings are used. Slides without them stay for 5 seconds or more.`);
  const go = h('button.btn.pri', { onclick: async () => { go.remove(); try { const v = await exportVideo(d, (t) => { txt.textContent = t; }, ctl.signal); download(v.blob, `${base}.${v.ext}`); toast('Your video is ready.'); close(); } catch (e) { if (!ctl.signal.aborted) { toast((e as Error).message, 'err'); close(); } } } }, 'Make the video');
  const close = modal('Save as video', h('div', txt, h('p.hint', 'Animations become soft fades. For every animation as it is, save a web page.'), h('div.btns', h('button.btn', { onclick: () => close() }, 'Cancel'), go)), { onClose: () => ctl.abort() });
}
export async function exportAs(kind: ExportKind) {
  if (kind === 'video') { videoDialog(); return; }
  const d = S.deck, base = safe(d.title);
  await busy('Preparing your download…', async (say) => {
    if (kind === 'pptx') { const b = await exportPptx(d, (i) => say(`Slide ${i} of ${d.slides.length}…`)); download(b, `${base}.pptx`); toast('PowerPoint file ready. Animations and transitions are included.'); }
    else if (kind === 'pdf') { const b = await exportPdf(d, (i) => say(`Drawing slide ${i}…`)); download(b, `${base}.pdf`); }
    else if (kind === 'notes' || kind.startsWith('handout')) { const n = kind === 'notes' ? 0 : (Number(kind.slice(7)) as 2 | 4 | 6 | 9); download(await exportHandout(d, n, (i) => say(`Drawing slide ${i}…`)), `${base}-${n ? 'handout' : 'notes'}.pdf`); }
    else if (kind === 'png' || kind === 'pngs') { const r = await exportPngs(d, kind === 'png' ? 'current' : 'all', S.cur, (i) => say(`Drawing slide ${i}…`)); download(r.blob, r.name); }
    else if (kind === 'html') { download(await exportHtml(d), `${base}.html`); toast('One file. Open it in any browser to present.'); }
    else if (kind === 'md') download(new Blob([exportMarkdown(d)], { type: 'text/markdown' }), `${base}.md`);
    else download(new Blob([exportText(d)], { type: 'text/plain' }), `${base}.txt`);
  });
}

const warnDialog = (warnings: string[]) => { if (warnings.length) modal('Brought over, with notes', h('div', h('p', 'Your slides are open. A few things need a look:'), h('ul', ...warnings.map((w) => h('li', w))))); };

export async function openFile(f: File, into?: 'new' | 'add'): Promise<void> {
  const n = f.name.toLowerCase();
  if (!f.size) { toast('That file is empty. Pick the original file and try again.', 'err'); return; }
  if (f.size > 120 * 1024 * 1024) { toast('That file is over 120 MB, too large to open safely in the browser. Compress pictures or split the deck, then try again.', 'err'); return; }
  const buf = () => f.arrayBuffer();
  await busy(`Opening ${f.name}…`, async (say) => {
    let d: Deck | undefined; let warnings: string[] = [];
    if (n.endsWith('.meeslide')) d = await importMeeSlide(await buf());
    else if (n.endsWith('.pptx') || n.endsWith('.ppsx') || n.endsWith('.potx')) { try { const r = await importPptx(await buf(), f.name); d = r.deck; warnings = r.warnings; } catch { throw new Error('That PowerPoint file could not be read — it may be corrupt, password-protected, or an old .ppt renamed to .pptx. Open it in PowerPoint or Google Slides, save a fresh .pptx copy, and try again.'); } }
    else if (n.endsWith('.ppt')) throw new Error('Old .ppt files are not supported. In PowerPoint or Google Slides choose Save As or Download as .pptx, then open that.');
    else if (n.endsWith('.odp')) throw new Error('LibreOffice .odp files cannot be read directly. In LibreOffice choose File, Save As, PowerPoint (.pptx), then open that.');
    else if (n.endsWith('.gslides')) throw new Error('That is a Google Slides shortcut, not the deck itself. In Google Slides choose File, Download, Microsoft PowerPoint (.pptx), then open that file here.');
    else if (n.endsWith('.key')) throw new Error('Keynote files cannot be read directly. In Keynote choose File, Export To, PowerPoint, then open the .pptx.');
    else if (n.endsWith('.pdf')) { try { d = await deckFromPdf(await buf(), f.name, (i, t) => say(`Reading page ${i} of ${t}…`)); } catch { throw new Error('That PDF could not be read — it may be corrupt or password-protected. Remove the password or re-export it, then try again.'); } }
    else if (/\.(csv|tsv)$/.test(n)) d = deckFromCsv(await f.text(), f.name);
    else if (/\.(md|markdown|txt)$/.test(n)) d = deckFromText(await f.text(), f.name);
    else if (/\.json$/.test(n)) { const j = JSON.parse(await f.text()) as Deck; if (j.v !== 1 || !Array.isArray(j.slides)) throw new Error('That JSON is not a MeeSlide deck.'); d = j; }
    else if (f.type.startsWith('image/')) d = await deckFromImages([f]);
    else throw new Error('MeeSlide opens .meeslide, .pptx, .pdf, .md, .txt, .csv and pictures.');
    if (into === 'add' && S.deck && d) { S.deck.slides.push(...d.slides); S.cur = S.deck.slides.length - d.slides.length; commit(); toast(`${d.slides.length} slides added.`); }
    else if (d) { openDeck(d); void saveNow(); }
    warnDialog(warnings);
  });
}
export function pickFiles(accept: string, multiple = false): Promise<File[]> {
  return new Promise((res) => { const i = h('input', { type: 'file', accept, multiple, hidden: true }); i.onchange = () => res([...(i.files ?? [])]); i.addEventListener('cancel', () => res([])); document.body.append(i); i.click(); setTimeout(() => i.remove(), 60_000); });
}
export async function openAnyFile() { const fs = await pickFiles('.meeslide,.pptx,.ppsx,.potx,.pdf,.csv,.tsv,.md,.markdown,.txt,.json,image/*', true); if (!fs.length) return; if (fs.length > 1 && fs.every((f) => f.type.startsWith('image/'))) { await busy('Making slides from pictures…', async () => { openDeck(await deckFromImages(fs)); }); return; } await openFile(fs[0]!); }

export function importDialog() {
  const card = (icon: string, title: string, sub: string, f: () => void) => h('button.stc', { onclick: () => { close(); f(); } }, ic(icon, 22), h('b', title), h('small', sub));
  const close = modal('Import', h('div.stgrid',
    card('film', 'PowerPoint (.pptx)', 'Keeps text, shapes, pictures, tables, notes, transitions and main animations', async () => { const f = await pickFiles('.pptx,.ppsx,.potx'); if (f[0]) await openFile(f[0], S.deck ? 'add' : 'new'); }),
    card('cloud', 'Google Slides', 'In Slides: File, Download, Microsoft PowerPoint (.pptx). Then pick the file here.', async () => { const f = await pickFiles('.pptx'); if (f[0]) await openFile(f[0], S.deck ? 'add' : 'new'); }),
    card('file', 'PDF', 'Each page becomes a slide picture (exact look)', async () => { const f = await pickFiles('.pdf'); if (f[0]) await openFile(f[0], S.deck ? 'add' : 'new'); }),
    card('image', 'Pictures', 'One slide per picture, a quick photo dump', async () => { const f = await pickFiles('image/*', true); if (f.length) await busy('Making slides…', async () => { const d = await deckFromImages(f, S.deck ? { w: S.deck.w, h: S.deck.h } : undefined); if (S.deck) { S.deck.slides.push(...d.slides); S.cur = S.deck.slides.length - d.slides.length; commit(); } else openDeck(d); }); }),
    card('note', 'Outline or Markdown', 'Headings become slides, lists become points', async () => { const f = await pickFiles('.md,.txt,.markdown'); if (f[0]) await openFile(f[0], S.deck ? 'add' : 'new'); }),
    card('table', 'Spreadsheet (CSV)', 'A chart slide and a table slide from your data', async () => { const f = await pickFiles('.csv,.tsv'); if (f[0]) await openFile(f[0], S.deck ? 'add' : 'new'); }),
    card('note', 'A MeeDoc from your Drive', 'Headings of a document you wrote in MeeDoc become slides', () => void import('./meelink').then((m) => m.docsDialog())),
    card('cloud', 'Google Drive', 'Open a .meeslide you saved from MeeSlide', () => void openFromDriveUi()),
    card('file', 'MeeSlide file', 'A .meeslide or .json made by MeeSlide', async () => { const f = await pickFiles('.meeslide,.json'); if (f[0]) await openFile(f[0]); })), { wide: true });
}

// ---- Google Drive ------------------------------------------------------------------------------
function driveFail(e: unknown) {
  if (e instanceof DriveNeedsLink) { modal('Allow Google Drive once', h('div', h('p', 'MeeSlide saves to your own Google Drive using the same one-time permission as the other MeeBuilds Applications. It can only see files that MeeBuilds Applications created, never the rest of your Drive.'), h('button.btn.pri.big', { onclick: async () => { await saveNow(); if (S.deck) sessionStorage.setItem('meeslide.back', S.deck.id); location.assign(e.url); } }, 'Allow Google Drive'))); return; }
  if (e instanceof DriveSignIn) { toast('Sign in to MeeBuilds to use Google Drive.', 'err'); openSignIn(); return; }
  toast((e as Error).message, 'err');
}
export async function saveToDriveUi() {
  if (!getState().user) { toast('Sign in to MeeBuilds to save to Google Drive.', 'err'); openSignIn(); return; }
  await busy('Saving to Google Drive…', async () => { try { await saveNow(); await saveCloudNow(S.deck); toast('Saved to your Google Drive as ' + S.deck.title + '.meeslide'); } catch (e) { driveFail(e); } });
}
export async function openFromDriveUi() {
  if (!getState().user) { toast('Sign in to MeeBuilds to use Google Drive.', 'err'); openSignIn(); return; }
  let files; try { files = await busy('Looking in your Drive…', () => listDrive()); } catch (e) { driveFail(e); return; }
  if (!files) return;
  const list = h('div.dlist', ...(files.length ? files : []).map((f) => h('div.drow', h('button.dopen', { onclick: async () => { close(); await busy('Opening from Drive…', async () => { try { openDeck(await openFromDrive(f.id)); } catch (e) { driveFail(e); } }); } }, ic('file', 18), h('b', f.name.replace(/\.meeslide$/, '')), h('small', new Date(f.modifiedTime).toLocaleString())),
    h('button.ib', { title: 'Delete from Drive', 'aria-label': 'Delete from Drive', onclick: async (ev: Event) => { if (!confirm(`Delete ${f.name} from your Google Drive?`)) return; try { await deleteFromDrive(f.id); (ev.currentTarget as HTMLElement).closest('.drow')?.remove(); } catch (e) { driveFail(e); } } }, ic('trash', 16)))));
  if (!files.length) list.append(h('p.hint', 'Nothing saved yet. Use File, Save to Google Drive.'));
  const close = modal('Your MeeSlide files on Google Drive', list);
}

export async function shareUi() {
  const { shareDrive } = await import('./drive');
  if (!S.deck.drive?.id) { await saveToDriveUi(); if (!S.deck.drive?.id) return; }
  const id = S.deck.drive.id, email = h('input', { type: 'email', placeholder: 'friend@gmail.com', 'aria-label': 'Their Google email' });
  const role = h('select', { 'aria-label': 'Access' }, h('option', { value: 'writer' }, 'Can edit'), h('option', { value: 'reader' }, 'Can view'));
  const link = `${location.origin}/?open=${id}`;
  modal('Share this deck', h('div.fr', h('p', 'Google emails them an invite. The deck stays in your Google Drive.'), h('div.row2', email, role),
    h('button.btn.pri', { onclick: async () => { const v = email.value.trim(); if (!/^\S+@\S+\.\S+$/.test(v)) { toast('Type a full email address.', 'err'); return; } try { await shareDrive(id, v, role.value as 'writer'); toast(`Shared with ${v}`); email.value = ''; } catch (e) { driveFail(e); } } }, 'Share'),
    h('p.hint', 'Changes save as you type, and changes from others come in within about 15 seconds.'),
    h('p.hint', 'Link for people you shared with: '), h('input.wide', { readOnly: true, value: link, onclick: (e: Event) => (e.target as HTMLInputElement).select() }),
    h('p.hint', 'The newest save wins, so avoid editing the same box at the same time.')));
}
