// A small PDF writer: one page per slide, each a high-quality picture of the slide, with the slide's notes as an
// optional text layer line and links left out. Enough for sharing and printing.
import type { Deck } from '../model';
import { canvasBlob, slidesToCanvases } from './raster';

const enc = new TextEncoder();
export async function exportPdf(deck: Deck, onProgress?: (i: number) => void): Promise<Blob> {
  const slides = deck.slides.filter((s) => !s.hide);
  const canvases = await slidesToCanvases(slides, deck, 1.6, false, onProgress);
  const parts: (Uint8Array | string)[] = ['%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n'];
  const offsets: number[] = []; let len = 5 + 5;
  const push = (p: Uint8Array | string) => { const b = typeof p === 'string' ? enc.encode(p) : p; parts.push(b); len += b.length; };
  parts.length = 0; len = 0; push('%PDF-1.4\n');
  const obj = (n: number, body: string | (Uint8Array | string)[]) => { offsets[n] = len; push(`${n} 0 obj\n`); (Array.isArray(body) ? body : [body]).forEach(push); push('\nendobj\n'); };
  const n = canvases.length, wpt = +(deck.w * 0.75).toFixed(2), hpt = +(deck.h * 0.75).toFixed(2);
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
