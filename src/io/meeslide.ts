// The .meeslide file: a zip with deck.json and the pictures, sealed so other programs cannot read it. Older unsealed zips still open.
import JSZip from 'jszip';
import type { Deck } from '../model';
import { MEDIA, uid } from '../model';
import { sealBlob, unsealBuf } from '../meeseal';

const EXT: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg', 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/webm': 'weba', 'audio/wav': 'wav', 'audio/ogg': 'ogg' };
const dataToBytes = (d: string) => { const m = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(d); if (!m) return null; const bin = m[2] ? atob(m[3]!) : decodeURIComponent(m[3]!); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return { mime: m[1] ?? 'application/octet-stream', bytes: u }; };
const bytesToData = (b: Uint8Array, mime: string) => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return `data:${mime};base64,${btoa(s)}`; };

export async function exportMeeSlide(deck: Deck): Promise<Blob> {
  const zip = new JSZip(); const used = new Set<string>();
  const js = JSON.stringify(deck, (_, v) => { if (typeof v === 'string' && v.startsWith('m:')) used.add(v.slice(2)); return v; });
  zip.file('deck.json', js); zip.file('mimetype', 'application/x-meeslide');
  const index: Record<string, string> = {};
  for (const id of used) { const d = MEDIA.get(id); const p = d ? dataToBytes(d) : null; if (!p) continue; const name = `media/${id}.${EXT[p.mime] ?? 'bin'}`; zip.file(name, p.bytes); index[id] = p.mime; }
  zip.file('media.json', JSON.stringify(index));
  return sealBlob(await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } }), 'application/x-meeslide');
}
export async function importMeeSlide(buf: ArrayBuffer): Promise<Deck> {
  const zip = await JSZip.loadAsync(await unsealBuf(buf));
  const f = zip.file('deck.json'); if (!f) throw new Error('This is not a MeeSlide file (deck.json is missing).');
  const deck = JSON.parse(await f.async('string')) as Deck;
  if (deck.v !== 1 || !Array.isArray(deck.slides)) throw new Error('This MeeSlide file looks damaged.');
  const idx = JSON.parse((await zip.file('media.json')?.async('string')) ?? '{}') as Record<string, string>;
  for (const [id, mime] of Object.entries(idx)) { const m = zip.file(new RegExp(`^media/${id}\\.`))[0]; if (m) MEDIA.set(id, bytesToData(await m.async('uint8array'), mime)); }
  deck.id = uid('d'); deck.drive = null; deck.modified = Date.now();
  return deck;
}
/** Replaces "m:" picture references with the pictures themselves (for the web page export). */
export function inlineMedia(deck: Deck): Deck {
  return JSON.parse(JSON.stringify(deck), (_, v) => (typeof v === 'string' && v.startsWith('m:') ? MEDIA.get(v.slice(2)) ?? '' : v));
}
