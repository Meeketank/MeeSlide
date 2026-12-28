// Draws slides to pictures. The slide DOM is serialised into an SVG picture with its fonts embedded, so PNG, PDF and
// the pictures inside a PowerPoint file look exactly like the editor.
import type { Deck, El, Slide } from '../model';
import { newSlide } from '../model';
import { RUNTIME_CSS, fitText, renderSlide } from '../render';
import { themeOf } from '../themes';

const fontCache = new Map<string, Promise<string>>();
const b64 = (buf: ArrayBuffer) => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };

/** Whether any character of the text is in a CSS unicode-range. Browsers rewrite the ranges ("U+0-FF"), so they are read, not matched as text. */
export function inRange(range: string, text: string): boolean {
  const rs = range.split(',').map((r) => { const [a, b] = r.trim().replace(/^U\+/i, '').split('-') as [string, string?]; return [parseInt(a.replace(/\?/g, '0'), 16), parseInt((b ?? a).replace(/\?/g, 'F'), 16)] as const; });
  for (const ch of text) { const c = ch.codePointAt(0)!; if (rs.some(([a, b]) => c >= a && c <= b)) return true; } return false;
}
/** @font-face rules for the families a deck uses, with the font files inlined as data. */
async function fontFaces(families: Set<string>, text: string): Promise<string> {
  const out: Promise<string>[] = [];
  for (const sheet of [...document.styleSheets]) {
    let rules: CSSRuleList; try { rules = sheet.cssRules; } catch { continue; }
    for (const r of [...rules]) {
      if (!(r instanceof CSSFontFaceRule)) continue;
      const fam = r.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
      if (!families.has(fam)) continue;
      const ur = r.style.getPropertyValue('unicode-range');
      if (ur && !inRange(ur, text)) continue; // only the scripts the slides use, to keep the file small
      const m = /url\(["']?([^"')]+)["']?\)/.exec(r.style.getPropertyValue('src')); if (!m) continue;
      const url = new URL(m[1]!, sheet.href ?? location.href).href;
      const key = url + '|' + r.style.getPropertyValue('font-weight') + r.style.getPropertyValue('font-style');
      if (!fontCache.has(key)) fontCache.set(key, fetch(url).then((x) => x.arrayBuffer()).then((buf) => `@font-face{font-family:'${fam}';font-weight:${r.style.getPropertyValue('font-weight') || 400};font-style:${r.style.getPropertyValue('font-style') || 'normal'};src:url(data:font/woff2;base64,${b64(buf)}) format('woff2');}`).catch(() => ''));
      out.push(fontCache.get(key)!);
    }
  }
  return (await Promise.all(out)).join('\n');
}
function familiesOf(slides: Slide[], deck: Deck): Set<string> {
  const t = themeOf(deck), f = new Set<string>([t.head, t.body, 'Inter Variable']);
  const add = (n?: string) => { if (n && n !== 'body' && n !== 'head') f.add(n); };
  for (const s of slides) for (const e of s.els) { add(e.font); e.paras?.forEach((p) => p.runs.forEach((r) => add(r.f))); add(e.table?.font); }
  return f;
}

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.decoding = 'sync'; i.onload = () => res(i); i.onerror = () => rej(new Error('Could not draw the slide as a picture.')); i.src = src; });

/** Renders slides to canvases at `scale` (1 = deck size). */
export async function slidesToCanvases(slides: Slide[], deck: Deck, scale = 1, transparent = false, onProgress?: (i: number) => void): Promise<HTMLCanvasElement[]> {
  const faces = await fontFaces(familiesOf(slides, deck), 'a1' + [...new Set(JSON.stringify([slides.map((s) => s.els), deck.master?.els, deck.foot]))].join(''));
  const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-99999px;top:0;pointer-events:none;'; document.body.append(host);
  const out: HTMLCanvasElement[] = [];
  try {
    for (let i = 0; i < slides.length; i++) {
      const root = renderSlide(slides[i]!, deck, { still: true, fit: false }); host.append(root); void root.offsetHeight; if (document.fonts.status === 'loading') await document.fonts.ready;
      root.querySelectorAll<HTMLElement>('.el').forEach((n) => { const e = slides[i]!.els.find((x) => x.id === n.dataset.id); if (e) fitText(n, e); });
      if (transparent) root.querySelector<HTMLElement>('.sl-bg')?.remove();
      root.querySelectorAll('iframe').forEach((f) => f.remove());
      const xml = new XMLSerializer().serializeToString(root);
      root.remove();
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${deck.w}" height="${deck.h}" viewBox="0 0 ${deck.w} ${deck.h}"><foreignObject x="0" y="0" width="${deck.w}" height="${deck.h}"><div xmlns="http://www.w3.org/1999/xhtml"><style>${faces}\n${RUNTIME_CSS.replace(/<\/style>/g, '')}</style>${xml}</div></foreignObject></svg>`;
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); // a data URL keeps the canvas clean in Chromium
      {
        const img = await load(url);
        const c = document.createElement('canvas'); c.width = Math.round(deck.w * scale); c.height = Math.round(deck.h * scale);
        const g = c.getContext('2d')!; g.drawImage(img, 0, 0, c.width, c.height);
        // Some browsers need a second draw before embedded pictures show up
        g.clearRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        out.push(c);
      }
      onProgress?.(i + 1);
    }
  } finally { host.remove(); }
  return out;
}
export const canvasBlob = (c: HTMLCanvasElement, type = 'image/png', q = 0.92) => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Could not make the picture'))), type, q));

/** One element as a transparent PNG (used for PowerPoint shapes that have no native equivalent). */
export async function elementPng(e: El, deck: Deck, scale = 2, pad = PAD): Promise<{ data: Uint8Array; w: number; h: number }> {
  const tmp: Deck = { ...deck, w: Math.ceil(e.w + pad * 2), h: Math.ceil(e.h + pad * 2), slides: [], master: undefined, foot: undefined };
  const sl = newSlide({ els: [{ ...e, x: pad, y: pad, r: 0, op: e.op }], bg: { paint: null, fx: 'none' } });
  const [c] = await slidesToCanvases([sl], tmp, scale, true);
  const blob = await canvasBlob(c!);
  return { data: new Uint8Array(await blob.arrayBuffer()), w: tmp.w, h: tmp.h };
}
export const PAD = 40;
