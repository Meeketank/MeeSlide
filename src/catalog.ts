// The big catalog: hand-authored content packs (packs-a..d) rendered through
// professional design families. Each pack becomes three genuinely different
// decks — different family, cover composition, slide sequence, palette,
// typography, decoration kit and illustration style — the way Canva offers
// the same purpose in many looks. Majority professional/solid; playful
// families only serve social/events/creative packs.
import type { GenTpl, Pack } from './packtypes';
import { PACKS_A } from './packs-a';
import { PACKS_B } from './packs-b';
import { PACKS_C } from './packs-c';
import { PACKS_D } from './packs-d';
import { PACKS_E } from './packs-e';
import { KITS } from './looks';

export const ALL_PACKS: Pack[] = [...PACKS_A, ...PACKS_B, ...PACKS_C, ...PACKS_D, ...PACKS_E];

interface Family {
  label: string; cover: string; seqs: [string, string, string]; font: string;
  themes: string[]; pro: boolean; style: string; kits: string[]; close: string; tx: string; an: string;
}
const F = (label: string, cover: string, seqs: [string, string, string], font: string, themes: string[], kits: string[], o: Partial<Family> = {}): Family =>
  ({ label, cover, seqs, font, themes, pro: true, style: 'line', kits, close: 'glow', tx: 'fade', an: 'rise', ...o });

export const FAMILIES: Family[] = [
  F('Corporate Navy', 'band', ['agenda,columns,chart-bar,roadmap', 'columns,stats,compare,steps', 'bignum,columns,timeline,table'], 'Inter Variable', ['navy', 'consult', 'skypro'], ['sidebar', 'hairline', 'topbar']),
  F('Consulting Pyramid', 'split', ['pyramid,columns,chart-hbar,roadmap', 'agenda,matrix,columns,steps', 'compare,columns,stats,qa'], 'Inter Variable', ['consult', 'mono', 'navy'], ['rules', 'hairline', 'margin']),
  F('Swiss Grid', 'swiss', ['columns,columns,stats,table', 'agenda,steps,chart-bar,checklist', 'compare,columns,timeline,qa'], 'Space Grotesk', ['swissred', 'mono', 'ink'], ['gridlines', 'rules', 'hairline']),
  F('Editorial Serif', 'editorial', ['columns,quote,stats,columns', 'chapters,columns,chart-line,quote', 'columns,compare,timeline,columns'], 'Playfair Display', ['paper', 'ivory', 'sand'], ['rules', 'frame', 'hairline']),
  F('Boardroom Dashboard', 'dashboard', ['dashboard,chart-bar,columns,roadmap', 'stats,dashboard,compare,steps', 'chart-line,columns,kanban,qa'], 'Inter Variable', ['slate', 'navy', 'charcoal'], ['topbar', 'dots', 'sidebar']),
  F('Minimal Mono', 'keynote', ['columns,stats,steps,quote', 'agenda,columns,compare,checklist', 'bignum,columns,timeline,qa'], 'Space Grotesk', ['mono', 'ink', 'charcoal'], ['none', 'hairline', 'gridlines']),
  F('Luxury Ivory', 'frame', ['columns,quote,columns,stats', 'chapters,stats,columns,quote', 'columns,timeline,compare,columns'], 'Playfair Display', ['ivory', 'blackgold', 'blushpro'], ['frame', 'rules', 'hairline']),
  F('Finance Ledger', 'grid', ['ledger,chart-bar,columns,table', 'stats,chart-line,compare,roadmap', 'columns,chart-donut,steps,qa'], 'Inter Variable', ['finance', 'emerald', 'navy'], ['hairline', 'margin', 'rules']),
  F('Medical Clean', 'rail', ['agenda,columns,stats,checklist', 'steps,columns,chart-hbar,qa', 'compare,columns,timeline,columns'], 'Inter Variable', ['medical', 'skypro', 'mint'], ['topbar', 'dots', 'hairline']),
  F('Legal Serif', 'letter', ['columns,table,quote,steps', 'agenda,columns,compare,qa', 'chapters,columns,stats,columns'], 'Playfair Display', ['legal', 'paper', 'ivory'], ['rules', 'frame', 'margin']),
  F('Tech Gradient', 'orb', ['bignum,columns,chart-line,roadmap', 'steps,dashboard,stats,qa', 'compare,columns,funnel,steps'], 'Space Grotesk', ['aurora', 'midnight', 'denim'], ['orbs', 'rings', 'dots'], { style: 'flat' }),
  F('SaaS Product', 'browser', ['steps,columns,pricing,stats', 'agenda,dashboard,compare,qa', 'columns,funnel,chart-bar,roadmap'], 'Outfit', ['skypro', 'denim', 'pastelpro'], ['topbar', 'sidebar', 'dots'], { style: 'flat' }),
  F('Pastel Professional', 'baseline', ['columns,stats,steps,quote', 'agenda,columns,chart-donut,checklist', 'compare,columns,timeline,qa'], 'Outfit', ['pastelpro', 'cotton', 'blushpro'], ['dots', 'plate', 'hairline'], { style: 'soft' }),
  F('Sandstone Warm', 'arch', ['columns,steps,quote,stats', 'chapters,columns,timeline,columns', 'compare,columns,chart-hbar,qa'], 'DM Serif Display', ['sandstone', 'sand', 'lofi'], ['frame', 'rules', 'margin'], { style: 'soft' }),
  F('Steel Industrial', 'diagonal', ['columns,chart-hbar,steps,table', 'agenda,matrix,columns,roadmap', 'stats,compare,columns,qa'], 'Space Grotesk', ['steel', 'slate', 'mono'], ['gridlines', 'sidebar', 'pillars']),
  F('Emerald Night', 'stage', ['stats,columns,quote,roadmap', 'columns,chart-line,compare,steps', 'agenda,columns,timeline,qa'], 'Playfair Display', ['emerald', 'forest', 'blackgold'], ['frame', 'hairline', 'rings']),
  F('Charcoal Studio', 'diagonal', ['columns,bignum,compare,steps', 'agenda,columns,chart-bar,quote', 'stats,columns,timeline,qa'], 'Space Grotesk', ['charcoal', 'slate', 'midnight'], ['hairline', 'pillars', 'none']),
  F('Academic', 'notebook', ['agenda,columns,chart-bar,qa', 'steps,columns,compare,checklist', 'columns,timeline,stats,quote'], 'Inter Variable', ['paper', 'ink', 'sandstone'], ['rules', 'margin', 'hairline']),
  F('Classroom Bright', 'grid', ['columns,steps,qa,checklist', 'agenda,columns,stats,columns', 'compare,columns,calendar,quote'], 'Poppins', ['mint', 'lemon', 'cotton'], ['dots', 'tags', 'plate'], { style: 'flat', tx: 'push', an: 'pop' }),
  F('Real Estate Photo', 'arch', ['gallery,columns,stats,pricing', 'columns,gallery,compare,steps', 'agenda,stats,columns,qa'], 'Playfair Display', ['ivory', 'sandstone', 'blushpro'], ['frame', 'hairline', 'rules'], { style: 'soft' }),
  F('Hospitality Elegant', 'frame', ['columns,quote,gallery,pricing', 'chapters,columns,stats,columns', 'agenda,columns,compare,qa'], 'Playfair Display', ['blushpro', 'ivory', 'sakura'], ['frame', 'rules', 'hairline'], { style: 'soft' }),
  F('Nonprofit Heart', 'rail', ['stats,columns,quote,steps', 'agenda,columns,chart-donut,checklist', 'compare,columns,timeline,qa'], 'Outfit', ['forest', 'mint', 'sandstone'], ['dots', 'plate', 'margin'], { style: 'flat' }),
  F('Government Formal', 'band', ['agenda,columns,table,roadmap', 'columns,stats,steps,qa', 'compare,columns,chart-bar,checklist'], 'Inter Variable', ['navy', 'steel', 'ink'], ['band', 'hairline', 'rules']),
  F('HR People', 'profile', ['columns,steps,calendar,quote', 'agenda,columns,stats,checklist', 'compare,columns,timeline,qa'], 'Outfit', ['pastelpro', 'skypro', 'mint'], ['dots', 'plate', 'topbar'], { style: 'flat' }),
  F('Sales Bold', 'bars', ['bignum,compare,pricing,steps', 'columns,stats,funnel,qa', 'agenda,columns,chart-bar,roadmap'], 'Outfit', ['denim', 'mango', 'navy'], ['stripes', 'pillars', 'topbar'], { style: 'flat', tx: 'push' }),
  F('Marketing Funnel', 'bars', ['funnel,columns,chart-donut,dashboard', 'agenda,stats,columns,roadmap', 'compare,columns,chart-line,qa'], 'Outfit', ['plumpro', 'denim', 'pastelpro'], ['dots', 'tags', 'sidebar'], { style: 'flat' }),
  F('Data Story', 'dashboard', ['chart-line,stats,columns,qa', 'dashboard,chart-bar,compare,steps', 'agenda,chart-area,columns,roadmap'], 'Space Grotesk', ['midnight', 'slate', 'steel'], ['dots', 'gridlines', 'topbar']),
  F('Keynote Black', 'keynote', ['bignum,columns,quote,steps', 'agenda,stats,compare,qa', 'columns,chart-line,timeline,columns'], 'Outfit', ['charcoal', 'cosmos', 'midnight'], ['none', 'hairline', 'rings'], { style: 'flat' }),
  F('Magazine Issue', 'magazine', ['chapters,columns,quote,columns', 'columns,gallery,stats,columns', 'agenda,columns,timeline,qa'], 'Playfair Display', ['paper', 'plumpro', 'blushpro'], ['rules', 'frame', 'hairline'], { style: 'soft' }),
  F('Blueprint', 'grid', ['steps,columns,matrix,roadmap', 'agenda,columns,chart-hbar,table', 'compare,steps,stats,qa'], 'Space Mono', ['denim', 'steel', 'midnight'], ['gridlines', 'margin', 'hairline']),
  F('Glass Modern', 'browser', ['columns,stats,steps,quote', 'agenda,dashboard,columns,qa', 'compare,columns,chart-donut,roadmap'], 'Outfit', ['ice', 'skypro', 'pastelpro'], ['plate', 'rings', 'dots'], { style: 'soft' }),
  F('Brutalist Bold', 'poster', ['columns,stats,compare,steps', 'agenda,bignum,columns,qa', 'steps,columns,timeline,columns'], 'Space Grotesk', ['brutal', 'lemon', 'swissred'], ['checks', 'gridlines', 'band'], { style: 'flat', tx: 'wipe', an: 'pop' }),
  F('Retro Print', 'magazine', ['chapters,columns,stats,quote', 'columns,timeline,compare,columns', 'agenda,columns,gallery,qa'], 'DM Serif Display', ['retro', 'sandstone', 'paper'], ['frame', 'rules', 'tape'], { style: 'soft' }),
  F('Nature Calm', 'baseline', ['columns,quote,stats,steps', 'agenda,columns,timeline,columns', 'compare,columns,chart-donut,qa'], 'DM Serif Display', ['forest', 'matcha', 'sandstone'], ['frame', 'margin', 'dots'], { style: 'soft' }),
  F('Ocean Corporate', 'orb', ['agenda,columns,chart-bar,steps', 'stats,columns,compare,roadmap', 'columns,timeline,qa,checklist'], 'Outfit', ['ocean', 'skypro', 'medical'], ['topbar', 'waves', 'dots'], { style: 'flat' }),
  F('Plum Executive', 'stage', ['columns,stats,quote,columns', 'agenda,columns,chart-line,steps', 'compare,columns,timeline,qa'], 'Playfair Display', ['plumpro', 'ivory', 'charcoal'], ['frame', 'hairline', 'rules']),
  F('Golden Stage', 'stage', ['stats,columns,quote,steps', 'agenda,columns,timeline,qa', 'columns,compare,chart-bar,columns'], 'Playfair Display', ['blackgold', 'emerald', 'charcoal'], ['frame', 'rings', 'hairline']),
  F('Clean White', 'baseline', ['agenda,columns,steps,stats', 'columns,compare,chart-bar,qa', 'bignum,columns,timeline,checklist'], 'Inter Variable', ['ink', 'mono', 'consult'], ['none', 'hairline', 'margin']),
  F('Notebook Study', 'notebook', ['columns,checklist,qa,quote', 'agenda,steps,columns,stats', 'compare,columns,calendar,columns'], 'Poppins', ['sand', 'cotton', 'mint'], ['tape', 'dots', 'tags'], { style: 'flat', tx: 'push' }),
  F('Timeline Story', 'rail', ['timeline,columns,stats,quote', 'agenda,timeline,compare,steps', 'chapters,columns,timeline,qa'], 'DM Serif Display', ['paper', 'sandstone', 'steel'], ['rules', 'margin', 'frame']),
  // playful minority — social / events / creative only
  F('Pop Poster', 'poster', ['bignum,columns,stats,steps', 'agenda,columns,gallery,qa', 'compare,columns,timeline,columns'], 'Syne', ['mango', 'y2k', 'lemon'], ['burst', 'confetti', 'stripes'], { pro: false, style: 'sticker', tx: 'pop', an: 'pop', close: 'poster' }),
  F('Collage Scrapbook', 'collage', ['gallery,columns,quote,stats', 'agenda,gallery,columns,qa', 'columns,timeline,gallery,columns'], 'Caveat', ['sakura', 'cotton', 'sand'], ['tape', 'hearts', 'confetti'], { pro: false, style: 'sticker', tx: 'swipeup', an: 'tada' }),
  F('Neon Night', 'terminal', ['stats,columns,chart-line,steps', 'agenda,dashboard,compare,qa', 'bignum,columns,timeline,columns'], 'Space Mono', ['neon', 'cosmos', 'cyber'], ['bolts', 'moons', 'rings'], { pro: false, style: 'neon', tx: 'glitch', an: 'glitchin' }),
  F('Comic Pop', 'comic', ['panels,columns,stats,steps', 'agenda,panels,compare,qa', 'columns,panels,timeline,columns'], 'Bungee', ['brutal', 'lemon', 'mango'], ['burst', 'checks', 'confetti'], { pro: false, style: 'sticker', tx: 'pop', an: 'pop', close: 'poster' }),
  F('Celebration Arch', 'arch', ['timeline,columns,quote,stats', 'agenda,columns,gallery,qa', 'chapters,columns,compare,columns'], 'Caveat', ['sakura', 'blushpro', 'cotton'], ['hearts', 'frame', 'confetti'], { pro: false, style: 'soft', tx: 'heart', an: 'tada' }),
  F('Ticket Event', 'ticket', ['agenda,columns,stats,steps', 'columns,ticket,compare,qa', 'agenda,columns,timeline,columns'], 'Fredoka', ['mango', 'retro', 'denim'], ['stripes', 'tags', 'burst'], { pro: false, style: 'sticker', tx: 'pop', an: 'tada', close: 'ticket' }),
  F('Music Player', 'player', ['tracklist,columns,stats,quote', 'agenda,tracklist,compare,qa', 'columns,timeline,tracklist,columns'], 'Syne', ['cosmos', 'plum', 'midnight'], ['moons', 'rings', 'orbs'], { pro: false, style: 'neon', tx: 'dissolve', an: 'glowfx' }),
  F('Gallery Wall', 'grid', ['gallery,columns,stats,steps', 'profile,gallery,compare,qa', 'agenda,columns,timeline,columns'], 'Syne', ['ink', 'paper', 'charcoal'], ['frame', 'hairline', 'gridlines'], { style: 'flat' }),
];

/** Which families may serve which category. Professional first everywhere. */
const POOLS: Record<string, string[]> = {
  Business: ['Corporate Navy', 'Consulting Pyramid', 'Boardroom Dashboard', 'Swiss Grid', 'Editorial Serif', 'Minimal Mono', 'Government Formal', 'Clean White', 'Data Story', 'Steel Industrial'],
  Startup: ['Keynote Black', 'Tech Gradient', 'SaaS Product', 'Corporate Navy', 'Data Story', 'Swiss Grid', 'Minimal Mono', 'Boardroom Dashboard'],
  Finance: ['Finance Ledger', 'Corporate Navy', 'Boardroom Dashboard', 'Consulting Pyramid', 'Emerald Night', 'Clean White', 'Data Story', 'Legal Serif'],
  Sales: ['Sales Bold', 'Corporate Navy', 'SaaS Product', 'Boardroom Dashboard', 'Keynote Black', 'Swiss Grid', 'Marketing Funnel'],
  Marketing: ['Marketing Funnel', 'Magazine Issue', 'Pastel Professional', 'Data Story', 'Plum Executive', 'Glass Modern', 'Sales Bold', 'Editorial Serif'],
  'Tech & SaaS': ['SaaS Product', 'Tech Gradient', 'Blueprint', 'Data Story', 'Keynote Black', 'Charcoal Studio', 'Glass Modern', 'Swiss Grid'],
  'HR & People': ['HR People', 'Pastel Professional', 'Corporate Navy', 'Clean White', 'Ocean Corporate', 'Editorial Serif', 'Glass Modern'],
  Legal: ['Legal Serif', 'Editorial Serif', 'Corporate Navy', 'Minimal Mono', 'Government Formal', 'Clean White'],
  Education: ['Academic', 'Classroom Bright', 'Notebook Study', 'Timeline Story', 'Clean White', 'Ocean Corporate', 'Editorial Serif', 'Swiss Grid'],
  Healthcare: ['Medical Clean', 'Clean White', 'Ocean Corporate', 'Pastel Professional', 'Corporate Navy', 'Glass Modern', 'Academic'],
  'Real Estate': ['Real Estate Photo', 'Luxury Ivory', 'Editorial Serif', 'Sandstone Warm', 'Corporate Navy', 'Gallery Wall', 'Magazine Issue'],
  Nonprofit: ['Nonprofit Heart', 'Nature Calm', 'Editorial Serif', 'Pastel Professional', 'Corporate Navy', 'Timeline Story'],
  Creative: ['Gallery Wall', 'Magazine Issue', 'Brutalist Bold', 'Charcoal Studio', 'Editorial Serif', 'Retro Print', 'Pop Poster', 'Minimal Mono'],
  Hospitality: ['Hospitality Elegant', 'Luxury Ivory', 'Sandstone Warm', 'Magazine Issue', 'Nature Calm', 'Celebration Arch'],
  'Sports & Fitness': ['Sales Bold', 'Keynote Black', 'Nature Calm', 'Ocean Corporate', 'Pop Poster', 'Charcoal Studio', 'Clean White'],
  Events: ['Golden Stage', 'Ticket Event', 'Celebration Arch', 'Magazine Issue', 'Pop Poster', 'Luxury Ivory', 'Corporate Navy'],
  Life: ['Editorial Serif', 'Pastel Professional', 'Clean White', 'Celebration Arch', 'Notebook Study', 'Sandstone Warm', 'Collage Scrapbook'],
  Social: ['Pop Poster', 'Collage Scrapbook', 'Neon Night', 'Music Player', 'Celebration Arch', 'Magazine Issue'],
  School: ['Classroom Bright', 'Notebook Study', 'Academic', 'Timeline Story', 'Clean White'],
};
const byLabel = new Map(FAMILIES.map((f) => [f.label, f]));
const kitIdx = (id: string) => Math.max(0, KITS.findIndex((k) => k.id === id));
const seedOf = (s: string) => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;

/** Three design variants per pack, rotated through the category pool so
 *  neighbouring packs do not repeat the same family/theme/sequence combo. */
export function catalogTemplates(): GenTpl[] {
  const out: GenTpl[] = [];
  const usedCombo = new Set<string>();
  ALL_PACKS.forEach((p, pi) => {
    const pool = (POOLS[p.cat] ?? POOLS.Business!).map((l) => byLabel.get(l)!).filter(Boolean);
    const start = seedOf(p.name) % pool.length;
    let firstCover = '';
    for (let v = 0; v < 2; v++) {
      let fam = pool[(start + v * 3 + pi) % pool.length]!;
      let guard = 0;
      // second variant must be a genuinely different design: different family
      // AND different cover composition, never a recoloured twin
      while ((usedCombo.has(`${p.name}|${fam.label}`) || (v > 0 && fam.cover === firstCover)) && guard++ < pool.length * 2) fam = pool[(start + v * 3 + pi + guard) % pool.length]!;
      if (v === 0) firstCover = fam.cover;
      usedCombo.add(`${p.name}|${fam.label}`);
      const theme = fam.themes[(pi + v) % fam.themes.length]!;
      const seq = fam.seqs[(pi + v) % fam.seqs.length]!.split(',');
      const extra = v === 1 ? [...p.extra].reverse() : p.extra;
      out.push({
        id: `c${pi}-${v}`, cat: p.cat,
        name: (() => { const base = p.name.replace(/ pack$/i, ''); return v === 0 ? base : `${fam.label} ${base.charAt(0).toLowerCase() + base.slice(1)}`; })(),
        blurb: p.blurb, theme, tx: fam.tx, an: fam.an,
        outline: p.outline, extra, kw: p.kw, family: fam.label,
        hero: p.hero, kit: kitIdx(fam.kits[(pi + v) % fam.kits.length]!), style: fam.style,
        concept: { label: `${fam.label} ${p.name.toLowerCase()}`, cover: fam.cover, seq, extra: extra.map((x) => x.kind), close: fam.close, font: fam.font, pro: fam.pro, caps: fam.font === 'Bungee' || fam.font === 'Space Mono' },
      });
    }
  });
  return out;
}
