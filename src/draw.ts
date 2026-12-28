// Freehand pen: draw on the slide and each stroke becomes a picture object you can move and resize.
import { S, commit, select } from './store';
import { addElement, readImage } from './actions';
import { newEl } from './model';
import type { Canvas } from './canvas';

export type Tool = 'pen' | 'hl' | 'eraser';
export const pen: { tool: Tool | null; color: string; w: number } = { tool: null, color: '#1f2937', w: 5 };
export const isDrawing = (e: { k: string; name?: string }) => e.k === 'image' && e.name === 'Drawing';
const SVG = 'http://www.w3.org/2000/svg';
let layer: HTMLDivElement | null = null;

export function setTool(cv: Canvas, tool: Tool | null) {
  pen.tool = tool; layer?.remove(); layer = null; if (!tool) return;
  cv.stopEdit(); select([]);
  const l = document.createElement('div'); l.className = 'penlayer' + (tool === 'eraser' ? ' erasing' : ''); layer = l; cv.box.append(l);
  const at = (e: PointerEvent): [number, number] => { const p = cv.pt(e); return [p.x, p.y]; };
  const sw = () => (pen.tool === 'hl' ? pen.w * 3 : pen.w);
  const dOf = (ps: [number, number][], x = 0, y = 0) => 'M' + ps.map((p) => `${(p[0] - x).toFixed(1)} ${(p[1] - y).toFixed(1)}`).join('L');
  let pts: [number, number][] = [], path: SVGPathElement | null = null, rubbing = false;
  // shortcut: rubs out a whole stroke by its box, not by the ink itself; hit-test the path if people ask for finer control
  const rub = (e: PointerEvent) => { const [x, y] = at(e), hit = [...S.slide.els].reverse().find((o) => isDrawing(o) && x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h); if (hit) { S.slide.els = S.slide.els.filter((o) => o !== hit); commit('erase'); } };
  l.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    e.preventDefault(); e.stopPropagation(); l.setPointerCapture(e.pointerId);
    if (pen.tool === 'eraser') { rubbing = true; rub(e); return; }
    pts = [at(e)]; const svg = document.createElementNS(SVG, 'svg'); svg.setAttribute('viewBox', `0 0 ${S.deck.w} ${S.deck.h}`); path = document.createElementNS(SVG, 'path');
    for (const [k, v] of Object.entries({ fill: 'none', stroke: pen.color, 'stroke-width': sw(), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-opacity': pen.tool === 'hl' ? 0.4 : 1 })) path.setAttribute(k, String(v));
    svg.append(path); l.replaceChildren(svg);
  });
  l.addEventListener('pointermove', (e) => { if (rubbing) { rub(e); return; } if (!path) return; pts.push(at(e)); path.setAttribute('d', dOf(pts)); });
  const end = async () => {
    rubbing = false; if (!path) return; const ps = pts; path = null; const done = l.firstElementChild;
    if (ps.length < 2) ps.push([ps[0]![0] + 0.1, ps[0]![1]]); // a tap leaves a dot
    const pad = sw(), xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]), x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, w = Math.ceil(Math.max(...xs) - x0 + pad), h = Math.ceil(Math.max(...ys) - y0 + pad);
    const doc = `<svg xmlns="${SVG}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${dOf(ps, x0, y0)}" fill="none" stroke="${pen.color}" stroke-width="${sw()}" stroke-linecap="round" stroke-linejoin="round"${pen.tool === 'hl' ? ' stroke-opacity=".4"' : ''}/></svg>`;
    const r = await readImage(new Blob([doc], { type: 'image/svg+xml' }));
    addElement(newEl('image', { src: r.src, w, h, fit: 'fill', name: 'Drawing' }), { x: x0 + w / 2, y: y0 + h / 2 }); select([]); done?.remove();
  };
  l.addEventListener('pointerup', () => void end()); l.addEventListener('pointercancel', () => void end());
}
