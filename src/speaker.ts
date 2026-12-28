// The speaker's own window: this slide, the next one, notes, a timer and the clock. The slides play in the main window.
import type { Deck } from './model';
import type { ShowApi, ShowState } from './show';
import { RUNTIME_CSS, thumb } from './render';
import { icon } from './icons';

const CSS = `html,body{margin:0;height:100%;background:#11131c;color:#eef0f8;font:15px/1.45 'Inter Variable',system-ui,sans-serif}
#sp{height:100%;display:grid;grid-template:auto minmax(0,1fr) auto/minmax(0,1.55fr) minmax(0,1fr);gap:12px 18px;padding:14px 18px;box-sizing:border-box}
header{grid-column:1/-1;display:flex;align-items:center;gap:10px}header b{font-size:26px;font-variant-numeric:tabular-nums}header .clk{margin-left:auto;color:#a5abc2;font-size:18px;font-variant-numeric:tabular-nums}
.now,.side{min-height:0;min-width:0}.now{display:grid;place-items:center}.side{display:grid;grid-template-rows:auto auto minmax(0,1fr);gap:8px}.side small,.lab{color:#a5abc2;font-size:13px}.thumb{overflow:hidden;border-radius:8px;position:relative;background:#000}
.notes{overflow:auto;resize:none;min-height:0;max-height:none;margin:0;box-sizing:border-box;background:#1b1e2b;border-radius:10px;padding:14px 16px;white-space:pre-wrap}
footer{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:10px}button{font:600 15px 'Inter Variable',system-ui,sans-serif;color:inherit;background:#262a3b;border:0;border-radius:9px;padding:9px 16px;cursor:pointer;display:inline-flex;gap:7px;align-items:center}button:hover{background:#343950}button svg *{stroke:currentColor!important}button.go{background:#6d4aff;color:#fff;padding:12px 30px}button:focus-visible{outline:2px solid #a28bff}
.end{color:#a5abc2;padding:26px 0}@media(max-width:700px){#sp{grid-template:auto auto minmax(0,1fr) auto/1fr}}`;

export interface Speaker { update: (s: ShowState) => void; attach: (a: ShowApi) => void; close: () => void }
/** Must be called from a click. Returns null when the browser blocked the window. */
export function openSpeaker(deck: Deck): Speaker | null {
  const w = window.open('', 'meeslide-speaker', 'popup,width=1180,height=720'); if (!w) return null;
  const d = w.document; d.head.replaceChildren(); d.body.replaceChildren(); d.title = 'Speaker view: ' + deck.title;
  document.querySelectorAll('style,link[rel=stylesheet]').forEach((n) => { const c = d.importNode(n, true); if (n instanceof HTMLLinkElement) (c as HTMLLinkElement).href = n.href; d.head.append(c); });
  d.head.append(Object.assign(d.createElement('style'), { textContent: RUNTIME_CSS + CSS }));
  const mk = (tag: string, cls = '', text = '') => { const n = d.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const btn = (label: string, f: () => void, cls = '', ic = '') => { const b = mk('button', cls) as HTMLButtonElement; if (ic) b.append(d.importNode(icon(ic, 17), true)); if (label) b.append(label); b.onclick = f; return b; };
  let api: ShowApi | null = null, st: ShowState | null = null, t0 = Date.now(), held = 0, size = Number(localStorage.getItem('meeslide.notesize')) || 20;
  const time = mk('b', '', '0:00'), clk = mk('span', 'clk'), now = mk('div', 'now'), next = mk('div'), notes = mk('div', 'notes'), cnt = mk('span', 'lab'), left = mk('span', 'lab');
  const hold = btn('Pause', () => { if (held) { t0 += Date.now() - held; held = 0; } else held = Date.now(); hold.textContent = held ? 'Go on' : 'Pause'; tick(); });
  const tick = () => { const s = Math.floor(((held || Date.now()) - t0) / 1000); time.textContent = (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + `${String(Math.floor(s / 60) % 60).padStart(s >= 3600 ? 2 : 1, '0')}:${String(s % 60).padStart(2, '0')}`; clk.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
  const zoom = (k: number) => { size = Math.min(48, Math.max(12, size + k)); notes.style.fontSize = size + 'px'; localStorage.setItem('meeslide.notesize', String(size)); };
  const root = mk('div'); root.id = 'sp'; const head = mk('header'), side = mk('div', 'side'), foot = mk('footer');
  head.append(time, hold, btn('Start again', () => { t0 = Date.now(); held = 0; hold.textContent = 'Pause'; tick(); }), left, clk);
  const bar = mk('div'); bar.style.cssText = 'display:flex;gap:8px;align-items:center'; const sm = btn('A', () => zoom(-2)), lg = btn('A', () => zoom(2)); sm.style.fontSize = '12px'; sm.setAttribute('aria-label', 'Smaller notes'); lg.setAttribute('aria-label', 'Larger notes'); bar.append(mk('small', '', 'Your notes'), sm, lg);
  const nx = mk('div'); nx.append(mk('small', '', 'Next'), next); side.append(nx, bar, notes);
  foot.append(btn('Back', () => api?.back(), '', 'prev'), cnt, btn('Next', () => api?.next(), 'go', 'next'), btn('End show', () => api?.exit()));
  root.append(head, now, side, foot); d.body.append(root); zoom(0); tick();
  const draw = () => {
    if (!st) return; const fitW = (box: HTMLElement, maxH: number) => Math.max(120, Math.min(box.clientWidth, (maxH * deck.w) / deck.h));
    now.replaceChildren(); now.append(d.adoptNode(thumb(st.slide, deck, fitW(now, now.clientHeight))));
    next.replaceChildren(st.next ? d.adoptNode(thumb(st.next, deck, fitW(side, w.innerHeight * 0.3))) : mk('div', 'end', 'This is the last slide.'));
    notes.textContent = st.slide.notes || 'No notes for this slide.'; notes.scrollTop = 0; cnt.textContent = `Slide ${st.pos + 1} of ${st.total}`;
    left.textContent = st.ended ? 'The show has ended.' : st.clicksLeft ? `${st.clicksLeft} more ${st.clicksLeft === 1 ? 'click' : 'clicks'} on this slide` : '';
  };
  const timer = setInterval(() => { if (w.closed) clearInterval(timer); else tick(); }, 500);
  w.addEventListener('resize', draw); d.addEventListener('contextmenu', (e) => e.preventDefault());
  w.addEventListener('keydown', (e) => { if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); api?.next(); } else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); api?.back(); } else if (e.key === 'Escape') api?.exit(); });
  return { update: (s) => { const same = st?.slide === s.slide; st = s; if (w.closed) return; if (same) { left.textContent = s.ended ? 'The show has ended.' : s.clicksLeft ? `${s.clicksLeft} more ${s.clicksLeft === 1 ? 'click' : 'clicks'} on this slide` : ''; } else draw(); }, attach: (a) => { api = a; }, close: () => { clearInterval(timer); if (!w.closed) w.close(); } };
}
