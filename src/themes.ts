import type { Deck, Paint, Theme } from './model';

const T = (id: string, name: string, mood: string, dark: boolean, bg: Paint, fx: string, fxc: string[], c: [string, string, string, string, string, string, string, string, string], head: string, body: string, headW = 700, caps = false, swatches: string[] = []): Theme => ({
  id, name, mood, dark, bg, fx, fxc, head, body, headW, caps,
  c: { text: c[0], mute: c[1], a1: c[2], a2: c[3], a3: c[4], a4: c[5], a5: c[6], card: c[7], bg: c[8] },
  swatches: swatches.length ? swatches : [c[2], c[3], c[4], c[5], c[6], c[0], c[7], c[8]],
});

// Original colour palettes. "text, mute, a1..a5, card, bg"
export const THEMES: Theme[] = [
  T('aurora', 'Aurora', 'glowy purple and teal', true, { g: ['#1b1148', '#2d1b69', '#0f3a5f'], a: 135 }, 'aurora', ['#7c5cff', '#22d3ee', '#f472b6'],
    ['#ffffff', '#c4b8ff', '#a78bfa', '#22d3ee', '#f472b6', '#fbbf24', '#34d399', '#ffffff1f', '#1b1148'], 'Outfit', 'Inter Variable', 700),
  T('bubblegum', 'Bubblegum', 'candy pink and baby blue', false, { g: ['#ffe3f1', '#ffd1ec', '#d9e7ff'], a: 150 }, 'blobs', ['#ff7ac3', '#7cc4ff', '#ffd36e'],
    ['#3a1a3f', '#8b5a8c', '#ff4fa3', '#4aa8ff', '#ffb02e', '#a06cff', '#2ed3a0', '#ffffffb8', '#ffe3f1'], 'Fredoka', 'Poppins', 600),
  T('y2k', 'Y2K Chrome', 'shiny chrome and electric blue', false, { g: ['#e9efff', '#c9d6ff', '#f4e9ff'], a: 160 }, 'sparkle', ['#4a6cff', '#b06cff', '#ffffff'],
    ['#121a45', '#52609a', '#2d4bff', '#9b5cff', '#00c2ff', '#ff3d9a', '#7be0ff', '#ffffffc0', '#e9efff'], 'Syne', 'Space Grotesk', 800),
  T('vapor', 'Vaporwave', 'sunset grid dreams', true, { g: ['#240046', '#5a189a', '#ff4da6'], a: 180 }, 'grid', ['#00f5d4', '#ff4da6', '#fee440'],
    ['#fff5fb', '#e0b8ff', '#00f5d4', '#ff4da6', '#fee440', '#9b5de5', '#4cc9f0', '#ffffff1a', '#240046'], 'Bungee', 'Space Grotesk', 400, true),
  T('lofi', 'Lo-fi Study', 'cozy beige and sage', false, { g: ['#f6efe4', '#efe4d2'], a: 180 }, 'noise', ['#c9a27a', '#9db08c'],
    ['#3b2f2a', '#8a7a6c', '#c07a4a', '#7a9168', '#d9a441', '#6f8fa8', '#b5655c', '#ffffffb0', '#f6efe4'], 'DM Serif Display', 'Poppins', 400),
  T('neon', 'Neon Arcade', 'black with loud neon', true, { g: ['#06060f', '#12122b'], a: 180 }, 'stars', ['#39ff14', '#ff2bd6', '#00e5ff'],
    ['#f5f5ff', '#8f8fb8', '#39ff14', '#ff2bd6', '#00e5ff', '#ffe600', '#ff6a00', '#ffffff14', '#06060f'], 'Bungee', 'Space Mono', 400, true),
  T('matcha', 'Matcha Latte', 'soft greens', false, { g: ['#eef6e4', '#dcecc8'], a: 160 }, 'blobs', ['#9ccc65', '#cfe8a0', '#fff1b8'],
    ['#1f3a22', '#5f7a5c', '#4f9a45', '#d9a441', '#2f7d6b', '#8bb84a', '#e07a5f', '#ffffffbf', '#eef6e4'], 'Fredoka', 'Poppins', 600),
  T('mango', 'Sunset Mango', 'warm orange to pink', false, { g: ['#fff0d6', '#ffd2a8', '#ffb3c1'], a: 145 }, 'confetti', ['#ff7a18', '#ff3d77', '#ffd23f'],
    ['#4a1d1a', '#9a5a4a', '#ff6a13', '#ff3d77', '#ffb703', '#8338ec', '#06b6a4', '#ffffffb8', '#fff0d6'], 'Outfit', 'Poppins', 800),
  T('midnight', 'Midnight Ink', 'calm dark blue', true, { g: ['#0b1220', '#101a30'], a: 180 }, 'stars', ['#60a5fa', '#a78bfa', '#ffffff'],
    ['#f1f5ff', '#9aa8c7', '#60a5fa', '#34d399', '#fbbf24', '#f472b6', '#a78bfa', '#ffffff14', '#0b1220'], 'Space Grotesk', 'Inter Variable', 700),
  T('paper', 'Paper Press', 'editorial serif on cream', false, { g: ['#fbf8f1', '#f4efe3'], a: 180 }, 'noise', ['#d4c8a8'],
    ['#1c1a17', '#7a7568', '#b4382b', '#1f4e79', '#c58b1e', '#2e6b4f', '#6b3a7a', '#ffffffc8', '#fbf8f1'], 'Playfair Display', 'Inter Variable', 700),
  T('brutal', 'Brutalist Pop', 'thick lines, bold blocks', false, '#fff6d5', 'grid', ['#111111'],
    ['#111111', '#555555', '#ff4a1c', '#2b50ff', '#ffd400', '#00b86b', '#ff7ac3', '#ffffff', '#fff6d5'], 'Space Grotesk', 'Space Mono', 800, true),
  T('cotton', 'Cotton Cloud', 'dreamy pastels', false, { g: ['#e8f7ff', '#f4e9ff', '#fff0f7'], a: 135 }, 'blobs', ['#b9e3ff', '#e2c9ff', '#ffd1e8'],
    ['#2f3a63', '#7b86ad', '#7aa2ff', '#c18bff', '#ff8fc1', '#6ad1c4', '#ffc46b', '#ffffffc4', '#e8f7ff'], 'Fredoka', 'Poppins', 600),
  T('cyber', 'Cyber Punk', 'yellow and magenta glitch', true, { g: ['#0a0a0f', '#1a0a2e'], a: 160 }, 'scan', ['#fcee0a', '#ff00a0', '#00f0ff'],
    ['#fcee0a', '#b9a8d4', '#ff00a0', '#00f0ff', '#fcee0a', '#7a5cff', '#ff6a00', '#ffffff12', '#0a0a0f'], 'Bungee', 'Space Mono', 400, true),
  T('ocean', 'Ocean Breeze', 'teal waves', false, { g: ['#d9f7ff', '#b8ecff', '#e0fff4'], a: 170 }, 'waves', ['#27c3e6', '#5ee0c3', '#ffffff'],
    ['#06344a', '#4d7d92', '#0ea5c6', '#14b8a6', '#f59e0b', '#6366f1', '#fb7185', '#ffffffb8', '#d9f7ff'], 'Outfit', 'Inter Variable', 700),
  T('retro', 'Retro Diner', 'cream, red and teal', false, { g: ['#fff4dc', '#ffe6b8'], a: 180 }, 'confetti', ['#e63946', '#2a9d8f', '#f4a261'],
    ['#2b1d16', '#8a6a55', '#e63946', '#2a9d8f', '#f4a261', '#264653', '#e9c46a', '#ffffffc0', '#fff4dc'], 'Bungee', 'Poppins', 400, true),
  T('ink', 'Clean White', 'plain and sharp', false, '#ffffff', 'none', [],
    ['#111827', '#6b7280', '#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#f3f4f6', '#ffffff'], 'Inter Variable', 'Inter Variable', 700),
  T('slate', 'Boardroom', 'dark slate for work', true, { g: ['#111827', '#1f2937'], a: 180 }, 'none', [],
    ['#f9fafb', '#9ca3af', '#38bdf8', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#ffffff12', '#111827'], 'Inter Variable', 'Inter Variable', 700),
];

export const themeById = (id: string, deck?: Deck): Theme => (deck?.customTheme && deck.customTheme.id === id ? deck.customTheme : THEMES.find((t) => t.id === id) ?? THEMES[0]!);
export const themeOf = (d: Deck) => themeById(d.theme, d);

/** Resolve a colour token ("th:a1") to a CSS colour. */
export function col(c: string | undefined | null, t: Theme): string {
  if (!c) return 'transparent';
  if (c.startsWith('th:')) return (t.c as Record<string, string>)[c.slice(3)] ?? '#000';
  return c;
}
export function paint(p: Paint | undefined, t: Theme): string {
  if (p === null || p === undefined) return 'transparent';
  if (typeof p === 'string') return col(p, t);
  return `linear-gradient(${p.a}deg, ${p.g.map((c) => col(c, t)).join(', ')})`;
}
export const fontOf = (f: string | undefined, t: Theme, _role: 'head' | 'body' = 'body') =>
  !f || f === 'body' ? `'${t.body}'` : f === 'head' ? `'${t.head}'` : `'${f}'`;

// ---- colour maths for shades -------------------------------------------------
export function hexToRgb(h: string): [number, number, number] {
  let s = h.replace('#', '');
  if (s.length === 3) s = s.split('').map((x) => x + x).join('');
  if (s.length === 8) s = s.slice(0, 6);
  const n = parseInt(s || '000000', 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const rgbToHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export function hexToHsl(h: string): [number, number, number] {
  const [r0, g0, b0] = hexToRgb(h), r = r0 / 255, g = g0 / 255, b = b0 / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let hh = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60;
  }
  return [hh, s * 100, l * 100];
}
export function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(100, s)) / 100; l = Math.max(0, Math.min(100, l)) / 100;
  const a = s * Math.min(l, 1 - l), f = (n: number) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
}
/** Nine shades of one colour, light to dark. */
export function shades(hex: string, count = 9): string[] {
  const [h, s] = hexToHsl(hex);
  return Array.from({ length: count }, (_, i) => hslToHex(h, s, 94 - (i * 80) / (count - 1)));
}
/** Colours that go well with a base colour. */
export function harmonies(hex: string) {
  const [h, s, l] = hexToHsl(hex);
  return {
    'Complement': [hex, hslToHex(h + 180, s, l)],
    'Analogous': [hslToHex(h - 30, s, l), hex, hslToHex(h + 30, s, l)],
    'Triad': [hex, hslToHex(h + 120, s, l), hslToHex(h + 240, s, l)],
    'Split': [hex, hslToHex(h + 150, s, l), hslToHex(h + 210, s, l)],
    'Pastel': [hslToHex(h, 80, 88), hslToHex(h + 40, 80, 86), hslToHex(h + 80, 80, 88), hslToHex(h + 120, 80, 86)],
    'Neon': [hslToHex(h, 100, 55), hslToHex(h + 60, 100, 55), hslToHex(h + 180, 100, 55)],
  } as Record<string, string[]>;
}
export function readableOn(hex: string): string {
  const [r, g, b] = hexToRgb(hex); return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#111827' : '#ffffff';
}

/** Ready-made colour sets that Gen Z and Gen Alpha pick from. */
export const PALETTES: { name: string; c: string[] }[] = [
  { name: 'Candy pop', c: ['#ff4fa3', '#ff9ad5', '#ffd1ec', '#7cc4ff', '#4aa8ff', '#ffd36e'] },
  { name: 'Neon night', c: ['#39ff14', '#00e5ff', '#ff2bd6', '#ffe600', '#7a5cff', '#06060f'] },
  { name: 'Sunset', c: ['#ffcf56', '#ff9f43', '#ff6b6b', '#ee5a9e', '#a55eea', '#4b2a7b'] },
  { name: 'Ocean', c: ['#e0fbff', '#9be7f0', '#27c3e6', '#0ea5c6', '#0b6e99', '#06344a'] },
  { name: 'Matcha', c: ['#f4fbe8', '#d9efb5', '#a8d672', '#6fb34f', '#3d7a3a', '#1f3a22'] },
  { name: 'Lavender haze', c: ['#f5eeff', '#e2d1ff', '#c4a8ff', '#a07cff', '#7a52e0', '#3b2480'] },
  { name: 'Lo-fi', c: ['#f6efe4', '#e5d3b8', '#c9a27a', '#9db08c', '#6f8fa8', '#3b2f2a'] },
  { name: 'Peach fuzz', c: ['#fff1e6', '#ffd9bd', '#ffb88c', '#ff8f6b', '#e5604a', '#8a2f2a'] },
  { name: 'Y2K', c: ['#f4f7ff', '#c9d6ff', '#7be0ff', '#2d4bff', '#9b5cff', '#ff3d9a'] },
  { name: 'Retro', c: ['#fff4dc', '#f4a261', '#e9c46a', '#2a9d8f', '#e63946', '#264653'] },
  { name: 'Mono', c: ['#ffffff', '#e5e7eb', '#9ca3af', '#6b7280', '#374151', '#111827'] },
  { name: 'Cherry', c: ['#fff0f3', '#ffccd5', '#ff8fa3', '#ff4d6d', '#c9184a', '#590d22'] },
  { name: 'Aurora', c: ['#0f3a5f', '#2d1b69', '#7c5cff', '#22d3ee', '#34d399', '#f472b6'] },
  { name: 'Earth', c: ['#f3ece0', '#d9c9a8', '#a68a64', '#7a5c3e', '#4f6b3a', '#2b3a2a'] },
  { name: 'Gold hour', c: ['#fff9e0', '#ffe58f', '#ffc53d', '#faad14', '#d48806', '#613400'] },
  { name: 'Bubble tea', c: ['#fdf0e1', '#f3d2b0', '#d9a77a', '#b57b50', '#7d4e32', '#3d2416'] },
];

export const GRADIENTS: { name: string; g: string[]; a: number }[] = [
  { name: 'Aurora', g: ['#7c5cff', '#22d3ee'], a: 135 }, { name: 'Bubblegum', g: ['#ff7ac3', '#7cc4ff'], a: 135 },
  { name: 'Mango', g: ['#ffb703', '#ff3d77'], a: 135 }, { name: 'Mint', g: ['#34d399', '#22d3ee'], a: 135 },
  { name: 'Sunset', g: ['#ff9a44', '#ff3d77', '#7c3aed'], a: 160 }, { name: 'Lilac', g: ['#c18bff', '#7aa2ff'], a: 135 },
  { name: 'Peach', g: ['#ffd1a8', '#ffb3c1'], a: 135 }, { name: 'Neon', g: ['#39ff14', '#00e5ff'], a: 135 },
  { name: 'Midnight', g: ['#0b1220', '#2d1b69'], a: 160 }, { name: 'Cotton', g: ['#e8f7ff', '#f4e9ff', '#fff0f7'], a: 135 },
  { name: 'Fire', g: ['#fcee0a', '#ff6a00', '#e63946'], a: 160 }, { name: 'Ocean', g: ['#0ea5c6', '#6366f1'], a: 150 },
  { name: 'Chrome', g: ['#ffffff', '#c9d6ff', '#9b5cff'], a: 160 }, { name: 'Forest', g: ['#2f7d6b', '#a8d672'], a: 150 },
  { name: 'Rose gold', g: ['#ffd9bd', '#ff8fa3'], a: 135 }, { name: 'Candy', g: ['#ff4fa3', '#ffd36e'], a: 120 },
];
