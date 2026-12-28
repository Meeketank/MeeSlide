import type { Chart, ChartKind, Theme } from './model';
import { col, hexToRgb, rgbToHex } from './themes';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const nice = (n: number) => (Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : Math.abs(n) >= 1e4 ? (n / 1e3).toFixed(0) + 'k' : String(Math.round(n * 100) / 100));
const f1 = (n: number) => String(Math.round(n * 10) / 10);

export const CHART_KINDS: { k: ChartKind; name: string; group: string }[] = [
  { k: 'bar', name: 'Columns', group: 'Columns and bars' }, { k: 'hbar', name: 'Bars', group: 'Columns and bars' }, { k: 'stacked', name: 'Stacked columns', group: 'Columns and bars' }, { k: 'hstacked', name: 'Stacked bars', group: 'Columns and bars' }, { k: 'combo', name: 'Columns and line', group: 'Columns and bars' }, { k: 'lollipop', name: 'Lollipops', group: 'Columns and bars' }, { k: 'waterfall', name: 'Waterfall', group: 'Columns and bars' },
  { k: 'line', name: 'Line', group: 'Lines and areas' }, { k: 'area', name: 'Area', group: 'Lines and areas' }, { k: 'scatter', name: 'Dots', group: 'Lines and areas' },
  { k: 'pie', name: 'Pie', group: 'Circles' }, { k: 'donut', name: 'Donut', group: 'Circles' }, { k: 'rose', name: 'Rose', group: 'Circles' }, { k: 'radar', name: 'Radar', group: 'Circles' },
  { k: 'progress', name: 'Progress bars', group: 'Progress' }, { k: 'ring', name: 'Progress rings', group: 'Progress' }, { k: 'gauge', name: 'Gauge', group: 'Progress' }, { k: 'pictogram', name: 'People', group: 'Progress' },
  { k: 'funnel', name: 'Funnel', group: 'Special' }, { k: 'treemap', name: 'Tiles', group: 'Special' }, { k: 'heat', name: 'Heat map', group: 'Special' },
];
/** Kinds PowerPoint can hold as a real, editable chart. The others go into a .pptx as a picture. */
export const NATIVE = new Set<ChartKind>(['bar', 'hbar', 'stacked', 'hstacked', 'combo', 'line', 'area', 'scatter', 'pie', 'donut', 'radar']);
/** Kinds that draw only the first column of numbers, with one colour for each row. */
export const ONE = new Set<ChartKind>(['pie', 'donut', 'rose', 'progress', 'ring', 'gauge', 'pictogram', 'funnel', 'treemap', 'waterfall', 'lollipop']);

export function defaultChart(kind: ChartKind = 'bar'): Chart {
  return { kind, labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], series: [{ name: 'Views', vals: [12, 19, 8, 24, 17] }, { name: 'Likes', vals: [7, 11, 5, 15, 12] }], colors: ['th:a1', 'th:a2', 'th:a3', 'th:a4', 'th:a5'], legend: true, values: true, look: 'gradient', round: true, smooth: true };
}

let uidN = 0;
/** A smooth curve through points that never swings past them. */
function curve(p: (readonly [number, number])[]): string {
  if (p.length < 3) return p.map((q, i) => (i ? 'L' : 'M') + f1(q[0]) + ' ' + f1(q[1])).join('');
  const m = p.slice(1).map((q, i) => (q[1] - p[i]![1]) / (q[0] - p[i]![0] || 1)), t = p.map((_, i) => (i === 0 ? m[0]! : i === p.length - 1 ? m[i - 1]! : m[i - 1]! * m[i]! <= 0 ? 0 : (2 * m[i - 1]! * m[i]!) / (m[i - 1]! + m[i]!)));
  return p.map((q, i) => { if (!i) return `M${f1(q[0])} ${f1(q[1])}`; const a = p[i - 1]!, d = (q[0] - a[0]) / 3; return `C${f1(a[0] + d)} ${f1(a[1] + d * t[i - 1]!)} ${f1(q[0] - d)} ${f1(q[1] - d * t[i]!)} ${f1(q[0])} ${f1(q[1])}`; }).join('');
}
const PERSON = 'M12 2.200a4.300 4.300 0 1 1 0 8.600a4.300 4.300 0 0 1 0-8.600zM12 12.500c4.800 0 7.800 3 7.800 7.200V22H4.200v-2.300c0-4.200 3-7.200 7.800-7.200z';

/**
 * A chart drawn as plain SVG so it looks the same on the slide, in exports and in the web page.
 * The cx- classes only move inside a slide show or a .chlive box (slide.css); everywhere else the chart is simply finished.
 */
export function chartSvg(ch: Chart, w: number, h: number, t: Theme, font: string): string {
  const txt = col('th:text', t), mute = col('th:mute', t), bg = col('th:bg', t), id = 'cg' + ++uidN;
  const pal = ch.colors.length ? ch.colors.map((c) => col(c, t)) : [col('th:a1', t)], C = (i: number) => pal[i % pal.length]!;
  if (ch.kind === 'waterfall') pal.splice(1, 1, '#e5484d'); // what goes down is always red
  const mix = (c: string, to: string, k: number) => { if (!/^#[0-9a-f]{3,8}$/i.test(c)) return c; const a = hexToRgb(c), b = hexToRgb(to); return rgbToHex(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k); };
  const on = (c: string) => { if (!/^#[0-9a-f]{3,8}$/i.test(c)) return '#fff'; const [r, g, b] = hexToRgb(c); return r * 0.299 + g * 0.587 + b * 0.114 > 165 ? '#14182b' : '#fff'; };
  const V = (v: number) => esc((ch.pre ?? '') + nice(v) + (ch.suf ?? ''));
  const fs = Math.max(11, Math.min(20, Math.min(w, h) / 21)), n = ch.labels.length, one = ONE.has(ch.kind), first = ch.series[0]?.vals ?? [];
  const at = (i: number) => Number(first[i]) || 0;
  let defs = ''; const made = new Set<string>();
  /** The fill for colour i. dir: v columns, h bars, d anything else. */
  const F = (i: number, dir: 'v' | 'h' | 'd' = 'v') => {
    const c = C(i); if (ch.look === 'soft') return mix(c, bg, 0.45); if (ch.look !== 'gradient') return c;
    const k = `${id}${dir}${i % pal.length}`; if (!made.has(k)) { made.add(k); defs += `<linearGradient id="${k}" x1="0" y1="0" x2="${dir === 'v' ? 0 : 1}" y2="${dir === 'h' ? 0 : 1}"><stop offset="0" stop-color="${dir === 'h' ? mix(c, '#000000', 0.12) : mix(c, '#ffffff', 0.28)}"/><stop offset="1" stop-color="${dir === 'h' ? mix(c, '#ffffff', 0.28) : mix(c, '#000000', 0.12)}"/></linearGradient>`; } return `url(#${k})`;
  };
  const T = (x: number, y: number, s: string, o: { a?: string; c?: string; z?: number; b?: number; d?: number; cls?: string } = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.a ?? 'middle'}" fill="${o.c ?? txt}" font-size="${f1(fs * (o.z ?? 1))}"${o.b ? ` font-weight="${o.b}"` : ''}${o.d === undefined ? '' : ` class="cx-f" style="--d:${o.d.toFixed(2)}s"`}>${s}</text>`;
  const D = (i: number, step = 0.07) => `style="--d:${Math.min(1.2, i * step).toFixed(2)}s"`;
  const cut = (s: string, px: number, z = 1) => { const k = Math.max(1, Math.floor(px / (fs * z * 0.56))); return esc(s.length > k ? s.slice(0, Math.max(1, k - 1)) + '…' : s); };

  let body = '', top = 10; if (ch.title) { body += T(w / 2, 10 + fs * 1.1, cut(ch.title, w - 20, 1.25), { z: 1.25, b: 700 }); top += fs * 2.2; }
  // legend: under the chart, on as many rows as it needs
  const own = one || ch.vary, hasOwnNames = ['progress', 'ring', 'funnel', 'treemap', 'pictogram', 'waterfall', 'lollipop', 'gauge', 'heat'].includes(ch.kind);
  const names = ch.kind === 'pie' || ch.kind === 'donut' || ch.kind === 'rose' ? ch.labels : hasOwnNames || (own && ch.series.length < 2) ? [] : ch.series.map((s) => s.name);
  let bot = h - 8;
  if (ch.legend && names.length) {
    const wid = names.map((s) => Math.min(w - 20, s.length * fs * 0.56 + fs * 2.3)), rows: number[][] = [[]]; let x = 0;
    wid.forEach((q, i) => { if (x + q > w - 16 && rows[rows.length - 1]!.length) { rows.push([]); x = 0; } rows[rows.length - 1]!.push(i); x += q; });
    const show = rows.slice(0, Math.max(1, Math.floor((h * 0.3) / (fs * 1.55)))); bot -= show.length * fs * 1.55 + 4;
    show.forEach((r, ri) => { let lx = (w - r.reduce((a, i) => a + wid[i]!, 0)) / 2; const y = bot + 4 + (ri + 0.5) * fs * 1.55; r.forEach((i) => { body += `<circle cx="${f1(lx + fs * 0.5)}" cy="${f1(y)}" r="${f1(fs * 0.36)}" fill="${C(i)}"/>` + T(lx + fs * 1.15, y + fs * 0.35, cut(names[i]!, w - 20 - fs * 2), { a: 'start' }); lx += wid[i]!; }); });
  }
  const H = bot - top, cx = w / 2, cy = (top + bot) / 2, tau = Math.PI * 2, P = (a: number, r: number, x = cx, y = cy) => `${f1(x + r * Math.cos(a))} ${f1(y + r * Math.sin(a))}`;
  const arc = (r: number, a0: number, a1: number, x = cx, y = cy) => { a1 = Math.min(a1, a0 + tau * 0.9999); return `M${P(a0, r, x, y)}A${f1(r)} ${f1(r)} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${P(a1, r, x, y)}`; };
  const top100 = (v: number[]) => { const m = Math.max(1, ...v); return m <= 100 && (ch.suf === '%' || m > 10) ? 100 : m; };

  if (ch.kind === 'pie' || ch.kind === 'donut') {
    const vals = first.map((v) => Math.max(0, v)), sum = vals.reduce((a, b) => a + b, 0) || 1, r = Math.max(10, Math.min(w - 16, H - 8) / 2), ri = ch.kind === 'donut' ? r * 0.62 : 0, big = vals.indexOf(Math.max(...vals)); let a0 = -Math.PI / 2;
    body += `<g class="cx-t" style="transform-origin:${f1(cx)}px ${f1(cy)}px">`; let lab = '';
    vals.forEach((v, i) => {
      const a1 = a0 + (v / sum) * tau; if (v <= 0) return;
      const e = Math.min(a1, a0 + tau * 0.9999), l = e - a0 > Math.PI ? 1 : 0;
      body += `<path d="M${P(a0, r)}A${f1(r)} ${f1(r)} 0 ${l} 1 ${P(e, r)}${ri ? `L${P(e, ri)}A${f1(ri)} ${f1(ri)} 0 ${l} 0 ${P(a0, ri)}Z` : `L${f1(cx)} ${f1(cy)}Z`}" fill="${F(i, 'd')}" stroke="${bg}" stroke-width="${vals.length > 1 ? f1(Math.max(2, r / 45)) : 0}" stroke-linejoin="round"/>`;
      if (ch.values && v / sum > 0.045) { const am = (a0 + a1) / 2, rr = ri ? (r + ri) / 2 : r * 0.68; lab += T(cx + rr * Math.cos(am), cy + rr * Math.sin(am) + fs / 3, Math.round((v / sum) * 100) + '%', { b: 700, c: on(ch.look === 'soft' ? mix(C(i), bg, 0.45) : C(i)), d: 0.5 }); }
      a0 = a1;
    });
    body += '</g>' + lab;
    if (ri && big >= 0) { const z = Math.max(1, r / fs / 3.4); body += T(cx, cy + fs * z * 0.2, Math.round((vals[big]! / sum) * 100) + '%', { z, b: 800, d: 0.45 }) + T(cx, cy + fs * z * 0.2 + fs * 1.5, cut(ch.labels[big] ?? '', ri * 1.6), { c: mute, d: 0.55 }); }
  } else if (ch.kind === 'rose') {
    const mx = Math.max(1, ...first), r = Math.max(10, Math.min(w - 16, H - 8) / 2), st = tau / Math.max(1, n);
    ch.labels.forEach((_, i) => { const rr = r * Math.sqrt(Math.max(0, at(i)) / mx), a = i * st - Math.PI / 2; if (rr <= 0) return; body += `<path class="cx-p" style="--d:${(i * 0.07).toFixed(2)}s;transform-box:view-box;transform-origin:${f1(cx)}px ${f1(cy)}px" d="M${f1(cx)} ${f1(cy)}L${P(a, rr)}A${f1(rr)} ${f1(rr)} 0 ${n < 2 ? 1 : 0} 1 ${P(a + Math.min(st, tau * 0.9999), rr)}Z" fill="${F(i, 'd')}" stroke="${bg}" stroke-width="2.500"/>`; if (ch.values && rr > fs * 2.4) body += T(cx + rr * 0.7 * Math.cos(a + st / 2), cy + rr * 0.7 * Math.sin(a + st / 2) + fs / 3, V(at(i)), { b: 700, c: on(C(i)), d: 0.5 + i * 0.07 }); });
  } else if (ch.kind === 'radar') {
    const r = Math.max(10, Math.min(w - fs * 7, H - fs * 3.4) / 2), mx = Math.max(1, ...ch.series.flatMap((s) => s.vals)), A = (i: number) => (i / Math.max(1, n)) * tau - Math.PI / 2;
    for (let g = 1; g <= 4; g++) body += `<polygon points="${ch.labels.map((_, i) => P(A(i), (r * g) / 4).replace(' ', ',')).join(' ')}" fill="${g % 2 ? 'none' : mute}" fill-opacity=".05" stroke="${mute}" stroke-opacity=".3"/>`;
    ch.labels.forEach((l, i) => { const c = Math.cos(A(i)); body += `<line x1="${f1(cx)}" y1="${f1(cy)}" x2="${f1(cx + r * c)}" y2="${f1(cy + r * Math.sin(A(i)))}" stroke="${mute}" stroke-opacity=".3"/>` + T(cx + (r + fs * 0.7) * c, cy + (r + fs) * Math.sin(A(i)) + fs / 3, cut(l, w / 2 - r * Math.abs(c)), { a: c > 0.2 ? 'start' : c < -0.2 ? 'end' : 'middle' }); });
    ch.series.forEach((s, si) => { body += `<g class="cx-p" style="--d:${(si * 0.2).toFixed(2)}s;transform-box:view-box;transform-origin:${f1(cx)}px ${f1(cy)}px"><polygon points="${ch.labels.map((_, i) => P(A(i), (r * Math.max(0, s.vals[i] ?? 0)) / mx).replace(' ', ',')).join(' ')}" fill="${C(si)}" fill-opacity=".28" stroke="${C(si)}" stroke-width="3" stroke-linejoin="round"/>${ch.labels.map((_, i) => { const [x, y] = P(A(i), (r * Math.max(0, s.vals[i] ?? 0)) / mx).split(' '); return `<circle cx="${x}" cy="${y}" r="4" fill="${C(si)}" stroke="${bg}" stroke-width="1.500"/>`; }).join('')}</g>`; });
  } else if (ch.kind === 'progress') {
    const mx = top100(first), row = H / Math.max(1, n), bh = Math.min(row * 0.34, fs * 1.5);
    ch.labels.forEach((l, i) => { const y = top + i * row + row / 2, bw = Math.max(0, Math.min(1, at(i) / mx)) * (w - 16), rx = ch.round ? bh / 2 : 3;
      body += T(8, y - bh * 0.35, cut(l, w * 0.7), { a: 'start', b: 600 }) + (ch.values ? T(w - 8, y - bh * 0.35, V(at(i)), { a: 'end', b: 700, c: C(i), d: 0.4 + i * 0.07 }) : '') + `<rect x="8" y="${f1(y + bh * 0.1)}" width="${f1(w - 16)}" height="${f1(bh)}" rx="${f1(rx)}" fill="${mute}" fill-opacity=".18"/><rect class="cx-x" ${D(i)} x="8" y="${f1(y + bh * 0.1)}" width="${f1(bw)}" height="${f1(bh)}" rx="${f1(Math.min(rx, bw / 2))}" fill="${F(i, 'h')}"/>`; });
  } else if (ch.kind === 'ring') {
    const k = Math.min(6, n), mx = top100(first), solo = k < 2, r = Math.max(10, Math.min(solo ? w - 16 : w * 0.56, H - 8) / 2), sw = solo ? r * 0.2 : Math.min(r / (k + 1.1), r * 0.24), x = solo ? cx : 10 + r;
    for (let i = 0; i < k; i++) { const rr = r - sw / 2 - i * sw * 1.2, fr = Math.max(0, Math.min(1, at(i) / mx)); if (rr <= 1) break; body += `<circle cx="${f1(x)}" cy="${f1(cy)}" r="${f1(rr)}" fill="none" stroke="${C(i)}" stroke-opacity=".18" stroke-width="${f1(sw)}"/>`; if (fr > 0) body += `<path class="cx-l" ${D(i, 0.12)} pathLength="1" d="${arc(rr, -Math.PI / 2, -Math.PI / 2 + fr * tau, x)}" fill="none" stroke="${C(i)}" stroke-width="${f1(sw)}" stroke-linecap="${ch.round === false ? 'butt' : 'round'}"/>`; }
    if (solo) { const z = r / fs / 1.9; body += T(cx, cy + fs * z * 0.3, V(at(0)), { z, b: 800, d: 0.4 }) + T(cx, cy + fs * z * 0.3 + fs * 1.7, cut(ch.labels[0] ?? '', r * 1.3), { c: mute, d: 0.5 }); }
    else { const lx = x + r + fs * 1.6, step = Math.min(H / k, fs * 3.4); for (let i = 0; i < k; i++) { const y = cy + (i - (k - 1) / 2) * step; body += `<circle cx="${f1(lx)}" cy="${f1(y - fs * 0.35)}" r="${f1(fs * 0.4)}" fill="${C(i)}"/>` + T(lx + fs, y, cut(ch.labels[i]!, w - lx - fs * (ch.values ? 4 : 1.4)), { a: 'start' }) + (ch.values ? T(w - 8, y, V(at(i)), { a: 'end', b: 800, d: 0.4 + i * 0.1 }) : ''); } }
  } else if (ch.kind === 'gauge') {
    const mx = top100(first), fr = Math.max(0, Math.min(1, at(0) / mx)), r = Math.max(10, Math.min(w / 2 - 10, H - fs * 2)), sw = r * 0.24, y = top + (H + r - fs) / 2, q = r - sw / 2, cap = ch.round === false ? 'butt' : 'round';
    body += `<path d="${arc(q, Math.PI, tau, cx, y)}" fill="none" stroke="${mute}" stroke-opacity=".2" stroke-width="${f1(sw)}" stroke-linecap="${cap}"/>`; defs += `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${f1(cx - r)}" y1="0" x2="${f1(cx + r)}" y2="0"><stop offset="0" stop-color="${C(0)}"/><stop offset="1" stop-color="${C(1)}"/></linearGradient>`;
    if (fr > 0) body += `<path class="cx-l" pathLength="1" d="${arc(q, Math.PI, Math.PI + fr * Math.PI, cx, y)}" fill="none" stroke="${ch.look === 'gradient' ? `url(#${id}g)` : C(0)}" stroke-width="${f1(sw)}" stroke-linecap="${cap}"/>`;
    const z = r / fs / 2.3; body += T(cx, y - fs * 0.4, V(at(0)), { z, b: 800, d: 0.4 }) + T(cx, y + fs * 1.3, cut(ch.labels[0] ?? '', r * 1.4), { c: mute, d: 0.5 });
  } else if (ch.kind === 'pictogram') {
    const mx = top100(first), k = Math.min(6, Math.max(1, n)), solo = n < 2, per = solo ? 5 : 10, row = H / k, lw = n > 1 ? Math.min(w * 0.26, 10 + Math.max(...ch.labels.map((l) => l.length)) * fs * 0.58) : 0, vw = ch.values ? fs * 3.6 : 0, s = solo ? Math.min((w * 0.62) / 5, H / 2.1) : Math.min((w - lw - vw - 12) / 10, row * 0.86);
    for (let i = 0; i < k; i++) { const y = top + i * row + (row - s * (solo ? 2 : 1)) / 2, fill = Math.max(0, Math.min(10, (at(i) / mx) * 10)); if (n > 1) body += T(6, y + s / 2 + fs / 3, cut(ch.labels[i]!, lw), { a: 'start', b: 600 });
      for (let j = 0; j < 10; j++) { const x = 6 + lw + (j % per) * s, yy = y + Math.floor(j / per) * s, part = Math.max(0, Math.min(1, fill - j)), cid = `${id}p${i}_${j}`; body += `<path transform="translate(${f1(x)} ${f1(yy)}) scale(${(s / 24).toFixed(3)})" d="${PERSON}" fill="${mute}" fill-opacity=".22"/>`; if (part > 0) { if (part < 1) defs += `<clipPath id="${cid}"><rect x="0" y="0" width="${f1(4 + 16 * part)}" height="24"/></clipPath>`; body += `<g transform="translate(${f1(x)} ${f1(yy)}) scale(${(s / 24).toFixed(3)})"><g class="cx-p" ${D(j + i * 3, 0.05)}><path${part < 1 ? ` clip-path="url(#${cid})"` : ''} d="${PERSON}" fill="${C(i)}"/></g></g>`; } }
      if (solo) { const z = w / fs / 9; body += (ch.values ? T(5 * s + fs * 1.5, cy + fs * z * 0.2, V(at(0)), { a: 'start', b: 800, z, c: C(0), d: 0.6 }) : '') + T(5 * s + fs * 1.6, cy + fs * z * 0.2 + fs * 1.6, cut(ch.labels[0] ?? '', w - 5 * s - fs * 2), { a: 'start', c: mute, d: 0.7 }); }
      else if (ch.values) body += T(6 + lw + 10 * s + fs * 0.5, y + s / 2 + fs * 0.42, V(at(i)), { a: 'start', b: 800, z: 1.2, c: C(i), d: 0.6 }); }
  } else if (ch.kind === 'funnel') {
    const mx = Math.max(1, ...first), gap = 5, row = H / Math.max(1, n), W = (i: number) => Math.max(0.16, Math.max(0, at(Math.min(i, n - 1))) / mx) * (w - 16);
    ch.labels.forEach((l, i) => { const a = W(i), b = i < n - 1 ? W(i + 1) : a * 0.8, y = top + i * row, y2 = y + row - gap; body += `<path class="cx-p" ${D(i, 0.12)} d="M${f1(cx - a / 2)} ${f1(y)}L${f1(cx + a / 2)} ${f1(y)}L${f1(cx + b / 2)} ${f1(y2)}L${f1(cx - b / 2)} ${f1(y2)}Z" fill="${F(i, 'd')}" stroke="${ch.look === 'gradient' || ch.look === 'soft' ? 'none' : C(i)}" stroke-width="4" stroke-linejoin="round"/>`;
      const s = l + (ch.values ? '  ' : ''), fits = (s.length + (ch.values ? 5 : 0)) * fs * 0.58 < Math.min(a, b), c = fits ? on(ch.look === 'soft' ? mix(C(i), bg, 0.45) : C(i)) : txt, m = (y + y2) / 2 + fs * 0.35; body += fits || a > w * 0.7 ? T(cx, m, esc(s) + (ch.values ? `<tspan font-weight="800">${V(at(i))}</tspan>` : ''), { b: 600, c, d: 0.3 + i * 0.12 }) : T(cx + a / 2 + fs * 0.6, m, cut(l, (w - a) / 2 - fs) , { a: 'start', b: 600, d: 0.3 + i * 0.12 }) + (ch.values ? T(cx, m, V(at(i)), { b: 800, c: on(C(i)), d: 0.3 + i * 0.12 }) : ''); });
  } else if (ch.kind === 'treemap') {
    const it = ch.labels.map((l, i) => ({ l, i, v: Math.max(0, at(i)) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v);
    const lay = (a: typeof it, x: number, y: number, W: number, Hh: number, d: number): void => {
      if (!a.length) return; if (a.length === 1) { const q = a[0]!, c = on(ch.look === 'soft' ? mix(C(q.i), bg, 0.45) : C(q.i)), z = Math.max(0.8, Math.min(2.4, Math.min(W / fs / 5, Hh / fs / 3))); body += `<g class="cx-p" ${D(d, 0.09)}><rect x="${f1(x + 2.5)}" y="${f1(y + 2.5)}" width="${f1(Math.max(0, W - 5))}" height="${f1(Math.max(0, Hh - 5))}" rx="${ch.round ? 12 : 3}" fill="${F(q.i, 'd')}"/>${Hh > fs * 2 && W > fs * 3 ? T(x + fs * 0.9, y + fs * 1.6, cut(q.l, W - fs * 1.6), { a: 'start', b: 600, c }) + (ch.values && Hh > fs * (2.4 + z) ? T(x + fs * 0.9, y + Hh - fs * 0.9, V(q.v), { a: 'start', b: 800, z, c }) : '') : ''}</g>`; return; }
      const sum = a.reduce((s, q) => s + q.v, 0); let k = 1, acc = a[0]!.v; while (k < a.length - 1 && acc + a[k]!.v / 2 < sum / 2) acc += a[k++]!.v; const fr = acc / sum;
      if (W > Hh) { lay(a.slice(0, k), x, y, W * fr, Hh, d); lay(a.slice(k), x + W * fr, y, W * (1 - fr), Hh, d + k); } else { lay(a.slice(0, k), x, y, W, Hh * fr, d); lay(a.slice(k), x, y + Hh * fr, W, Hh * (1 - fr), d + k); }
    };
    lay(it, 4, top, w - 8, H, 0);
  } else if (ch.kind === 'heat') {
    const all = ch.series.flatMap((s) => s.vals), mx = Math.max(...all, 1), mn = Math.min(...all, 0), lw = Math.min(w * 0.25, 14 + Math.max(0, ...ch.series.map((s) => s.name.length)) * fs * 0.58), cw = (w - lw - 6) / Math.max(1, n), rh = (H - fs * 1.7) / Math.max(1, ch.series.length);
    ch.series.forEach((s, r) => { body += T(lw - 6, top + r * rh + rh / 2 + fs / 3, cut(s.name, lw), { a: 'end' }); ch.labels.forEach((_, i) => { const k = ((s.vals[i] ?? 0) - mn) / (mx - mn || 1), c = mix(mix(C(0), bg, 0.86), k > 0.5 ? C(1) : C(0), k); body += `<rect class="cx-p" ${D(i + r, 0.05)} x="${f1(lw + i * cw + 2)}" y="${f1(top + r * rh + 2)}" width="${f1(Math.max(0, cw - 4))}" height="${f1(Math.max(0, rh - 4))}" rx="${ch.round ? Math.min(10, rh / 4) : 2}" fill="${c}"/>`; if (ch.values && cw > fs * 2) body += T(lw + (i + 0.5) * cw, top + (r + 0.5) * rh + fs / 3, V(s.vals[i] ?? 0), { b: 600, c: on(c), d: 0.4 }); }); });
    ch.labels.forEach((l, i) => { body += T(lw + (i + 0.5) * cw, bot - fs * 0.3, cut(l, cw), { c: mute }); });
  } else body += axes();
  return `<svg class="ch${ch.still ? ' cx-off' : ''}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${esc(font)}" font-size="${f1(fs)}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;

  function axes(): string {
    const K = ch.kind, horiz = K === 'hbar' || K === 'hstacked', stacked = K === 'stacked' || K === 'hstacked', fall = K === 'waterfall', lab = fall ? [...ch.labels, 'Total'] : ch.labels, N = Math.max(1, lab.length);
    const run: number[] = [0]; if (fall) ch.labels.forEach((_, i) => run.push(run[i]! + at(i)));
    const ser = K === 'lollipop' || fall ? ch.series.slice(0, 1) : ch.series, all = fall ? run : ser.flatMap((s) => s.vals), sums = ch.labels.map((_, i) => ser.reduce((a, s) => a + Math.max(0, s.vals[i] ?? 0), 0));
    let mx = Math.max(...(stacked ? sums : all), 0), mn = stacked ? 0 : Math.min(0, ...all); if (mx === mn) mx = mn + 1;
    const step = niceStep((mx - mn) / 4); mx = Math.ceil(mx / step - 1e-9) * step; mn = Math.floor(mn / step + 1e-9) * step;
    const ticks: number[] = []; for (let v = mn; v <= mx + step / 1e6; v += step) ticks.push(Math.abs(v) < step / 1e6 ? 0 : v);
    const grid = ch.grid !== false, tw = Math.max(...ticks.map((v) => V(v).length)) * fs * 0.6 + 10, lw = Math.min(w * 0.32, Math.max(0, ...lab.map((l) => l.length)) * fs * 0.58 + 12), vw = ch.values && horiz && !stacked ? Math.max(0, ...all.map((v) => V(v).length)) * fs * 0.58 + 6 : 0;
    const x0 = horiz ? 6 + lw : grid ? 4 + tw : 10, x1 = w - 10 - vw, y0 = top + (ch.values && !horiz ? fs * 1.3 : 4), y1 = bot - (horiz && !grid ? 2 : fs * 1.8), pw = x1 - x0, ph = y1 - y0, band = (horiz ? ph : pw) / N;
    const val = (v: number) => (horiz ? x0 + ((v - mn) / (mx - mn)) * pw : y1 - ((v - mn) / (mx - mn)) * ph); let o = '';
    if (grid) for (const v of ticks) { const p = f1(val(v)), z = v === 0 ? '.5' : '.2'; o += horiz ? `<line x1="${p}" y1="${f1(y0)}" x2="${p}" y2="${f1(y1)}" stroke="${mute}" stroke-opacity="${z}"/>` + T(+p, y1 + fs * 1.3, V(v), { c: mute, z: 0.92 }) : `<line x1="${f1(x0)}" y1="${p}" x2="${f1(x1)}" y2="${p}" stroke="${mute}" stroke-opacity="${z}"/>` + T(x0 - 7, +p + fs / 3, V(v), { a: 'end', c: mute, z: 0.92 }); }
    else o += horiz ? '' : `<line x1="${f1(x0)}" y1="${f1(val(0))}" x2="${f1(x1)}" y2="${f1(val(0))}" stroke="${mute}" stroke-opacity=".45"/>`;
    const every = horiz ? Math.max(1, Math.ceil((fs * 1.2) / band)) : Math.max(1, Math.ceil(Math.min(10, Math.max(0, ...lab.map((l) => l.length))) * fs * 0.56 / band - 0.15));
    lab.forEach((l, i) => { if (i % every) return; const c = (i + 0.5) * band; o += horiz ? T(x0 - 8, y0 + c + fs / 3, cut(l, lw), { a: 'end' }) : T(x0 + c, y1 + fs * 1.4, cut(l, band * every + fs * 0.4)); });
    const sn = ser.length || 1, bars = K === 'combo' && sn > 1 ? ser.slice(0, -1) : ser, z0 = val(0), many = N * sn > 24;
    if (K === 'bar' || K === 'combo' || horiz || stacked || fall) {
      const bn = stacked ? 1 : bars.length, thick = Math.min(band * 0.74, 110 * bn) / bn, pad = (band - thick * bn) / 2, inset = bn > 1 ? thick * 0.06 : 0;
      bars.forEach((s, si) => (fall ? lab : ch.labels).forEach((_, i) => {
        let v = s.vals[i] ?? 0, a = z0, b = val(v), ci = ch.vary && bn < 2 && !stacked ? i : si;
        if (stacked) { v = Math.max(0, v); const before = bars.slice(0, si).reduce((q, r) => q + Math.max(0, r.vals[i] ?? 0), 0); a = val(before); b = val(before + v); }
        if (fall) { const last = i === N - 1; v = last ? run[N - 1]! : at(i); a = last ? z0 : val(run[i]!); b = val(run[i + 1] ?? run[i]!); if (last) b = val(v); ci = last ? 2 : v < 0 ? 1 : 0; }
        const p = (horiz ? y0 : x0) + i * band + pad + (stacked ? 0 : si * thick) + inset, th = thick - inset * 2, len = Math.abs(b - a), neg = horiz ? b < a : b > a; if (len < 0.05) return;
        const x = horiz ? Math.min(a, b) : p, y = horiz ? p : Math.min(a, b), bw = horiz ? len : th, bh = horiz ? th : len, tip = !stacked || !bars.slice(si + 1).some((q) => (q.vals[i] ?? 0) > 0), rr = tip ? Math.min(ch.round ? th / 2 : 4, th / 2, len) : 0, floating = fall, r2 = floating ? Math.min(rr, 8, len / 2) : rr;
        const d = floating ? `M${f1(x + r2)} ${f1(y)}h${f1(bw - 2 * r2)}q${f1(r2)} 0 ${f1(r2)} ${f1(r2)}v${f1(bh - 2 * r2)}q0 ${f1(r2)} ${f1(-r2)} ${f1(r2)}h${f1(2 * r2 - bw)}q${f1(-r2)} 0 ${f1(-r2)} ${f1(-r2)}v${f1(2 * r2 - bh)}q0 ${f1(-r2)} ${f1(r2)} ${f1(-r2)}z`
          : horiz ? (neg ? `M${f1(x + bw)} ${f1(y)}h${f1(rr - bw)}a${f1(rr)} ${f1(rr)} 0 0 0 ${f1(-rr)} ${f1(rr)}v${f1(bh - 2 * rr)}a${f1(rr)} ${f1(rr)} 0 0 0 ${f1(rr)} ${f1(rr)}h${f1(bw - rr)}z` : `M${f1(x)} ${f1(y)}h${f1(bw - rr)}a${f1(rr)} ${f1(rr)} 0 0 1 ${f1(rr)} ${f1(rr)}v${f1(bh - 2 * rr)}a${f1(rr)} ${f1(rr)} 0 0 1 ${f1(-rr)} ${f1(rr)}h${f1(rr - bw)}z`)
            : neg ? `M${f1(x)} ${f1(y)}v${f1(bh - rr)}a${f1(rr)} ${f1(rr)} 0 0 0 ${f1(rr)} ${f1(rr)}h${f1(bw - 2 * rr)}a${f1(rr)} ${f1(rr)} 0 0 0 ${f1(rr)} ${f1(-rr)}v${f1(rr - bh)}z` : `M${f1(x)} ${f1(y + bh)}v${f1(rr - bh)}a${f1(rr)} ${f1(rr)} 0 0 1 ${f1(rr)} ${f1(-rr)}h${f1(bw - 2 * rr)}a${f1(rr)} ${f1(rr)} 0 0 1 ${f1(rr)} ${f1(rr)}v${f1(bh - rr)}z`;
        const order = stacked ? i + si * 2 : i + si * 0.5; o += `<path class="${horiz ? (neg ? 'cx-xr' : 'cx-x') : neg ? 'cx-yd' : 'cx-y'}" ${D(order)} d="${d}" fill="${F(ci, horiz ? 'h' : 'v')}"${ch.look === 'soft' ? ` stroke="${C(ci)}" stroke-width="2"` : ''}/>`;
        if (fall && i < N - 1) o += `<line x1="${f1(p + th)}" y1="${f1(b)}" x2="${f1(p + band)}" y2="${f1(b)}" stroke="${mute}" stroke-dasharray="4 4" stroke-opacity=".6"/>`;
        if (ch.values && !many) { const wait = 0.45 + Math.min(1, order * 0.07); if (stacked) { if (len > fs * (horiz ? 2.2 : 1.4)) o += T(x + bw / 2, y + bh / 2 + fs / 3, V(v), { z: 0.9, b: 600, c: on(ch.look === 'soft' ? mix(C(ci), bg, 0.45) : C(ci)), d: wait }); } else if (horiz) o += T(neg ? x - 5 : x + bw + 6, y + bh / 2 + fs / 3, V(v), { a: neg ? 'end' : 'start', z: 0.92, b: 600, d: wait }); else if (th > fs * 1.1 || bn < 2) o += T(x + bw / 2, neg && !fall ? y + bh + fs : y - 6, V(v), { z: 0.92, b: 600, d: wait }); }
      }));
    }
    if (K === 'lollipop') ch.labels.forEach((_, i) => { const x = x0 + (i + 0.5) * band, y = val(at(i)), r = Math.max(5, Math.min(band * 0.26, fs * 1.25)), ci = ch.vary === false ? 0 : i; o += `<line class="cx-y" ${D(i)} x1="${f1(x)}" y1="${f1(z0)}" x2="${f1(x + 0.01)}" y2="${f1(y)}" stroke="${C(ci)}" stroke-opacity=".55" stroke-width="${f1(Math.max(3, r / 3))}" stroke-linecap="round"/><circle class="cx-p" style="--d:${(0.35 + i * 0.07).toFixed(2)}s" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${F(ci, 'd')}"/>`; if (ch.values) o += T(x, y - r - 5, V(at(i)), { z: 0.92, b: 600, d: 0.6 + i * 0.07 }); });
    if (['line', 'area', 'scatter'].includes(K) || (K === 'combo' && sn > 1)) ser.forEach((s, si) => {
      if (K === 'combo' && si < sn - 1) return; const pts = ch.labels.map((_, i) => [x0 + (i + 0.5) * band, val(s.vals[i] ?? 0)] as const); if (!pts.length) return;
      const d = ch.smooth ? curve(pts) : pts.map((p, i) => (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join(''), lead = si * 0.15;
      if (K === 'area') { const k = `${id}a${si}`; defs += `<linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C(si)}" stop-opacity=".62"/><stop offset="1" stop-color="${C(si)}" stop-opacity=".04"/></linearGradient>`; o += `<path class="cx-y" ${D(si, 0.15)} d="${d}L${f1(pts[pts.length - 1]![0])} ${f1(z0)}L${f1(pts[0]![0])} ${f1(z0)}Z" fill="${ch.look === 'gradient' ? `url(#${k})` : C(si)}"${ch.look === 'gradient' ? '' : ' fill-opacity=".28"'}/>`; }
      if (K !== 'scatter') o += `<path class="cx-l" ${D(si, 0.15)} pathLength="1" d="${d}" fill="none" stroke="${C(si)}" stroke-width="${f1(Math.max(3, fs / 4))}" stroke-linejoin="round" stroke-linecap="round"/>`;
      pts.forEach((p, i) => { const wait = lead + 0.25 + (i / N) * 0.8; if (N <= 24) o += `<circle class="cx-p" style="--d:${wait.toFixed(2)}s" cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(K === 'scatter' ? fs * 0.5 : Math.max(4, fs / 3.2))}" fill="${K === 'scatter' ? C(si) : bg}" stroke="${C(si)}" stroke-width="${f1(Math.max(2, fs / 6))}"${K === 'scatter' ? ' fill-opacity=".75"' : ''}/>`; if (ch.values && K !== 'combo' && !(i % every) && N * sn <= 24) o += T(p[0], p[1] - fs * 0.75, V(s.vals[i] ?? 0), { z: 0.92, b: 600, d: wait }); });
    });
    return o;
  }
}
function niceStep(raw: number) { const p = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1e-9)))), f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }

// ---- ready-made designs for the gallery --------------------------------------------------------
type Look = Partial<Omit<Chart, 'kind' | 'labels' | 'series'>>;
const TH = ['th:a1', 'th:a2', 'th:a3', 'th:a4', 'th:a5'], Q = ['Q1', 'Q2', 'Q3', 'Q4'], M6 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const mk = (name: string, kind: ChartKind, labels: string[], s: Record<string, number[]>, o: Look = {}): { name: string; chart: Chart } => ({ name, chart: { kind, labels, series: Object.entries(s).map(([n, vals]) => ({ name: n, vals })), colors: TH, legend: true, values: true, look: 'gradient', round: true, smooth: true, ...o } });
export const CHART_DESIGNS = [
  mk('Colourful columns', 'bar', M6, { Sales: [32, 45, 38, 61, 54, 78] }, { vary: true, grid: false }), mk('Side by side', 'bar', Q, { 'This year': [48, 62, 71, 90], 'Last year': [36, 44, 58, 63] }),
  mk('Soft columns', 'bar', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], { Visits: [120, 190, 150, 240, 210] }, { look: 'soft', round: false, vary: true }), mk('Clean columns', 'bar', Q, { Profit: [18, -6, 22, 31] }, { look: 'solid', round: false }),
  mk('Ranking bars', 'hbar', ['Design', 'Support', 'Price', 'Speed'], { Score: [92, 81, 67, 54] }, { vary: true, grid: false, suf: '%' }), mk('Compare bars', 'hbar', ['North', 'South', 'East', 'West'], { Plan: [60, 48, 72, 39], Actual: [66, 41, 80, 45] }),
  mk('Stacked columns', 'stacked', M6, { Online: [20, 28, 31, 38, 44, 52], Shop: [30, 26, 29, 24, 27, 22], Partners: [8, 12, 10, 16, 15, 20] }), mk('Stacked bars', 'hstacked', ['Team A', 'Team B', 'Team C'], { Done: [34, 28, 41], Doing: [12, 18, 9], Next: [8, 10, 6] }, { grid: false }),
  mk('Columns and line', 'combo', M6, { Revenue: [40, 52, 49, 68, 74, 91], Target: [45, 50, 56, 62, 70, 80] }), mk('Lollipops', 'lollipop', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], { Orders: [14, 22, 18, 30, 26, 37] }, { grid: false }), mk('Waterfall', 'waterfall', ['Start', 'Sales', 'Costs', 'Tax'], { Money: [40, 55, -28, -12] }, { colors: ['th:a1', '#ef5b6b', 'th:a2'] }),
  mk('Smooth area', 'area', M6, { Users: [12, 19, 17, 28, 34, 49] }, { values: false }), mk('Layered areas', 'area', M6, { Mobile: [30, 38, 35, 52, 60, 74], Desktop: [22, 25, 30, 28, 36, 40] }, { values: false }), mk('Smooth lines', 'line', M6, { Reach: [20, 35, 30, 48, 55, 72], Clicks: [10, 14, 22, 20, 31, 38] }, { values: false }),
  mk('Straight line', 'line', Q, { Growth: [12, 25, 19, 38] }, { smooth: false, suf: '%' }), mk('Dots', 'scatter', ['1', '2', '3', '4', '5', '6', '7'], { 'Group A': [12, 18, 15, 26, 22, 31, 35], 'Group B': [8, 9, 16, 14, 20, 19, 27] }, { values: false }),
  mk('Donut', 'donut', ['Social', 'Search', 'Email', 'Direct'], { Share: [42, 28, 18, 12] }), mk('Pie', 'pie', ['Rent', 'Food', 'Travel', 'Fun', 'Savings'], { Share: [35, 25, 15, 10, 15] }), mk('Rose', 'rose', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], { Hours: [4, 6, 5, 8, 7, 9, 3] }), mk('Radar', 'radar', ['Speed', 'Price', 'Quality', 'Design', 'Support'], { Us: [90, 70, 85, 95, 80], Them: [60, 88, 65, 55, 62] }, { look: 'solid' }),
  mk('Progress bars', 'progress', ['Design', 'Build', 'Testing', 'Launch'], { Done: [100, 72, 45, 20] }, { suf: '%' }), mk('Activity rings', 'ring', ['Move', 'Exercise', 'Stand'], { Done: [82, 64, 91] }, { suf: '%' }), mk('Big ring', 'ring', ['Goal reached'], { Done: [76] }, { suf: '%' }), mk('Gauge', 'gauge', ['Happy customers'], { Score: [87] }, { suf: '%' }),
  mk('People, one group', 'pictogram', ['Use it daily'], { Share: [70] }, { suf: '%' }), mk('People, by group', 'pictogram', ['18 to 24', '25 to 34', '35 to 50'], { Share: [80, 55, 32] }, { suf: '%' }),
  mk('Funnel', 'funnel', ['Visitors', 'Sign ups', 'Trials', 'Customers'], { People: [12000, 6400, 3100, 1400] }), mk('Tiles', 'treemap', ['Product', 'Marketing', 'Sales', 'Support', 'Office'], { Budget: [40, 24, 18, 11, 7] }, { suf: '%' }), mk('Heat map', 'heat', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], { Morning: [3, 5, 8, 6, 9], Noon: [7, 9, 6, 8, 5], Evening: [2, 4, 5, 9, 10] }),
];
