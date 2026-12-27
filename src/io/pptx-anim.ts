// Writes the slide's animations as PowerPoint timing XML: entrance, emphasis and exit effects in click, with and after order.
// shortcut: effects with no PowerPoint twin use the closest one (fade, fly, wipe, grow, spin), so motion differs a little.
import type { Anim, Slide } from '../model';

type Pre = { id: number; sub: number; cls: 'entr' | 'emph' | 'exit'; kind: 'fade' | 'fly' | 'wipe' | 'scale' | 'spin' };
const FLY: Record<string, number> = { rise: 4, drop: 1, fromleft: 8, fromright: 2, flyleft: 8, flyright: 2, flyup: 1, falldown: 4 };
const preset = (a: Anim): Pre => {
  const cls = a.kind === 'in' ? 'entr' : a.kind === 'out' ? 'exit' : 'emph';
  if (cls === 'emph') return /^(spin)$/.test(a.fx) ? { id: 8, sub: 0, cls, kind: 'spin' } : { id: 6, sub: 0, cls, kind: 'scale' };
  if (FLY[a.fx]) return { id: 2, sub: FLY[a.fx]!, cls, kind: 'fly' };
  if (/^wipein$|^circlein$/.test(a.fx)) return { id: 22, sub: 8, cls, kind: 'wipe' };
  return { id: 10, sub: 0, cls, kind: 'fade' };
};

export function timingXml(s: Slide, spid: (elId: string) => number | undefined): string {
  const steps = s.anims.filter((a) => spid(a.el)); if (!steps.length) return '';
  let n = 2; const nid = () => ++n;
  const tgt = (id: number) => `<p:tgtEl><p:spTgt spid="${id}"/></p:tgtEl>`;
  const set = (id: number, vis: 'visible' | 'hidden', delay: number) => `<p:set><p:cBhvr><p:cTn id="${nid()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="${delay}"/></p:stCondLst></p:cTn>${tgt(id)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="${vis}"/></p:to></p:set>`;
  const effect = (a: Anim, node: 'clickEffect' | 'withEffect' | 'afterEffect') => {
    const id = spid(a.el)!, p = preset(a), dur = Math.round(a.dur * 1000), d = Math.round(a.delay * 1000);
    const dirIn = p.cls !== 'exit';
    let body = '';
    if (p.cls === 'entr') body += set(id, 'visible', 0);
    if (p.kind === 'fade') body += `<p:animEffect transition="${dirIn ? 'in' : 'out'}" filter="fade"><p:cBhvr><p:cTn id="${nid()}" dur="${dur}"/>${tgt(id)}</p:cBhvr></p:animEffect>`;
    else if (p.kind === 'wipe') body += `<p:animEffect transition="in" filter="wipe(left)"><p:cBhvr><p:cTn id="${nid()}" dur="${dur}"/>${tgt(id)}</p:cBhvr></p:animEffect>`;
    else if (p.kind === 'fly') {
      const horiz = p.sub === 8 || p.sub === 2, from = p.sub === 8 ? '0-#ppt_w/2' : p.sub === 2 ? '1+#ppt_w/2' : p.sub === 1 ? '0-#ppt_h/2' : '1+#ppt_h/2', attr = horiz ? 'ppt_x' : 'ppt_y', home = horiz ? '#ppt_x' : '#ppt_y';
      const [f, t] = dirIn ? [from, home] : [home, from];
      body += `<p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="${nid()}" dur="${dur}" fill="hold"/>${tgt(id)}<p:attrNameLst><p:attrName>${attr}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="${f}"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="${t}"/></p:val></p:tav></p:tavLst></p:anim>`;
    } else if (p.kind === 'scale') body += `<p:animScale><p:cBhvr><p:cTn id="${nid()}" dur="${Math.max(100, Math.round(dur / 2))}" autoRev="1" fill="hold"/>${tgt(id)}</p:cBhvr><p:by x="120000" y="120000"/></p:animScale>`;
    else body += `<p:animRot by="21600000"><p:cBhvr><p:cTn id="${nid()}" dur="${dur}" fill="hold"/>${tgt(id)}<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>`;
    if (p.cls === 'exit') body += set(id, 'hidden', dur);
    return { xml: `<p:par><p:cTn id="${nid()}" presetID="${p.id}" presetClass="${p.cls}" presetSubtype="${p.sub}" fill="hold" nodeType="${node}"><p:stCondLst><p:cond delay="${d}"/></p:stCondLst><p:childTnLst>${body}</p:childTnLst></p:cTn></p:par>`, end: d + dur };
  };
  // click groups -> inner groups (a "with" joins the current one, an "after" starts a new one that waits for the previous to end)
  type Inner = { delay: number; xs: string[]; end: number }; const clicks: Inner[][] = [];
  steps.forEach((a, i) => {
    if (a.trig === 'click' || !clicks.length) clicks.push([{ delay: 0, xs: [], end: 0 }]);
    const g = clicks[clicks.length - 1]!; let cur = g[g.length - 1]!;
    if (a.trig === 'after' && cur.xs.length) { cur = { delay: Math.max(...g.map((x) => x.end)), xs: [], end: 0 }; g.push(cur); }
    const e = effect(a, i === 0 || a.trig === 'click' ? 'clickEffect' : a.trig === 'after' ? 'afterEffect' : 'withEffect');
    cur.xs.push(e.xml); cur.end = Math.max(cur.end, cur.delay + e.end);
  });
  const outer = clicks.map((g) => `<p:par><p:cTn id="${nid()}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>${g.map((x) => `<p:par><p:cTn id="${nid()}" fill="hold"><p:stCondLst><p:cond delay="${x.delay}"/></p:stCondLst><p:childTnLst>${x.xs.join('')}</p:childTnLst></p:cTn></p:par>`).join('')}</p:childTnLst></p:cTn></p:par>`).join('');
  return `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${outer}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>`;
}
