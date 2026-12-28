// The editing stage: shows the slide, selection handles, snapping guides, dragging, resizing, rotating and text editing.
import type { El, Para, Run } from './model';
import { clamp, para } from './model';
import { S, commit, on, select, fixConnectors } from './store';
import { fitText, refreshEl, renderSlide } from './render';
import { addImageFile } from './actions';
import { addMediaFile } from './media';
import { toast } from './dom';
import { hexToRgb, rgbToHex } from './themes';

const HANDLES: [string, number, number][] = [['nw', -1, -1], ['n', 0, -1], ['ne', 1, -1], ['e', 1, 0], ['se', 1, 1], ['s', 0, 1], ['sw', -1, 1], ['w', -1, 0]];
const rad = (d: number) => (d * Math.PI) / 180;

/** Puts the page back to its normal size. Safari does that when the page says, for a moment, that it may not be larger. */
function unzoomPage() {
  const v = document.querySelector<HTMLMetaElement>('meta[name=viewport]'); if (!v || (visualViewport?.scale ?? 1) < 1.02) return;
  const was = v.content; v.content = was + ', maximum-scale=1'; setTimeout(() => { v.content = was; }, 300);
}

export class Canvas {
  wrap = document.createElement('div');
  box = document.createElement('div');
  stage = document.createElement('div');
  ov = document.createElement('div');
  slideEl!: HTMLElement;
  scale = 1; zoom: 'fit' | number = 'fit';
  editing: { id: string; node: HTMLElement } | null = null;
  grid = false; snapOn = true;
  onZoom?: () => void;
  onEditState?: (editing: boolean) => void;
  onPaint?: () => void;
  dragging() { return !!this.drag?.moved; }
  private drag: null | { kind: 'move' | 'resize' | 'rotate' | 'marquee'; sx: number; sy: number; start: { id: string; x: number; y: number; w: number; h: number; r: number }[]; h?: [number, number]; moved: boolean; shift?: boolean; mq?: { x: number; y: number } } = null;
  private pan: { id: number; x: number; y: number; l: number; t: number } | null = null; // one finger moving a slide that is bigger than its area
  private guides: { v?: number; h?: number }[] = [];

  constructor(host: HTMLElement) {
    this.wrap.className = 'cv-wrap'; this.box.className = 'cv-box'; this.stage.className = 'cv-stage'; this.ov.className = 'cv-ov';
    this.box.append(this.stage, this.ov); this.wrap.append(this.box); host.append(this.wrap);
    new ResizeObserver(() => this.fit()).observe(this.wrap);
    this.wrap.addEventListener('pointerdown', (e) => this.down(e));
    addEventListener('pointermove', (e) => this.move(e)); addEventListener('pointerup', (e) => { this.pan = null; this.up(e); });
    this.wrap.addEventListener('dblclick', (e) => this.dbl(e));
    this.pinch();
    addEventListener('pointercancel', () => { this.pan = null; this.cancelDrag(); });
    this.wrap.addEventListener('contextmenu', () => { this.pan = null; this.cancelDrag(); }); // a long press opened a menu
    this.wrap.addEventListener('dragover', (e) => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); });
    this.wrap.addEventListener('drop', (e) => { const f = [...(e.dataTransfer?.files ?? [])].filter((x) => /^(image|audio|video)\//.test(x.type)); if (f.length) { e.preventDefault(); const p = this.pt(e); void (async () => { for (const x of f) { try { await (x.type.startsWith('image/') ? addImageFile(x, p) : addMediaFile(x, p)); } catch (er) { toast((er as Error).message, 'err'); } } })(); } });
    on('slide', () => { this.stopEdit(); this.render(); }); on('deck', () => this.render());
    on('change', () => { if (!this.editing) this.render(); });
    on('sel', () => { if (this.editing && !S.sel.includes(this.editing.id)) this.stopEdit(); this.paintOv(); });
  }

  setZoom(z: 'fit' | number) { this.zoom = z === 'fit' ? 'fit' : clamp(z, 0.15, 4); this.fit(); }
  /** Zooms so that the slide point `p` sits under the screen point (x, y). */
  zoomAt(z: number, x: number, y: number, p = this.pt({ clientX: x, clientY: y })) {
    this.setZoom(z); const r = this.stage.getBoundingClientRect();
    this.wrap.scrollLeft += r.left + p.x * this.scale - x; this.wrap.scrollTop += r.top + p.y * this.scale - y;
  }
  /** Fingers on the slide area move and zoom the slide, never the page: the browser's own gestures are off here (style.css), so this does both. */
  private pinch() {
    let p: { x: number; y: number } | null = null, d0 = 1, z0 = 1;
    const mid = (t: TouchList) => ({ x: (t[0]!.clientX + t[1]!.clientX) / 2, y: (t[0]!.clientY + t[1]!.clientY) / 2, d: Math.max(1, Math.hypot(t[0]!.clientX - t[1]!.clientX, t[0]!.clientY - t[1]!.clientY)) });
    this.wrap.addEventListener('touchstart', (e) => { if (e.touches.length !== 2) { p = null; return; } if (e.cancelable) e.preventDefault(); this.pan = null; this.cancelDrag(); unzoomPage(); const m = mid(e.touches); p = this.pt({ clientX: m.x, clientY: m.y }); d0 = m.d; z0 = this.scale; }, { passive: false });
    this.wrap.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); if (!p || e.touches.length !== 2) return; const m = mid(e.touches); this.zoomAt((z0 * m.d) / d0, m.x, m.y, p); }, { passive: false });
    this.wrap.addEventListener('touchend', () => { p = null; });
  }
  /** Drops a drag that turned into something else (a pinch, a scroll) and puts everything back. */
  private cancelDrag() {
    const d = this.drag; this.drag = null; this.guides = []; if (!d) return;
    if (d.moved && d.kind !== 'marquee') { for (const s of d.start) { const e = this.el(s.id); if (e) Object.assign(e, { x: s.x, y: s.y, w: s.w, h: s.h, r: s.r }); } fixConnectors(); this.render(); } else this.paintOv();
  }
  fit() {
    if (!S.deck) return;
    const r = this.wrap.getBoundingClientRect(); if (!r.width) return;
    const pad = innerWidth < 700 ? 16 : 44;
    this.scale = this.zoom === 'fit' ? Math.max(0.1, Math.min((r.width - pad) / S.deck.w, (r.height - pad) / S.deck.h)) : this.zoom;
    this.box.style.width = S.deck.w * this.scale + 'px'; this.box.style.height = S.deck.h * this.scale + 'px';
    for (const n of [this.stage, this.ov]) { n.style.width = S.deck.w + 'px'; n.style.height = S.deck.h + 'px'; n.style.transform = `scale(${this.scale})`; }
    this.ov.style.setProperty('--inv', String(1 / this.scale));
    this.box.style.margin = `${Math.max(pad / 2, (r.height - S.deck.h * this.scale) / 2)}px auto`;
    this.paintOv(); this.onZoom?.();
  }
  render() {
    if (!S.deck) return;
    this.stage.replaceChildren(); this.slideEl = renderSlide(S.slide, S.deck); this.stage.append(this.slideEl);
    this.stage.classList.toggle('gridon', this.grid);
    this.fit();
  }
  /** Where a pointer event lands in slide units. */
  pt(e: { clientX: number; clientY: number }) { const r = this.stage.getBoundingClientRect(); return { x: (e.clientX - r.left) / this.scale, y: (e.clientY - r.top) / this.scale }; }
  nodeOf(id: string) { return this.slideEl?.querySelector<HTMLElement>(`.sl-els > [data-id="${id}"]`) ?? null; }
  private el(id: string) { return S.slide.els.find((e) => e.id === id); }

  // ---- selection overlay ------------------------------------------------------------------
  paintOv() { this.drawOv(); this.onPaint?.(); }
  private drawOv() {
    this.ov.replaceChildren(); if (!S.deck) return;
    const els = S.els();
    this.slideEl?.querySelectorAll('.el.held').forEach((n) => n.classList.remove('held')); for (const e of els) if (!e.lock) this.nodeOf(e.id)?.classList.add('held'); // a finger drags what is selected and scrolls over the rest
    for (const e of els) {
      const b = document.createElement('div'); b.className = 'selbox' + (e.lock ? ' locked' : '') + (Math.min(e.w, e.h) * this.scale < 90 ? ' tiny' : '');
      b.style.cssText = `left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;transform:rotate(${e.r}deg)`;
      this.ov.append(b);
      if (els.length === 1 && !e.lock && !this.editing) {
        for (const [n, hx, hy] of HANDLES) { const h = document.createElement('i'); h.className = 'hd hd-' + n; h.dataset.h = `${hx},${hy}`; h.style.left = (hx + 1) * 50 + '%'; h.style.top = (hy + 1) * 50 + '%'; b.append(h); }
        const ro = document.createElement('i'); ro.className = 'hd rot'; ro.dataset.h = 'rot'; b.append(ro);
        const lab = document.createElement('span'); lab.className = 'dim'; lab.textContent = `${Math.round(e.w)} × ${Math.round(e.h)}`; b.append(lab);
      }
    }
    if (els.length > 1) {
      const l = Math.min(...els.map((e) => e.x)), t = Math.min(...els.map((e) => e.y)), r = Math.max(...els.map((e) => e.x + e.w)), bt = Math.max(...els.map((e) => e.y + e.h));
      const b = document.createElement('div'); b.className = 'selbox multi'; b.style.cssText = `left:${l}px;top:${t}px;width:${r - l}px;height:${bt - t}px`; this.ov.append(b);
    }
    for (const g of this.guides) { const d = document.createElement('div'); d.className = 'guide ' + (g.v !== undefined ? 'gv' : 'gh'); if (g.v !== undefined) d.style.left = g.v + 'px'; else d.style.top = g.h + 'px'; this.ov.append(d); }
    if (this.drag?.kind === 'marquee' && this.drag.mq) { const m = this.drag.mq, d = document.createElement('div'); d.className = 'marq'; d.style.cssText = `left:${Math.min(m.x, this.drag.sx)}px;top:${Math.min(m.y, this.drag.sy)}px;width:${Math.abs(m.x - this.drag.sx)}px;height:${Math.abs(m.y - this.drag.sy)}px`; this.ov.append(d); }
  }

  // ---- pointer ---------------------------------------------------------------------------------
  private down(ev: PointerEvent) {
    if (ev.button === 2) return;
    const t = ev.target as HTMLElement;
    const finger = ev.pointerType === 'touch', slide = () => { this.pan = ev.isPrimary ? { id: ev.pointerId, x: ev.clientX, y: ev.clientY, l: this.wrap.scrollLeft, t: this.wrap.scrollTop } : null; };
    if (this.editing && t.closest('.el') === this.editing.node.closest('.el')) return; // typing: let the browser place the caret
    if (this.editing) this.stopEdit();
    const p = this.pt(ev);
    const hd = t.closest<HTMLElement>('.hd');
    if (hd && S.els().length === 1) {
      const e = S.els()[0]!;
      this.drag = { kind: hd.dataset.h === 'rot' ? 'rotate' : 'resize', sx: p.x, sy: p.y, start: [{ id: e.id, x: e.x, y: e.y, w: e.w, h: e.h, r: e.r }], h: hd.dataset.h === 'rot' ? undefined : (hd.dataset.h!.split(',').map(Number) as [number, number]), moved: false, shift: ev.shiftKey };
      ev.preventDefault(); return;
    }
    const node = t.closest<HTMLElement>('.sl-els > .el');
    if (node) {
      const id = node.dataset.id!; const e = this.el(id)!, had = S.sel.includes(id);
      if (!S.sel.includes(id)) select(ev.shiftKey || ev.metaKey || ev.ctrlKey ? [...S.sel, id] : [id]);
      else if (ev.shiftKey) { select(S.sel.filter((x) => x !== id)); return; }
      if (finger && (!had || e.lock)) { slide(); return; } // a finger drags what is already selected and moves the view over the rest
      if (e.lock) return;
      this.drag = { kind: 'move', sx: p.x, sy: p.y, start: S.els().filter((x) => !x.lock).map((x) => ({ id: x.id, x: x.x, y: x.y, w: x.w, h: x.h, r: x.r })), moved: false };
      ev.preventDefault(); return;
    }
    if (finger) { if (t.closest('.cv-box')) select([]); slide(); return; }
    if (t.closest('.cv-box')) { if (!ev.shiftKey) select([]); this.drag = { kind: 'marquee', sx: p.x, sy: p.y, start: [], moved: false, mq: { x: p.x, y: p.y } }; }
  }
  private move(ev: PointerEvent) {
    const m = this.pan; if (m && ev.pointerId === m.id) { this.wrap.scrollLeft = m.l + m.x - ev.clientX; this.wrap.scrollTop = m.t + m.y - ev.clientY; return; }
    const d = this.drag; if (!d) return;
    const p = this.pt(ev), dx = p.x - d.sx, dy = p.y - d.sy;
    if (!d.moved && Math.hypot(dx, dy) * this.scale < 3) return;
    d.moved = true;
    if (d.kind === 'marquee') { d.mq = p; this.paintOv(); return; }
    if (d.kind === 'move') {
      let mx = dx, my = dy;
      if (ev.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) my = 0; else mx = 0; }
      const snap = this.snap(d.start, mx, my, ev.altKey); mx = snap.dx; my = snap.dy; this.guides = snap.guides;
      for (const s of d.start) { const e = this.el(s.id)!; e.x = Math.round(s.x + mx); e.y = Math.round(s.y + my); const n = this.nodeOf(s.id); if (n) { n.style.left = e.x + 'px'; n.style.top = e.y + 'px'; } }
      fixConnectors().forEach((c) => this.live(c)); this.paintOv(); return;
    }
    const s = d.start[0]!, e = this.el(s.id)!;
    if (d.kind === 'rotate') {
      const cx = s.x + s.w / 2, cy = s.y + s.h / 2; let a = (Math.atan2(p.y - cy, p.x - cx) * 180) / Math.PI + 90;
      if (ev.shiftKey || Math.abs(((a % 90) + 90) % 90) < 3 || Math.abs((((a % 90) + 90) % 90) - 90) < 3) a = Math.round(a / 15) * 15;
      e.r = Math.round(((a % 360) + 360) % 360); this.live(e); return;
    }
    // resize in the element's own (rotated) frame so the opposite edge stays put
    const [hx, hy] = d.h!, r = rad(s.r), cos = Math.cos(r), sin = Math.sin(r);
    const ldx = dx * cos + dy * sin, ldy = -dx * sin + dy * cos;
    let nw = s.w + hx * ldx, nh = s.h + hy * ldy;
    const keep = ev.shiftKey || (e.k === 'image' || e.k === 'ill') && hx !== 0 && hy !== 0 ? true : false;
    if (keep && hx !== 0 && hy !== 0) { const k = Math.max(nw / s.w, nh / s.h); nw = s.w * k; nh = s.h * k; }
    nw = Math.max(16, nw); nh = Math.max(16, nh);
    if (ev.altKey) { /* resize from the centre */ nw = s.w + 2 * (nw - s.w); nh = s.h + 2 * (nh - s.h); const cx = s.x + s.w / 2, cy = s.y + s.h / 2; e.w = Math.round(nw); e.h = Math.round(nh); e.x = Math.round(cx - nw / 2); e.y = Math.round(cy - nh / 2); this.live(e); return; }
    const sx = hx * (nw - s.w) / 2, sy = hy * (nh - s.h) / 2;
    const cx = s.x + s.w / 2 + sx * cos - sy * sin, cy = s.y + s.h / 2 + sx * sin + sy * cos;
    e.w = Math.round(nw); e.h = Math.round(nh); e.x = Math.round(cx - nw / 2); e.y = Math.round(cy - nh / 2);
    this.live(e); fixConnectors().forEach((c) => this.live(c));
  }
  private live(e: El) {
    const n = this.nodeOf(e.id); if (!n) return;
    // cheap in-place update during drag; a full render follows on release
    n.style.left = e.x + 'px'; n.style.top = e.y + 'px'; n.style.width = e.w + 'px'; n.style.height = e.h + 'px';
    n.style.transform = `rotate(${e.r}deg)${e.fx ? ' scaleX(-1)' : ''}${e.fy ? ' scaleY(-1)' : ''}`;
    if (e.k === 'shape' || e.k === 'chart' || e.k === 'table' || e.k === 'text') { const nw = refreshEl(this.slideEl, e, S.deck); void nw; }
    this.paintOv();
  }
  private up(ev: PointerEvent) {
    const d = this.drag; this.drag = null; this.guides = [];
    if (!d) return;
    if (d.kind === 'marquee') {
      const m = d.mq ?? { x: d.sx, y: d.sy }, l = Math.min(m.x, d.sx), r = Math.max(m.x, d.sx), t = Math.min(m.y, d.sy), b = Math.max(m.y, d.sy);
      if (d.moved) { const hit = S.slide.els.filter((e) => !e.hide && e.x < r && e.x + e.w > l && e.y < b && e.y + e.h > t).map((e) => e.id); select(ev.shiftKey ? [...new Set([...S.sel, ...hit])] : hit); } else this.paintOv();
      return;
    }
    if (d.moved) { commit(d.kind); this.render(); } else this.paintOv();
  }

  /** Snap the moving group's edges and centres to the slide and to the other objects. */
  private snap(start: { id: string; x: number; y: number; w: number; h: number }[], dx: number, dy: number, off: boolean) {
    const guides: { v?: number; h?: number }[] = [];
    if (off || !this.snapOn) return { dx, dy, guides };
    const l = Math.min(...start.map((s) => s.x)) + dx, t = Math.min(...start.map((s) => s.y)) + dy, r = Math.max(...start.map((s) => s.x + s.w)) + dx, b = Math.max(...start.map((s) => s.y + s.h)) + dy;
    const ids = new Set(start.map((s) => s.id));
    const vx = [0, S.deck.w / 2, S.deck.w], hy = [0, S.deck.h / 2, S.deck.h];
    for (const e of S.slide.els) if (!ids.has(e.id) && !e.hide) { vx.push(e.x, e.x + e.w / 2, e.x + e.w); hy.push(e.y, e.y + e.h / 2, e.y + e.h); }
    const th = 7 / this.scale;
    const best = (cands: number[], lines: number[]) => { let o: { d: number; line: number } | null = null; for (const c of cands) for (const ln of lines) { const d = ln - c; if (Math.abs(d) < th && (!o || Math.abs(d) < Math.abs(o.d))) o = { d, line: ln }; } return o; };
    const bx = best([l, (l + r) / 2, r], vx), by = best([t, (t + b) / 2, b], hy);
    if (bx) { dx += bx.d; guides.push({ v: bx.line }); }
    if (by) { dy += by.d; guides.push({ h: by.line }); }
    return { dx, dy, guides };
  }

  // ---- text editing ------------------------------------------------------------------------
  private dbl(ev: MouseEvent) {
    const node = (ev.target as HTMLElement).closest<HTMLElement>('.sl-els > .el'); if (!node) return;
    const e = this.el(node.dataset.id!); if (!e) return;
    if (e.k === 'text' || e.k === 'shape') this.startEdit(e.id, false);
    else if (e.k === 'table') this.editTable(e);
    else if (e.k === 'chart') this.onChart?.(e);
    else if (e.k === 'embed' || e.url) this.onLink?.(e);
  }
  onLink?: (e: El) => void;
  onTable?: (e: El) => void;
  onChart?: (e: El) => void;
  private editTable(e: El) { this.onTable?.(e); }
  startEdit(id: string, selectAll = true) {
    const e = this.el(id); if (!e || e.lock || (e.k !== 'text' && e.k !== 'shape')) return;
    if (!S.sel.includes(id)) select([id]);
    if (!e.paras || !e.paras.length) { e.paras = [para('')]; e.paras[0]!.al = 'c'; }
    let n = this.nodeOf(id)!; if (!n.querySelector('.tx')) n = refreshEl(this.slideEl, e, S.deck);
    const tx = n.querySelector<HTMLElement>('.tx')!; tx.style.zoom = '1';
    tx.contentEditable = 'true'; tx.spellcheck = true; tx.classList.add('editing'); tx.style.webkitTextFillColor = ''; n.classList.add('is-editing');
    document.execCommand('defaultParagraphSeparator', false, 'div'); document.execCommand('styleWithCSS', false, 'true');
    tx.focus({ preventScroll: true });
    const sel = getSelection()!; const rg = document.createRange(); rg.selectNodeContents(tx); if (!selectAll) rg.collapse(false); sel.removeAllRanges(); sel.addRange(rg);
    tx.addEventListener('paste', (pe) => { pe.preventDefault(); const t = pe.clipboardData?.getData('text/plain') ?? ''; document.execCommand('insertText', false, t); });
    tx.addEventListener('keydown', (ke) => { if (ke.key === 'Tab') { ke.preventDefault(); const g = getSelection(); let n: Node | null = g?.anchorNode ?? null; while (n && n.parentNode !== tx) n = n.parentNode; if (n instanceof HTMLElement) { const l = Math.max(0, Math.min(5, (Number(n.dataset.lvl) || 0) + (ke.shiftKey ? -1 : 1))); n.dataset.lvl = String(l); if (!l) delete n.dataset.lvl; n.style.marginLeft = l * parseFloat(getComputedStyle(tx).fontSize) * 1.1 + 'px'; } } else if (ke.key === 'Escape') { ke.stopPropagation(); this.stopEdit(); } else if ((ke.ctrlKey || ke.metaKey) && ke.key.toLowerCase() === 'enter') { this.stopEdit(); } });
    tx.addEventListener('input', () => { commitKey++; });
    this.selOff?.(); const keep = () => { const r = getSelection(); if (r && r.rangeCount && tx.contains(r.anchorNode)) this.saved = r.getRangeAt(0).cloneRange(); }; document.addEventListener('selectionchange', keep); this.selOff = () => document.removeEventListener('selectionchange', keep); this.saved = null;
    this.editing = { id, node: tx }; this.paintOv(); this.onEditState?.(true);
  }
  stopEdit() {
    const ed = this.editing; if (!ed) return; this.editing = null; this.selOff?.(); this.saved = null;
    const e = this.el(ed.id);
    if (e) {
      const before = JSON.stringify(e.paras);
      const ps = parseTx(ed.node, e);
      if (e.k === 'shape' && !ps.some((p) => p.runs.some((r) => r.t))) delete e.paras; else e.paras = ps;
      if (JSON.stringify(e.paras) !== before) commit('text');
    }
    this.onEditState?.(false); this.render();
  }
  /** Run a formatting command on the selected text while editing. */
  /** Sets the font size of the selected words, in slide pixels. */
  private saved: Range | null = null; private selOff?: () => void;
  /** True when words are selected in the text being edited (even if focus is in the side panel). */
  hasSel() { return !!this.editing && !!this.saved && !this.saved.collapsed; }
  private back() { const n = this.editing!.node; n.focus(); const g = getSelection()!; if (this.saved && !(g.rangeCount && n.contains(g.anchorNode) && !g.isCollapsed)) { g.removeAllRanges(); g.addRange(this.saved); } return n; }
  setSize(px: number) { if (!this.editing) return false; const n = this.back(); document.execCommand('fontSize', false, '7'); n.querySelectorAll<HTMLElement>('font[size="7"], span[style*="xxx-large"]').forEach((x) => { x.removeAttribute('size'); x.style.fontSize = px + 'px'; }); return true; }
  exec(cmd: string, val?: string) { if (!this.editing) return false; this.back(); document.execCommand(cmd, false, val); return true; }
  resolveFits() { this.slideEl?.querySelectorAll<HTMLElement>('.el').forEach((n) => { const e = this.el(n.dataset.id!); if (e) fitText(n, e); }); }
}
let commitKey = 0; void commitKey;

// ---- reading edited text back into the model ------------------------------------------------
const toHex = (c: string) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(c); return m ? rgbToHex(+m[1]!, +m[2]!, +m[3]!) : c; };
export function parseTx(tx: HTMLElement, e: El): Para[] {
  const base = getComputedStyle(tx);
  const baseW = parseInt(base.fontWeight) || 400, baseC = base.color;
  const out: Para[] = [];
  const runsOf = (root: Node): Run[] => {
    const runs: Run[] = [];
    const walk = (n: Node) => {
      if (n.nodeType === 3) {
        const t = n.textContent ?? ''; if (!t) return;
        const run: Run = { t }; let u = false, s = false, i = false, b = false, c = '', hl = '', z = 0, f = '', v = '';
        for (let p = n.parentElement; p && p !== tx; p = p.parentElement) {
          if (p.classList.contains('p') && p.parentElement === tx) break;
          const cs = getComputedStyle(p), dec = cs.textDecorationLine;
          if (dec.includes('underline')) u = true; if (dec.includes('line-through')) s = true;
          if (cs.fontStyle === 'italic') i = true;
          if ((parseInt(cs.fontWeight) || 400) >= 600 && baseW < 600) b = true;
          if (!c && cs.color !== baseC && p.style.color) c = toHex(cs.color);
          if (p.tagName === 'SUP' || p.style.verticalAlign === 'super') v = 'sup'; else if (p.tagName === 'SUB' || p.style.verticalAlign === 'sub') v = 'sub';
          if (!z && /px$/.test(p.style.fontSize)) z = Math.round(parseFloat(p.style.fontSize));
          if (!f && p.style.fontFamily) f = p.style.fontFamily.split(',')[0]!.replace(/["']/g, '').trim();
          if (!hl && p.style.backgroundColor && p.style.backgroundColor !== 'transparent') hl = toHex(cs.backgroundColor);
        }
        if (b) run.b = true; if (i) run.i = true; if (u) run.u = true; if (s) run.s = true; if (c && !e.tgrad) run.c = c; if (hl) run.hl = hl; if (z) run.z = z; if (f) run.f = f; if (v) run.v = v as 'sup';
        runs.push(run); return;
      }
      if (n.nodeName === 'BR') { runs.push({ t: '' }); return; }
      n.childNodes.forEach(walk);
    };
    walk(root); return runs;
  };
  const lines: Node[][] = []; let loose: Node[] = [];
  tx.childNodes.forEach((c) => {
    if (c instanceof HTMLElement && /^(DIV|P|LI)$/.test(c.tagName)) { if (loose.length) { lines.push(loose); loose = []; } lines.push([c]); }
    else loose.push(c);
  });
  if (loose.length) lines.push(loose);
  for (const ln of lines) {
    const host = ln.length === 1 && ln[0] instanceof HTMLElement && /^(DIV|P|LI)$/.test((ln[0] as HTMLElement).tagName) ? (ln[0] as HTMLElement) : null;
    const frag = document.createElement('div'); if (!host) ln.forEach((n) => frag.append(n.cloneNode(true)));
    const rs = runsOf(host ?? frag).filter((r, _i, a) => r.t || a.length === 1);
    const p: Para = { runs: rs.length ? mergeRuns(rs) : [{ t: '' }] };
    if (host) {
      const al = host.style.textAlign; if (al === 'center') p.al = 'c'; else if (al === 'right') p.al = 'r'; else if (al === 'justify') p.al = 'j'; else if (al === 'left') p.al = 'l';
      if (host.dataset.bul) p.bul = host.dataset.bul as Para['bul']; if (host.dataset.lvl) p.lvl = +host.dataset.lvl;
    }
    out.push(p);
  }
  return out.length ? out : [{ runs: [{ t: '' }] }];
}
function mergeRuns(rs: Run[]): Run[] {
  const o: Run[] = [];
  for (const r of rs) { const l = o[o.length - 1]; if (l && l.b === r.b && l.i === r.i && l.u === r.u && l.s === r.s && l.c === r.c && l.hl === r.hl && l.z === r.z && l.f === r.f && l.v === r.v) l.t += r.t; else o.push({ ...r }); }
  return o;
}
void hexToRgb;
