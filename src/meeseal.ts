// READ ONLY now: files are no longer sealed on save; this only opens the few sealed briefly on 2026-12-28.
// Seals the native files of the MeeBuilds Applications (.meedoc, .meeslide, .meepic ...) so Notepad or any other program sees only noise.
// One format for every Mee app: "MEEB" + version byte + 12 byte IV + AES-256-GCM(bytes). No per-person key: a file shared with someone opens in their Mee apps too.
// shortcut: the key is built into the app code, so this stops casual reading and editing, not a determined person. Bump VERSION to change the key later; older versions stay readable.
const MAGIC = [0x4d, 0x45, 0x45, 0x42], VERSION = 1;
const SECRETS: Record<number, string> = { 1: 'MeeBuilds Applications sealed file key, version 1, by Meeket Tank' };
const keys = new Map<number, Promise<CryptoKey>>();
const keyFor = (v: number) => {
  const s = SECRETS[v]; if (!s) throw new Error('This file was made by a newer MeeBuilds Application. Update the app and open it again.');
  if (!keys.has(v)) keys.set(v, crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then((h) => crypto.subtle.importKey('raw', h, 'AES-GCM', false, ['encrypt', 'decrypt'])));
  return keys.get(v)!;
};
export const isSealed = (b: Uint8Array) => b.length > 17 && MAGIC.every((m, i) => b[i] === m);
export async function seal(bytes: Uint8Array): Promise<Uint8Array> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFor(VERSION), bytes as BufferSource));
  const out = new Uint8Array(17 + ct.length); out.set(MAGIC, 0); out[4] = VERSION; out.set(iv, 5); out.set(ct, 17); return out;
}
/** Opens a sealed file. A plain (older, unsealed) file is returned as it is, so nobody's old work becomes unopenable. */
export async function unseal(bytes: Uint8Array): Promise<Uint8Array> {
  if (!isSealed(bytes)) return bytes;
  try { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.subarray(5, 17) as BufferSource }, await keyFor(bytes[4]!), bytes.subarray(17) as BufferSource)); }
  catch (e) { if (e instanceof Error && /newer/.test(e.message)) throw e; throw new Error('This file is damaged and cannot be opened.'); }
}
export const sealBlob = async (b: Blob, type = 'application/octet-stream') => new Blob([await seal(new Uint8Array(await b.arrayBuffer())) as BlobPart], { type });
export const unsealBuf = async (b: ArrayBuffer) => { const u = await unseal(new Uint8Array(b)); return u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength) as ArrayBuffer; };
export const sealText = async (s: string) => seal(new TextEncoder().encode(s));
export const unsealText = async (b: Uint8Array) => new TextDecoder().decode(await unseal(b));
