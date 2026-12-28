// Reads a .pptx (from PowerPoint, Google Slides "Download as .pptx", Keynote export, LibreOffice) into a deck.
// Brought over: slide size, theme colours and fonts, backgrounds, text with formatting and bullets, shapes, lines,
// pictures, tables, speaker notes, hidden slides, links, transitions and the main entrance/exit/emphasis animations.
// Charts stay charts, SmartArt becomes shapes, and embedded sounds and videos come along.
// Not brought over: slide masters as editable layouts.
import JSZip from 'jszip';
import type { Anim, Deck, El, Paint, Para, Run, ShapeKind, Slide, Theme, Transition } from '../model';
import { addMedia, newDeck, newEl, newSlide, uid } from '../model';
import { THEMES, hexToHsl, hslToHex } from '../themes';
import { newAnim } from '../anim';
import { readChart } from './pptx-chart';

const kids = (n: Element | null | undefined, name?: string) => (n ? [...n.children].filter((c) => !name || c.localName === name) : []);
const kid = (n: Element | null | undefined, ...path: string[]) => { let c: Element | null | undefined = n; for (const p of path) { c = c ? kids(c, p)[0] : null; } return c ?? null; };
const attr = (n: Element | null | undefined, a: string) => n?.getAttribute(a) ?? null;
const num = (n: Element | null | undefined, a: string, d = 0) => { const v = n?.getAttribute(a); return v == null || v === '' ? d : Number(v); };
const parse = (s: string) => new DOMParser().parseFromString(s, 'application/xml');
const EMU = 9525;

const PRST: Record<string, ShapeKind> = { rect: 'rect', roundRect: 'round', ellipse: 'ellipse', triangle: 'triangle', rtTriangle: 'rtriangle', diamond: 'diamond', pentagon: 'pentagon', hexagon: 'hexagon', star5: 'star', star4: 'sparkle', star6: 'star6', star8: 'star8', star10: 'burst', star12: 'burst', star16: 'burst', star24: 'burst', rightArrow: 'arrow', leftArrow: 'arrowl', chevron: 'chevron', homePlate: 'homeplate', heart: 'heart', cloud: 'cloud', wedgeRoundRectCallout: 'bubble', wedgeRectCallout: 'bubble', wedgeEllipseCallout: 'oval', moon: 'moon', lightningBolt: 'bolt', mathPlus: 'plus', plus: 'plus', donut: 'ring', trapezoid: 'trapezoid', parallelogram: 'parallelogram', mathMultiply: 'cross', line: 'line', straightConnector1: 'line', snip1Rect: 'rect', flowChartProcess: 'rect', flowChartTerminator: 'pill', can: 'round', octagon: 'octagon', decagon: 'hexagon', dodecagon: 'hexagon', sun: 'burst', smileyFace: 'ellipse', upArrow: 'arrowu', downArrow: 'arrowd', leftRightArrow: 'arrowlr', teardrop: 'teardrop', frame: 'frame', corner: 'corner', flowChartDocument: 'document', mathMinus: 'minus', mathEqual: 'equals' };

interface Ctx { zip: JSZip; theme: Record<string, string>; map: Record<string, string>; scale: number; rels: Record<string, { type: string; target: string; ext: boolean }>; base: string; styles: { title: number; body: number; other: number }; fonts: { major: string; minor: string }; layoutPh: Element | null; masterPh: Element | null; shapeIds: Map<string, string>; warn: Set<string> }

async function rels(zip: JSZip, path: string) {
  const dir = path.slice(0, path.lastIndexOf('/') + 1), f = zip.file(`${dir}_rels/${path.slice(path.lastIndexOf('/') + 1)}.rels`);
  const out: Ctx['rels'] = {}; if (!f) return out;
  for (const r of kids(parse(await f.async('string')).documentElement)) out[r.getAttribute('Id')!] = { type: r.getAttribute('Type')!.split('/').pop()!, target: r.getAttribute('TargetMode') === 'External' ? r.getAttribute('Target')! : resolve(dir, r.getAttribute('Target')!), ext: r.getAttribute('TargetMode') === 'External' };
  return out;
}
function resolve(dir: string, t: string) { if (t.startsWith('/')) return t.slice(1); const p = (dir + t).split('/'); const o: string[] = []; for (const x of p) { if (x === '..') o.pop(); else if (x !== '.') o.push(x); } return o.join('/'); }

// ---- colours ---------------------------------------------------------------------
const SCHEME_TOKEN: Record<string, string> = { tx1: 'th:text', bg1: 'th:bg', tx2: 'th:mute', accent1: 'th:a1', accent2: 'th:a2', accent3: 'th:a3', accent4: 'th:a4', accent5: 'th:a5', dk1: 'th:text', lt1: 'th:bg' };
function colorOf(n: Element | null | undefined, c: Ctx): string | null {
  const x = n && (kids(n).find((k) => /^(srgbClr|schemeClr|sysClr|prstClr|scrgbClr|hslClr)$/.test(k.localName)) ?? null); if (!x) return null;
  let hex: string | null = null, token: string | null = null;
  if (x.localName === 'srgbClr') hex = '#' + x.getAttribute('val');
  else if (x.localName === 'sysClr') hex = '#' + (x.getAttribute('lastClr') ?? (x.getAttribute('val') === 'window' ? 'FFFFFF' : '000000'));
  else if (x.localName === 'prstClr') hex = ({ black: '#000000', white: '#ffffff', red: '#ff0000', blue: '#0000ff', green: '#008000', yellow: '#ffff00' } as Record<string, string>)[x.getAttribute('val') ?? ''] ?? '#000000';
  else if (x.localName === 'schemeClr') { const v = x.getAttribute('val')!; const mapped = c.map[v] ?? v; token = SCHEME_TOKEN[mapped] ?? SCHEME_TOKEN[v] ?? null; hex = c.theme[mapped] ?? c.theme[v] ?? null; if (v === 'phClr') return null; }
  if (!hex) return null;
  const mods = kids(x); let alpha = 1;
  if (mods.length) {
    let [h, s, l] = hexToHsl(hex);
    for (const m of mods) {
      const v = num(m, 'val') / 100000;
      if (m.localName === 'lumMod') l *= v; else if (m.localName === 'lumOff') l += v * 100; else if (m.localName === 'satMod') s *= v;
      else if (m.localName === 'tint') l = l + (100 - l) * (1 - v); else if (m.localName === 'shade') l *= v; else if (m.localName === 'alpha') alpha = v;
    }
    if (mods.some((m) => !/alpha/.test(m.localName))) { hex = hslToHex(h, s, Math.max(0, Math.min(100, l))); token = null; }
  }
  if (alpha < 1) { const a = Math.round(alpha * 255).toString(16).padStart(2, '0'); return hex.slice(0, 7) + a; }
  return token ?? hex;
}
function paintOf(sp: Element | null, c: Ctx): { paint: Paint | undefined; picture?: string } {
  if (!sp) return { paint: undefined };
  for (const k of kids(sp)) {
    if (k.localName === 'noFill') return { paint: null };
    if (k.localName === 'solidFill') { const col = colorOf(k, c); return { paint: col ?? undefined }; }
    if (k.localName === 'gradFill') {
      const stops = kids(kid(k, 'gsLst'), 'gs').map((g) => colorOf(g, c)).filter(Boolean) as string[]; const lin = kid(k, 'lin');
      const ang = lin ? (num(lin, 'ang') / 60000 + 90) % 360 : 180;
      return stops.length > 1 ? { paint: { g: stops.slice(0, 4), a: Math.round(ang) } } : { paint: stops[0] };
    }
    if (k.localName === 'blipFill') return { paint: undefined, picture: attr(kid(k, 'blip'), 'r:embed') ?? attr(kid(k, 'blip'), 'embed') ?? undefined };
  }
  return { paint: undefined };
}
const embedId = (blip: Element | null) => (blip ? blip.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'embed') : null);

async function imageData(c: Ctx, rid: string | null): Promise<string | null> {
  if (!rid) return null; const r = c.rels[rid]; if (!r) return null; const f = c.zip.file(r.target); if (!f) return null;
  const b = await f.async('uint8array'); const ext = r.target.split('.').pop()!.toLowerCase();
  const mime = ({ png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml', webp: 'image/webp' } as Record<string, string>)[ext];
  if (!mime) { c.warn.add(`A ${ext.toUpperCase()} picture could not be shown (this format is not supported in browsers).`); return null; }
  let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return `data:${mime};base64,${btoa(s)}`;
}

// ---- geometry ---------------------------------------------------------------------
interface Box { x: number; y: number; w: number; h: number; r: number; fx: boolean; fy: boolean }
function xfrmOf(sp: Element | null, grp: { ox: number; oy: number; sx: number; sy: number }, c: Ctx): Box | null {
  const xf = sp && (kid(sp, 'xfrm') ?? kid(sp, 'spPr', 'xfrm') ?? kid(sp, 'grpSpPr', 'xfrm')); if (!xf) return null;
  const off = kid(xf, 'off'), ext = kid(xf, 'ext'); if (!off || !ext) return null;
  const k = c.scale / EMU;
  return { x: (grp.ox + num(off, 'x') * grp.sx) * k, y: (grp.oy + num(off, 'y') * grp.sy) * k, w: num(ext, 'cx') * grp.sx * k, h: num(ext, 'cy') * grp.sy * k, r: num(xf, 'rot') / 60000, fx: attr(xf, 'flipH') === '1', fy: attr(xf, 'flipV') === '1' };
}

// ---- text -------------------------------------------------------------------------
function fontOf(rpr: Element | null, _c: Ctx): string | undefined {
  const t = attr(kid(rpr, 'latin'), 'typeface'); if (!t) return undefined;
  if (t === '+mj-lt') return 'head'; if (t === '+mn-lt') return 'body'; return t;
}
interface TextRes { tdir?: 'up' | 'down'; paras: Para[]; size?: number; color?: string; font?: string; align?: Para['al']; lh?: number; va?: 't' | 'm' | 'b'; pad: number; auto: boolean; link?: string; caps?: boolean }
function textOf(tx: Element | null, c: Ctx, role: 'title' | 'body' | 'other', lst: Element | null): TextRes | null {
  if (!tx) return null;
  const paras: Para[] = []; let size: number | undefined, color: string | undefined, font: string | undefined, lh: number | undefined, link: string | undefined, caps = false;
  const defSz = (lvl: number) => { const l = kid(lst, `lvl${lvl + 1}pPr`, 'defRPr'); return l ? num(l, 'sz') / 100 / 0.75 || undefined : undefined; };
  for (const p of kids(tx, 'p')) {
    const ppr = kid(p, 'pPr'), lvl = num(ppr, 'lvl');
    const al = ({ l: 'l', ctr: 'c', r: 'r', just: 'j' } as Record<string, Para['al']>)[attr(ppr, 'algn') ?? ''];
    let bul: Para['bul'] = null;
    if (kid(ppr, 'buChar')) { const ch = attr(kid(ppr, 'buChar'), 'char'); bul = ch === '–' || ch === '-' ? 'dash' : ch === '✓' || ch === 'ü' ? 'check' : 'dot'; } else if (kid(ppr, 'buAutoNum')) bul = 'num';
    const sp = kid(ppr, 'lnSpc', 'spcPct'); if (sp && lh === undefined) lh = (num(sp, 'val') / 100000) * 1.2;
    const runs: Run[] = [];
    const pushRun = (r: Element, text: string) => {
      const rp = kid(r, 'rPr') ?? kid(r, 'endParaRPr');
      const run: Run = { t: text };
      if (attr(rp, 'b') === '1') run.b = true; if (attr(rp, 'i') === '1') run.i = true; const u = attr(rp, 'u'); if (u && u !== 'none') run.u = true; if (attr(rp, 'strike') && attr(rp, 'strike') !== 'noStrike') run.s = true;
      const z = rp && attr(rp, 'sz') ? num(rp, 'sz') / 100 / 0.75 : undefined; if (z) { if (size === undefined) size = z; else if (Math.abs(z - size) > 1) run.z = Math.round(z * c.scale); }
      const col = colorOf(kid(rp, 'solidFill'), c); if (col) { if (color === undefined) color = col; else if (col !== color) run.c = col; }
      const hl = colorOf(kid(rp, 'highlight'), c); if (hl) run.hl = hl;
      const f = fontOf(rp, c); if (f) { if (font === undefined) font = f; else if (f !== font) run.f = f; }
      if (attr(rp, 'cap') === 'all') caps = true;
      const hk = kid(rp, 'hlinkClick'); const rid = hk?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'); if (rid && c.rels[rid]?.ext && !link) link = c.rels[rid]!.target;
      runs.push(run);
    };
    for (const r of kids(p)) {
      if (r.localName === 'r') pushRun(r, kid(r, 't')?.textContent ?? '');
      else if (r.localName === 'br') runs.push({ t: '\n' });
      else if (r.localName === 'fld') pushRun(r, kid(r, 't')?.textContent ?? '');
    }
    const para: Para = { runs: runs.length ? runs : [{ t: '' }] }; if (al && al !== 'l') para.al = al; if (bul) para.bul = bul; if (lvl) para.lvl = lvl;
    paras.push(para);
  }
  if (!paras.length) return null;
  const bp = kid(tx, 'bodyPr'); const pad = (num(bp, 'lIns', 91440) + num(bp, 'tIns', 45720)) / 2 / EMU * c.scale;
  const anchor = attr(bp, 'anchor'); const va = anchor === 'ctr' ? 'm' : anchor === 'b' ? 'b' : 't';
  const fallback = defSz(0) ?? (role === 'title' ? c.styles.title : role === 'body' ? c.styles.body : c.styles.other);
  const vert = attr(bp, 'vert'); const tdir = vert === 'vert' ? 'down' as const : vert === 'vert270' ? 'up' as const : undefined;
  return { paras, tdir, size: size ?? fallback, color, font, align: undefined, lh, va, pad: Math.round(pad), auto: !!kid(bp, 'normAutofit'), link, caps };
}
const scaleSize = (z: number | undefined, c: Ctx) => (z ? Math.round(z * c.scale) : undefined);

// ---- shapes -----------------------------------------------------------------------
type Grp = { ox: number; oy: number; sx: number; sy: number };
async function shapeEls(tree: Element, grp: Grp, c: Ctx, out: El[]) {
  for (const n of kids(tree)) {
    try {
      if (n.localName === 'sp' || n.localName === 'cxnSp') await spToEl(n, grp, c, out);
      else if (n.localName === 'pic') await picToEl(n, grp, c, out);
      else if (n.localName === 'graphicFrame') await frameToEl(n, grp, c, out);
      else if (n.localName === 'grpSp') {
        const xf = kid(n, 'grpSpPr', 'xfrm'), off = kid(xf, 'off'), ext = kid(xf, 'ext'), co = kid(xf, 'chOff'), ce = kid(xf, 'chExt');
        const sx = ext && ce && num(ce, 'cx') ? (num(ext, 'cx') / num(ce, 'cx')) * grp.sx : grp.sx, sy = ext && ce && num(ce, 'cy') ? (num(ext, 'cy') / num(ce, 'cy')) * grp.sy : grp.sy;
        const g2: Grp = { sx, sy, ox: grp.ox + (off ? num(off, 'x') * grp.sx : 0) - (co ? num(co, 'x') * sx : 0), oy: grp.oy + (off ? num(off, 'y') * grp.sy : 0) - (co ? num(co, 'y') * sy : 0) };
        await shapeEls(n, g2, c, out);
      } else if (n.localName === 'AlternateContent') { const ch = kid(n, 'Choice') ?? kid(n, 'Fallback'); if (ch) await shapeEls(ch, grp, c, out); }
    } catch { /* one odd object never stops the import */ }
  }
}
function phOf(c: Ctx, ph: Element | null) {
  if (!ph) return null; const type = attr(ph, 'type') ?? 'body', idx = attr(ph, 'idx');
  const find = (root: Element | null) => { if (!root) return null; for (const sp of kids(kid(root, 'cSld', 'spTree'), 'sp')) { const p = kid(sp, 'nvSpPr', 'nvPr', 'ph'); if (!p) continue; if ((idx && attr(p, 'idx') === idx) || (attr(p, 'type') ?? 'body') === type || (type === 'ctrTitle' && attr(p, 'type') === 'title')) return sp; } return null; };
  return find(c.layoutPh) ?? find(c.masterPh);
}
/** The master's matching placeholder, used when the layout's one has no position of its own. */
const phMaster = (c: Ctx, ph: Element) => { const save = c.layoutPh; c.layoutPh = null as never; try { return phOf(c, ph); } finally { c.layoutPh = save; } };
async function spToEl(n: Element, grp: Grp, c: Ctx, out: El[]) {
  const nv = kid(n, 'nvSpPr') ?? kid(n, 'nvCxnSpPr'), cnv = kid(nv, 'cNvPr'), ph = kid(nv, 'nvPr', 'ph'), sp = kid(n, 'spPr');
  let box = xfrmOf(sp, grp, c); const inherit = ph ? phOf(c, ph) : null;
  if (!box && inherit) box = xfrmOf(kid(inherit, 'spPr'), { ox: 0, oy: 0, sx: 1, sy: 1 }, c);
  if (!box && ph) { const m = phMaster(c, ph); if (m) box = xfrmOf(kid(m, 'spPr'), { ox: 0, oy: 0, sx: 1, sy: 1 }, c); }
  if (!box) return;
  const type = attr(ph, 'type') ?? '';
  if (/^(sldNum|dt|ftr|hdr)$/.test(type)) return;
  const role = /title/i.test(type) ? 'title' : ph ? 'body' : 'other';
  const lstStyle = kid(kid(n, 'txBody') ?? kid(inherit, 'txBody'), 'lstStyle') ?? kid(kid(inherit, 'txBody'), 'lstStyle');
  const tx = textOf(kid(n, 'txBody'), c, role, lstStyle);
  const hasText = !!tx && tx.paras.some((p) => p.runs.some((r) => r.t.trim()));
  if (ph && !hasText) return; // empty placeholder: "Click to add title"
  const geom = attr(kid(sp, 'prstGeom'), 'prst'); const kind = geom ? PRST[geom] : undefined;
  // colours a shape does not state itself come from its style: fill, outline and text
  const ref = (k: string) => { const r = kid(n, 'style', k); return r && attr(r, 'idx') !== '0' ? colorOf(r, c) : null; };
  const fp = paintOf(sp, c); if (fp.paint === undefined && !fp.picture) fp.paint = ref('fillRef') ?? undefined;
  const lnN = kid(sp, 'ln'), lnOwn = paintOf(lnN, c).paint, lnFill = lnOwn === undefined ? ref('lnRef') : lnOwn;
  const stroke = (lnN || lnFill) && lnFill && typeof lnFill === 'string' ? { c: lnFill, w: Math.max(1, Math.round((num(lnN, 'w', 12700) / EMU) * c.scale)), dash: ({ dash: 'dash', sysDash: 'dash', sysDot: 'dot', dot: 'dot' } as Record<string, 'dash' | 'dot'>)[attr(kid(lnN, 'prstDash'), 'val') ?? ''] } : null;
  const common = { id: uid(), x: Math.round(box.x), y: Math.round(box.y), w: Math.max(4, Math.round(box.w)), h: Math.max(4, Math.round(box.h)), r: Math.round(box.r), fx: box.fx || undefined, fy: box.fy || undefined, name: attr(cnv, 'name') ?? undefined };
  if (fp.picture) { const d = await imageData(c, embedId(kid(sp, 'blipFill', 'blip'))); if (d) { out.push(newEl('image', { ...common, src: addMedia(d), fit: 'cover' })); c.shapeIds.set(attr(cnv, 'id')!, common.id); return; } }
  const isLine = geom === 'line' || geom === 'straightConnector1' || n.localName === 'cxnSp';
  const textLike = (!kind || kind === 'rect' || kind === 'round') && hasText;
  let el: El;
  if (isLine) {
    el = newEl('shape', { ...common, h: Math.max(common.h, 8), shape: /arrow/i.test(geom ?? '') || kid(lnN, 'tailEnd') || kid(lnN, 'headEnd') ? 'arrowline' : 'line', fill: null, stroke: stroke ?? { c: 'th:text', w: 3 } });
    if (common.h < 8) el.y = common.y - 4;
  } else if (textLike) {
    el = newEl('text', { ...common, fill: fp.paint ?? null, stroke, rad: geom === 'roundRect' ? Math.round(Math.min(common.w, common.h) * 0.16) : undefined });
  } else el = newEl('shape', { ...common, shape: kind ?? 'rect', fill: fp.paint === undefined ? null : fp.paint, stroke });
  if (hasText && tx) Object.assign(el, { paras: tx.paras, size: scaleSize(tx.size, c), color: tx.color ?? ref('fontRef') ?? 'th:text', font: tx.font ?? (role === 'title' ? 'head' : 'body'), lh: tx.lh, va: tx.va, pad: tx.pad, tdir: tx.tdir, auto: tx.auto || undefined, url: tx.link, caps: tx.caps || undefined });
  if (!hasText && el.k === 'shape' && !el.paras) el.paras = undefined;
  const sh = kid(sp, 'effectLst', 'outerShdw');
  if (sh) { const d = num(sh, 'dist') / EMU * c.scale, a = (num(sh, 'dir') / 60000) * Math.PI / 180; el.shadow = { x: Math.round(Math.cos(a) * d), y: Math.round(Math.sin(a) * d), b: Math.round(num(sh, 'blurRad') / EMU * c.scale), c: colorOf(sh, c) ?? '#00000066' }; }
  c.shapeIds.set(attr(cnv, 'id')!, el.id); out.push(el);
}
const CLIPS: Record<string, string> = { mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', weba: 'audio/webm' };
async function picToEl(n: Element, grp: Grp, c: Ctx, out: El[]) {
  const nv = kid(n, 'nvPicPr'), cnv = kid(nv, 'cNvPr'), box = xfrmOf(kid(n, 'spPr'), grp, c); if (!box) return;
  const d = await imageData(c, embedId(kid(n, 'blipFill', 'blip'))); if (!d) { c.warn.add('A picture or video could not be brought over.'); return; }
  const clipId = [...n.getElementsByTagName('*')].find((x) => x.localName === 'media')?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'embed'), clip = clipId ? c.rels[clipId] : undefined, clipF = clip && !clip.ext ? c.zip.file(clip.target) : null;
  const clipMime = CLIPS[clip?.target.split('.').pop()?.toLowerCase() ?? ''];
  if (clipF && clipMime) { const vid = clipMime.startsWith('video'); const e = newEl('media', { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.w), h: Math.round(box.h), r: Math.round(box.r), src: addMedia(`data:${clipMime};base64,${await clipF.async('base64')}`), name: attr(cnv, 'name') ?? undefined, ...(vid ? { vid, poster: addMedia(d) } : {}) }); c.shapeIds.set(attr(cnv, 'id')!, e.id); out.push(e); return; }
  if (clip) c.warn.add('A sound or video is linked or in a format browsers cannot play, so only its picture came over.');
  const src = kid(n, 'blipFill', 'srcRect'); const e = newEl('image', { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.w), h: Math.round(box.h), r: Math.round(box.r), fx: box.fx || undefined, fy: box.fy || undefined, src: addMedia(d), fit: 'cover', alt: attr(cnv, 'descr') ?? undefined, name: attr(cnv, 'name') ?? undefined });
  if (src) { const l = num(src, 'l') / 1e5, r = num(src, 'r') / 1e5, t = num(src, 't') / 1e5, b = num(src, 'b') / 1e5; const kx = 1 / Math.max(0.1, 1 - l - r), ky = 1 / Math.max(0.1, 1 - t - b); e.crop = [Math.max(kx, ky), 50 + (l - r) * 50 / Math.max(0.01, l + r || 1) * (l + r > 0 ? 1 : 0), 50 + (t - b) * 50 / Math.max(0.01, t + b || 1) * (t + b > 0 ? 1 : 0), 0]; if (e.crop[0] > 1) e.fit = 'cover'; }
  const geom = attr(kid(kid(n, 'spPr'), 'prstGeom'), 'prst'); if (geom && PRST[geom] && PRST[geom] !== 'rect') e.mask = PRST[geom];
  c.shapeIds.set(attr(cnv, 'id')!, e.id); out.push(e);
}
async function frameToEl(n: Element, grp: Grp, c: Ctx, out: El[]) {
  const xf = kid(n, 'xfrm'); const k = c.scale / EMU; const off = kid(xf, 'off'), ext = kid(xf, 'ext'); if (!off || !ext) return;
  const box = { x: (grp.ox + num(off, 'x') * grp.sx) * k, y: (grp.oy + num(off, 'y') * grp.sy) * k, w: num(ext, 'cx') * grp.sx * k, h: num(ext, 'cy') * grp.sy * k };
  const gd = kid(n, 'graphic', 'graphicData'); const tbl = kid(gd, 'tbl');
  const cnv = kid(n, 'nvGraphicFramePr', 'cNvPr');
  if (tbl) {
    const cols = kids(kid(tbl, 'tblGrid'), 'gridCol').map((g) => num(g, 'w')), tot = cols.reduce((a, b) => a + b, 0) || 1;
    const rows = kids(tbl, 'tr').map((r) => kids(r, 'tc').map((tc) => kids(kid(tc, 'txBody'), 'p').map((p) => kids(p).filter((x) => x.localName === 'r' || x.localName === 'fld').map((x) => kid(x, 't')?.textContent ?? '').join('')).join('\n')));
    if (!rows.length) return;
    const first = kid(kid(tbl, 'tr'), 'tc'); const rp = kid(kid(kid(kid(first, 'txBody'), 'p'), 'r'), 'rPr');
    const e = newEl('table', { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.w), h: Math.round(box.h), font: 'body', color: 'th:text', name: attr(cnv, 'name') ?? 'Table', table: { rows, hdr: attr(kid(tbl, 'tblPr'), 'firstRow') === '1', band: attr(kid(tbl, 'tblPr'), 'bandRow') === '1', hc: 'th:a1', hf: '#ffffff', bc: 'th:card', bf: 'th:text', line: 'th:mute', size: Math.round((num(rp, 'sz', 1800) / 100 / 0.75) * c.scale), widths: cols.map((w) => w / tot) } });
    const hf = paintOf(kid(kid(first, 'tcPr'), ), c).paint; if (typeof hf === 'string') e.table!.hc = hf;
    out.push(e); return;
  }
  const at = { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.w), h: Math.round(box.h) };
  const cid = kid(gd, 'chart')?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'), cf = cid ? c.zip.file(c.rels[cid]?.target ?? '') : null;
  if (cf) {
    const ch = readChart(parse(await cf.async('string')).documentElement, (n) => { const p = paintOf(n, c).paint ?? paintOf(kid(n, 'ln'), c).paint; return typeof p === 'string' ? p : null; });
    if (ch) { const e = newEl('chart', { ...at, chart: ch, font: 'body', color: 'th:text', name: attr(cnv, 'name') ?? 'Chart' }); c.shapeIds.set(attr(cnv, 'id')!, e.id); out.push(e); return; }
  }
  const dm = kid(gd, 'relIds')?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'dm');
  if (dm) { // SmartArt: PowerPoint keeps a drawn copy next to the data
    const dn = /(\d+)\.xml$/.exec(c.rels[dm]?.target ?? '')?.[1], df = c.zip.file(`ppt/diagrams/drawing${dn}.xml`), tree = df ? kid(parse(await df.async('string')).documentElement, 'spTree') : null;
    if (tree) { const g = uid('g'), part: El[] = []; await shapeEls(tree, { ox: grp.ox + num(off, 'x') * grp.sx, oy: grp.oy + num(off, 'y') * grp.sy, sx: grp.sx, sy: grp.sy }, c, part); part.forEach((e) => { e.grp = g; }); out.push(...part); if (part.length) return; }
    c.warn.add('A SmartArt drawing could not be brought over. Insert, Diagram makes a new one.'); return;
  }
  if (kid(gd, 'chart') || /chart/.test(attr(gd, 'uri') ?? '')) { c.warn.add('One chart is of a kind MeeSlide does not draw. Its place is kept, and Insert, Chart makes a new one.'); out.push(newEl('text', { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.w), h: Math.round(box.h), fill: 'th:card', rad: 16, paras: [{ runs: [{ t: 'Chart' }], al: 'c' }], va: 'm', size: 28, color: 'th:mute', font: 'body' })); }
}

// ---- transitions and animations -------------------------------------------------------
function transitionOf(root: Element): Transition | null {
  const tr = [...root.getElementsByTagName('*')].find((e) => e.localName === 'transition' && e.parentElement === root) ?? [...root.getElementsByTagName('*')].find((e) => e.localName === 'transition'); if (!tr) return null;
  const spd = attr(tr, 'spd'); const child = kids(tr).find((k) => !/^(sndAc|extLst)$/.test(k.localName)) ?? kids(tr).find((k) => k.localName === 'AlternateContent');
  const name = child?.localName ?? 'fade'; const dirAttr = attr(child ?? null, 'dir') ?? 'l'; const dir = ({ l: 'r', r: 'l', u: 'd', d: 'u' } as Record<string, Transition['dir']>)[dirAttr] ?? 'l';
  const fx = ({ fade: 'fade', push: 'push', cover: 'cover', pull: 'uncover', wipe: 'wipe', split: 'split', circle: 'circle', zoom: 'zoom', wheel: 'spin', dissolve: 'dissolve', flip: 'flip', cube: 'cube', gallery: 'cards', morph: 'morph' } as Record<string, string>)[name] ?? 'fade';
  const adv = attr(tr, 'advTm'); const dur = spd === 'fast' ? 350 : spd === 'slow' ? 1100 : 650;
  return { fx, dur, dir, auto: adv ? Math.round(Number(adv) / 1000) : null };
}
function animsOf(root: Element, ids: Map<string, string>): Anim[] {
  const timing = [...root.getElementsByTagName('*')].find((e) => e.localName === 'timing'); if (!timing) return [];
  const out: Anim[] = [];
  const nodes = [...timing.getElementsByTagName('*')].filter((e) => e.localName === 'cTn' && attr(e, 'presetClass') && attr(e, 'nodeType'));
  for (const n of nodes) {
    const spid = [...n.getElementsByTagName('*')].find((e) => e.localName === 'spTgt')?.getAttribute('spid'); const el = spid ? ids.get(spid) : null; if (!el) continue;
    const cls = attr(n, 'presetClass')!, id = num(n, 'presetID'), sub = num(n, 'presetSubtype');
    let fx = 'fade';
    if (cls === 'entr') fx = ({ 1: 'fade', 2: sub === 8 ? 'fromleft' : sub === 2 ? 'fromright' : sub === 1 ? 'drop' : 'rise', 10: 'fade', 22: 'wipein', 53: 'zoom', 52: 'zoom', 26: 'pop', 21: 'spinin', 16: 'wipein', 42: 'rise', 12: 'rise', 6: 'circlein', 14: 'blurin', 18: 'zoom' } as Record<number, string>)[id] ?? 'fade';
    else if (cls === 'exit') fx = ({ 10: 'fadeout', 2: sub === 8 ? 'flyleft' : sub === 2 ? 'flyright' : 'flyup', 53: 'zoomout', 22: 'fadeout' } as Record<number, string>)[id] ?? 'fadeout';
    else fx = ({ 6: 'grow', 26: 'pulse', 8: 'spin', 15: 'shake', 5: 'flash', 32: 'wobble' } as Record<number, string>)[id] ?? 'pulse';
    const a = newAnim(el, fx); const nt = attr(n, 'nodeType'); a.trig = nt === 'withEffect' ? 'with' : nt === 'afterEffect' ? 'after' : 'click';
    const dur = [...n.getElementsByTagName('*')].find((e) => e.localName === 'cTn' && attr(e, 'dur') && attr(e, 'dur') !== 'indefinite'); if (dur) a.dur = Math.min(4000, Math.max(150, num(dur, 'dur', 500)));
    out.push(a);
  }
  return out;
}

// ---- the deck ---------------------------------------------------------------------------
export interface ImportResult { deck: Deck; warnings: string[] }
export async function importPptx(buf: ArrayBuffer, name = 'Imported deck'): Promise<ImportResult> {
  const zip = await JSZip.loadAsync(buf);
  const pf = zip.file('ppt/presentation.xml'); if (!pf) throw new Error('This does not look like a PowerPoint (.pptx) file.');
  const pres = parse(await pf.async('string')).documentElement;
  const sz = kid(pres, 'sldSz'); let pw = num(sz, 'cx', 12192000) / EMU, ph = num(sz, 'cy', 6858000) / EMU;
  const scale = pw > 1500 ? 1500 / pw : pw < 700 ? 1 : 1; if (scale !== 1) { pw *= scale; ph *= scale; }
  const prels = await rels(zip, 'ppt/presentation.xml');
  // theme and master
  const masterRel = Object.values(prels).find((r) => r.type === 'slideMaster');
  const master = masterRel ? parse((await zip.file(masterRel.target)?.async('string')) ?? '<x/>').documentElement : null;
  const mrels = masterRel ? await rels(zip, masterRel.target) : {};
  const themeRel = Object.values(mrels).find((r) => r.type === 'theme');
  const themeXml = themeRel ? parse((await zip.file(themeRel.target)?.async('string')) ?? '<x/>').documentElement : null;
  const th: Record<string, string> = {};
  const cs = kid(themeXml, 'themeElements', 'clrScheme');
  for (const k of kids(cs)) { const v = kid(k, 'srgbClr')?.getAttribute('val') ?? kid(k, 'sysClr')?.getAttribute('lastClr'); if (v) th[k.localName] = '#' + v; }
  const cmap = kid(master, 'clrMap'); const map: Record<string, string> = {}; if (cmap) for (const a of [...cmap.attributes]) map[a.name] = a.value; else Object.assign(map, { bg1: 'lt1', tx1: 'dk1', bg2: 'lt2', tx2: 'dk2' });
  const fonts = { major: attr(kid(themeXml, 'themeElements', 'fontScheme', 'majorFont', 'latin'), 'typeface') ?? 'Arial', minor: attr(kid(themeXml, 'themeElements', 'fontScheme', 'minorFont', 'latin'), 'typeface') ?? 'Arial' };
  const tsz = (tag: string) => { const v = num(kid(master, 'txStyles', tag, 'lvl1pPr', 'defRPr'), 'sz', 0); return v ? v / 100 / 0.75 : 0; };
  const styles = { title: tsz('titleStyle') || 56, body: tsz('bodyStyle') || 32, other: tsz('otherStyle') || 24 };
  const bgOf = (n: Element | null, c: Ctx) => { const bg = kid(n, 'cSld', 'bg'); if (!bg) return null; const bp = kid(bg, 'bgPr'); if (bp) return paintOf(bp, c); const ref = kid(bg, 'bgRef'); const col = colorOf(ref, c); return { paint: col ?? undefined }; };
  const probe: Ctx = { zip, theme: th, map, scale, rels: {}, base: '', styles, fonts, layoutPh: null, masterPh: master, shapeIds: new Map(), warn: new Set() };
  const mbg = bgOf(master, probe);
  const lum = (h?: string) => (h ? hexToHsl(h)[2] : 100);
  const textHex = th[map.tx1 ?? 'dk1'] ?? '#111111', bgHex = th[map.bg1 ?? 'lt1'] ?? '#ffffff';
  const theme: Theme = { id: 'custom', name: 'From ' + name, mood: 'imported', bg: typeof mbg?.paint === 'string' || (mbg?.paint && typeof mbg.paint === 'object') ? mbg.paint : bgHex, fx: 'none', fxc: [], head: fonts.major.replace(/^\+.*/, 'Inter Variable'), body: fonts.minor.replace(/^\+.*/, 'Inter Variable'), headW: 700, dark: lum(bgHex) < 45,
    c: { text: textHex, mute: th[map.tx2 ?? 'dk2'] ?? '#6b7280', a1: th.accent1 ?? '#2563eb', a2: th.accent2 ?? '#16a34a', a3: th.accent3 ?? '#f59e0b', a4: th.accent4 ?? '#dc2626', a5: th.accent5 ?? '#7c3aed', card: lum(bgHex) < 45 ? '#ffffff14' : '#00000010', bg: bgHex }, swatches: [] };
  theme.swatches = [theme.c.a1, theme.c.a2, theme.c.a3, theme.c.a4, theme.c.a5];
  if (theme.head === theme.body && ['Calibri', 'Arial', 'Aptos'].includes(theme.head)) { theme.head = theme.body = 'Inter Variable'; }
  const deck = newDeck(name.replace(/\.pptx$/i, ''), 'custom'); deck.w = Math.round(pw); deck.h = Math.round(ph); deck.customTheme = theme; deck.theme = 'custom'; void THEMES;
  const warn = new Set<string>();
  const ids = kids(kid(pres, 'sldIdLst'), 'sldId').map((s) => s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id')!);
  for (const rid of ids) {
    const rel = prels[rid]; if (!rel) continue; const sf = zip.file(rel.target); if (!sf) continue;
    const sroot = parse(await sf.async('string')).documentElement; const srels = await rels(zip, rel.target);
    const layoutRel = Object.values(srels).find((r) => r.type === 'slideLayout'); const lroot = layoutRel ? parse((await zip.file(layoutRel.target)?.async('string')) ?? '<x/>').documentElement : null;
    const ctx: Ctx = { ...probe, rels: srels, layoutPh: lroot, shapeIds: new Map(), warn };
    const slide = newSlide({ bg: { paint: 'th:bg', fx: 'none' } });
    const sbg = bgOf(sroot, ctx) ?? bgOf(lroot, ctx);
    if (sbg) { if (sbg.picture) { const d = await imageData(ctx, sbg.picture ?? null); if (d) slide.bg = { paint: 'th:bg', fx: 'none', img: addMedia(d) }; } else if (sbg.paint !== undefined && sbg.paint !== null) slide.bg = { paint: sbg.paint === bgHex ? 'th:bg' : sbg.paint, fx: 'none' }; }
    // picture backgrounds on the slide: <p:bg><p:bgPr><a:blipFill>
    const bgBlip = kid(sroot, 'cSld', 'bg', 'bgPr', 'blipFill', 'blip'); if (bgBlip && !slide.bg.img) { const d = await imageData(ctx, embedId(bgBlip)); if (d) slide.bg = { paint: 'th:bg', fx: 'none', img: addMedia(d) }; }
    const els: El[] = []; await shapeEls(kid(sroot, 'cSld', 'spTree')!, { ox: 0, oy: 0, sx: 1, sy: 1 }, ctx, els);
    slide.els = els; slide.hide = attr(sroot, 'show') === '0' || undefined;
    const tr = transitionOf(sroot); if (tr) slide.tr = tr; else slide.tr = { fx: 'none', dur: 400 };
    slide.anims = animsOf(sroot, ctx.shapeIds);
    const nrel = Object.values(srels).find((r) => r.type === 'notesSlide');
    if (nrel) { const nf = zip.file(nrel.target); if (nf) { const nr = parse(await nf.async('string')).documentElement; const body = kids(kid(nr, 'cSld', 'spTree'), 'sp').find((sp) => attr(kid(sp, 'nvSpPr', 'nvPr', 'ph'), 'type') === 'body'); slide.notes = kids(kid(body, 'txBody'), 'p').map((p) => kids(p).filter((x) => x.localName === 'r').map((r) => kid(r, 't')?.textContent ?? '').join('')).join('\n').trim(); } }
    slide.name = undefined; deck.slides.push(slide);
  }
  if (!deck.slides.length) deck.slides.push(newSlide());
  return { deck, warnings: [...warn] };
}
void (null as unknown as Slide);
