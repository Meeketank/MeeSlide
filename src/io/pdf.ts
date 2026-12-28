// A small PDF writer: one page per slide, each a high-quality picture of the slide, with the slide's notes as an
// optional text layer line and links left out. Enough for sharing and printing.
import type { Deck } from '../model';
import { canvasBlob, slidesToCanvases } from './raster';

const enc = new TextEncoder();
export async function exportPdf(deck: Deck, onProgress?: (i: number) => void): Promise<Blob> {
  const slides = deck.slides.filter((s) => !s.hide);
  return pdfOf(await slidesToCanvases(slides, deck, 1.6, false, onProgress), deck.w, deck.h);
}
async function pdfOf(canvases: HTMLCanvasElement[], w: number, h: number): Promise<Blob> {
  const parts: (Uint8Array | string)[] = ['%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n'];
  const offsets: number[] = []; let len = 5 + 5;
  const push = (p: Uint8Array | string) => { const b = typeof p === 'string' ? enc.encode(p) : p; parts.push(b); len += b.length; };
  parts.length = 0; len = 0; push('%PDF-1.4\n');
  const obj = (n: number, body: string | (Uint8Array | string)[]) => { offsets[n] = len; push(`${n} 0 obj\n`); (Array.isArray(body) ? body : [body]).forEach(push); push('\nendobj\n'); };
  const n = canvases.length, wpt = +(w * 0.75).toFixed(2), hpt = +(h * 0.75).toFixed(2);
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Kids [${canvases.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] /Count ${n} >>`);
  for (let i = 0; i < n; i++) {
    const c = canvases[i]!; const jpg = new Uint8Array(await (await canvasBlob(c, 'image/jpeg', 0.92)).arrayBuffer());
    const base = 3 + i * 3;
    obj(base, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wpt} ${hpt}] /Resources << /XObject << /Im0 ${base + 1} 0 R >> >> /Contents ${base + 2} 0 R >>`);
    obj(base + 1, [`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`, jpg, '\nendstream']);
    const cs = `q ${wpt} 0 0 ${hpt} 0 0 cm /Im0 Do Q`;
    obj(base + 2, `<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
  }
  const total = 3 + n * 3, xref = len;
  push(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let i = 1; i < total; i++) push(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
  push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}

/** Splits text into lines that fit a width. */
export function wrap(text: string, max: number, measure: (s: string) => number): string[] {
  return text.split('\n').flatMap((l) => { const out: string[] = []; let cur = ''; for (const w of l.split(/\s+/)) { const t = cur ? cur + ' ' + w : w; if (cur && measure(t) > max) { out.push(cur); cur = w; } else cur = t; } return [...out, cur]; });
}
/** Pages to print and hand out, A4 on its side: several slides a page, or one slide with its notes. */
export async function exportHandout(deck: Deck, per: 0 | 2 | 4 | 6 | 9, onProgress?: (i: number) => void): Promise<Blob> {
  const W = 1123, H = 794, K = 2, M = 44, slides = deck.slides.filter((s) => !s.hide), pics = await slidesToCanvases(slides, deck, 1, false, onProgress), pages: HTMLCanvasElement[] = [];
  const page = () => { const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const g = c.getContext('2d')!; g.scale(K, K); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#5b6172'; g.font = '600 12px "Inter Variable", sans-serif'; g.fillText(deck.title, M, 28); pages.push(c); const n = String(pages.length); g.fillText(n, W - M - g.measureText(n).width, H - 18); return g; };
  const put = (g: CanvasRenderingContext2D, i: number, x: number, y: number, w: number, h: number) => { const k = Math.min(w / deck.w, h / deck.h), dw = deck.w * k, dh = deck.h * k, dx = x + (w - dw) / 2, dy = y + (h - dh) / 2; g.drawImage(pics[i]!, dx, dy, dw, dh); g.strokeStyle = '#c9cdd8'; g.lineWidth = 1; g.strokeRect(dx, dy, dw, dh); };
  if (per) {
    const cols = per === 2 ? 2 : per === 4 ? 2 : 3, rows = per / cols, gap = 26, cw = (W - 2 * M - gap * (cols - 1)) / cols, ch = (H - 2 * M - gap * (rows - 1)) / rows;
    for (let i = 0; i < pics.length; i += per) { const g = page(); for (let j = 0; j < per && i + j < pics.length; j++) put(g, i + j, M + (j % cols) * (cw + gap), M + Math.floor(j / cols) * (ch + gap), cw, ch); }
  } else for (let i = 0; i < pics.length; i++) {
    let g = page(); const sw = 560, tx = M + sw + 30, tw = W - M - tx; put(g, i, M, M, sw, H - 2 * M);
    const font = '15px "Inter Variable", sans-serif'; g.font = font; const lines = wrap(slides[i]!.notes || 'No notes', tw, (s) => g.measureText(s).width); let y = M + 14;
    for (const l of lines) { if (y > H - M - 10) { g = page(); y = M + 14; } g.font = font; g.fillStyle = slides[i]!.notes ? '#1a1d2b' : '#8a90a2'; g.fillText(l, tx, y); y += 22; }
  }
  return pdfOf(pages, W, H);
}
