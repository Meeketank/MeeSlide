// Charts to and from PowerPoint as real charts, with the small spreadsheet PowerPoint opens for "Edit data".
import JSZip from 'jszip';
import type { Chart, ChartKind } from '../model';

const X = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
const letter = (i: number): string => (i < 26 ? String.fromCharCode(65 + i) : letter(Math.floor(i / 26) - 1) + letter(i % 26));
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

export async function chartWorkbook(c: Chart): Promise<Uint8Array> {
  const z = new JSZip(), txt = (r: string, s: string) => `<c r="${r}" t="inlineStr"><is><t>${X(s)}</t></is></c>`;
  z.file('[Content_Types].xml', `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`);
  z.file('_rels/.rels', `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  z.file('xl/workbook.xml', `${HEAD}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`);
  z.file('xl/_rels/workbook.xml.rels', `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`);
  z.file('xl/worksheets/sheet1.xml', `${HEAD}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1">${c.series.map((s, i) => txt(letter(i + 1) + 1, s.name)).join('')}</row>${c.labels.map((l, r) => `<row r="${r + 2}">${txt('A' + (r + 2), l)}${c.series.map((s, i) => `<c r="${letter(i + 1)}${r + 2}"><v>${Number(s.vals[r]) || 0}</v></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`);
  return z.generateAsync({ type: 'uint8array' });
}

/** The chart part. `hex` turns a colour or theme token into RRGGBB. */
export function chartXml(c: Chart, hex: (c: string) => string, text: string, font: string, bookRid: string, px: number): string {
  const n = c.labels.length, one = c.kind === 'pie' || c.kind === 'donut', cols = c.colors.length ? c.colors : ['th:a1', 'th:a2', 'th:a3', 'th:a4', 'th:a5'];
  const fill = (i: number) => `<a:solidFill><a:srgbClr val="${hex(cols[i % cols.length]!)}"/></a:solidFill>`;
  const tx = (sz = 1) => `<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="${Math.round(px * sz * 75)}"><a:solidFill><a:srgbClr val="${text}"/></a:solidFill><a:latin typeface="${X(font)}"/></a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr>`;
  const q = (s?: string) => (s ? `"${s.replace(/"/g, '')}"` : ''), numFmt = c.pre || c.suf ? `<c:numFmt formatCode="${X(q(c.pre) + 'General' + q(c.suf))}" sourceLinked="0"/>` : '';
  const labels = `<c:dLbls>${c.values ? numFmt : ''}${c.values ? tx(0.9) : ''}<c:showLegendKey val="0"/><c:showVal val="${c.values ? 1 : 0}"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls>`;
  const cat = `<c:cat><c:strRef><c:f>Sheet1!$A$2:$A$${n + 1}</c:f><c:strCache><c:ptCount val="${n}"/>${c.labels.map((l, i) => `<c:pt idx="${i}"><c:v>${X(l)}</c:v></c:pt>`).join('')}</c:strCache></c:strRef></c:cat>`;
  const kindLine = c.kind === 'line' || c.kind === 'radar' || c.kind === 'scatter';
  const sers = (one ? c.series.slice(0, 1) : c.series).map((s, i) => { const last = c.kind === 'combo' && c.series.length > 1 && i === c.series.length - 1, lineish = kindLine || last; const L = letter(i + 1);
    const look = lineish ? `<c:spPr><a:ln w="38100" cap="rnd">${c.kind === 'scatter' ? '<a:noFill/>' : fill(i)}</a:ln></c:spPr><c:marker><c:symbol val="circle"/><c:size val="8"/><c:spPr>${fill(i)}</c:spPr></c:marker>` : one ? '' : c.kind === 'area' ? `<c:spPr>${fill(i).replace('"/></a:solidFill>', '"><a:alpha val="55000"/></a:srgbClr></a:solidFill>')}<a:ln w="38100">${fill(i)}</a:ln></c:spPr>` : `<c:spPr>${fill(i)}</c:spPr><c:invertIfNegative val="0"/>`;
    const pts = one || (c.vary && c.series.length < 2 && (c.kind === 'bar' || c.kind === 'hbar')) ? c.labels.map((_, k) => `<c:dPt><c:idx val="${k}"/>${one ? '<c:bubble3D val="0"/>' : '<c:invertIfNegative val="0"/><c:bubble3D val="0"/>'}<c:spPr>${fill(k)}</c:spPr></c:dPt>`).join('') : '';
    return `<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx><c:strRef><c:f>Sheet1!$${L}$1</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>${X(s.name)}</c:v></c:pt></c:strCache></c:strRef></c:tx>${look}${pts}${labels}${cat}<c:val><c:numRef><c:f>Sheet1!$${L}$2:$${L}$${n + 1}</c:f><c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="${n}"/>${c.labels.map((_, k) => `<c:pt idx="${k}"><c:v>${Number(s.vals[k]) || 0}</c:v></c:pt>`).join('')}</c:numCache></c:numRef></c:val>${c.kind === 'line' || c.kind === 'scatter' || last ? `<c:smooth val="${c.smooth && c.kind !== 'scatter' ? 1 : 0}"/>` : ''}</c:ser>`; }), ser = sers.join('');
  const ids = '<c:axId val="111"/><c:axId val="222"/>', h = c.kind === 'hbar' || c.kind === 'hstacked', piled = c.kind === 'stacked' || c.kind === 'hstacked';
  const body = c.kind === 'pie' ? `<c:pieChart><c:varyColors val="1"/>${ser}<c:firstSliceAng val="0"/></c:pieChart>` : c.kind === 'donut' ? `<c:doughnutChart><c:varyColors val="1"/>${ser}<c:firstSliceAng val="0"/><c:holeSize val="58"/></c:doughnutChart>`
    : c.kind === 'line' || c.kind === 'scatter' ? `<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>${ser}<c:marker val="1"/>${ids}</c:lineChart>` : c.kind === 'area' ? `<c:areaChart><c:grouping val="standard"/><c:varyColors val="0"/>${ser}${ids}</c:areaChart>`
    : c.kind === 'radar' ? `<c:radarChart><c:radarStyle val="marker"/><c:varyColors val="0"/>${ser}${ids}</c:radarChart>` : `<c:barChart><c:barDir val="${h ? 'bar' : 'col'}"/><c:grouping val="${piled ? 'stacked' : 'clustered'}"/><c:varyColors val="0"/>${c.kind === 'combo' && sers.length > 1 ? sers.slice(0, -1).join('') : ser}<c:gapWidth val="60"/>${piled ? '<c:overlap val="100"/>' : ''}${ids}</c:barChart>${c.kind === 'combo' && sers.length > 1 ? `<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>${sers[sers.length - 1]}<c:marker val="1"/>${ids}</c:lineChart>` : ''}`;
  const soft = `<a:ln w="6350"><a:solidFill><a:srgbClr val="${text}"><a:alpha val="25000"/></a:srgbClr></a:solidFill></a:ln>`;
  const axes = one ? '' : `<c:catAx><c:axId val="111"/><c:scaling><c:orientation val="${h ? 'maxMin' : 'minMax'}"/></c:scaling><c:delete val="0"/><c:axPos val="${h ? 'l' : 'b'}"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr>${soft}</c:spPr>${tx()}<c:crossAx val="222"/><c:crosses val="autoZero"/></c:catAx><c:valAx><c:axId val="222"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="${h ? 'b' : 'l'}"/><c:majorGridlines><c:spPr>${soft}</c:spPr></c:majorGridlines><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr><a:ln><a:noFill/></a:ln></c:spPr>${tx()}<c:crossAx val="111"/><c:crosses val="${h ? 'max' : 'autoZero'}"/></c:valAx>`;
  const title = c.title ? `<c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr/></a:pPr><a:r><a:rPr lang="en-US" sz="${Math.round(px * 90)}" b="1"><a:solidFill><a:srgbClr val="${text}"/></a:solidFill><a:latin typeface="${X(font)}"/></a:rPr><a:t>${X(c.title)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>` : '';
  return `${HEAD}<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:roundedCorners val="0"/><c:chart>${title}<c:autoTitleDeleted val="${c.title ? 0 : 1}"/><c:plotArea><c:layout/>${body}${axes}</c:plotArea>${c.legend ? `<c:legend><c:legendPos val="b"/><c:overlay val="0"/>${tx()}</c:legend>` : ''}<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr><c:externalData r:id="${bookRid}"><c:autoUpdate val="0"/></c:externalData></c:chartSpace>`;
}

const kids = (n: Element | null | undefined, name?: string) => (n ? [...n.children].filter((c) => !name || c.localName === name) : []);
const kid = (n: Element | null | undefined, ...path: string[]) => { let c: Element | null | undefined = n; for (const p of path) c = c ? kids(c, p)[0] : null; return c ?? null; };
const val = (n: Element | null) => n?.getAttribute('val') ?? '';
/** Values of a <c:cat>, <c:val>, <c:xVal> or <c:tx>, in order, with gaps kept. */
function points(n: Element | null): string[] {
  if (!n) return []; const src = kids(n).flatMap((x) => (/Ref$/.test(x.localName) ? kids(x).filter((y) => /Cache$/.test(y.localName)) : /Lit$/.test(x.localName) ? [x] : []))[0]; if (!src) return [];
  const lv = kid(src, 'lvl') ?? src, out: string[] = Array(Math.min(500, Number(val(kid(src, 'ptCount'))) || 0)).fill(''); for (const p of kids(lv, 'pt')) out[Number(p.getAttribute('idx'))] = kid(p, 'v')?.textContent ?? ''; return out;
}
/** Reads a chart part. Returns null for kinds MeeSlide does not draw. */
export function readChart(root: Element, color: (fillHost: Element | null) => string | null): Chart | null {
  const area = kid(root, 'chart', 'plotArea'), plots = kids(area).filter((x) => /Chart$/.test(x.localName)); const p = plots[0]; if (!p) return null;
  const stacked = /tacked/.test(val(kid(p, 'grouping'))), name = p.localName.replace('3D', '');
  const kind = ({ barChart: val(kid(p, 'barDir')) === 'bar' ? (stacked ? 'hstacked' : 'hbar') : stacked ? 'stacked' : plots.some((x) => x.localName === 'lineChart') ? 'combo' : 'bar', lineChart: 'line', areaChart: 'area', pieChart: 'pie', ofPieChart: 'pie', doughnutChart: 'donut', radarChart: 'radar', scatterChart: 'scatter', bubbleChart: 'scatter' } as Record<string, ChartKind>)[name]; if (!kind) return null;
  const sers = plots.flatMap((x) => kids(x, 'ser')); if (!sers.length) return null; let labels: string[] = [];
  const series = sers.map((s, i) => { const l = points(kid(s, 'cat') ?? kid(s, 'xVal')); if (l.length > labels.length) labels = l; return { name: points(kid(s, 'tx')).join(' ') || kid(s, 'tx', 'v')?.textContent || `Series ${i + 1}`, vals: points(kid(s, 'val') ?? kid(s, 'yVal')).map((v) => Number(v) || 0) }; });
  const n = Math.max(labels.length, ...series.map((s) => s.vals.length)); labels = Array.from({ length: n }, (_, i) => labels[i] || String(i + 1)); series.forEach((s) => { while (s.vals.length < n) s.vals.push(0); });
  const hosts = kind === 'pie' || kind === 'donut' ? kids(sers[0]!, 'dPt').map((d) => kid(d, 'spPr')) : sers.map((s) => kid(s, 'spPr')), base = ['th:a1', 'th:a2', 'th:a3', 'th:a4', 'th:a5'];
  const colors = Array.from({ length: Math.max(5, hosts.length) }, (_, i) => color(hosts[i] ?? null) ?? base[i % 5]!);
  const title = [...(kid(root, 'chart', 'title', 'tx')?.getElementsByTagName('*') ?? [])].filter((x) => x.localName === 't').map((x) => x.textContent).join('');
  const shows = [...(area?.getElementsByTagName('*') ?? [])].some((x) => x.localName === 'showVal' && val(x) === '1');
  return { kind, labels, series, colors, legend: !!kid(root, 'chart', 'legend'), values: shows, ...(title ? { title } : {}) };
}
