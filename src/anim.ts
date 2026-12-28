// Object animations and slide transitions, built on the Web Animations API so they run the same in the
// editor, the presenter and the exported web page.
import type { Anim, Slide, Transition } from './model';

type KF = Keyframe[];
export interface Fx { id: string; label: string; kind: 'in' | 'emph' | 'out'; emoji: string; kf: () => KF; by?: 'letter' | 'word'; ease?: string; dur?: number }
const E = (id: string, label: string, kind: Fx['kind'], emoji: string, kf: () => KF, extra: Partial<Fx> = {}): Fx => ({ id, label, kind, emoji, kf, ...extra });
const BOUNCE = 'cubic-bezier(.34,1.56,.64,1)';

export const FX: Fx[] = [
  // entrances
  E('fade', 'Fade in', 'in', '🌫️', () => [{ opacity: 0 }, { opacity: 1 }]),
  E('rise', 'Rise up', 'in', '⬆️', () => [{ opacity: 0, transform: 'translateY(60px)' }, { opacity: 1, transform: 'none' }]),
  E('drop', 'Drop in', 'in', '⬇️', () => [{ opacity: 0, transform: 'translateY(-120px)' }, { opacity: 1, transform: 'translateY(18px)', offset: 0.6 }, { opacity: 1, transform: 'translateY(-8px)', offset: 0.8 }, { opacity: 1, transform: 'none' }]),
  E('fromleft', 'Fly from left', 'in', '⬅️', () => [{ opacity: 0, transform: 'translateX(-500px)' }, { opacity: 1, transform: 'none' }]),
  E('fromright', 'Fly from right', 'in', '➡️', () => [{ opacity: 0, transform: 'translateX(500px)' }, { opacity: 1, transform: 'none' }]),
  E('zoom', 'Zoom in', 'in', '🔍', () => [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }]),
  E('pop', 'Pop', 'in', '🎈', () => [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.7 }, { opacity: 1, transform: 'none' }], { ease: BOUNCE }),
  E('spinin', 'Spin in', 'in', '🌀', () => [{ opacity: 0, transform: 'rotate(-360deg) scale(.2)' }, { opacity: 1, transform: 'none' }]),
  E('flipin', 'Flip in', 'in', '🪙', () => [{ opacity: 0, transform: 'perspective(800px) rotateX(-90deg)' }, { opacity: 1, transform: 'none' }]),
  E('blurin', 'Blur in', 'in', '🫧', () => [{ opacity: 0, filter: 'blur(24px)', transform: 'scale(1.1)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }]),
  E('wipein', 'Wipe in', 'in', '🧽', () => [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }]),
  E('circlein', 'Circle reveal', 'in', '⭕', () => [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)' }]),
  E('swing', 'Swing in', 'in', '🪅', () => [{ opacity: 0, transform: 'rotate(-60deg)', transformOrigin: 'top left' }, { opacity: 1, transform: 'rotate(12deg)', transformOrigin: 'top left', offset: 0.6 }, { opacity: 1, transform: 'none', transformOrigin: 'top left' }]),
  E('jelly', 'Jelly', 'in', '🍮', () => [{ opacity: 0, transform: 'scale(.3,1.5)' }, { opacity: 1, transform: 'scale(1.25,.8)', offset: 0.4 }, { transform: 'scale(.9,1.1)', offset: 0.65 }, { transform: 'scale(1.05,.95)', offset: 0.85 }, { opacity: 1, transform: 'none' }]),
  E('glitchin', 'Glitch in', 'in', '📺', () => [{ opacity: 0, transform: 'translateX(-14px)', filter: 'hue-rotate(90deg)' }, { opacity: 1, transform: 'translateX(12px)', filter: 'hue-rotate(-60deg)', offset: 0.2 }, { opacity: 0.3, transform: 'translateX(-8px)', offset: 0.4 }, { opacity: 1, transform: 'translateX(5px)', offset: 0.6 }, { opacity: 1, transform: 'none', filter: 'none' }], { ease: 'steps(8,end)' }),
  E('typein', 'Typewriter', 'in', '⌨️', () => [{ opacity: 0 }, { opacity: 1 }], { by: 'letter', ease: 'linear' }),
  E('wordsin', 'Words pop in', 'in', '🔤', () => [{ opacity: 0, transform: 'translateY(24px) scale(.9)' }, { opacity: 1, transform: 'none' }], { by: 'word' }),
  E('lettersin', 'Letters bounce', 'in', '🅰️', () => [{ opacity: 0, transform: 'translateY(-34px) rotate(-8deg)' }, { opacity: 1, transform: 'none' }], { by: 'letter', ease: BOUNCE }),
  // emphasis
  E('pulse', 'Pulse', 'emph', '💓', () => [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }]),
  E('wobble', 'Wobble', 'emph', '🍥', () => [{ transform: 'none' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }]),
  E('heartbeat', 'Heartbeat', 'emph', '❤️', () => [{ transform: 'scale(1)' }, { transform: 'scale(1.18)', offset: 0.14 }, { transform: 'scale(1)', offset: 0.28 }, { transform: 'scale(1.18)', offset: 0.42 }, { transform: 'scale(1)', offset: 0.7 }]),
  E('shake', 'Shake', 'emph', '📳', () => [{ transform: 'none' }, { transform: 'translateX(-12px)' }, { transform: 'translateX(12px)' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }]),
  E('floaty', 'Float', 'emph', '🎐', () => [{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }], { ease: 'ease-in-out' }),
  E('spin', 'Spin around', 'emph', '🎡', () => [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { ease: 'ease-in-out' }),
  E('flash', 'Flash', 'emph', '⚡', () => [{ opacity: 1 }, { opacity: 0.1 }, { opacity: 1 }, { opacity: 0.1 }, { opacity: 1 }]),
  E('tada', 'Ta-da', 'emph', '🎉', () => [{ transform: 'scale(1)' }, { transform: 'scale(.9) rotate(-4deg)', offset: 0.1 }, { transform: 'scale(1.15) rotate(5deg)', offset: 0.3 }, { transform: 'scale(1.15) rotate(-5deg)', offset: 0.5 }, { transform: 'scale(1.15) rotate(5deg)', offset: 0.7 }, { transform: 'scale(1)' }]),
  E('glowfx', 'Glow', 'emph', '✨', () => [{ filter: 'brightness(1)' }, { filter: 'brightness(1.5) drop-shadow(0 0 22px #fff)' }, { filter: 'brightness(1)' }]),
  E('rainbow', 'Colour shift', 'emph', '🌈', () => [{ filter: 'hue-rotate(0)' }, { filter: 'hue-rotate(360deg)' }], { ease: 'linear' }),
  E('grow', 'Grow', 'emph', '🌱', () => [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }], { ease: BOUNCE }),
  E('shrink', 'Shrink', 'emph', '🐜', () => [{ transform: 'scale(1)' }, { transform: 'scale(.7)' }]),
  // exits
  E('fadeout', 'Fade out', 'out', '🌫️', () => [{ opacity: 1 }, { opacity: 0 }]),
  E('zoomout', 'Zoom out', 'out', '🔎', () => [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.3)' }]),
  E('flyleft', 'Fly out left', 'out', '⬅️', () => [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-600px)' }]),
  E('flyright', 'Fly out right', 'out', '➡️', () => [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(600px)' }]),
  E('flyup', 'Fly up', 'out', '⬆️', () => [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-500px)' }]),
  E('falldown', 'Fall away', 'out', '🍂', () => [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(420px) rotate(24deg)' }], { ease: 'ease-in' }),
  E('spinout', 'Spin out', 'out', '🌀', () => [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'rotate(360deg) scale(.1)' }]),
  E('blurout', 'Blur out', 'out', '🫧', () => [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(24px)' }]),
  E('popout', 'Pop out', 'out', '💥', () => [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'scale(1.25)', offset: 0.4 }, { opacity: 0, transform: 'scale(0)' }]),
];
export const fxById = (id: string) => FX.find((f) => f.id === id);
export const EASES: Record<string, string> = { 'Smooth': 'ease-in-out', 'Quick start': 'ease-out', 'Slow start': 'ease-in', 'Even': 'linear', 'Bouncy': BOUNCE, 'Snappy': 'cubic-bezier(.2,.9,.1,1)' };

export function newAnim(el: string, fx: string): Anim {
  const f = fxById(fx)!;
  return { id: 'a' + Math.random().toString(36).slice(2, 9), el, kind: f.kind, fx, trig: 'click', dur: f.kind === 'emph' ? 700 : 600, delay: 0, ease: f.ease ?? EASES.Smooth!, by: f.by ?? 'all', rep: 1 };
}

// ---- splitting text for letter / word effects ----------------------------------
function splitText(host: HTMLElement, by: 'word' | 'letter'): HTMLElement[] {
  if (host.dataset.split === by) return [...host.querySelectorAll<HTMLElement>('.sp')];
  unsplit(host);
  const out: HTMLElement[] = [];
  const walk = (n: Node) => {
    for (const c of [...n.childNodes]) {
      if (c.nodeType === 3) {
        const txt = c.textContent ?? ''; const f = document.createDocumentFragment();
        const parts = by === 'word' ? txt.split(/(\s+)/) : [...txt];
        for (const p of parts) {
          if (!p) continue;
          if (/^\s+$/.test(p)) { f.append(p); continue; }
          const s = document.createElement('span'); s.className = 'sp'; s.textContent = p; s.style.display = 'inline-block'; s.style.whiteSpace = 'pre'; f.append(s); out.push(s);
        }
        c.replaceWith(f);
      } else if (c.nodeType === 1 && !(c as HTMLElement).classList.contains('bm')) walk(c);
    }
  };
  host.dataset.orig = host.innerHTML; walk(host); host.dataset.split = by;
  return out;
}
function unsplit(host: HTMLElement) { if (host.dataset.orig !== undefined) { host.innerHTML = host.dataset.orig; delete host.dataset.orig; delete host.dataset.split; } }

export interface StepPlan { anims: Anim[] }
/** Groups the slide's animations into steps: a "click" starts a new step, "with" and "after" join the one before. */
export function buildSteps(s: Slide): Anim[][] {
  const live = s.anims.filter((a) => s.els.some((e) => e.id === a.el));
  const steps: Anim[][] = [];
  for (const a of live) { if (a.trig === 'click' || !steps.length) steps.push([a]); else steps[steps.length - 1]!.push(a); }
  return steps;
}
const hasIn = (s: Slide, id: string) => s.anims.some((a) => a.el === id && a.kind === 'in');
export const stepIsAuto = (s: Slide) => !!s.anims[0] && s.anims[0].trig !== 'click';

export class AnimRunner {
  private steps: Anim[][];
  private i = 0;
  private running: Animation[] = [];
  private loops: Animation[] = [];
  constructor(private root: HTMLElement, private slide: Slide, private motion = true) { this.steps = buildSteps(slide); }
  get total() { return this.steps.length; }
  get done() { return this.i >= this.steps.length; }
  get index() { return this.i; }
  private target(id: string) { return this.root.querySelector<HTMLElement>(`.el[data-id="${id}"] > .in`); }
  /** Hide everything that will be revealed by an entrance effect. */
  prime() {
    for (const e of this.slide.els) if (hasIn(this.slide, e.id)) this.target(e.id)?.classList.add('pre');
    // exits that were already played in an earlier visit stay reset
    this.i = 0;
  }
  /** Plays the next step. Resolves when it finished. */
  next(): Promise<void> {
    const step = this.steps[this.i]; if (!step) return Promise.resolve();
    this.i++;
    if (!this.motion) { this.applyEnd(step); return Promise.resolve(); }
    const plans: Promise<unknown>[] = [];
    let cursor = 0, lastEnd = 0, lastStart = 0;
    step.forEach((a, idx) => {
      const f = fxById(a.fx); const t = this.target(a.el); if (!f || !t) return;
      const start = idx === 0 ? a.delay : a.trig === 'after' ? lastEnd + a.delay : lastStart + a.delay;
      const reps = a.rep === 0 ? Infinity : a.rep ?? 1;
      let end = start + a.dur * (Number.isFinite(reps) ? reps : 1);
      const by = a.by && a.by !== 'all' ? a.by : f.by;
      if (a.kind === 'in') t.classList.remove('pre');
      const animateOn = (node: HTMLElement, delay: number, dur: number) => {
        const an = node.animate(f.kf(), { delay, duration: dur, easing: a.ease || 'ease-in-out', fill: a.kind === 'emph' ? 'none' : 'both', iterations: reps });
        if (a.kind === 'emph' && !Number.isFinite(reps)) this.loops.push(an); else this.running.push(an);
        plans.push(an.finished.catch(() => undefined));
      };
      if (a.kind === 'in' && by && (by === 'letter' || by === 'word')) {
        const tx = t.querySelector<HTMLElement>('.tx');
        if (tx) {
          const parts = splitText(tx, by); const gap = Math.min(by === 'letter' ? 45 : 140, (a.dur * 0.7) / Math.max(1, parts.length));
          parts.forEach((p, i) => { const an = p.animate(f.kf(), { delay: start + i * gap, duration: a.dur * 0.6, easing: a.ease, fill: 'both' }); this.running.push(an); plans.push(an.finished.catch(() => undefined)); });
          end = start + parts.length * gap + a.dur * 0.6;
        } else animateOn(t, start, a.dur);
      } else animateOn(t, start, a.dur);
      lastStart = start; lastEnd = end; cursor = Math.max(cursor, end);
    });
    void cursor;
    return Promise.all(plans).then(() => undefined);
  }
  private applyEnd(step: Anim[]) {
    for (const a of step) {
      const t = this.target(a.el); if (!t) continue;
      if (a.kind === 'in') t.classList.remove('pre');
      if (a.kind === 'out') t.style.visibility = 'hidden';
    }
  }
  /** Jump to the end of every remaining step (used when going back or skipping ahead). */
  finishAll() { while (!this.done) { const step = this.steps[this.i++]!; this.applyEnd(step); } this.running.forEach((a) => { try { a.finish(); } catch { /* already done */ } }); }
  cancel() { this.running.forEach((a) => a.cancel()); this.loops.forEach((a) => a.cancel()); this.running = []; this.loops = []; }
}

/** Plays every animation of a slide once, at the same time as it would in a show (for the editor's Preview button). */
export async function previewSlide(root: HTMLElement, slide: Slide) {
  const r = new AnimRunner(root, slide); r.prime(); root.classList.add('chlive');
  while (!r.done) { await r.next(); await new Promise((x) => setTimeout(x, 350)); }
  setTimeout(() => { root.classList.remove('chlive'); root.querySelectorAll('.pre').forEach((n) => n.classList.remove('pre')); r.cancel(); root.querySelectorAll<HTMLElement>('.in').forEach((n) => { n.style.visibility = ''; }); root.querySelectorAll<HTMLElement>('.tx[data-orig]').forEach(unsplit); }, 1200);
}

// ---- transitions ---------------------------------------------------------------
export interface Tx { id: string; label: string; emoji: string; dirs?: boolean; hot?: boolean }
export const TRANSITIONS: Tx[] = [
  { id: 'none', label: 'None', emoji: '⏹️' }, { id: 'fade', label: 'Fade', emoji: '🌫️' }, { id: 'dissolve', label: 'Dreamy blur', emoji: '🫧', hot: true },
  { id: 'push', label: 'Push', emoji: '👉', dirs: true }, { id: 'cover', label: 'Cover', emoji: '🪟', dirs: true }, { id: 'uncover', label: 'Uncover', emoji: '📖', dirs: true },
  { id: 'zoom', label: 'Zoom in', emoji: '🔍' }, { id: 'zoomout', label: 'Zoom out', emoji: '🔎' }, { id: 'flip', label: 'Flip', emoji: '🪙', dirs: true },
  { id: 'cube', label: 'Cube', emoji: '🧊', dirs: true }, { id: 'cards', label: 'Cards', emoji: '🃏', dirs: true }, { id: 'wipe', label: 'Wipe', emoji: '🧽', dirs: true },
  { id: 'circle', label: 'Circle', emoji: '⭕' }, { id: 'heart', label: 'Heart wipe', emoji: '💖', hot: true }, { id: 'star', label: 'Star wipe', emoji: '⭐', hot: true },
  { id: 'split', label: 'Split', emoji: '↔️' }, { id: 'curtain', label: 'Curtain', emoji: '🎭' }, { id: 'spin', label: 'Spin', emoji: '🌀' },
  { id: 'glitch', label: 'Glitch', emoji: '📺', hot: true }, { id: 'drop', label: 'Drop', emoji: '⬇️' }, { id: 'pop', label: 'Pop', emoji: '🎈' },
  { id: 'swipeup', label: 'Swipe up', emoji: '📱', hot: true }, { id: 'morph', label: 'Morph', emoji: '🪄', hot: true },
];
const HEART = "M50 92C10 62 0 36 14 20C28 6 45 14 50 30C55 14 72 6 86 20C100 36 90 62 50 92Z";
const STAR = 'M50 2L62 36L98 38L70 60L80 96L50 76L20 96L30 60L2 38L38 36Z';
const maskUrl = (d: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='${d}' fill='black'/></svg>`)}")`;

export function transitionAnims(tr: Transition, fwd: boolean, W: number, H: number): { from?: Keyframe[]; to?: Keyframe[]; fromTop?: boolean; stage?: string } {
  const d = tr.dir ?? (fwd ? 'l' : 'r'); // the direction the new slide arrives from
  const dir = fwd ? d : ({ l: 'r', r: 'l', u: 'd', d: 'u' } as const)[d];
  const vec = { l: [W, 0], r: [-W, 0], u: [0, H], d: [0, -H] }[dir]; // where the new slide starts
  const tx = (x: number, y: number) => `translate(${x}px,${y}px)`;
  switch (tr.fx) {
    case 'fade': return { to: [{ opacity: 0 }, { opacity: 1 }] };
    case 'dissolve': return { from: [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(22px)' }], to: [{ opacity: 0, filter: 'blur(22px)' }, { opacity: 1, filter: 'blur(0)' }] };
    case 'push': return { from: [{ transform: 'none' }, { transform: tx(-vec[0]!, -vec[1]!) }], to: [{ transform: tx(vec[0]!, vec[1]!) }, { transform: 'none' }] };
    case 'cover': return { from: [{ transform: 'none', filter: 'brightness(1)' }, { transform: tx(-vec[0]! * 0.25, -vec[1]! * 0.25), filter: 'brightness(.6)' }], to: [{ transform: tx(vec[0]!, vec[1]!) }, { transform: 'none' }] };
    case 'uncover': return { fromTop: true, from: [{ transform: 'none' }, { transform: tx(-vec[0]!, -vec[1]!) }], to: [{ transform: tx(vec[0]! * 0.25, vec[1]! * 0.25), filter: 'brightness(.6)' }, { transform: 'none', filter: 'brightness(1)' }] };
    case 'zoom': return { from: [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.5)' }], to: [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }] };
    case 'zoomout': return { from: [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.5)' }], to: [{ opacity: 0, transform: 'scale(1.4)' }, { opacity: 1, transform: 'scale(1)' }] };
    case 'flip': { const ax = dir === 'u' || dir === 'd' ? 'X' : 'Y', sg = dir === 'l' || dir === 'd' ? 1 : -1; return { stage: 'persp', from: [{ transform: 'rotate' + ax + '(0)', backfaceVisibility: 'hidden' }, { transform: `rotate${ax}(${-90 * sg}deg)`, backfaceVisibility: 'hidden' }] as Keyframe[], to: [{ transform: `rotate${ax}(${90 * sg}deg)` }, { transform: 'rotate' + ax + '(0)' }] }; }
    case 'cube': { const sg = dir === 'l' ? 1 : -1; return { stage: 'persp', from: [{ transform: 'translateX(0) rotateY(0)', transformOrigin: sg > 0 ? '100% 50%' : '0% 50%' }, { transform: `translateX(${-W * sg / 2}px) rotateY(${-90 * sg}deg)`, transformOrigin: sg > 0 ? '100% 50%' : '0% 50%' }] as Keyframe[], to: [{ transform: `translateX(${W * sg / 2}px) rotateY(${90 * sg}deg)`, transformOrigin: sg > 0 ? '0% 50%' : '100% 50%' }, { transform: 'translateX(0) rotateY(0)', transformOrigin: sg > 0 ? '0% 50%' : '100% 50%' }] as Keyframe[] }; }
    case 'cards': return { from: [{ transform: 'none', opacity: 1 }, { transform: `${tx(-vec[0]! * 1.1, -vec[1]! * 1.1)} rotate(${dir === 'l' ? -14 : 14}deg)`, opacity: 1 }], to: [{ transform: 'scale(.88)', filter: 'brightness(.6)' }, { transform: 'scale(1)', filter: 'brightness(1)' }], fromTop: true };
    case 'wipe': { const cl = { l: ['inset(0 0 0 100%)', 'inset(0 0 0 0)'], r: ['inset(0 100% 0 0)', 'inset(0 0 0 0)'], u: ['inset(100% 0 0 0)', 'inset(0 0 0 0)'], d: ['inset(0 0 100% 0)', 'inset(0 0 0 0)'] }[dir]; return { to: [{ clipPath: cl[0] }, { clipPath: cl[1] }] }; }
    case 'circle': return { to: [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(80% at 50% 50%)' }] };
    case 'split': return { to: [{ clipPath: 'inset(50% 0 50% 0)' }, { clipPath: 'inset(0 0 0 0)' }] };
    case 'curtain': return { to: [{ clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0 0 0)' }] };
    case 'spin': return { from: [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'rotate(90deg) scale(.4)' }], to: [{ opacity: 0, transform: 'rotate(-120deg) scale(.2)' }, { opacity: 1, transform: 'none' }] };
    case 'glitch': return { from: [{ opacity: 1 }, { opacity: 1, transform: 'translateX(18px)', filter: 'hue-rotate(80deg)', offset: 0.3 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], to: [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1, transform: 'translateX(-22px) skewX(6deg)', filter: 'hue-rotate(-70deg)', offset: 0.55 }, { opacity: 1, transform: 'translateX(10px)', offset: 0.75 }, { opacity: 1, transform: 'none', filter: 'none' }] };
    case 'drop': return { to: [{ transform: `translateY(${-H}px)` }, { transform: 'translateY(30px)', offset: 0.65 }, { transform: 'translateY(-10px)', offset: 0.82 }, { transform: 'none' }] };
    case 'pop': return { from: [{ opacity: 1 }, { opacity: 0 }], to: [{ opacity: 0, transform: 'scale(.75)' }, { opacity: 1, transform: 'scale(1.05)', offset: 0.7 }, { opacity: 1, transform: 'none' }] };
    case 'swipeup': return { from: [{ transform: 'none' }, { transform: `translateY(${fwd ? -H : H}px)` }], to: [{ transform: `translateY(${fwd ? H : -H}px)` }, { transform: 'none' }] };
    default: return {};
  }
}

const finished = (a: Animation[]) => Promise.all(a.map((x) => x.finished.catch(() => undefined))).then(() => undefined);

/** Plays a transition between two slide roots stacked inside one stage. Resolves when it is over. */
export async function runTransition(stage: HTMLElement, from: HTMLElement | null, to: HTMLElement, tr: Transition, fwd = true, W = 1280, H = 720, motion = true) {
  const dur = Math.max(60, tr.dur || 500);
  const clean = () => { from?.remove(); [to, from].forEach((n) => { if (n) { n.getAnimations().forEach((a) => a.cancel()); n.style.cssText = n.style.cssText.replace(/-webkit-mask[^;]*;?|mask[^;]*;?/g, ''); } }); stage.classList.remove('persp'); to.querySelectorAll<HTMLElement>('.el').forEach((e) => { e.getAnimations().forEach((a) => a.cancel()); }); };
  if (!from || !motion || tr.fx === 'none') { clean(); return; }
  if (tr.fx === 'morph') return runMorph(stage, from, to, dur, clean);
  if (tr.fx === 'heart' || tr.fx === 'star') {
    const url = maskUrl(tr.fx === 'heart' ? HEART : STAR);
    Object.assign(to.style, { webkitMask: `${url} center / 0% no-repeat`, mask: `${url} center / 0% no-repeat` });
    const a = to.animate([{ webkitMaskSize: '0% 0%', maskSize: '0% 0%' }, { webkitMaskSize: '340% 340%', maskSize: '340% 340%' }] as Keyframe[], { duration: dur * 1.3, easing: 'ease-in', fill: 'forwards' });
    await finished([a]); clean(); return;
  }
  const p = transitionAnims(tr, fwd, W, H);
  if (p.stage === 'persp') stage.classList.add('persp');
  if (p.fromTop) { stage.append(from); }
  const opts: KeyframeAnimationOptions = { duration: dur, easing: tr.fx === 'drop' ? 'ease-in' : tr.fx === 'pop' ? BOUNCE : 'ease-in-out', fill: 'both' };
  const an: Animation[] = [];
  if (p.from) an.push(from.animate(p.from, opts));
  if (p.to) an.push(to.animate(p.to, opts));
  if (!an.length) { clean(); return; }
  await finished(an); clean();
}

async function runMorph(stage: HTMLElement, from: HTMLElement, to: HTMLElement, dur: number, clean: () => void) {
  const an: Animation[] = [];
  const key = (n: Element) => (n as HTMLElement).dataset.mk;
  const fromMap = new Map<string, HTMLElement>();
  from.querySelectorAll<HTMLElement>('.el[data-mk]').forEach((n) => fromMap.set(key(n)!, n));
  const used = new Set<HTMLElement>();
  const geo = (n: HTMLElement) => ({ x: parseFloat(n.style.left), y: parseFloat(n.style.top), w: parseFloat(n.style.width), h: parseFloat(n.style.height), r: parseFloat((/rotate\((-?[\d.]+)deg\)/.exec(n.style.transform) ?? [])[1] ?? '0') });
  to.querySelectorAll<HTMLElement>('.el[data-mk]').forEach((n) => {
    const f = fromMap.get(key(n)!); if (!f) return;
    used.add(f);
    const a = geo(f), b = geo(n), dx = a.x + a.w / 2 - (b.x + b.w / 2), dy = a.y + a.h / 2 - (b.y + b.h / 2);
    const sx = a.w / Math.max(1, b.w), sy = a.h / Math.max(1, b.h);
    const flip = (n.style.transform.includes('scaleX(-1)') ? ' scaleX(-1)' : '') + (n.style.transform.includes('scaleY(-1)') ? ' scaleY(-1)' : '');
    f.style.visibility = 'hidden';
    an.push(n.animate([{ transform: `translate(${dx}px,${dy}px) rotate(${a.r}deg) scale(${sx},${sy})${flip}` }, { transform: `translate(0,0) rotate(${b.r}deg) scale(1,1)${flip}` }], { duration: dur, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' }));
  });
  from.querySelectorAll<HTMLElement>('.el').forEach((n) => { if (!used.has(n)) an.push(n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur * 0.6, fill: 'both' })); });
  to.querySelectorAll<HTMLElement>('.el').forEach((n) => { if (!n.dataset.mk || !fromMap.has(n.dataset.mk)) an.push(n.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], { duration: dur, fill: 'both' })); });
  const bgFrom = from.querySelector<HTMLElement>('.sl-bg'), bgTo = to.querySelector<HTMLElement>('.sl-bg');
  if (bgTo) an.push(bgTo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur, fill: 'both' }));
  if (bgFrom) an.push(bgFrom.animate([{ opacity: 1 }, { opacity: 1 }], { duration: dur, fill: 'both' }));
  stage.append(to);
  await finished(an); clean();
}
