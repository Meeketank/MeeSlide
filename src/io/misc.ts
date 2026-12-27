// Smaller import and export formats: web page, Markdown, plain outline, PNG, PDF pages as slides, pictures as slides, CSV and JSON.
import type { Deck, Slide } from '../model';
import { addMedia, newDeck, newEl, newSlide, plain, uid } from '../model';
import { RUNTIME_CSS } from '../render';
import { deckFromOutline, slideFromLayout } from '../layouts';
import { inlineMedia } from './meeslide';
import { canvasBlob, slidesToCanvases } from './raster';
import JSZip from 'jszip';

/** One self-contained .html file that plays the deck, with animations and transitions, offline. */
export async function exportHtml(deck: Deck): Promise<Blob> {
  const player = await (await fetch('/player.js', { cache: 'no-cache' })).text();
  const data = JSON.stringify(inlineMedia(deck)).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
  const t = deck.title.replace(/[<>&]/g, '');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><meta name="generator" content="MeeSlide"><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}${RUNTIME_CSS}</style></head><body><div id="app"></div><script type="application/json" id="meeslide-deck">${data}</script><script>${player.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
  return new Blob([html], { type: 'text/html' });
}

export function exportMarkdown(deck: Deck): string {
  const out: string[] = [];
  deck.slides.forEach((s, i) => {
    const title = s.els.find((e) => e.name === 'Title' || (e.font === 'head' && e.paras)) ?? s.els.find((e) => e.k === 'text');
    out.push(`# ${plain(title?.paras).split('\n')[0] || `Slide ${i + 1}`}`);
    for (const e of s.els) {
      if (e === title || !e.paras) continue;
      for (const p of e.paras) { const t = p.runs.map((r) => (r.b ? `**${r.t}**` : r.i ? `*${r.t}*` : r.t)).join(''); if (t.trim()) out.push(p.bul === 'num' ? `1. ${t}` : p.bul ? `- ${t}` : t); }
      if (e.k === 'table' && e.table) { const rs = e.table.rows; out.push(`| ${rs[0]!.join(' | ')} |`, `| ${rs[0]!.map(() => '---').join(' | ')} |`, ...rs.slice(1).map((r) => `| ${r.join(' | ')} |`)); }
    }
    if (s.notes.trim()) out.push(`Notes: ${s.notes.trim().replace(/\n/g, ' ')}`);
    out.push('');
  });
  return out.join('\n');
}
export const exportText = (deck: Deck) => deck.slides.map((s, i) => `Slide ${i + 1}\n` + s.els.filter((e) => e.paras).map((e) => plain(e.paras)).filter(Boolean).join('\n') + (s.notes ? `\nNotes: ${s.notes}` : '')).join('\n\n');

export async function exportPngs(deck: Deck, which: 'current' | 'all', cur: number, onProgress?: (i: number) => void): Promise<{ blob: Blob; name: string }> {
  const slides = which === 'all' ? deck.slides : [deck.slides[cur]!];
  const cs = await slidesToCanvases(slides, deck, 2, false, onProgress);
  const base = deck.title.replace(/[^\w\- ]+/g, '').trim() || 'slides';
  if (cs.length === 1) return { blob: await canvasBlob(cs[0]!), name: `${base}-slide-${cur + 1}.png` };
  const zip = new JSZip();
  for (let i = 0; i < cs.length; i++) zip.file(`${base}-${String(i + 1).padStart(2, '0')}.png`, await canvasBlob(cs[i]!));
  return { blob: await zip.generateAsync({ type: 'blob' }), name: `${base}-slides.zip` };
}

/** Pictures become slides, one each, filling the slide. */
export async function deckFromImages(files: File[], deckSize?: { w: number; h: number }): Promise<Deck> {
  const { readImage } = await import('../actions');
  const d = newDeck(files[0]?.name.replace(/\.[^.]+$/, '') || 'Photo dump', 'midnight');
  if (deckSize) { d.w = deckSize.w; d.h = deckSize.h; }
  for (const f of files) {
    const r = await readImage(f); const s = newSlide({ tr: { fx: 'dissolve', dur: 600 } });
    const k = Math.min(d.w / r.w, d.h / r.h);
    s.els.push(newEl('image', { src: r.src, w: Math.round(r.w * k), h: Math.round(r.h * k), x: Math.round((d.w - r.w * k) / 2), y: Math.round((d.h - r.h * k) / 2), fit: 'cover', name: 'Picture' }));
    d.slides.push(s);
  }
  return d;
}

/** Each PDF page becomes a picture slide (the text is not editable, but the layout is exact). */
export async function deckFromPdf(buf: ArrayBuffer, name: string, onProgress?: (i: number, n: number) => void): Promise<Deck> {
  const pdfjs = await import('pdfjs-dist');
  const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = worker;
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
  const d = newDeck(name.replace(/\.pdf$/i, ''), 'ink');
  for (let i = 1; i <= doc.numPages; i++) {
    const pg = await doc.getPage(i); const vp1 = pg.getViewport({ scale: 1 });
    if (i === 1) { const k = vp1.width > vp1.height ? 1280 / vp1.width : 720 / vp1.width; d.w = Math.round(vp1.width * k); d.h = Math.round(vp1.height * k); }
    const vp = pg.getViewport({ scale: (d.w * 1.6) / vp1.width }); const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    await pg.render({ canvasContext: c.getContext('2d')!, viewport: vp, canvas: c } as never).promise;
    const s = newSlide({ bg: { paint: '#ffffff', fx: 'none' }, tr: { fx: 'fade', dur: 350 } });
    s.els.push(newEl('image', { src: addMedia(c.toDataURL('image/jpeg', 0.9)), x: 0, y: 0, w: d.w, h: d.h, fit: 'fill', name: 'Page ' + i }));
    try { const tx = await pg.getTextContent(); s.notes = tx.items.map((it) => ('str' in it ? it.str : '')).join(' ').replace(/\s+/g, ' ').trim().slice(0, 4000); } catch { /* scanned page */ }
    d.slides.push(s); onProgress?.(i, doc.numPages);
  }
  return d;
}

/** A spreadsheet export (CSV) becomes a table slide plus a chart slide. */
export function deckFromCsv(text: string, name: string): Deck {
  const rows = parseCsv(text).filter((r) => r.some((c) => c.trim())); if (rows.length < 2) throw new Error('That CSV has no data rows.');
  const d = newDeck(name.replace(/\.(csv|tsv)$/i, ''), 'midnight'); d.slides.push(slideFromLayout('title', d), slideFromLayout('chart', d), slideFromLayout('titleonly', d));
  d.slides[0]!.els.find((e) => e.name === 'Title')!.paras = [{ runs: [{ t: d.title }] }];
  const head = rows[0]!, data = rows.slice(1, 60);
  const ch = d.slides[1]!.els.find((e) => e.k === 'chart')!.chart!; const numCols = head.map((_, i) => i).filter((i) => i > 0 && data.every((r) => r[i] === '' || !isNaN(parseFloat(r[i] ?? '')))).slice(0, 4);
  ch.labels = data.slice(0, 12).map((r) => r[0] ?? ''); ch.series = (numCols.length ? numCols : [1]).map((i) => ({ name: head[i] ?? 'Value', vals: data.slice(0, 12).map((r) => parseFloat(r[i] ?? '0') || 0) }));
  const s3 = d.slides[2]!; s3.els[0]!.paras = [{ runs: [{ t: 'The data' }] }];
  const trimmed = rows.slice(0, 11).map((r) => r.slice(0, 7)); s3.els.push(newEl('table', { x: 90, y: 200, w: d.w - 180, h: Math.min(480, trimmed.length * 44), font: 'body', color: 'th:text', table: { rows: trimmed, hdr: true, band: true, hc: 'th:a1', hf: '#ffffff', bc: 'th:card', bf: 'th:text', line: 'th:mute', size: 18 } }));
  d.slides.forEach((s) => { s.id = uid('s'); }); return d;
}
export function parseCsv(t: string): string[][] {
  const delim = (t.split('\n')[0]!.match(/\t/g)?.length ?? 0) > (t.split('\n')[0]!.match(/,/g)?.length ?? 0) ? '\t' : ',';
  const out: string[][] = []; let row: string[] = [], cur = '', q = false;
  for (let i = 0; i < t.length; i++) { const ch = t[i]!; if (q) { if (ch === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; } else if (ch === '"') q = true; else if (ch === delim) { row.push(cur); cur = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cur); cur = ''; out.push(row); row = []; } else cur += ch; }
  if (cur || row.length) { row.push(cur); out.push(row); } return out;
}
export const deckFromText = (text: string, name: string) => deckFromOutline(text, 'aurora', 'wide', name.replace(/\.(md|txt|markdown)$/i, ''));
export type { Slide };
