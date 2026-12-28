// Writes a real .pptx that PowerPoint, Google Slides, Keynote and LibreOffice open. Text stays editable, shapes are
// native shapes, tables are real tables and notes carry over. Things with no PowerPoint twin (illustrations,
// blobs, filtered pictures) become pictures. Charts, sounds and videos stay what they are. Transitions and animations are written.
import { fitScales } from '../render';
import JSZip from 'jszip';
import type { Deck, El, Paint, Para, Run, Shadow, ShapeKind, Slide, Theme } from '../model';
import { MEDIA, mediaUrl } from '../model';
import { col, themeOf } from '../themes';
import { elementPng, PAD } from './raster';
import { timingXml } from './pptx-anim';
import { chartWorkbook, chartXml } from './pptx-chart';
import { NATIVE } from '../charts';

const X = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
const EMU = (px: number) => Math.round(px * 9525);
const NSA = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

export function cssRgba(c: string): { hex: string; a: number } {
  c = c.trim();
  if (!c || c === 'transparent') return { hex: 'FFFFFF', a: 0 };
  let m = /^#([0-9a-f]{3,8})$/i.exec(c);
  if (m) { let s = m[1]!; if (s.length === 3 || s.length === 4) s = s.split('').map((x) => x + x).join(''); return { hex: s.slice(0, 6).toUpperCase(), a: s.length === 8 ? parseInt(s.slice(6), 16) / 255 : 1 }; }
  m = /rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:[\s,/]+([\d.]+))?/.exec(c);
  if (m) return { hex: [m[1], m[2], m[3]].map((v) => (+v!).toString(16).padStart(2, '0')).join('').toUpperCase(), a: m[4] !== undefined ? +m[4] : 1 };
  return { hex: '000000', a: 1 };
}
const clr = (c: string, t: Theme, extraAlpha = 1) => { const r = cssRgba(col(c, t)); const a = Math.round(r.a * extraAlpha * 100000); return `<a:srgbClr val="${r.hex}">${a < 100000 ? `<a:alpha val="${a}"/>` : ''}</a:srgbClr>`; };
const solid = (c: string, t: Theme, al = 1) => `<a:solidFill>${clr(c, t, al)}</a:solidFill>`;
function fillXml(p: Paint | undefined, t: Theme, al = 1): string {
  if (p === null || p === undefined) return '<a:noFill/>';
  if (typeof p === 'string') { const r = cssRgba(col(p, t)); return r.a === 0 ? '<a:noFill/>' : solid(p, t, al); }
  const n = p.g.length;
  return `<a:gradFill rotWithShape="1"><a:gsLst>${p.g.map((c, i) => `<a:gs pos="${Math.round((i / Math.max(1, n - 1)) * 100000)}">${clr(c, t, al)}</a:gs>`).join('')}</a:gsLst><a:lin ang="${(((p.a - 90) % 360) + 360) % 360 * 60000}" scaled="0"/></a:gradFill>`;
}
const lnXml = (s: El['stroke'], t: Theme) => (s ? `<a:ln w="${EMU(s.w)}">${solid(s.c, t)}<a:prstDash val="${s.dash === 'dash' ? 'dash' : s.dash === 'dot' ? 'sysDot' : 'solid'}"/><a:round/></a:ln>` : '<a:ln><a:noFill/></a:ln>');
const shadowXml = (s: Shadow | undefined, t: Theme) => { if (!s) return ''; const dist = Math.hypot(s.x, s.y), ang = ((Math.atan2(s.y, s.x) * 180) / Math.PI + 360) % 360; return `<a:effectLst><a:outerShdw blurRad="${EMU(s.b)}" dist="${EMU(dist)}" dir="${Math.round(ang * 60000)}" algn="ctr" rotWithShape="0">${clr(s.c, t)}</a:outerShdw></a:effectLst>`; };

const PRST: Partial<Record<ShapeKind, string>> = { rect: 'rect', round: 'roundRect', pill: 'roundRect', ellipse: 'ellipse', triangle: 'triangle', diamond: 'diamond', pentagon: 'pentagon', hexagon: 'hexagon', star: 'star5', burst: 'star12', arrow: 'rightArrow', chevron: 'chevron', heart: 'heart', cloud: 'cloud', bubble: 'wedgeRoundRectCallout', moon: 'moon', bolt: 'lightningBolt', plus: 'mathPlus', ring: 'donut', sparkle: 'star4', trapezoid: 'trapezoid', parallelogram: 'parallelogram', cross: 'mathMultiply', rtriangle: 'rtTriangle', octagon: 'octagon', star6: 'star6', star8: 'star8', teardrop: 'teardrop', frame: 'frame', corner: 'corner', arrowl: 'leftArrow', arrowu: 'upArrow', arrowd: 'downArrow', arrowlr: 'leftRightArrow', homeplate: 'homePlate', oval: 'wedgeEllipseCallout', document: 'flowChartDocument', minus: 'mathMinus', equals: 'mathEqual', bracel: 'leftBrace', bracer: 'rightBrace' };

const fontName = (f: string | undefined, t: Theme) => { const n = !f || f === 'body' ? t.body : f === 'head' ? t.head : f; return n.replace(' Variable', ''); };
/** The nearest PowerPoint has to the lettering effects: a glow or one shadow. */
function textEffect(e: El, t: Theme, size: number): string {
  const c = e.tfxc ?? 'th:a2', shd = (x: number, y: number, b: number, k: string, a = 1) => `<a:effectLst><a:outerShdw blurRad="${EMU(b)}" dist="${EMU(Math.hypot(x, y))}" dir="${Math.round((((Math.atan2(y, x) * 180) / Math.PI + 360) % 360) * 60000)}" algn="tl" rotWithShape="0">${clr(k, t, a)}</a:outerShdw></a:effectLst>`;
  switch (e.tfx) {
    case 'lift': return shd(0, size * 0.05, size * 0.16, '#000000', 0.5);
    case 'splice': return shd(size * 0.055, size * 0.055, 0, c);
    case 'echo': return shd(size * 0.07, size * 0.07, 0, c, 0.4);
    case 'glitch': return shd(size * 0.035, size * 0.015, 0, '#ff2bd6');
    case 'neon': return `<a:effectLst><a:glow rad="${EMU(size * 0.25)}">${clr(c, t, 0.5)}</a:glow></a:effectLst>`;
    case 'block': return shd(size * 0.08, size * 0.08, 0, c);
    default: return e.tshadow ? shd(e.tshadow.x, e.tshadow.y, e.tshadow.b, e.tshadow.c) : '';
  }
}
function runXml(r: Run, e: El, t: Theme, ctx: Ctx, link?: string): string {
  const op = e.op ?? 1;
  const size = r.z ?? e.size ?? 32; const attrs = [`lang="en-US"`, `sz="${Math.max(100, Math.round(size * 75))}"`];
  if (r.b || (e.font === 'head' && t.headW >= 700)) attrs.push('b="1"'); if (r.i) attrs.push('i="1"'); if (r.u) attrs.push('u="sng"'); if (r.s) attrs.push('strike="sngStrike"'); if (r.v) attrs.push(`baseline="${r.v === 'sup' ? 30000 : -25000}"`);
  if (e.caps || (e.font === 'head' && t.caps && e.caps !== false)) attrs.push('cap="all"');
  if (e.ls) attrs.push(`spc="${Math.round(e.ls * size * 75)}"`);
  const color = e.tgrad ? e.tgrad[0]! : r.c ?? e.color ?? 'th:text';
  const hl = r.hl ? `<a:highlight>${clr(r.hl, t)}</a:highlight>` : '';
  const hollow = e.tfx === 'hollow' || e.tfx === 'splice', ln = hollow ? `<a:ln w="${EMU(size * 0.028)}">${solid(color, t, op)}</a:ln>` : e.tstroke ? `<a:ln w="${EMU(e.tstroke.w)}">${solid(e.tstroke.c, t)}</a:ln>` : '';
  const lk = link ? `<a:hlinkClick r:id="${ctx.link(link)}"/>` : '';
  return `<a:r><a:rPr ${attrs.join(' ')} dirty="0">${ln}${hollow ? '<a:noFill/>' : solid(color, t, op)}${textEffect(e, t, size)}${hl}<a:latin typeface="${X(fontName(r.f ?? e.font, t))}"/><a:cs typeface="${X(fontName(r.f ?? e.font, t))}"/>${lk}</a:rPr><a:t>${X(r.t)}</a:t></a:r>`;
}
function paraXml(p: Para, e: El, t: Theme, ctx: Ctx, num: { n: number }): string {
  const size = e.size ?? 32, al = { l: 'l', c: 'ctr', r: 'r', j: 'just' }[p.al ?? 'l'];
  let ppr = `<a:pPr algn="${al}"`; const ind = (p.lvl ?? 0) * size * 1.1;
  if (p.bul) ppr += ` marL="${EMU(ind + size * 1.1)}" indent="${-EMU(size * 1.1)}"`; else if (ind) ppr += ` marL="${EMU(ind)}"`;
  ppr += `><a:lnSpc><a:spcPct val="${Math.round(((e.lh ?? 1.2) / 1.2) * 100000)}"/></a:lnSpc>`;
  if (p.bul) { if (p.bul === 'num') { num.n++; ppr += `<a:buFont typeface="+mj-lt"/><a:buAutoNum type="arabicPeriod"/>`; } else { num.n = 0; ppr += `<a:buFont typeface="Arial"/><a:buChar char="${p.bul === 'dash' ? '–' : p.bul === 'check' ? '✓' : '•'}"/>`; } } else { num.n = 0; ppr += '<a:buNone/>'; }
  ppr += '</a:pPr>';
  const runs = p.runs.filter((r) => r.t).map((r) => runXml(r, e, t, ctx, e.url && /^https?:/i.test(e.url) ? e.url : undefined)).join('');
  return `<a:p>${ppr}${runs}<a:endParaRPr lang="en-US" sz="${Math.round(size * 75)}" dirty="0"/></a:p>`;
}
function bodyXml(e: El, t: Theme, ctx: Ctx, anchorDefault: 't' | 'm' | 'b'): string {
  const pad = EMU(e.pad ?? (e.k === 'shape' ? 12 : 8)); const va = e.va ?? anchorDefault;
  const num = { n: 0 };
  const ps = (e.paras ?? [{ runs: [{ t: '' }] }]).map((p) => paraXml(p, e, t, ctx, num)).join('');
  return `<p:txBody><a:bodyPr wrap="square" lIns="${pad}" tIns="${pad}" rIns="${pad}" bIns="${pad}" rtlCol="0"${e.tdir ? ` vert="${e.tdir === 'up' ? 'vert270' : 'vert'}"` : ''} anchor="${va === 'm' ? 'ctr' : va === 'b' ? 'b' : 't'}">${e.auto ? `<a:normAutofit${ctx.fit.has(e.id) ? ` fontScale="${Math.round(ctx.fit.get(e.id)! * 1000) * 100}"` : ''}/>` : '<a:noAutofit/>'}</a:bodyPr><a:lstStyle/>${ps}</p:txBody>`;
}
const xfrm = (e: El, extra = '') => `<a:xfrm${e.r ? ` rot="${Math.round(e.r * 60000)}"` : ''}${e.fx ? ' flipH="1"' : ''}${e.fy ? ' flipV="1"' : ''}${extra}><a:off x="${EMU(e.x)}" y="${EMU(e.y)}"/><a:ext cx="${EMU(e.w)}" cy="${EMU(e.h)}"/></a:xfrm>`;

interface Ctx { fit: Map<string, number>; link: (u: string) => string; media: (data: Uint8Array, ext: string) => string; nextId: () => number; chart: (e: El) => Promise<string>; clip: (data: Uint8Array, mime: string, vid: boolean) => { link: string; embed: string } }

const bytesOfData = (d: string) => { const m = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(d); if (!m) return null; const bin = m[2] ? atob(m[3]!) : decodeURIComponent(m[3]!); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return { mime: m[1] ?? '', bytes: u }; };
const imgSize = (src: string) => new Promise<{ w: number; h: number }>((res) => { const i = new Image(); i.onload = () => res({ w: i.naturalWidth, h: i.naturalHeight }); i.onerror = () => res({ w: 0, h: 0 }); i.src = src; });

async function pictureOf(e: El, deck: Deck, ctx: Ctx): Promise<string> {
  const png = await elementPng(e, deck, 2); const rid = ctx.media(png.data, 'png');
  const id = ctx.nextId(), x = e.x - PAD, y = e.y - PAD;
  // the picture is bigger than the element by PAD on each side; rotation is applied around the element centre
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2, w = png.w, h = png.h;
  void x; void y;
  return `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${X(e.name || 'Picture ' + id)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm${e.r ? ` rot="${Math.round(e.r * 60000)}"` : ''}><a:off x="${EMU(cx - w / 2)}" y="${EMU(cy - h / 2)}"/><a:ext cx="${EMU(w)}" cy="${EMU(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
}

async function elXml(e: El, deck: Deck, t: Theme, ctx: Ctx): Promise<string> {
  if (e.hide) return '';
  const id = ctx.nextId(), name = X(e.name || `${e.k} ${id}`);
  const linkAttr = e.url && /^https?:/i.test(e.url) && e.k !== 'text' ? `<a:hlinkClick r:id="${ctx.link(e.url)}"/>` : '';
  const op = e.op ?? 1;
  if (e.blur && e.k !== 'media' && e.k !== 'embed') return pictureOf(e, deck, ctx); // PowerPoint has no blur to write
  if (e.op !== undefined && e.op < 1 && (e.k === 'chart' || e.k === 'table')) return pictureOf(e, deck, ctx);
  if (e.k === 'text') {
    const fill = e.fill ? fillXml(e.fill, t, op) : '<a:noFill/>';
    return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(e)}<a:prstGeom prst="${e.rad ? 'roundRect' : 'rect'}"><a:avLst>${e.rad ? `<a:gd name="adj" fmla="val ${Math.min(50000, Math.round((e.rad / Math.min(e.w, e.h)) * 100000))}"/>` : ''}</a:avLst></a:prstGeom>${fill}${lnXml(e.stroke, t)}${shadowXml(e.shadow, t)}</p:spPr>${bodyXml(e, t, ctx, 't')}</p:sp>`;
  }
  if (e.k === 'shape') {
    const k = e.shape ?? 'rect', prst = PRST[k];
    if (k === 'line' || k === 'arrowline') {
      return `<p:cxnSp><p:nvCxnSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvCxnSpPr/><p:nvPr/></p:nvCxnSpPr><p:spPr>${xfrm({ ...e, y: e.y + e.h / 2, h: 0 })}<a:prstGeom prst="line"><a:avLst/></a:prstGeom><a:ln w="${EMU(e.stroke?.w ?? 4)}">${solid(e.stroke?.c ?? (typeof e.fill === 'string' ? e.fill : 'th:a1'), t, op)}${k === 'arrowline' ? '<a:tailEnd type="triangle"/>' : ''}</a:ln></p:spPr></p:cxnSp>`;
    }
    if (!prst || e.glow || e.blur) return pictureOf(e, deck, ctx);
    const adj = k === 'round' ? `<a:gd name="adj" fmla="val ${Math.min(50000, Math.round(((e.rad ?? Math.min(e.w, e.h) * 0.18) / Math.min(e.w, e.h)) * 100000))}"/>` : k === 'pill' ? '<a:gd name="adj" fmla="val 50000"/>' : k === 'rect' && e.rad ? '' : '';
    const geom = k === 'rect' && e.rad ? 'roundRect' : prst;
    const adj2 = k === 'rect' && e.rad ? `<a:gd name="adj" fmla="val ${Math.min(50000, Math.round((e.rad / Math.min(e.w, e.h)) * 100000))}"/>` : adj;
    const hasText = e.paras?.some((p) => p.runs.some((r) => r.t));
    return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}">${linkAttr}</p:cNvPr><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(e)}<a:prstGeom prst="${geom}"><a:avLst>${adj2}</a:avLst></a:prstGeom>${fillXml(e.fill, t, op)}${lnXml(e.stroke, t)}${shadowXml(e.shadow, t)}</p:spPr>${hasText ? bodyXml(e, t, ctx, 'm') : '<p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></p:txBody>'}</p:sp>`;
  }
  if (e.k === 'image') {
    const url = mediaUrl(e.src), d = bytesOfData(url);
    const plain = d && /png|jpe?g|gif/.test(d.mime) && !e.mask && !(e.filter && Object.keys(e.filter).length) && !e.rad && !e.stroke && !e.glow && !e.blur && (e.fit ?? 'cover') !== 'contain' && !(e.crop && e.crop[0] !== 1);
    if (!plain || !d) return pictureOf(e, deck, ctx);
    const ext = d.mime.includes('png') ? 'png' : d.mime.includes('gif') ? 'gif' : 'jpg'; const rid = ctx.media(d.bytes, ext);
    let src = '';
    if ((e.fit ?? 'cover') === 'cover') { const s = await imgSize(url); if (s.w && s.h) { const ia = s.w / s.h, ba = e.w / e.h; const px = (e.crop?.[1] ?? 50) / 100, py = (e.crop?.[2] ?? 50) / 100; if (ia > ba) { const cut = (1 - ba / ia) * 100000; src = `<a:srcRect l="${Math.round(cut * px)}" r="${Math.round(cut * (1 - px))}"/>`; } else { const cut = (1 - ia / ba) * 100000; src = `<a:srcRect t="${Math.round(cut * py)}" b="${Math.round(cut * (1 - py))}"/>`; } } }
    return `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${name}" descr="${X(e.alt ?? '')}">${linkAttr}</p:cNvPr><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rid}">${op < 1 ? `<a:alphaModFix amt="${Math.round(op * 100000)}"/>` : ''}</a:blip>${src}<a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xfrm(e)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>${shadowXml(e.shadow, t)}</p:spPr></p:pic>`;
  }
  if (e.k === 'table' && e.table) {
    const tb = e.table, cols = tb.rows[0]?.length ?? 1, ws = tb.widths && tb.widths.length === cols ? tb.widths : Array(cols).fill(1 / cols);
    const rh = e.h / tb.rows.length;
    const ln = (tag: string) => `<a:${tag} w="9525"><a:solidFill>${clr(tb.line, t)}</a:solidFill></a:${tag}>`;
    const rows = tb.rows.map((row, ri) => { const head = tb.hdr && ri === 0; return `<a:tr h="${EMU(rh)}">${row.map((cell) => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr algn="l"/><a:r><a:rPr lang="en-US" sz="${Math.round(tb.size * 75)}"${head ? ' b="1"' : ''} dirty="0">${solid(head ? tb.hf : tb.bf, t)}<a:latin typeface="${X(fontName(tb.font ?? e.font, t))}"/></a:rPr><a:t>${X(cell)}</a:t></a:r></a:p></a:txBody><a:tcPr anchor="ctr">${ln('lnL')}${ln('lnR')}${ln('lnT')}${ln('lnB')}${head ? solid(tb.hc, t) : tb.band && ri % 2 === 0 ? solid(tb.bc, t) : '<a:noFill/>'}</a:tcPr></a:tc>`).join('')}</a:tr>`; }).join('');
    return `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="${name}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${EMU(e.x)}" y="${EMU(e.y)}"/><a:ext cx="${EMU(e.w)}" cy="${EMU(e.h)}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="${tb.hdr ? 1 : 0}" bandRow="${tb.band ? 1 : 0}"/><a:tblGrid>${ws.map((w) => `<a:gridCol w="${EMU(e.w * w)}"/>`).join('')}</a:tblGrid>${rows}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
  }
  if (e.k === 'chart' && e.chart && !NATIVE.has(e.chart.kind)) return pictureOf(e, deck, ctx);
  if (e.k === 'chart' && e.chart?.labels.length && e.chart.series.length) {
    const rid = await ctx.chart(e);
    return `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="${name}" descr="${X(e.alt ?? '')}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${EMU(e.x)}" y="${EMU(e.y)}"/><a:ext cx="${EMU(e.w)}" cy="${EMU(e.h)}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" r:id="${rid}"/></a:graphicData></a:graphic></p:graphicFrame>`;
  }
  if (e.k === 'media') {
    const d = bytesOfData(mediaUrl(e.src)); if (!d) return ''; const c = ctx.clip(d.bytes, d.mime.split(';')[0]!, !!e.vid);
    const pd = e.poster ? bytesOfData(mediaUrl(e.poster)) : null, pic = pd ? ctx.media(pd.bytes, 'jpg') : ctx.media((await elementPng(e, deck, 2, 0)).data, 'png');
    return `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${name}"><a:hlinkClick r:id="" action="ppaction://media"/></p:cNvPr><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr><a:${e.vid ? 'video' : 'audio'}File r:link="${c.link}"/><p:extLst><p:ext uri="{DAA4B4D4-6D71-4841-9C94-3DE7FCFB9230}"><p14:media xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" r:embed="${c.embed}"/></p:ext></p:extLst></p:nvPr></p:nvPicPr><p:blipFill><a:blip r:embed="${pic}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xfrm(e)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
  }
  if (e.k === 'embed') {
    const tx: El = { ...e, k: 'text', paras: [{ runs: [{ t: '▶ ' + (e.url ?? 'Web page') }] }], size: 24, color: 'th:a1', fill: 'th:card', rad: 16, va: 'm', url: e.url };
    return elXml(tx, deck, t, ctx);
  }
  return pictureOf(e, deck, ctx);
}

function themeXml(t: Theme, name: string) {
  const c = (k: string, v: string) => `<a:${k}><a:srgbClr val="${cssRgba(v).hex}"/></a:${k}>`;
  const bg = t.dark ? t.c.bg : '#ffffff';
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="${X(name)}"><a:themeElements><a:clrScheme name="${X(name)}">${c('dk1', t.dark ? '#ffffff' : t.c.text)}${c('lt1', t.dark ? t.c.bg : '#ffffff')}${c('dk2', t.c.mute)}${c('lt2', bg)}${c('accent1', t.c.a1)}${c('accent2', t.c.a2)}${c('accent3', t.c.a3)}${c('accent4', t.c.a4)}${c('accent5', t.c.a5)}${c('accent6', t.c.mute)}${c('hlink', t.c.a1)}${c('folHlink', t.c.a2)}</a:clrScheme><a:fontScheme name="${X(name)}"><a:majorFont><a:latin typeface="${X(t.head.replace(' Variable', ''))}"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="${X(t.body.replace(' Variable', ''))}"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="12700"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;
}

const TR: Record<string, string> = { fade: '<p:fade/>', dissolve: '<p:fade/>', push: '<p:push dir="DIR"/>', cover: '<p:cover dir="DIR"/>', uncover: '<p:pull dir="DIR"/>', wipe: '<p:wipe dir="DIR"/>', split: '<p:split orient="vert" dir="out"/>', circle: '<p:circle/>', zoom: '<p:zoom/>', zoomout: '<p:zoom dir="in"/>', flip: '<p:fade/>', cube: '<p:fade/>', cards: '<p:fade/>', curtain: '<p:split orient="horz" dir="out"/>', spin: '<p:wheel spokes="1"/>', glitch: '<p:fade/>', drop: '<p:fade/>', pop: '<p:fade/>', swipeup: '<p:push dir="u"/>', heart: '<p:circle/>', star: '<p:circle/>', morph: '<p:fade/>' };

export async function exportPptx(deck: Deck, onProgress?: (i: number) => void): Promise<Blob> {
  const t = themeOf(deck), zip = new JSZip();
  const W = EMU(deck.w), H = EMU(deck.h);
  const types: string[] = [];
  const slides = deck.slides;
  const withNotes = slides.map((s) => !!s.notes.trim());
  zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="${REL}/extended-properties" Target="docProps/app.xml"/></Relationships>`);
  zip.file('docProps/core.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${X(deck.title)}</dc:title><dc:creator>MeeSlide</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date(deck.created).toISOString()}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${new Date().toISOString()}</dcterms:modified></cp:coreProperties>`);
  zip.file('docProps/app.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>MeeSlide</Application><Slides>${slides.length}</Slides></Properties>`);
  zip.file('ppt/theme/theme1.xml', themeXml(t, t.name)); zip.file('ppt/theme/theme2.xml', themeXml(t, t.name));
  const bgOf = (p: Paint) => `<p:bg><p:bgPr>${fillXml(p, t)}<a:effectLst/></p:bgPr></p:bg>`;
  zip.file('ppt/slideMasters/slideMaster1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldMaster ${NSA}><p:cSld>${bgOf(t.bg)}<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle><a:lvl1pPr><a:defRPr sz="4400"/></a:lvl1pPr></p:titleStyle><p:bodyStyle><a:lvl1pPr><a:defRPr sz="2800"/></a:lvl1pPr></p:bodyStyle><p:otherStyle><a:lvl1pPr><a:defRPr sz="1800"/></a:lvl1pPr></p:otherStyle></p:txStyles></p:sldMaster>`);
  zip.file('ppt/slideMasters/_rels/slideMaster1.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="${REL}/theme" Target="../theme/theme1.xml"/></Relationships>`);
  zip.file('ppt/slideLayouts/slideLayout1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldLayout ${NSA} type="blank" preserve="1"><p:cSld name="Blank"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`);
  zip.file('ppt/slideLayouts/_rels/slideLayout1.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>`);
  const anyNotes = withNotes.some(Boolean);
  if (anyNotes) {
    zip.file('ppt/notesMasters/notesMaster1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:notesMaster ${NSA}><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr><p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide Image Placeholder 1"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg" idx="2"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="685800" y="1143000"/><a:ext cx="5486400" cy="3086100"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes Placeholder 2"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" sz="quarter" idx="3"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="685800" y="4400550"/><a:ext cx="5486400" cy="3600450"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-US"/></a:p></p:txBody></p:sp></p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/></p:notesMaster>`);
    zip.file('ppt/notesMasters/_rels/notesMaster1.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/theme" Target="../theme/theme2.xml"/></Relationships>`);
  }
  let mediaN = 0, chartN = 0; const mediaExt = new Set<string>(), clipExt = new Map<string, string>();
  const CLIP: Record<string, string> = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/ogg': 'ogg', 'audio/webm': 'weba' };
  const slideRefs: string[] = [];
  for (let i = 0; i < slides.length; i++) {
    const s = slides[i]!; let rid = 1; const rels: string[] = [`<Relationship Id="rId1" Type="${REL}/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>`]; let sid = 1;
    const ctx: Ctx = {
      nextId: () => ++sid,
      link: (u) => { const id = 'rId' + ++rid; rels.push(`<Relationship Id="${id}" Type="${REL}/hyperlink" Target="${X(u)}" TargetMode="External"/>`); return id; },
      fit: await fitScales(s, deck),
      media: (data, ext) => { const name = `image${++mediaN}.${ext}`; zip.file('ppt/media/' + name, data); mediaExt.add(ext); const id = 'rId' + ++rid; rels.push(`<Relationship Id="${id}" Type="${REL}/image" Target="../media/${name}"/>`); return id; },
      chart: async (e) => {
        const n = ++chartN; zip.file(`ppt/embeddings/chart${n}.xlsx`, await chartWorkbook(e.chart!)); const px = Math.max(11, Math.min(18, Math.min(e.w, e.h) / 22));
        zip.file(`ppt/charts/chart${n}.xml`, chartXml(e.chart!, (c) => cssRgba(col(c, t)).hex, cssRgba(col('th:text', t)).hex, fontName(e.font, t), 'rId1', px));
        zip.file(`ppt/charts/_rels/chart${n}.xml.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/package" Target="../embeddings/chart${n}.xlsx"/></Relationships>`);
        const id = 'rId' + ++rid; rels.push(`<Relationship Id="${id}" Type="${REL}/chart" Target="../charts/chart${n}.xml"/>`); return id;
      },
      clip: (data, mime, vid) => {
        const ext = CLIP[mime] ?? (vid ? 'mp4' : 'mp3'), name = `clip${++mediaN}.${ext}`; zip.file('ppt/media/' + name, data); clipExt.set(ext, mime); const link = 'rId' + ++rid, embed = 'rId' + ++rid;
        rels.push(`<Relationship Id="${link}" Type="${REL}/${vid ? 'video' : 'audio'}" Target="../media/${name}"/>`, `<Relationship Id="${embed}" Type="http://schemas.microsoft.com/office/2007/relationships/media" Target="../media/${name}"/>`); return { link, embed };
      },
    };
    let body = '';
    const spids = new Map<string, number>();
    for (const e of [...(deck.master?.els ?? []), ...s.els]) { const before = sid; try { body += await elXml(e, deck, t, ctx); if (sid > before) spids.set(e.id, before + 1); } catch { /* an object that cannot be drawn is skipped, the rest still exports */ } }
    // slide background: gradients and colours go native; picture and moving backgrounds become one picture behind everything
    let bg = '';
    const bgPaint = s.bg.paint === 'th:bg' ? t.bg : s.bg.paint;
    if (s.bg.img) {
      const d = bytesOfData(mediaUrl(s.bg.img)); if (d) { const rid2 = ctx.media(d.bytes, d.mime.includes('png') ? 'png' : 'jpg'); body = `<p:pic><p:nvPicPr><p:cNvPr id="${ctx.nextId()}" name="Background"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rid2}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${W}" cy="${H}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>` + body; }
    }
    bg = bgOf(bgPaint ?? '#ffffff');
    const tr = s.tr, adv = s.rec && !deck.norec ? s.rec.dur : tr.auto ? tr.auto * 1000 : 0; const trx = tr.fx !== 'none' || adv ? `<p:transition spd="${tr.dur < 450 ? 'fast' : tr.dur > 900 ? 'slow' : 'med'}"${adv ? ` advTm="${adv}"` : ''}>${(tr.fx === 'none' ? '' : TR[tr.fx] ?? '<p:fade/>').replace('DIR', tr.dir ?? 'l')}</p:transition>` : '';
    if (withNotes[i]) {
      rels.push(`<Relationship Id="rId${++rid}" Type="${REL}/notesSlide" Target="../notesSlides/notesSlide${i + 1}.xml"/>`);
      zip.file(`ppt/notesSlides/notesSlide${i + 1}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:notes ${NSA}><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr><p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide Image Placeholder 1"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes Placeholder 2"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>${s.notes.split('\n').map((l) => `<a:p><a:r><a:rPr lang="en-US" dirty="0"/><a:t>${X(l)}</a:t></a:r></a:p>`).join('')}</p:txBody></p:sp></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>`);
      zip.file(`ppt/notesSlides/_rels/notesSlide${i + 1}.xml.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/notesMaster" Target="../notesMasters/notesMaster1.xml"/><Relationship Id="rId2" Type="${REL}/slide" Target="../slides/slide${i + 1}.xml"/></Relationships>`);
    }
    zip.file(`ppt/slides/slide${i + 1}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld ${NSA}${s.hide ? ' show="0"' : ''}><p:cSld>${bg}<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${body}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>${trx}${timingXml(s, (id) => spids.get(id))}</p:sld>`);
    zip.file(`ppt/slides/_rels/slide${i + 1}.xml.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`);
    slideRefs.push(`slide${i + 1}.xml`); onProgress?.(i + 1);
  }
  const prels = [`<Relationship Id="rId1" Type="${REL}/slideMaster" Target="slideMasters/slideMaster1.xml"/>`, ...slides.map((_, i) => `<Relationship Id="rId${i + 2}" Type="${REL}/slide" Target="slides/slide${i + 1}.xml"/>`)];
  const nmId = slides.length + 2; if (anyNotes) prels.push(`<Relationship Id="rId${nmId}" Type="${REL}/notesMaster" Target="notesMasters/notesMaster1.xml"/>`);
  zip.file('ppt/_rels/presentation.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${prels.join('')}</Relationships>`);
  zip.file('ppt/presentation.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation ${NSA} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>${anyNotes ? `<p:notesMasterIdLst><p:notesMasterId r:id="rId${nmId}"/></p:notesMasterIdLst>` : ''}<p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${W}" cy="${H}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`);
  types.push('<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>', '<Default Extension="xml" ContentType="application/xml"/>');
  for (const ext of mediaExt) types.push(`<Default Extension="${ext}" ContentType="image/${ext === 'jpg' ? 'jpeg' : ext}"/>`);
  for (const [ext, mime] of clipExt) types.push(`<Default Extension="${ext}" ContentType="${mime}"/>`);
  if (chartN) types.push('<Default Extension="xlsx" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"/>');
  const ov = (p: string, ct: string) => `<Override PartName="${p}" ContentType="application/vnd.openxmlformats-officedocument.${ct}+xml"/>`;
  types.push(ov('/ppt/presentation.xml', 'presentationml.presentation.main'), ov('/ppt/slideMasters/slideMaster1.xml', 'presentationml.slideMaster'), ov('/ppt/slideLayouts/slideLayout1.xml', 'presentationml.slideLayout'), ov('/ppt/theme/theme1.xml', 'theme'), ov('/ppt/theme/theme2.xml', 'theme'),
    '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>', ov('/docProps/app.xml', 'extended-properties'));
  for (let i = 1; i <= chartN; i++) types.push(ov(`/ppt/charts/chart${i}.xml`, 'drawingml.chart'));
  if (anyNotes) types.push(ov('/ppt/notesMasters/notesMaster1.xml', 'presentationml.notesMaster'));
  slides.forEach((_, i) => { types.push(ov(`/ppt/slides/slide${i + 1}.xml`, 'presentationml.slide')); if (withNotes[i]) types.push(ov(`/ppt/notesSlides/notesSlide${i + 1}.xml`, 'presentationml.notesSlide')); });
  zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">${types.join('')}</Types>`);
  void MEDIA;
  return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', compression: 'DEFLATE' });
}
void (null as unknown as Slide);
