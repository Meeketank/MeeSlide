// The slide show: transitions, click-by-click animations, laser pointer, pen, notes, timer and overview.
// Used by the Present button in the editor and by the exported web page (player.ts).
import type { Deck, Rec, Slide } from './model';
import { mediaBlobUrl } from './model';
import { renderSlide, ensureCss } from './render';
import { AnimRunner, runTransition, stepIsAuto } from './anim';

export interface ShowOpts { start?: number; onExit?: () => void; embedded?: boolean; loop?: boolean; notes?: boolean; hideUi?: boolean;
  /** Told after every move: where the show is, for the speaker window. */
  onState?: (s: ShowState) => void;
  /** Records timings, and the voice when a microphone is given. The result is handed over when the show ends. */
  record?: { mic: MediaStream | null; done: (takes: Map<string, Rec & { voice?: Blob }>) => void };
}
export interface ShowState { slide: Slide; next: Slide | null; pos: number; total: number; clicksLeft: number; ended: boolean }
export interface ShowApi { exit: () => void; next: () => void; back: () => void; goto: (i: number) => void; el: HTMLElement }

const mk = (cls: string, html = '') => { const d = document.createElement('div'); d.className = cls; if (html) d.innerHTML = html; return d; };
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function startShow(host: HTMLElement, deck: Deck, o: ShowOpts = {}): ShowApi {
  ensureCss();
  const order = deck.slides.map((s, i) => ({ s, i })).filter((x) => !x.s.hide);
  if (!order.length) { return { exit() { o.onExit?.(); }, next() { /* empty */ }, back() { /* empty */ }, goto() { /* empty */ }, el: host }; }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = mk('show' + (o.embedded ? ' embedded' : '')); root.tabIndex = 0;
  const stage = mk('stage'); stage.style.width = deck.w + 'px'; stage.style.height = deck.h + 'px';
  const ink = document.createElement('canvas'); ink.className = 'ink'; ink.width = deck.w; ink.height = deck.h; ink.style.width = deck.w + 'px'; ink.style.height = deck.h + 'px';
  const dot = mk('dot'), bar = mk('bar'), notes = mk('notes'), timer = mk('timer', '0:00'), grid = mk('grid'), help = mk('help'), jump = mk('jump'), black = mk('black'), endmsg = mk('endmsg');
  endmsg.innerHTML = '<div><b style="font-size:34px">That was the last slide</b><br><br>Press ← to go back or Esc to leave</div>';
  help.innerHTML = '<div><kbd>→</kbd><kbd>Space</kbd> next &nbsp; <kbd>←</kbd> back<br><kbd>G</kbd> all slides &nbsp; <kbd>N</kbd> notes &nbsp; <kbd>T</kbd> timer<br><kbd>L</kbd> laser &nbsp; <kbd>P</kbd> pen &nbsp; <kbd>H</kbd> highlighter &nbsp; <kbd>E</kbd> erase<br><kbd>B</kbd> black &nbsp; <kbd>W</kbd> white &nbsp; <kbd>F</kbd> full screen<br>Type a number then <kbd>Enter</kbd> to jump<br><kbd>Esc</kbd> leave</div>';
  const hud = mk('hud');
  const btn = (t: string, label: string, f: () => void) => { const b = document.createElement('button'); b.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${t}</svg>`; b.title = label; b.setAttribute('aria-label', label); b.onclick = (e) => { e.stopPropagation(); f(); root.focus(); }; return b; };
  const cnt = mk('cnt');
  const bPen = btn('<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>', 'Pen (P)', () => setTool(tool === 'pen' ? '' : 'pen')), bLas = btn('<circle cx="12" cy="12" r="3" fill="#ff4d5e" stroke="none"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>', 'Laser (L)', () => setTool(tool === 'laser' ? '' : 'laser'));
  hud.append(btn('<path d="M15 5l-7 7 7 7"/>', 'Back', () => goBack()), cnt, btn('<path d="M9 5l7 7-7 7"/>', 'Next', () => go()), btn('<rect x="4" y="5" width="7" height="6" rx="1"/><rect x="13" y="5" width="7" height="6" rx="1"/><rect x="4" y="13" width="7" height="6" rx="1"/><rect x="13" y="13" width="7" height="6" rx="1"/>', 'All slides (G)', () => toggle('showgrid')), btn('<path d="M5 3h14v18H5zM8 8h8M8 12h8M8 16h5"/>', 'Notes (N)', () => toggle('shownotes')), bLas, bPen, btn('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', 'Timer (T)', () => toggle('showtimer')), btn('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', 'Full screen (F)', () => fs()), btn('<path d="M6 6l12 12M18 6L6 18"/>', 'Leave (Esc)', () => exit()));
  if (!document.fullscreenEnabled) hud.querySelector('[aria-label^="Full screen"]')?.remove(); // an iPhone has no full screen for pages
  if (o.hideUi) hud.style.display = 'none';
  root.append(stage, ink, dot, bar, notes, timer, grid, help, jump, black, endmsg, hud); host.append(root);

  let pos = o.start && o.start >= 0 ? Math.max(0, order.findIndex((x) => x.i >= o.start!)) : 0;
  let cur: { root: HTMLElement; runner: AnimRunner } | null = null;
  let busy = false, tool: '' | 'pen' | 'laser' | 'hl' = '', t0 = Date.now(), ended = false, autoT = 0, k = 1, idleT = 0;
  const timerT = setInterval(() => { timer.textContent = fmt((Date.now() - t0) / 1000); }, 500);

  function layout() {
    const r = root.getBoundingClientRect(); k = Math.min(r.width / deck.w, r.height / deck.h) || 1;
    const x = (r.width - deck.w * k) / 2, y = (r.height - deck.h * k) / 2;
    for (const n of [stage, ink]) { n.style.transform = `translate(${x}px,${y}px) scale(${k})`; }
  }
  const ro = new ResizeObserver(layout); ro.observe(root);

  // ---- sound and video on the slides
  const music = new Set<HTMLMediaElement>(); // keeps playing across slides
  const play = (m: HTMLMediaElement) => { m.onplay = () => m.parentElement?.classList.add('playing'); m.onpause = m.onended = () => m.parentElement?.classList.remove('playing'); void m.play().catch(() => undefined); };
  const startMedia = (r: HTMLElement) => r.querySelectorAll<HTMLMediaElement>('.media > :is(video,audio)').forEach((m) => { if (m.dataset.auto && ![...music].some((x) => x.src === m.src && !x.paused)) play(m); });
  const stopMedia = (r: HTMLElement | undefined, all = false) => { r?.querySelectorAll<HTMLMediaElement>('.media > :is(video,audio)').forEach((m) => { if (m.dataset.all && !m.paused && !all) music.add(m); else m.pause(); }); if (all) music.forEach((m) => m.pause()); };
  // ---- the recorded run: voice, clicks and timings
  let recT: number[] = [], voice: HTMLAudioElement | null = null;
  const stopRec = () => { recT.forEach(clearTimeout); recT = []; };
  const playRec = (sl: Slide) => {
    if (!sl.rec || deck.norec || o.record) return false; stopRec();
    if (sl.rec.src) { voice = new Audio(mediaBlobUrl(sl.rec.src)); void voice.play().catch(() => undefined); }
    recT = [...sl.rec.clicks.map((t) => window.setTimeout(() => void next(), t)), window.setTimeout(() => void leave(), sl.rec.dur)]; return true;
  };
  const leave = async () => { while (cur && !cur.runner.done) await cur.runner.next(); await next(); };
  // ---- recording one
  const takes = new Map<string, Rec & { voice?: Blob }>(), saving: Promise<void>[] = [];
  let take: { id: string; t0: number; clicks: number[]; mr: MediaRecorder | null; parts: Blob[] } | null = null;
  const startTake = (sl: Slide) => { if (!o.record) return; const mr = o.record.mic ? new MediaRecorder(o.record.mic) : null; const t: NonNullable<typeof take> = { id: sl.id, t0: performance.now(), clicks: [], mr, parts: [] }; if (mr) { mr.ondataavailable = (e) => { if (e.data.size) t.parts.push(e.data); }; mr.start(); } take = t; };
  const endTake = () => { const t = take; if (!t) return; take = null; const r = { dur: Math.max(300, Math.round(performance.now() - t.t0)), clicks: t.clicks }; if (!t.mr) { takes.set(t.id, r); return; } const mr = t.mr; saving.push(new Promise((ok) => { mr.onstop = () => { takes.set(t.id, { ...r, voice: new Blob(t.parts, { type: mr.mimeType }) }); ok(); }; mr.stop(); })); };
  if (o.record) root.append(mk('reclight', o.record.mic ? 'Recording your voice and timing. Esc to finish.' : 'Timing your run. Esc to finish.'));

  const tell = () => { if (o.onState && cur) o.onState({ slide: slideAt(pos), next: pos < order.length - 1 ? slideAt(pos + 1) : null, pos, total: order.length, clicksLeft: cur.runner.total - cur.runner.index, ended }); };
  /** What the person's own keys and clicks do. A recorded run gives way to them. */
  const go = () => { stopRec(); void next(); }, goBack = () => { stopRec(); back(); };

  const slideAt = (p: number): Slide => order[p]!.s;
  const mount = (p: number) => { const sl = slideAt(p); const r = renderSlide(sl, deck); r.dataset.n = String(order[p]!.i); const runner = new AnimRunner(r, sl, !reduce); runner.prime(); return { root: r, runner }; };
  const clearInk = () => ink.getContext('2d')!.clearRect(0, 0, ink.width, ink.height);
  const upd = () => { cnt.textContent = `${pos + 1} / ${order.length}`; bar.style.width = ((pos + 1) / order.length) * 100 + '%'; notes.textContent = slideAt(pos).notes || 'No notes for this slide.'; grid.querySelectorAll('.gi').forEach((g, i) => g.classList.toggle('cur', i === pos)); };

  async function show(p: number, fwd = true, instant = false) {
    if (busy) return; busy = true; clearTimeout(autoT); stopRec(); voice?.pause(); voice = null; stopMedia(cur?.root); endTake();
    const from = cur?.root ?? null, n = mount(p);
    if (!fwd) n.runner.finishAll();
    stage.append(n.root);
    const tr = fwd && !instant ? slideAt(p).tr : { ...slideAt(p).tr, fx: instant ? 'none' : slideAt(p).tr.fx };
    if (cur) cur.runner.cancel();
    pos = p; upd(); clearInk(); endmsg.style.display = 'none'; ended = false;
    await runTransition(stage, from, n.root, tr, fwd, deck.w, deck.h, !reduce && !instant);
    cur = n; busy = false; startMedia(n.root); startTake(slideAt(p)); tell();
    const recorded = fwd && playRec(slideAt(p));
    if (stepIsAuto(slideAt(p)) && fwd) void n.runner.next().then(() => { tell(); if (!recorded) schedule(); });
    if (!recorded) schedule(true);
  }
  function schedule(fresh = false) {
    clearTimeout(autoT);
    const a = slideAt(pos).tr.auto;
    if (a && a > 0 && (cur?.runner.done ?? true)) autoT = window.setTimeout(() => void next(), a * 1000 + (fresh ? 0 : 0));
  }
  async function next() {
    if (busy || !cur) return;
    if (ended) return;
    if (!cur.runner.done) { if (take) take.clicks.push(Math.round(performance.now() - take.t0)); const p = cur.runner.next(); tell(); await p; if (!recT.length) schedule(); return; }
    if (pos < order.length - 1) await show(pos + 1, true);
    else if (o.loop) await show(0, true);
    else { ended = true; stopRec(); endTake(); stopMedia(cur.root, true); endmsg.style.display = 'grid'; tell(); if (o.record) exit(); }
  }
  function back() {
    if (busy || !cur) return;
    if (ended) { ended = false; endmsg.style.display = 'none'; return; }
    if (cur.runner.index > 0) { // step back inside the slide by replaying it up to one step less
      const target = cur.runner.index - 1, old = cur.root, sl = slideAt(pos), r = renderSlide(sl, deck), rn = new AnimRunner(r, sl, false); rn.prime();
      for (let i = 0; i < target; i++) void rn.next();
      stage.append(r); old.remove(); cur.runner.cancel(); cur = { root: r, runner: rn }; tell(); return;
    }
    if (pos > 0) void show(pos - 1, false);
  }
  const goto = (p: number) => { if (p >= 0 && p < order.length && p !== pos) void show(p, p > pos); };

  function toggle(c: string) { root.classList.toggle(c); if (c === 'showgrid') upd(); }
  async function fs() { try { if (document.fullscreenElement) await document.exitFullscreen(); else await root.requestFullscreen(); } catch { /* not allowed here */ } }
  function exit() { if (gone) return; gone = true; stopRec(); voice?.pause(); stopMedia(cur?.root, true); endTake(); if (o.record) { const f = o.record; void Promise.all(saving).then(() => f.done(takes)); } clearInterval(timerT); clearTimeout(autoT); clearTimeout(idleT); ro.disconnect(); document.removeEventListener('keydown', key, true); if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined); root.remove(); o.onExit?.(); }

  function setTool(t: typeof tool) { tool = t; root.classList.toggle('pen', t === 'pen' || t === 'hl'); root.classList.toggle('laser', t === 'laser'); bPen.classList.toggle('on', t === 'pen' || t === 'hl'); bLas.classList.toggle('on', t === 'laser'); ink.style.pointerEvents = t === 'pen' || t === 'hl' ? 'auto' : 'none'; }
  let num = '', gone = false;
  function key(e: KeyboardEvent) {
    if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const k = e.key;
    if (/^[0-9]$/.test(k)) { num += k; jump.textContent = 'Go to slide ' + num; jump.style.display = 'block'; e.preventDefault(); return; }
    if (k === 'Enter' && num) { goto(Math.min(order.length, parseInt(num, 10)) - 1); num = ''; jump.style.display = 'none'; e.preventDefault(); return; }
    if (num && k !== 'Shift') { num = ''; jump.style.display = 'none'; }
    const stop = () => { e.preventDefault(); e.stopPropagation(); };
    if (menu) { if (k === 'Escape') { stop(); shut(); root.focus(); return; } if (menu.contains(document.activeElement)) return; shut(); }
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter', 'n'].includes(k) && k !== 'n') { stop(); go(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { stop(); goBack(); }
    else if (k === 'Home') { stop(); goto(0); } else if (k === 'End') { stop(); goto(order.length - 1); }
    else if (k === 'Escape') { stop(); if (root.classList.contains('showgrid') || root.classList.contains('showhelp')) { root.classList.remove('showgrid', 'showhelp'); } else if (tool) setTool(''); else exit(); }
    else if (k === 'g' || k === 'G') toggle('showgrid'); else if (k === 'n' || k === 'N') toggle('shownotes'); else if (k === 't' || k === 'T') toggle('showtimer');
    else if (k === 'l' || k === 'L') setTool(tool === 'laser' ? '' : 'laser'); else if (k === 'p' || k === 'P') setTool(tool === 'pen' ? '' : 'pen'); else if (k === 'h' || k === 'H') { setTool('hl'); }
    else if (k === 'e' || k === 'E' || k === 'c' || k === 'C') clearInk();
    else if (k === 'b' || k === 'B') { root.classList.remove('whiteout'); root.classList.toggle('blackout'); } else if (k === 'w' || k === 'W') { root.classList.remove('blackout'); root.classList.toggle('whiteout'); }
    else if (k === 'f' || k === 'F') void fs(); else if (k === '?') toggle('showhelp');
  }
  document.addEventListener('keydown', key, true);

  // pointer: click to advance, laser, pen
  let drawing = false, lx = 0, ly = 0, sx = 0, sy = 0, moved = false;
  const pt = (e: PointerEvent) => { const r = root.getBoundingClientRect(); const x = (r.width - deck.w * k) / 2, y = (r.height - deck.h * k) / 2; return { x: (e.clientX - r.left - x) / k, y: (e.clientY - r.top - y) / k }; };
  root.addEventListener('pointermove', (e) => {
    root.classList.remove('idle'); clearTimeout(idleT); idleT = window.setTimeout(() => root.classList.add('idle'), 2600);
    const r = root.getBoundingClientRect(); dot.style.left = e.clientX - r.left + 'px'; dot.style.top = e.clientY - r.top + 'px';
    if (drawing) { const p = pt(e), c = ink.getContext('2d')!; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = tool === 'hl' ? 'rgba(255,230,0,.45)' : '#ff2d55'; c.lineWidth = tool === 'hl' ? 26 : 5; c.beginPath(); c.moveTo(lx, ly); c.lineTo(p.x, p.y); c.stroke(); lx = p.x; ly = p.y; }
    if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 8) moved = true;
  });
  root.addEventListener('pointerdown', (e) => { if (e.button || justShut || menu) return; sx = e.clientX; sy = e.clientY; moved = false; if ((tool === 'pen' || tool === 'hl') && !(e.target as HTMLElement).closest('.hud')) { drawing = true; const p = pt(e); lx = p.x; ly = p.y; ink.setPointerCapture?.(e.pointerId); } });
  root.addEventListener('pointerup', (e) => {
    const was = drawing; drawing = false;
    if (e.button || justShut || menu) return;
    if (was || (e.target as HTMLElement).closest('.hud,.grid,.help,.notes')) return;
    const dx = e.clientX - sx;
    if (moved && Math.abs(dx) > 50) { if (dx < 0) go(); else goBack(); return; }
    if (moved || tool === 'laser') return;
    const med = (e.target as HTMLElement).closest('.media')?.querySelector<HTMLMediaElement>('video,audio'); if (med) { if (med.paused) play(med); else med.pause(); return; }
    const link = (e.target as HTMLElement).closest<HTMLElement>('[data-href]');
    if (link) { const u = link.dataset.href!; if (/^#\d+$/.test(u)) goto(parseInt(u.slice(1), 10) - 1); else if (/^(https?:|mailto:)/i.test(u)) window.open(u, '_blank', 'noopener'); return; }
    const r = root.getBoundingClientRect(); if (e.clientX - r.left < r.width * 0.25) goBack(); else go();
  });
  // right-click menu; built here because this file also runs alone inside an exported web page
  let menu: HTMLElement | null = null, justShut = false;
  const shut = () => { menu?.remove(); menu = null; };
  root.addEventListener('contextmenu', (e) => {
    e.preventDefault(); e.stopPropagation(); shut(); if (o.hideUi) return;
    const m = menu = mk('ctx'); m.setAttribute('role', 'menu');
    const it = (label: string, key: string, f: () => void, on = false) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); if (on) b.className = 'on'; b.append(Object.assign(document.createElement('span'), { textContent: label }), Object.assign(document.createElement('small'), { textContent: key })); b.onclick = () => { shut(); f(); root.focus(); }; m.append(b); };
    const line = () => m.append(document.createElement('hr')), has = (c: string) => root.classList.contains(c);
    it('Next', 'Space', go); it('Back', 'Left arrow', goBack); it('First slide', 'Home', () => goto(0)); it('Last slide', 'End', () => goto(order.length - 1)); line();
    it('All slides', 'G', () => toggle('showgrid'), has('showgrid')); it('Notes', 'N', () => toggle('shownotes'), has('shownotes')); it('Timer', 'T', () => toggle('showtimer'), has('showtimer')); line();
    it('Arrow', '', () => setTool(''), !tool); it('Laser', 'L', () => setTool('laser'), tool === 'laser'); it('Pen', 'P', () => setTool('pen'), tool === 'pen'); it('Highlighter', 'H', () => setTool('hl'), tool === 'hl'); it('Erase the ink', 'E', clearInk); line();
    it('Black screen', 'B', () => { root.classList.remove('whiteout'); toggle('blackout'); }, has('blackout')); it('White screen', 'W', () => { root.classList.remove('blackout'); toggle('whiteout'); }, has('whiteout')); it('Full screen', 'F', () => void fs(), !!document.fullscreenElement); line();
    it('Keyboard keys', '?', () => toggle('showhelp')); it('End show', 'Esc', exit);
    root.append(m); const r = root.getBoundingClientRect(); m.style.left = Math.max(6, Math.min(e.clientX - r.left, r.width - m.offsetWidth - 6)) + 'px'; m.style.top = Math.max(6, Math.min(e.clientY - r.top, r.height - m.offsetHeight - 6)) + 'px';
  });
  root.addEventListener('pointerdown', (e) => { justShut = false; if (menu && !menu.contains(e.target as Node)) { shut(); justShut = true; } }, true);

  // overview grid
  order.forEach((x, i) => { const g = mk('gi'); const r = renderSlide(x.s, deck, { still: true, fit: false }); const w = 220; r.style.transform = `scale(${w / deck.w})`; r.style.transformOrigin = '0 0'; g.style.height = (deck.h * w) / deck.w + 'px'; g.style.width = '100%'; g.style.maxWidth = w + 'px'; g.append(r, Object.assign(document.createElement('em'), { textContent: String(i + 1) })); g.onclick = () => { root.classList.remove('showgrid'); goto(i); }; grid.append(g); });
  grid.addEventListener('click', (e) => { if (e.target === grid) root.classList.remove('showgrid'); });
  help.addEventListener('click', () => root.classList.remove('showhelp'));
  if (o.notes) root.classList.add('shownotes');
  layout(); root.focus();
  void show(pos, true, true);
  return { exit, goto, next: go, back: goBack, el: root };
}
