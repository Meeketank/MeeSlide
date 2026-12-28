// The deck model. Everything the editor, the presenter, the exporters and the web-page player share.
// Colours may be a CSS colour or a theme token like "th:a1" (so changing the theme recolours the deck).

export type Paint = string | { g: string[]; a: number } | null;
export type Run = { t: string; b?: boolean; i?: boolean; u?: boolean; s?: boolean; c?: string; z?: number; f?: string; hl?: string; v?: 'sup' | 'sub' };
export type Para = { runs: Run[]; al?: 'l' | 'c' | 'r' | 'j'; bul?: 'dot' | 'num' | 'dash' | 'check' | null; lvl?: number };
export type Stroke = { c: string; w: number; dash?: 'solid' | 'dash' | 'dot' } | null;
export type Shadow = { x: number; y: number; b: number; c: string } | null;

export type ShapeKind =
  | 'rect' | 'round' | 'ellipse' | 'triangle' | 'diamond' | 'pentagon' | 'hexagon' | 'star' | 'burst' | 'arrow' | 'chevron'
  | 'heart' | 'cloud' | 'bubble' | 'blob1' | 'blob2' | 'blob3' | 'plus' | 'ring' | 'moon' | 'bolt' | 'pill' | 'line' | 'arrowline' | 'squiggle' | 'sparkle' | 'flower' | 'ticket' | 'trapezoid' | 'parallelogram' | 'cross' | 'check'
  | 'rtriangle' | 'octagon' | 'star6' | 'star8' | 'teardrop' | 'piewedge' | 'frame' | 'corner' | 'shield' | 'pin' | 'arrowl' | 'arrowu' | 'arrowd' | 'arrowlr' | 'homeplate' | 'oval' | 'banner' | 'document' | 'minus' | 'equals'
  | 'elbow' | 'elbowarrow' | 'curve' | 'arc' | 'arrowboth' | 'bracel' | 'bracer'
  | 'arch' | 'wave' | 'gear' | 'tag' | 'play' | 'pause' | 'quote' | 'sunburst';

export type ChartKind = 'bar' | 'hbar' | 'line' | 'area' | 'pie' | 'donut' | 'stacked' | 'radar' | 'scatter' | 'hstacked' | 'combo' | 'lollipop' | 'waterfall' | 'rose' | 'progress' | 'ring' | 'gauge' | 'pictogram' | 'funnel' | 'treemap' | 'heat';
export type Chart = { kind: ChartKind; labels: string[]; series: { name: string; vals: number[] }[]; colors: string[]; legend: boolean; values: boolean; title?: string;
  /** How it is coloured, curved lines, rounded ends, a colour for each bar, lines behind (on unless false), text around the numbers, and no motion in the show. */
  look?: 'solid' | 'gradient' | 'soft'; smooth?: boolean; round?: boolean; vary?: boolean; grid?: boolean; pre?: string; suf?: string; still?: boolean };
export type Table = { rows: string[][]; hdr: boolean; band: boolean; hc: string; hf: string; bc: string; bf: string; line: string; size: number; font?: string; widths?: number[] };

export type TextFx = 'lift' | 'hollow' | 'splice' | 'echo' | 'glitch' | 'neon' | 'block';
export type Kind = 'text' | 'shape' | 'image' | 'ill' | 'table' | 'chart' | 'embed' | 'media';
export interface El {
  id: string;
  k: Kind;
  x: number; y: number; w: number; h: number; r: number;
  name?: string;
  cols?: number; cn?: [string, string]; lock?: boolean; hide?: boolean; fx?: boolean; fy?: boolean; grp?: string;
  op?: number;
  fill?: Paint;
  stroke?: Stroke;
  shadow?: Shadow;
  glow?: string; gsize?: number;
  blur?: number;
  rad?: number;
  shape?: ShapeKind;
  paras?: Para[];
  font?: string; size?: number; color?: string; lh?: number; ls?: number; va?: 't' | 'm' | 'b'; pad?: number; auto?: boolean;
  tgrad?: string[];            // gradient text
  tstroke?: { c: string; w: number } | null;
  tshadow?: Shadow;
  caps?: boolean;
  tfx?: TextFx; tfxc?: string;   // ready-made lettering effect and its colour
  tdir?: 'down' | 'up';        // sideways text: reads top to bottom, or bottom to top
  src?: string; fit?: 'cover' | 'contain' | 'fill'; crop?: [number, number, number, number]; filter?: ImageFilter; mask?: ShapeKind; alt?: string;
  cmap?: Record<string, string>; // for vector pictures: colours in the file and what to show instead
  ill?: string; ills?: string; c1?: string; c2?: string; c3?: string; loop?: string;
  table?: Table;
  chart?: Chart;
  url?: string;                // link, or embed address
  vid?: boolean; poster?: string; play?: { auto?: boolean; loop?: boolean; all?: boolean; hide?: boolean; vol?: number }; // k 'media': a video or sound file in src
  mee?: { app: string; src: string; at: string }; // a picture made in another MeeBuilds Application: where to send "Edit"
  mk?: string;                 // morph key: elements with the same key on two slides glide between them
}
/** Percentages where 100 is untouched (br, co, sa), -100 to 100 where 0 is untouched (wa warmth, ti tint, hi highlights, sh shadows), the rest from 0.
 * duo: dark and light colour of a two-colour picture. fo: keep a round spot of this size (% of the picture) sharp at fx, fy and blur the rest. */
export type ImageFilter = { br?: number; co?: number; sa?: number; bl?: number; gr?: number; hu?: number; se?: number; inv?: number; wa?: number; ti?: number; hi?: number; sh?: number; vg?: number; sp?: number; duo?: [string, string]; fo?: number; fx?: number; fy?: number };

export type FxId = string;
export interface Anim { id: string; el: string; kind: 'in' | 'emph' | 'out'; fx: FxId; trig: 'click' | 'with' | 'after'; dur: number; delay: number; ease: string; by?: 'all' | 'word' | 'letter'; rep?: number }
export interface Transition { fx: string; dur: number; dir?: 'l' | 'r' | 'u' | 'd'; auto?: number | null }
export interface Bg { paint: Paint; fx?: string; fxc?: string[]; img?: string; own?: boolean }
/** A recorded run through one slide, in milliseconds: how long it stays, when each click came, and the voice if there was one. */
export interface Rec { dur: number; clicks: number[]; src?: string }
export interface Slide { id: string; els: El[]; bg: Bg; tr: Transition; notes: string; hide?: boolean; cmts?: { id: string; t: string; at: number }[]; anims: Anim[]; layout?: string; name?: string; rec?: Rec; sec?: string /* a section with this name starts here */ }

export interface Theme {
  id: string; name: string; mood: string;
  bg: Paint; fx: string; fxc: string[];
  c: { text: string; mute: string; a1: string; a2: string; a3: string; a4: string; a5: string; card: string; bg: string };
  head: string; body: string; headW: number; caps?: boolean;
  swatches: string[];
  dark: boolean;
}
/** Where a deck lives on Google Drive. at: Google's time of the copy last seen here. saved: the deck's `modified` that copy holds. */
export interface DriveLink { id: string; at?: string; saved?: number }
export interface Deck {
  v: 1; id: string; title: string; w: number; h: number; theme: string;
  slides: Slide[]; created: number; modified: number; drive?: DriveLink | null;
  customTheme?: Theme | null;
  master?: Slide;
  norec?: boolean;             // present without the recorded voice and timings
  foot?: { num?: boolean; text?: string; skipFirst?: boolean };
}

let n = 0;
export const uid = (p = 'e') => p + Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 5);
export const clone = <T>(o: T): T => (typeof structuredClone === 'function' ? structuredClone(o) : JSON.parse(JSON.stringify(o)));
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export const SIZES: Record<string, { w: number; h: number; label: string }> = {
  wide: { w: 1280, h: 720, label: 'Widescreen 16:9' },
  std: { w: 960, h: 720, label: 'Standard 4:3' },
  square: { w: 1000, h: 1000, label: 'Square 1:1' },
  a4: { w: 1122, h: 794, label: 'A4 landscape' },
  ultra: { w: 1440, h: 600, label: 'Ultra wide 21:9' },
};

export const plain = (p: Para[] | undefined) => (p ?? []).map((x) => x.runs.map((r) => r.t).join('')).join('\n');
export const para = (t: string, o: Partial<Para> = {}, r: Partial<Run> = {}): Para => ({ runs: [{ t, ...r }], ...o });
export const paras = (t: string): Para[] => t.split('\n').map((l) => para(l));

export function newEl(k: Kind, o: Partial<El> = {}): El {
  return { id: uid(), k, x: 100, y: 100, w: 300, h: 200, r: 0, ...o };
}
export function newSlide(o: Partial<Slide> = {}): Slide {
  return { id: uid('s'), els: [], bg: { paint: 'th:bg', fx: 'theme' }, tr: { fx: 'fade', dur: 500 }, notes: '', anims: [], ...o };
}
export function newDeck(title = 'Untitled deck', theme = 'aurora', size = 'wide'): Deck {
  const s = SIZES[size] ?? SIZES.wide!;
  const now = Date.now();
  return { v: 1, id: uid('d'), title, w: s.w, h: s.h, theme, slides: [], created: now, modified: now };
}
/** Pictures live outside the slide data ("m:id") so undo history stays small. */
export const MEDIA = new Map<string, string>();
export const mediaUrl = (s?: string) => (s && s.startsWith('m:') ? MEDIA.get(s.slice(2)) ?? '' : s ?? '');
const blobs = new Map<string, string>();
/** The same file as a blob address: players cannot seek in data addresses, and the site's security rules block them for sound and video. */
export const mediaBlobUrl = (s?: string) => {
  const u = mediaUrl(s); if (!u.startsWith('data:')) return u;
  let b = s!.startsWith('m:') ? blobs.get(s!) : undefined;
  if (!b) { const i = u.indexOf(','), bin = atob(u.slice(i + 1)), a = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) a[k] = bin.charCodeAt(k); b = URL.createObjectURL(new Blob([a], { type: u.slice(5, i).split(';')[0] })); if (s!.startsWith('m:')) blobs.set(s!, b); }
  return b;
};
export const addMedia = (data: string) => { const id = uid('m'); MEDIA.set(id, data); return 'm:' + id; };
export const elById = (s: Slide, id: string) => s.els.find((e) => e.id === id);

export type Case = 'sentence' | 'lower' | 'upper' | 'title' | 'toggle';
export function caseText(t: string, how: Case): string {
  if (how === 'upper') return t.toUpperCase();
  if (how === 'lower') return t.toLowerCase();
  if (how === 'title') return t.toLowerCase().replace(/(^|[\s(\-/])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase());
  if (how === 'toggle') return [...t].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join('');
  return t.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase());
}

/** Letter spacing is kept in em. Designs write it in pixels, and nothing real is as wide as 1em, so 1 and up means pixels. */
export const emSpacing = (ls: number, size: number) => (ls >= 1 ? Math.round((ls / size) * 1000) / 1000 : ls);
/** True when a deck holds edits that Google Drive does not have yet. Untouched templates stay out of Drive. */
export const needsCloud = (d: Pick<Deck, 'created' | 'modified' | 'drive'>) => (d.drive ? !!d.drive.saved && d.modified > d.drive.saved : d.modified > d.created);
/** True when the Drive copy was saved after the one this deck came from. Older links have no time, so the last edit plus a minute stands in. */
export const cloudIsNewer = (d: Pick<Deck, 'modified' | 'drive'>, driveTime: string) => new Date(driveTime).getTime() > (d.drive?.at ? new Date(d.drive.at).getTime() : d.modified + 60_000);
