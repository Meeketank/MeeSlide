// Turns a slide into DOM. Used by the editor, thumbnails, the presenter and the stand-alone player.
import { mediaBlobUrl, mediaUrl } from './model';
import type { Bg, Deck, El, ImageFilter, Para, Run, Slide, Theme } from './model';
import { col, fontOf, paint, themeOf } from './themes';
import { LINEAR, PATHS } from './shapes';
import { illSvg } from './illustrations';
import { chartSvg } from './charts';
import runtimeCss from './slide.css?raw';

export const RUNTIME_CSS = runtimeCss;
let cssIn = false;
export function ensureCss() { if (cssIn || typeof document === 'undefined') return; cssIn = true; const st = document.createElement('style'); st.id = 'meeslide-rt'; st.textContent = runtimeCss; document.head.append(st); }

const NS = 'http://www.w3.org/2000/svg';
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
let gid = 0;

export function seeded(seed: number) { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }

/** Background effects, drawn with CSS so they animate for free. */
export function bgLayer(bg: Bg, t: Theme, still = false): HTMLElement {
  const root = document.createElement('div'); root.className = 'sl-bg' + (still ? ' still' : '');
  root.style.background = bg.paint === undefined ? paint(t.bg, t) : paint(bg.paint === 'th:bg' ? t.bg : bg.paint, t);
  if (bg.img) { const i = document.createElement('div'); i.className = 'sl-bgimg'; i.style.backgroundImage = `url("${mediaUrl(bg.img)}")`; root.append(i); }
  const fx = bg.fx && bg.fx !== 'theme' ? bg.fx : t.fx;
  const cs = (bg.fxc && bg.fxc.length ? bg.fxc : t.fxc).map((c) => col(c, t));
  if (!fx || fx === 'none') return root;
  const f = document.createElement('div'); f.className = 'fx fx-' + fx; root.append(f);
  const R = seeded(fx.length * 977 + 13);
  const c0 = cs[0] ?? '#fff', c1 = cs[1] ?? c0, c2 = cs[2] ?? c1;
  if (fx === 'aurora') f.innerHTML = [c0, c1, c2].map((c, i) => `<i style="background:radial-gradient(closest-side,${c}cc,transparent);left:${[-10, 40, 15][i]}%;top:${[-20, 30, 55][i]}%;animation-delay:${-i * 4}s"></i>`).join('');
  else if (fx === 'blobs') f.innerHTML = Array.from({ length: 6 }, (_, i) => `<i style="background:${cs[i % cs.length] ?? c0};left:${R() * 90}%;top:${R() * 90}%;width:${14 + R() * 22}%;height:${24 + R() * 30}%;animation-delay:${-R() * 12}s;animation-duration:${14 + R() * 12}s"></i>`).join('');
  else if (fx === 'stars') f.innerHTML = Array.from({ length: 70 }, () => { const sz = 1 + R() * 2.6; return `<i style="left:${R() * 100}%;top:${R() * 100}%;width:${sz}px;height:${sz}px;background:${cs[Math.floor(R() * cs.length)] ?? '#fff'};animation-delay:${-R() * 6}s;animation-duration:${2 + R() * 4}s"></i>`; }).join('');
  else if (fx === 'confetti') f.innerHTML = Array.from({ length: 34 }, () => `<i style="left:${R() * 100}%;width:${8 + R() * 10}px;height:${12 + R() * 14}px;background:${cs[Math.floor(R() * cs.length)] ?? '#f0f'};animation-delay:${-R() * 14}s;animation-duration:${9 + R() * 8}s;border-radius:${R() > 0.5 ? '50%' : '2px'}"></i>`).join('');
  else if (fx === 'sparkle') f.innerHTML = Array.from({ length: 16 }, () => `<b style="left:${R() * 96}%;top:${R() * 92}%;font-size:${14 + R() * 30}px;color:${cs[Math.floor(R() * cs.length)] ?? '#fff'};animation-delay:${-R() * 5}s">✦</b>`).join('');
  else if (fx === 'grid') f.innerHTML = `<div class="gr" style="--gc:${c0}"></div><div class="sun" style="background:linear-gradient(${c2},${c1})"></div>`;
  else if (fx === 'waves') f.innerHTML = [0, 1, 2].map((i) => `<svg viewBox="0 0 1200 200" preserveAspectRatio="none" style="animation-duration:${10 + i * 5}s;bottom:${i * 22}px;opacity:${0.55 - i * 0.14}"><path d="M0 100C150 20 300 20 450 100S750 180 900 100 1050 20 1200 100V200H0Z" fill="${cs[i % cs.length] ?? c0}"/><path d="M1200 100C1350 20 1500 20 1650 100S1950 180 2100 100 2250 20 2400 100V200H1200Z" fill="${cs[i % cs.length] ?? c0}" transform="translate(0 0)"/></svg>`).join('');
  else if (fx === 'orbs') f.innerHTML = Array.from({ length: 5 }, (_, i) => `<i style="left:${R() * 80}%;top:${R() * 80}%;width:${18 + R() * 16}%;height:${30 + R() * 30}%;background:radial-gradient(circle at 30% 30%,${cs[i % cs.length] ?? c0}ff,${cs[(i + 1) % cs.length] ?? c1}55);animation-delay:${-R() * 9}s"></i>`).join('');
  return root;
}

function runStyle(r: Run, e: El, t: Theme, base: number) {
  const s: string[] = [];
  const head = e.font === 'head';
  if (r.b) s.push(`font-weight:${head ? 800 : 700}`);
  if (r.i) s.push('font-style:italic');
  const td = [r.u ? 'underline' : '', r.s ? 'line-through' : ''].filter(Boolean).join(' ');
  if (td) s.push(`text-decoration:${td}`);
  if (r.c && !e.tgrad) s.push(`color:${col(r.c, t)}`);
  if (r.z) s.push(`font-size:${r.z}px`);
  if (r.f) s.push(`font-family:${fontOf(r.f, t)}`);
  if (r.v) s.push(`vertical-align:${r.v === 'sup' ? 'super' : 'sub'};font-size:.65em`);
  if (r.hl) s.push(`background:${col(r.hl, t)};border-radius:.18em;padding:0 .12em`);
  void base;
  return s.join(';');
}

/** For sideways text the lines stack across the box, so top/middle/bottom becomes a left/right position. */
const sideways = (e: El) => { if (!e.tdir) return ''; const va = e.va ?? (e.k === 'shape' ? 'm' : 't'); return `align-items:${va === 'm' ? 'center' : (va === 't') === (e.tdir === 'down') ? 'flex-end' : 'flex-start'};`; };
export function buildText(e: El, t: Theme): HTMLElement {
  const tx = document.createElement('div'); tx.className = 'tx';
  const size = e.size ?? 32;
  const head = e.font === 'head';
  tx.style.cssText = `font-family:${fontOf(e.font, t)};font-size:${size}px;font-weight:${head ? t.headW : 400};color:${col(e.color ?? 'th:text', t)};${e.cols && e.cols > 1 ? `column-count:${e.cols};column-gap:${Math.round(size)}px;` : ''}line-height:${e.lh ?? 1.2};letter-spacing:${e.ls ?? 0}em;${e.caps || (head && t.caps && e.caps !== false) ? 'text-transform:uppercase;' : ''}`;
  if (e.tgrad) tx.style.cssText += `background:linear-gradient(90deg,${e.tgrad.map((c) => col(c, t)).join(',')});-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;`;
  if (e.tstroke) tx.style.cssText += `-webkit-text-stroke:${e.tstroke.w}px ${col(e.tstroke.c, t)};paint-order:stroke fill;`;
  if (e.tshadow) tx.style.textShadow = `${e.tshadow.x}px ${e.tshadow.y}px ${e.tshadow.b}px ${col(e.tshadow.c, t)}`;
  if (e.tfx) tx.style.cssText += textFx(e, t);
  if (e.tdir) tx.style.cssText += `writing-mode:vertical-rl;height:100%;width:auto;max-width:100%;${e.tdir === 'up' ? 'transform:rotate(180deg);' : ''}`;
  for (const p of e.paras ?? [{ runs: [{ t: '' }] }]) {
    const d = document.createElement('div'); d.className = 'p';
    if (p.al) d.style.textAlign = ({ l: 'left', c: 'center', r: 'right', j: 'justify' })[p.al];
    const ind = (p.lvl ?? 0) * size * 1.1; if (p.lvl) d.dataset.lvl = String(p.lvl);
    if (p.bul) {
      d.dataset.bul = p.bul; d.style.paddingLeft = ind + size * 1.1 + 'px'; d.style.textIndent = -size * 1.1 + 'px';
    } else if (ind) d.style.paddingLeft = ind + 'px';
    let any = false;
    for (const r of p.runs) {
      if (!r.t) continue; any = true;
      const s = document.createElement('span'); s.textContent = r.t; const st = runStyle(r, e, t, size); if (st) s.style.cssText = st; d.append(s);
    }
    if (!any) d.append(document.createElement('br'));
    tx.append(d);
  }
  return tx;
}
export const textOf = (ps: Para[]) => ps.map((p) => p.runs.map((r) => r.t).join('')).join('\n');

/** Shrinks text that does not fit its box (like PowerPoint's shrink on overflow), and long words that would break in the middle. */
export function fitText(wrap: HTMLElement, e: El) {
  const tx = wrap.querySelector<HTMLElement>('.tx'); if (!tx || !e.auto || e.tdir) return;
  const box = wrap.querySelector<HTMLElement>('.txbox'); if (!box) return;
  let k = 1; tx.style.zoom = '1'; tx.style.overflowWrap = 'normal';
  const wide = () => tx.scrollWidth > tx.clientWidth ;
  for (let i = 0; i < 14 && k > 0.4 && wide(); i++) { k *= 0.93; tx.style.zoom = String(k); }
  tx.style.overflowWrap = '';
  for (let i = 0; i < 14 && tx.scrollHeight * k > box.clientHeight + 1 && k > 0.3; i++) { k *= 0.93; tx.style.zoom = String(k); }
}

/** How far each shrink-to-fit text box of a slide is scaled down, for files that have to state it. */
export async function fitScales(s: Slide, deck: Deck): Promise<Map<string, number>> {
  const host = document.createElement('div'), out = new Map<string, number>(); host.style.cssText = 'position:fixed;left:-99999px;top:0;pointer-events:none'; document.body.append(host);
  try {
    const root = renderSlide(s, deck, { still: true, fit: false }); host.append(root); void root.offsetHeight; if (document.fonts?.status === 'loading') await document.fonts.ready;
    for (const e of s.els) if (e.k === 'text' && e.auto) { const n = root.querySelector<HTMLElement>(`[data-id="${e.id}"]`); if (!n) continue; fitText(n, e); const z = Number(n.querySelector<HTMLElement>('.tx')?.style.zoom || 1); if (z < 1) out.set(e.id, z); }
  } finally { host.remove(); }
  return out;
}

const cut = (v: number) => Math.max(0, Math.min(1, v)).toFixed(3);
/** The adjustments plain CSS filters cannot do, as the inside of an SVG filter. */
export function filterSvg(f: ImageFilter | undefined, t: Theme): string {
  if (!f) return ''; const o: string[] = [];
  if (f.sh || f.hi) { const s = (f.sh ?? 0) / 100, g = (f.hi ?? 0) / 100, v = [cut(s > 0 ? s * 0.08 : 0), cut(0.25 + s * 0.14), cut(0.5 + (s + g) * 0.04), cut(0.75 + g * 0.14), cut(1 + (g < 0 ? g * 0.18 : 0))].join(' '); o.push(`<feComponentTransfer>${['R', 'G', 'B'].map((c) => `<feFunc${c} type="table" tableValues="${v}"/>`).join('')}</feComponentTransfer>`); }
  if (f.wa || f.ti) { const w = (f.wa ?? 0) / 100, g = (f.ti ?? 0) / 100; o.push(`<feColorMatrix values="${(1 + w * 0.22 + g * 0.06).toFixed(3)} 0 0 0 0 0 ${(1 + w * 0.03 - g * 0.16).toFixed(3)} 0 0 0 0 0 ${(1 - w * 0.26 + g * 0.06).toFixed(3)} 0 0 0 0 0 1 0"/>`); }
  if (f.sp) { const a = f.sp / 100; o.push(`<feConvolveMatrix order="3" preserveAlpha="true" kernelMatrix="0 ${-a} 0 ${-a} ${1 + 4 * a} ${-a} 0 ${-a} 0"/>`); }
  if (f.duo) { const [a, b] = f.duo.map((c) => { const x = col(c, t); return /^#[0-9a-f]{6}/i.test(x) ? [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255) : [0, 0, 0]; }) as [number[], number[]]; o.push(`<feColorMatrix values=".2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 0 0 0 1 0"/><feComponentTransfer>${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="table" tableValues="${a[i]!.toFixed(3)} ${b[i]!.toFixed(3)}"/>`).join('')}</feComponentTransfer>`); }
  return o.join('');
}
/** Puts all of a picture's adjustments on `img`. The SVG filter sits beside it, so it travels with the slide into exports. */
export function adjust(img: HTMLElement, f: ImageFilter | undefined, t: Theme, host: HTMLElement) {
  const svg = filterSvg(f, t); let css = filterCss(f);
  if (svg) { const id = 'pf' + ++gid, d = document.createElement('div'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = `<svg xmlns="${NS}" width="0" height="0"><filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">${svg}</filter></svg>`; host.append(d); css = `url(#${id}) ${css}`; }
  img.style.filter = css.trim();
}

/** The text of a vector picture, or nothing for photos. */
export function svgOf(src: string | undefined): string {
  const m = /^data:image\/svg\+xml[^,]*?(;base64)?,(.*)$/s.exec(mediaUrl(src)); if (!m) return '';
  try { return m[1] ? new TextDecoder().decode(Uint8Array.from(atob(m[2]!), (c) => c.charCodeAt(0))) : decodeURIComponent(m[2]!); } catch { return ''; }
}
const PAINTED = /((?:fill|stroke|stop-color|flood-color)\s*(?:=\s*["']|:)\s*)(#[0-9a-f]{3}(?:[0-9a-f]{3})?)(?![0-9a-f])/gi;
const full = (c: string) => (c.length === 4 ? '#' + [...c.slice(1)].map((x) => x + x).join('') : c).toLowerCase();
/** The colours a vector picture is painted with, most used first. */
export function svgColors(svg: string): string[] { const n = new Map<string, number>(); for (const m of svg.matchAll(PAINTED)) { const c = full(m[2]!); n.set(c, (n.get(c) ?? 0) + 1); } return [...n].sort((a, b) => b[1] - a[1]).map((x) => x[0]); }
export const recolor = (svg: string, map: Record<string, string>) => svg.replace(PAINTED, (all, pre: string, c: string) => { const to = map[full(c)]; return to ? pre + to : all; });
const tinted = new Map<string, string>();
/** Address of an element's picture, with its own colours put in. */
export function picUrl(e: El, t: Theme): string {
  if (!e.cmap || !Object.keys(e.cmap).length) return mediaUrl(e.src);
  const map = Object.fromEntries(Object.entries(e.cmap).map(([k, v]) => [k, col(v, t)])), key = e.src + JSON.stringify(map); let u = tinted.get(key); if (u) return u;
  const svg = svgOf(e.src); if (!svg) return mediaUrl(e.src);
  u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(recolor(svg, map)); if (tinted.size > 60) tinted.clear(); tinted.set(key, u); return u;
}

/** Lettering effects. Sizes are in em, so they grow with the text. */
export function textFx(e: El, t: Theme): string {
  const c = col(e.tfxc ?? 'th:a2', t), ink = col(e.color ?? 'th:text', t), hollow = `-webkit-text-fill-color:transparent;-webkit-text-stroke:.028em ${ink};`;
  switch (e.tfx) {
    case 'lift': return 'text-shadow:0 .05em .16em rgba(0,0,0,.5);';
    case 'hollow': return hollow;
    case 'splice': return `${hollow}text-shadow:.055em .055em 0 ${c};`;
    case 'echo': return `text-shadow:.05em .05em 0 color-mix(in srgb,${c} 55%,transparent),.1em .1em 0 color-mix(in srgb,${c} 25%,transparent);`;
    case 'glitch': return 'text-shadow:-.035em -.015em 0 #00e5ff,.035em .015em 0 #ff2bd6;';
    case 'neon': return `text-shadow:0 0 .04em #fff,0 0 .14em ${c},0 0 .32em ${c},0 0 .6em ${c};`;
    case 'block': return `text-shadow:${Array.from({ length: 8 }, (_, i) => `${((i + 1) * 0.011).toFixed(3)}em ${((i + 1) * 0.011).toFixed(3)}em 0 ${c}`).join(',')};`;
    default: return '';
  }
}

export function filterCss(f: ImageFilter | undefined) {
  if (!f) return '';
  const o: string[] = [];
  if (f.br !== undefined && f.br !== 100) o.push(`brightness(${f.br}%)`);
  if (f.co !== undefined && f.co !== 100) o.push(`contrast(${f.co}%)`);
  if (f.sa !== undefined && f.sa !== 100) o.push(`saturate(${f.sa}%)`);
  if (f.hu) o.push(`hue-rotate(${f.hu}deg)`);
  if (f.gr) o.push(`grayscale(${f.gr}%)`);
  if (f.se) o.push(`sepia(${f.se}%)`);
  if (f.inv) o.push(`invert(${f.inv}%)`);
  if (f.bl) o.push(`blur(${f.bl}px)`);
  return o.join(' ');
}

export function shapeSvg(e: El, t: Theme): string {
  const k = e.shape ?? 'rect', w = Math.max(1, e.w), h = Math.max(1, e.h);
  const id = 'g' + ++gid;
  const f = e.fill ?? null;
  let defs = '', fill = 'none';
  if (typeof f === 'string') fill = col(f, t);
  else if (f) {
    const a = ((f.a - 90) * Math.PI) / 180, x = Math.cos(a) / 2, y = Math.sin(a) / 2;
    defs = `<defs><linearGradient id="${id}" x1="${0.5 - x}" y1="${0.5 - y}" x2="${0.5 + x}" y2="${0.5 + y}">${f.g.map((c, i) => `<stop offset="${(i / Math.max(1, f.g.length - 1)) * 100}%" stop-color="${col(c, t)}"/>`).join('')}</linearGradient></defs>`;
    fill = `url(#${id})`;
  }
  const st = e.stroke ? `stroke="${col(e.stroke.c, t)}" stroke-width="${e.stroke.w}" ${e.stroke.dash === 'dash' ? `stroke-dasharray="${e.stroke.w * 3} ${e.stroke.w * 2}"` : e.stroke.dash === 'dot' ? `stroke-dasharray="0 ${e.stroke.w * 2}" stroke-linecap="round"` : ''} stroke-linejoin="round"` : '';
  const lin = LINEAR.has(k);
  const sw = e.stroke?.w ?? 0, inset = lin ? 0 : sw / 2;
  let body = '';
  if (k === 'rect') body = `<rect x="${inset}" y="${inset}" width="${Math.max(0, w - sw)}" height="${Math.max(0, h - sw)}" rx="${e.rad ?? 0}" fill="${fill}" ${st}/>`;
  else if (k === 'round') body = `<rect x="${inset}" y="${inset}" width="${Math.max(0, w - sw)}" height="${Math.max(0, h - sw)}" rx="${e.rad ?? Math.min(w, h) * 0.18}" fill="${fill}" ${st}/>`;
  else if (k === 'pill') body = `<rect x="${inset}" y="${inset}" width="${Math.max(0, w - sw)}" height="${Math.max(0, h - sw)}" rx="${Math.min(w, h) / 2}" fill="${fill}" ${st}/>`;
  else if (k === 'ellipse') body = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${Math.max(0, w / 2 - inset)}" ry="${Math.max(0, h / 2 - inset)}" fill="${fill}" ${st}/>`;
  else {
    const d = PATHS[k] ?? PATHS.triangle!;
    const lineStroke = lin ? (e.stroke ? st : `stroke="${typeof f === 'string' ? col(f, t) : col('th:a1', t)}" stroke-width="4" stroke-linecap="round"`) : st;
    body = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" width="${w}" height="${h}" overflow="visible"><path d="${d}" fill="${lin ? 'none' : fill}" fill-rule="evenodd" ${lineStroke} vector-effect="non-scaling-stroke"/></svg>`;
  }
  return `<svg xmlns="${NS}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="visible">${defs}${body}</svg>`;
}

function tableHtml(e: El, t: Theme): HTMLElement {
  const tb = e.table!, el = document.createElement('table'); el.className = 'tbl';
  const size = tb.size, line = col(tb.line, t);
  el.style.cssText = `font-size:${size}px;font-family:${fontOf(tb.font ?? e.font, t)};color:${col(e.color ?? 'th:text', t)};--ln:${line}`;
  const cols = tb.rows[0]?.length ?? 1, ws = tb.widths && tb.widths.length === cols ? tb.widths : Array(cols).fill(1 / cols);
  const cg = document.createElement('colgroup'); ws.forEach((x) => { const c = document.createElement('col'); c.style.width = x * 100 + '%'; cg.append(c); }); el.append(cg);
  tb.rows.forEach((row, ri) => {
    const tr = document.createElement('tr'), head = tb.hdr && ri === 0;
    row.forEach((cell) => {
      const td = document.createElement(head ? 'th' : 'td');
      td.textContent = cell;
      td.style.background = head ? col(tb.hc, t) : tb.band && ri % 2 === 0 ? col(tb.bc, t) : 'transparent';
      td.style.color = head ? col(tb.hf, t) : col(tb.bf, t);
      tr.append(td);
    });
    el.append(tr);
  });
  return el;
}

export function renderEl(e: El, deck: Deck, still = false): HTMLElement {
  const t = themeOf(deck);
  const w = document.createElement('div'); w.className = `el k-${e.k}`; w.dataset.id = e.id; if (e.mk) w.dataset.mk = e.mk;
  w.style.cssText = `left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;transform:rotate(${e.r}deg)${e.fx ? ' scaleX(-1)' : ''}${e.fy ? ' scaleY(-1)' : ''};${e.hide ? 'display:none;' : ''}`;
  const n = document.createElement('div'); n.className = 'in'; w.append(n);
  const fl: string[] = [];
  if (e.op !== undefined && e.op < 1) n.style.opacity = String(e.op);
  if (e.shadow && (e.k !== 'text' || !e.fill)) fl.push(`drop-shadow(${e.shadow.x}px ${e.shadow.y}px ${e.shadow.b}px ${col(e.shadow.c, t)})`);
  if (e.glow) { const g = e.gsize ?? 12; fl.push(`drop-shadow(0 0 ${g}px ${col(e.glow, t)}) drop-shadow(0 0 ${Math.round(g * 2.3)}px ${col(e.glow, t)})`); }
  if (e.blur) fl.push(`blur(${e.blur}px)`);
  if (fl.length) n.style.filter = fl.join(' ');
  if (e.k === 'text') {
    if (e.fill) n.style.background = paint(e.fill, t);
    if (e.stroke) n.style.border = `${e.stroke.w}px ${e.stroke.dash === 'dash' ? 'dashed' : e.stroke.dash === 'dot' ? 'dotted' : 'solid'} ${col(e.stroke.c, t)}`;
    if (e.rad) n.style.borderRadius = e.rad + 'px';
    if (e.shadow && e.fill) n.style.boxShadow = `${e.shadow.x}px ${e.shadow.y}px ${e.shadow.b}px ${col(e.shadow.c, t)}`;
    const box = document.createElement('div'); box.className = 'txbox'; box.style.cssText = `padding:${e.pad ?? 8}px;${sideways(e)}justify-content:${e.va === 'm' ? 'center' : e.va === 'b' ? 'flex-end' : 'flex-start'}`;
    box.append(buildText(e, t)); n.append(box);
  } else if (e.k === 'shape') {
    n.innerHTML = shapeSvg(e, t);
    if (e.paras && e.paras.some((p) => p.runs.some((r) => r.t))) {
      const box = document.createElement('div'); box.className = 'txbox over'; box.style.cssText = `padding:${e.pad ?? 12}px;${sideways(e)}justify-content:${e.va === 't' ? 'flex-start' : e.va === 'b' ? 'flex-end' : 'center'}`;
      box.append(buildText(e, t)); n.append(box);
    }
  } else if (e.k === 'image') {
    const img = document.createElement('img'); img.src = picUrl(e, t); img.alt = e.alt ?? ''; img.draggable = false; img.decoding = 'async';
    const f = e.filter, soft = f?.bl ?? 0, z = (e.crop?.[0] ?? 1) * (soft && (e.fit ?? 'cover') !== 'contain' ? 1 + (soft * 3) / Math.max(40, Math.min(e.w, e.h)) : 1); // a blurred picture is drawn a little bigger, so its edges stay full
    img.style.cssText = `object-fit:${e.fit ?? 'cover'};object-position:${e.crop?.[1] ?? 50}% ${e.crop?.[2] ?? 50}%;${z !== 1 ? `transform:scale(${z});` : ''}`; adjust(img, f, t, n);
    n.append(img); n.classList.add('clip');
    if (soft && f?.fo) { const top = img.cloneNode() as HTMLElement, at = `${f.fx ?? 50}% ${f.fy ?? 50}%`; adjust(top, { ...f, bl: 0 }, t, n); const m = `radial-gradient(circle farthest-side at ${at},#000 ${f.fo * 0.7}%,transparent ${f.fo * 1.25}%)`; top.style.position = 'absolute'; top.style.inset = '0'; top.style.setProperty('-webkit-mask-image', m); top.style.setProperty('mask-image', m); n.append(top); }
    if (f?.vg) { const v = document.createElement('div'); v.style.cssText = `position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent ${70 - f.vg * 0.35}%,rgba(0,0,0,${(f.vg / 100) * 0.85}) 125%)`; n.append(v); }
    const m = e.mask;
    if (m === 'ellipse') n.style.borderRadius = '50%';
    else if (m === 'round') n.style.borderRadius = (e.rad ?? 24) + 'px';
    else if (m === 'pill') n.style.borderRadius = '999px';
    else if (m && PATHS[m]) { const url = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='${NS}' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${PATHS[m]}' fill='black'/></svg>`)}")`; n.style.cssText += `;-webkit-mask:${url} center/100% 100% no-repeat;mask:${url} center/100% 100% no-repeat`; }
    else if (e.rad) n.style.borderRadius = e.rad + 'px';
    if (e.stroke && !m) n.style.outline = `${e.stroke.w}px solid ${col(e.stroke.c, t)}`;
  } else if (e.k === 'ill') {
    const a = col(e.c1 ?? 'th:a1', t), b = col(e.c2 ?? 'th:a2', t), c = col(e.c3 ?? 'th:a3', t);
    n.innerHTML = illSvg(e.ill ?? 'star', a, b, c, still ? '' : 'loop-' + (e.loop ?? 'none'), e.ills);
  } else if (e.k === 'table') {
    if (e.table) n.append(tableHtml(e, t));
    if (e.rad) { n.style.borderRadius = e.rad + 'px'; n.style.overflow = 'hidden'; }
  } else if (e.k === 'chart') {
    if (e.chart) n.innerHTML = chartSvg(e.chart, e.w, e.h, t, fontOf(e.font, t));
  } else if (e.k === 'embed') {
    n.classList.add('embed');
    const u = e.url ?? '';
    if (still || !/^https:\/\//i.test(u)) n.innerHTML = `<div class="embedph"><b>▶</b><span>${esc(u ? u.replace(/^https?:\/\//, '').slice(0, 60) : 'Add a web address')}</span></div>`;
    else { const f = document.createElement('iframe'); f.src = u; f.setAttribute('allow', 'autoplay; fullscreen; encrypted-media'); f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation allow-popups'); f.referrerPolicy = 'no-referrer'; f.loading = 'lazy'; n.append(f); }
  }
  if (e.k === 'media') {
    n.classList.add('embed', 'media', e.vid ? 'vid' : 'snd'); n.style.borderRadius = (e.rad ?? 0) + 'px'; if (e.vid) n.classList.add('clip');
    const badge = '<svg class="mbadge" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22"/><path d="' + (e.vid ? 'M19 15l15 9-15 9z' : 'M12 20h6l8-7v22l-8-7h-6zM31 18c3 3 3 9 0 12M35 14c5 5 5 15 0 20') + '"/></svg>';
    if (still) { n.innerHTML = (e.poster ? `<img src="${mediaUrl(e.poster)}" alt="">` : '') + badge; }
    else {
      const m = document.createElement(e.vid ? 'video' : 'audio'); m.preload = 'metadata'; m.loop = !!e.play?.loop; m.volume = e.play?.vol ?? 1; m.src = mediaBlobUrl(e.src);
      if (m instanceof HTMLVideoElement) { m.playsInline = true; if (e.poster) m.poster = mediaBlobUrl(e.poster); }
      m.dataset.auto = e.play?.auto ? '1' : ''; m.dataset.all = e.play?.all ? '1' : ''; n.append(m); n.insertAdjacentHTML('beforeend', badge); if (e.play?.hide) w.dataset.hideplay = '1';
    }
  }
  if (e.url && e.k !== 'embed') w.dataset.href = e.url;
  return w;
}

export interface RenderOpts { still?: boolean; fit?: boolean }
/** One slide at its natural size (deck.w x deck.h). Scale it with CSS transform. */
export function renderSlide(s: Slide, deck: Deck, o: RenderOpts = {}): HTMLElement {
  ensureCss();
  const t = themeOf(deck);
  const root = document.createElement('div'); root.className = 'sl' + (o.still ? ' still' : '');
  root.style.width = deck.w + 'px'; root.style.height = deck.h + 'px';
  root.style.setProperty('--text', col('th:text', t)); root.style.setProperty('--card', col('th:card', t));
  root.append(bgLayer(s.bg, t, o.still));
  if (deck.master && s !== deck.master && deck.master.els.length) { const m = document.createElement('div'); m.className = 'sl-els sl-master'; for (const e of deck.master.els) m.append(renderEl(e, deck, true)); root.append(m); }
  const layer = document.createElement('div'); layer.className = 'sl-els'; root.append(layer);
  for (const e of s.els) layer.append(renderEl(e, deck, o.still));
  const idx = deck.slides.indexOf(s), ft = deck.foot;
  if (ft && (ft.num || ft.text) && !(ft.skipFirst && idx === 0)) { const f = document.createElement('div'); f.className = 'sl-foot'; const fs = Math.round(deck.h / 34); f.style.cssText = `position:absolute;left:${fs * 2}px;right:${fs * 2}px;bottom:${fs * 0.8}px;display:flex;justify-content:space-between;font:600 ${fs}px Inter Variable,sans-serif;color:${col('th:mute', t)};pointer-events:none;opacity:.85`; const a = document.createElement('span'), b = document.createElement('span'); a.textContent = ft.text ?? ''; b.textContent = ft.num ? String(idx + 1) : ''; f.append(a, b); root.append(f); }
  if (o.fit !== false) {
    const fit = () => s.els.forEach((e) => { if (e.k === 'text' && e.auto) { const n = layer.querySelector<HTMLElement>(`[data-id="${e.id}"]`); if (n) fitText(n, e); } });
    requestAnimationFrame(() => { fit(); if (document.fonts?.status === 'loading') void document.fonts.ready.then(() => { if (root.isConnected) fit(); }); }); // measure again with the real font
  }
  return root;
}
/** Re-renders just one element in place. */
export function refreshEl(root: HTMLElement, e: El, deck: Deck) {
  const old = root.querySelector(`.sl-els > [data-id="${e.id}"]`); const nw = renderEl(e, deck);
  if (old) old.replaceWith(nw); else root.querySelector('.sl-els')?.append(nw);
  if (e.k === 'text' && e.auto) fitText(nw, e);
  return nw;
}

/** A scaled-down, non-animated copy for thumbnails. */
// A thumbnail's slide always fills its box, also when the page makes the box narrower or wider than asked.
const thumbFit = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver((es) => { for (const e of es) { const sl = e.target.firstElementChild as HTMLElement | null, w = e.contentRect.width; if (sl && w) sl.style.transform = `scale(${w / sl.offsetWidth})`; } });
export function thumb(s: Slide, deck: Deck, width: number): HTMLElement {
  const k = width / deck.w, box = document.createElement('div'); box.className = 'thumb';
  box.style.width = width + 'px'; box.style.height = deck.h * k + 'px';
  const r = renderSlide(s, deck, { still: true }); r.style.transform = `scale(${k})`; r.style.transformOrigin = '0 0';
  // Shadows cannot be seen this small, and every one costs a phone memory: many at once made iPhones close the page.
  if (width <= 400) r.querySelectorAll<HTMLElement>('[style*="drop-shadow"]').forEach((n) => { n.style.filter = /blur\([^)]*\)/.exec(n.style.filter)?.[0] ?? ''; });
  box.style.aspectRatio = `${deck.w} / ${deck.h}`; box.append(r); thumbFit?.observe(box); return box;
}
