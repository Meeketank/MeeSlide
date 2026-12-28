// Freehand pen: draw on the slide and each stroke becomes a picture object you can move, resize and recolour-by-redrawing.
import { S } from './store';
import { addImageFile } from './actions';
import type { Canvas } from './canvas';
import { toast } from './dom';

export const pen = { on: false, color: '#ff4fa3', w: 6, hl: false };
let layer: HTMLDivElement | null = null;

export function setPen(cv: Canvas, on: boolean, quiet = false) {
  pen.on = on; layer?.remove(); layer = null; if (!on) return;
  const host = cv.stage; if (!host) return;
  const l = document.createElement('div'); l.className = 'penlayer'; layer = l; host.append(l);
  const k = () => host.getBoundingClientRect().width / S.deck.w;
  let pts: [number, number][] = [], path: SVGPathElement | null = null, svg: SVGSVGElement | null = null;
  const at = (e: PointerEvent): [number, number] => { const r = host.getBoundingClientRect(); return [(e.clientX - r.left) / k(), (e.clientY - r.top) / k()]; };
  const sw = () => (pen.hl ? pen.w * 3 : pen.w);
  l.addEventListener('pointerdown', (e) => { e.preventDefault(); l.setPointerCapture(e.pointerId); pts = [at(e)]; svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', `0 0 ${S.deck.w} ${S.deck.h}`); svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('fill', 'none'); path.setAttribute('stroke', pen.color); path.setAttribute('stroke-width', String(sw())); path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round'); if (pen.hl) path.setAttribute('stroke-opacity', '.4'); svg.append(path); l.append(svg); });
  l.addEventListener('pointermove', (e) => { if (!path) return; pts.push(at(e)); path.setAttribute('d', 'M' + pts.map((p) => p.join(' ')).join(' L')); });
  const end = async () => {
    if (!path || !svg) return; const ps = pts; svg.remove(); path = null; svg = null; if (ps.length < 2) return;
    const pad = sw(), xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]), x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, w = Math.max(...xs) - x0 + pad, h = Math.max(...ys) - y0 + pad;
    const d = 'M' + ps.map((p) => `${(p[0] - x0).toFixed(1)} ${(p[1] - y0).toFixed(1)}`).join(' L');
    const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w)}" height="${Math.ceil(h)}" viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(h)}"><path d="${d}" fill="none" stroke="${pen.color}" stroke-width="${sw()}" stroke-linecap="round" stroke-linejoin="round"${pen.hl ? ' stroke-opacity=".4"' : ''}/></svg>`;
    const { addElement } = await import('./actions'); const { newEl } = await import('./model'); const { readImage } = await import('./actions');
    const r = await readImage(new Blob([doc], { type: 'image/svg+xml' }));
    addElement(newEl('image', { src: r.src, x: Math.round(x0), y: Math.round(y0), w: Math.ceil(w), h: Math.ceil(h), fit: 'fill', name: 'Drawing' }), { x: Math.round(x0 + w / 2), y: Math.round(y0 + h / 2) });
    setTimeout(() => { if (pen.on) setPen(cv, true, true); }, 0); // the slide is redrawn after each stroke, so the pen layer goes back on
  };
  l.addEventListener('pointerup', () => void end()); l.addEventListener('pointercancel', () => void end());
  if (!quiet) toast('Pen is on. Draw on the slide, then press Esc or Pen again to stop.');
  void addImageFile;
}
