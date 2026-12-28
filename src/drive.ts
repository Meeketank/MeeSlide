// Google Drive for MeeSlide. Files are saved as "<title>.meeslide" with a private tag (appProperties app=meeslide),
// and MeeSlide only ever lists files that carry that tag. Drive access is the narrow drive.file permission shared by
// MeeBuilds, so MeeSlide can only touch files that MeeBuilds Applications created, never the rest of your Drive.
import { MEEFORMS_API, getState, idToken } from './account/account';
import { exportMeeSlide, importMeeSlide } from './io/meeslide';
import type { Deck, DriveLink } from './model';
import { cloudIsNewer } from './model';

const API = 'https://www.googleapis.com/drive/v3', UP = 'https://www.googleapis.com/upload/drive/v3';
const MIME = 'application/x-meeslide';
export class DriveNeedsLink extends Error { constructor(public url: string) { super('Drive needs to be allowed once.'); } }
export class DriveSignIn extends Error { constructor() { super('Sign in to MeeBuilds first.'); } }

let tok: { t: string; exp: number } | null = null;
async function post(path: string, body: unknown) {
  const r = await fetch(`${MEEFORMS_API}/api/meegroup/${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), credentials: 'omit' });
  return { ok: r.ok, status: r.status, j: (await r.json().catch(() => ({}))) as { token?: string; expiresIn?: number; needsLink?: boolean; url?: string; error?: string } };
}
async function token(force = false): Promise<string> {
  if (!force && tok && tok.exp > Date.now() + 60_000) return tok.t;
  if (!getState().user) throw new DriveSignIn();
  const id = await idToken(); if (!id) throw new DriveSignIn();
  let r; try { r = await post('drive-token', { idToken: id }); } catch { throw new Error("Couldn't reach MeeBuilds. Check your connection."); }
  if (r.ok && r.j.token) { tok = { t: r.j.token, exp: Date.now() + Math.min(r.j.expiresIn ?? 3000, 3000) * 1000 }; return tok.t; }
  if (r.status === 409 || r.j.needsLink) {
    const ret = location.href.replace(/([?&])drive=[a-z]+&?/, '$1').replace(/[?&]$/, '');
    const l = await post('drive-link', { idToken: id, ret }).catch(() => null);
    if (l?.ok && l.j.url && /^https:\/\//i.test(l.j.url)) throw new DriveNeedsLink(l.j.url);
  }
  throw new Error(r.j.error || `MeeBuilds could not reach Google Drive (error ${r.status}).`);
}
async function call(url: string, init: RequestInit = {}, retry = true): Promise<Response> {
  const t = await token();
  const r = await fetch(url, { ...init, headers: { ...(init.headers as Record<string, string>), Authorization: `Bearer ${t}` } });
  if (r.status === 401 && retry) { tok = null; await token(true); return call(url, init, false); }
  if (!r.ok) { const j = await r.json().catch(() => ({})) as { error?: { message?: string } }; throw new Error(j.error?.message || `Google Drive said no (error ${r.status}).`); }
  return r;
}
export const driveCall = (url: string, init: RequestInit = {}) => call(url, init);
export interface DriveFile { id: string; name: string; modifiedTime: string; size?: string }
export async function listDrive(): Promise<DriveFile[]> {
  const q = encodeURIComponent("appProperties has { key='app' and value='meeslide' } and trashed=false");
  const r = await call(`${API}/files?q=${q}&fields=files(id,name,modifiedTime,size)&orderBy=modifiedTime%20desc&pageSize=100&spaces=drive`);
  return ((await r.json()) as { files: DriveFile[] }).files;
}
/** Writes the deck to its own Drive file, making one the first time, and returns where it is. */
export async function saveToDrive(deck: Deck): Promise<DriveLink> {
  const saved = deck.modified;
  const blob = await exportMeeSlide(deck); const name = `${deck.title.replace(/[\\/:*?"<>|]+/g, '').trim() || 'Untitled deck'}.meeslide`;
  const meta = { name, mimeType: MIME, appProperties: { app: 'meeslide', deck: deck.id }, description: 'A MeeSlide presentation. Open it at meeslide.meeket.in.' };
  const b = '----meeslide' + Math.random().toString(36).slice(2);
  const body = new Blob([`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(deck.drive?.id ? { name: meta.name, appProperties: meta.appProperties } : meta)}\r\n--${b}\r\nContent-Type: ${MIME}\r\n\r\n`, blob, `\r\n--${b}--`]);
  const headers = { 'Content-Type': `multipart/related; boundary=${b}` };
  const send = (id?: string) => call(id ? `${UP}/files/${id}?uploadType=multipart&fields=id,modifiedTime` : `${UP}/files?uploadType=multipart&fields=id,modifiedTime`, { method: id ? 'PATCH' : 'POST', headers, body });
  let r: Response;
  try { r = await send(deck.drive?.id); } catch (e) { if (deck.drive?.id && gone(e)) { deck.drive = null; r = await send(); } else throw e; }
  const j = (await r.json()) as { id: string; modifiedTime?: string }; void savePreview(j.id, deck);
  return deck.drive = { id: j.id, at: j.modifiedTime, saved };
}
const gone = (e: unknown) => /not found|404/i.test((e as Error).message);
export async function openFromDrive(id: string): Promise<Deck> {
  const m = await (await call(`${API}/files/${id}?fields=modifiedTime`)).json() as { modifiedTime?: string };
  const r = await call(`${API}/files/${id}?alt=media`); const d = await importMeeSlide(await r.arrayBuffer()); d.drive = { id, at: m.modifiedTime, saved: d.modified }; return d;
}
/** True when a newer copy was saved elsewhere since this deck was last saved or opened here. */
export async function driveHasNewer(d: Deck): Promise<boolean> {
  try { const m = await (await call(`${API}/files/${d.drive!.id}?fields=modifiedTime`)).json() as { modifiedTime?: string }; return !!m.modifiedTime && cloudIsNewer(d, m.modifiedTime); }
  catch (e) { if (gone(e)) return false; throw e; }
}
/** Shares the file with a person by email. They get an email from Google. */
export async function shareDrive(id: string, email: string, role: 'writer' | 'reader') {
  await call(`${API}/files/${id}/permissions?sendNotificationEmail=true`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'user', role, emailAddress: email }) });
}
export async function deleteFromDrive(id: string) { await call(`${API}/files/${id}`, { method: 'DELETE' }); }

/** A PNG of the first slide kept in Drive (kind=preview, src=<deck file id>) so MeeDoc and the other MeeBuilds Applications can insert it
 *  and send "Edit" back to MeeSlide. Replaced on every save. Best effort: the deck itself is already saved. */
let lastPreview = 0;
async function savePreview(src: string, deck: Deck): Promise<void> {
  if (Date.now() - lastPreview < 60_000) return; lastPreview = Date.now(); // autosave runs often; one picture a minute is plenty
  try {
    const { exportPngs } = await import('./io/misc'), png = (await exportPngs(deck, 'current', 0)).blob;
    const q = encodeURIComponent(`appProperties has { key='app' and value='meeslide' } and appProperties has { key='kind' and value='preview' } and appProperties has { key='src' and value='${src.replace(/[^\w-]/g, '')}' } and trashed=false`);
    const old = ((await (await call(`${API}/files?q=${q}&fields=files(id)`)).json()).files?.[0]?.id) as string | undefined;
    const md = JSON.stringify({ name: `${deck.title || 'Deck'}.png`, appProperties: { app: 'meeslide', kind: 'preview', src } }), b = '----mp' + Math.random().toString(36).slice(2);
    const form = new Blob([`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${md}\r\n--${b}\r\nContent-Type: image/png\r\n\r\n`, png, `\r\n--${b}--`]);
    await call(`${UP}/files${old ? '/' + old : ''}?uploadType=multipart&fields=id`, { method: old ? 'PATCH' : 'POST', headers: { 'Content-Type': `multipart/related; boundary=${b}` }, body: form });
  } catch { /* retried on the next save */ }
}
