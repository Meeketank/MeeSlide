import type { Chart } from './model';
import { col } from './themes';
import type { Theme } from './model';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const nice = (n: number) => (Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : Math.abs(n) >= 1e4 ? (n / 1e3).toFixed(0) + 'k' : String(Math.round(n * 100) / 100));

export function defaultChart(kind: Chart['kind'] = 'bar'): Chart {
  return { kind, labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], series: [{ name: 'Views', vals: [12, 19, 8, 24, 17] }, { name: 'Likes', vals: [7, 11, 5, 15, 12] }], colors: ['th:a1', 'th:a2', 'th:a3', 'th:a4', 'th:a5'], legend: true, values: true };
}

/** A chart drawn as plain SVG so it looks the same on the slide, in exports and in the web page. */
export function chartSvg(ch: Chart, w: number, h: number, t: Theme, font: string): string {
  const txt = col('th:text', t), mute = col('th:mute', t);
  const pal = ch.colors.length ? ch.colors.map((c) => col(c, t)) : [col('th:a1', t)];
  const C = (i: number) => pal[i % pal.length]!;
  const fs = Math.max(11, Math.min(18, Math.min(w, h) / 22));
  const legendH = ch.legend && ch.series.length > 0 ? fs * 2.2 : 0;
  const titleH = ch.title ? fs * 2 : 0;
  const top = 10 + titleH, bot = h - 10 - legendH;
  let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${font}" font-size="${fs}">`;
  if (ch.title) out += `<text x="${w / 2}" y="${10 + fs}" text-anchor="middle" fill="${txt}" font-weight="700" font-size="${fs * 1.2}">${esc(ch.title)}</text>`;
  const n = ch.labels.length;
  const pie = ch.kind === 'pie' || ch.kind === 'donut';
  if (pie) {
    const vals = (ch.series[0]?.vals ?? []).map((v) => Math.max(0, v)), sum = vals.reduce((a, b) => a + b, 0) || 1;
    const cx = w / 2, cy = (top + bot) / 2, r = Math.max(10, Math.min(w, bot - top) / 2 - 8), ri = ch.kind === 'donut' ? r * 0.58 : 0;
    let a0 = -Math.PI / 2;
    vals.forEach((v, i) => {
      const a1 = a0 + (v / sum) * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0;
      const p = (a: number, rr: number) => `${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
      if (vals.length === 1 || a1 - a0 > Math.PI * 1.9999) out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C(i)}"/>${ri ? `<circle cx="${cx}" cy="${cy}" r="${ri}" fill="${col('th:bg', t)}"/>` : ''}`;
      else out += `<path d="M${p(a0, r)}A${r} ${r} 0 ${big} 1 ${p(a1, r)}${ri ? `L${p(a1, ri)}A${ri} ${ri} 0 ${big} 0 ${p(a0, ri)}Z` : `L${cx} ${cy}Z`}" fill="${C(i)}" stroke="${col('th:bg', t)}" stroke-width="2"/>`;
      if (ch.values && v > 0) { const am = (a0 + a1) / 2, rr = ri ? (r + ri) / 2 : r * 0.66; out += `<text x="${cx + rr * Math.cos(am)}" y="${cy + rr * Math.sin(am) + fs / 3}" text-anchor="middle" fill="#fff" font-weight="700" stroke="#0004" stroke-width=".4">${Math.round((v / sum) * 100)}%</text>`; }
      a0 = a1;
    });
    if (ch.legend) out += legend(ch.labels, C, w, h, fs, txt);
    return out + '</svg>';
  }
  if (ch.kind === 'radar') {
    const cx = w / 2, cy = (top + bot) / 2, r = Math.max(10, Math.min(w, bot - top) / 2 - fs * 1.6);
    const mx = Math.max(1, ...ch.series.flatMap((s) => s.vals));
    for (let g = 1; g <= 4; g++) out += `<polygon points="${ch.labels.map((_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return `${cx + (r * g / 4) * Math.cos(a)},${cy + (r * g / 4) * Math.sin(a)}`; }).join(' ')}" fill="none" stroke="${mute}" stroke-opacity=".35"/>`;
    ch.labels.forEach((l, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; out += `<line x1="${cx}" y1="${cy}" x2="${cx + r * Math.cos(a)}" y2="${cy + r * Math.sin(a)}" stroke="${mute}" stroke-opacity=".35"/><text x="${cx + (r + fs) * Math.cos(a)}" y="${cy + (r + fs) * Math.sin(a) + fs / 3}" text-anchor="middle" fill="${txt}">${esc(l)}</text>`; });
    ch.series.forEach((s, si) => { out += `<polygon points="${s.vals.map((v, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return `${cx + (r * v / mx) * Math.cos(a)},${cy + (r * v / mx) * Math.sin(a)}`; }).join(' ')}" fill="${C(si)}" fill-opacity=".3" stroke="${C(si)}" stroke-width="3"/>`; });
    if (ch.legend) out += legend(ch.series.map((s) => s.name), C, w, h, fs, txt);
    return out + '</svg>';
  }
  // axis charts
  const horiz = ch.kind === 'hbar', stacked = ch.kind === 'stacked';
  const all = ch.series.flatMap((s) => s.vals);
  const sums = ch.labels.map((_, i) => ch.series.reduce((a, s) => a + Math.max(0, s.vals[i] ?? 0), 0));
  let mx = stacked ? Math.max(1, ...sums) : Math.max(1, ...all), mn = stacked ? 0 : Math.min(0, ...all);
  const step = niceStep((mx - mn) / 4); mx = Math.ceil(mx / step) * step; if (mn < 0) mn = Math.floor(mn / step) * step;
  const left = horiz ? 10 + fs * 4 : 10 + fs * 2.8, right = w - 14, ph = bot - top - fs * 1.8, pw = right - left;
  const x0 = left, y0 = top, y1 = top + ph;
  const val = (v: number) => (horiz ? x0 + ((v - mn) / (mx - mn)) * pw : y1 - ((v - mn) / (mx - mn)) * ph);
  for (let v = mn; v <= mx + 1e-9; v += step) {
    const p = val(v);
    out += horiz ? `<line x1="${p}" y1="${y0}" x2="${p}" y2="${y1}" stroke="${mute}" stroke-opacity=".28"/><text x="${p}" y="${y1 + fs * 1.3}" text-anchor="middle" fill="${mute}">${nice(v)}</text>`
      : `<line x1="${x0}" y1="${p}" x2="${right}" y2="${p}" stroke="${mute}" stroke-opacity=".28"/><text x="${x0 - 6}" y="${p + fs / 3}" text-anchor="end" fill="${mute}">${nice(v)}</text>`;
  }
  const band = (horiz ? ph : pw) / Math.max(1, n);
  ch.labels.forEach((l, i) => {
    const c = (i + 0.5) * band;
    out += horiz ? `<text x="${x0 - 6}" y="${y0 + c + fs / 3}" text-anchor="end" fill="${txt}">${esc(l.slice(0, 12))}</text>` : `<text x="${x0 + c}" y="${y1 + fs * 1.3}" text-anchor="middle" fill="${txt}">${esc(l.slice(0, 12))}</text>`;
  });
  const sn = ch.series.length || 1;
  if (ch.kind === 'bar' || horiz || stacked) {
    const bw = (band * 0.72) / (stacked ? 1 : sn), gap = band * 0.14, zero = val(0);
    ch.series.forEach((s, si) => s.vals.forEach((v, i) => {
      let a = val(0), b = val(v);
      if (stacked) { const before = ch.series.slice(0, si).reduce((acc, q) => acc + Math.max(0, q.vals[i] ?? 0), 0); a = val(before); b = val(before + Math.max(0, v)); }
      const o = i * band + gap + (stacked ? 0 : si * bw);
      const r = horiz ? { x: Math.min(a, b), y: y0 + o, w: Math.abs(b - a), h: bw } : { x: x0 + o, y: Math.min(a, b), w: bw, h: Math.abs(b - a) };
      out += `<rect x="${r.x.toFixed(1)}" y="${r.y.toFixed(1)}" width="${Math.max(0, r.w).toFixed(1)}" height="${Math.max(0, r.h).toFixed(1)}" rx="${Math.min(6, bw / 4)}" fill="${C(si)}"/>`;
      if (ch.values && !stacked) out += horiz ? `<text x="${Math.max(a, b) + 4}" y="${r.y + bw / 2 + fs / 3}" fill="${txt}" font-size="${fs * 0.9}">${nice(v)}</text>` : `<text x="${r.x + bw / 2}" y="${(v >= 0 ? r.y : r.y + r.h) + (v >= 0 ? -4 : fs)}" text-anchor="middle" fill="${txt}" font-size="${fs * 0.9}">${nice(v)}</text>`;
      void zero;
    }));
  } else {
    ch.series.forEach((s, si) => {
      const pts = s.vals.map((v, i) => [x0 + (i + 0.5) * band, val(v)] as const);
      if (!pts.length) return;
      const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
      if (ch.kind === 'area') out += `<path d="${d}L${pts[pts.length - 1]![0]} ${y1}L${pts[0]![0]} ${y1}Z" fill="${C(si)}" fill-opacity=".28"/>`;
      if (ch.kind !== 'scatter') out += `<path d="${d}" fill="none" stroke="${C(si)}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`;
      pts.forEach((p, i) => { out += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${ch.kind === 'scatter' ? 6 : 4.5}" fill="${C(si)}" stroke="${col('th:bg', t)}" stroke-width="1.5"/>`; if (ch.values) out += `<text x="${p[0]}" y="${p[1] - 9}" text-anchor="middle" fill="${txt}" font-size="${fs * 0.9}">${nice(s.vals[i] ?? 0)}</text>`; });
    });
  }
  if (ch.legend && ch.series.length) out += legend(ch.series.map((s) => s.name), C, w, h, fs, txt);
  return out + '</svg>';
}
function niceStep(raw: number) { const p = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1e-9)))), f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }
function legend(names: string[], C: (i: number) => string, w: number, h: number, fs: number, txt: string) {
  const widths = names.map((n) => n.length * fs * 0.58 + fs * 2), total = widths.reduce((a, b) => a + b, 0);
  let x = (w - total) / 2, o = '';
  names.forEach((n, i) => { o += `<rect x="${x}" y="${h - fs * 1.7}" width="${fs}" height="${fs}" rx="${fs / 4}" fill="${C(i)}"/><text x="${x + fs * 1.3}" y="${h - fs * 0.85}" fill="${txt}">${esc(n)}</text>`; x += widths[i]!; });
  return o;
}
