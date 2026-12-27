import type { ShapeKind } from './model';

const star = (n: number, inner: number) => {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? 49 : 49 * inner, a = (Math.PI * i) / n - Math.PI / 2;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`);
  }
  return 'M' + pts.join('L') + 'Z';
};
const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** Paths on a 100 x 100 box. rect, round, pill and ellipse are drawn at true size instead. */
export const PATHS: Partial<Record<ShapeKind, string>> = {
  triangle: 'M50 2L98 98H2Z',
  diamond: 'M50 0L100 50L50 100L0 50Z',
  pentagon: 'M50 2L98 38L80 96H20L2 38Z',
  hexagon: 'M25 4H75L98 50L75 96H25L2 50Z',
  star: star(5, 0.42),
  burst: star(12, 0.78),
  arrow: 'M0 30H60V4L100 50L60 96V70H0Z',
  chevron: 'M0 0H60L100 50L60 100H0L40 50Z',
  heart: 'M50 92C10 62 0 36 14 20C28 6 45 14 50 30C55 14 72 6 86 20C100 36 90 62 50 92Z',
  cloud: 'M26 82C6 82 0 62 14 52C10 34 30 24 42 34C50 14 78 18 80 40C98 38 102 64 86 72C90 82 80 82 74 82Z',
  bubble: 'M10 4H90Q98 4 98 12V62Q98 70 90 70H42L22 96L26 70H10Q2 70 2 62V12Q2 4 10 4Z',
  blob1: 'M50 4C74 2 96 22 96 48C96 76 72 98 46 94C20 90 4 70 6 44C8 22 28 6 50 4Z',
  blob2: 'M30 8C52 -4 84 6 92 32C100 58 84 70 72 86C56 104 28 96 14 78C0 60 4 42 10 28C14 18 20 12 30 8Z',
  blob3: 'M62 4C86 8 100 30 94 56C88 82 62 100 38 92C14 84 0 62 8 38C16 14 40 0 62 4Z',
  plus: 'M38 0H62V38H100V62H62V100H38V62H0V38H38Z',
  ring: circ(50, 50, 49) + circ(50, 50, 28),
  moon: 'M62 4A46 46 0 1 0 96 70A38 38 0 0 1 62 4Z',
  bolt: 'M60 0L14 56H44L34 100L86 38H56Z',
  sparkle: 'M50 0C54 30 70 46 100 50C70 54 54 70 50 100C46 70 30 54 0 50C30 46 46 30 50 0Z',
  flower: [0, 60, 120, 180, 240, 300].map((a) => circ(50 + 27 * Math.cos((a * Math.PI) / 180), 50 + 27 * Math.sin((a * Math.PI) / 180), 22)).join('') + circ(50, 50, 16),
  ticket: 'M0 10H100V38A12 12 0 0 0 100 62V90H0V62A12 12 0 0 0 0 38Z',
  trapezoid: 'M20 0H80L100 100H0Z',
  parallelogram: 'M25 0H100L75 100H0Z',
  cross: 'M15 0L50 35L85 0L100 15L65 50L100 85L85 100L50 65L15 100L0 85L35 50L0 15Z',
  check: 'M6 52L20 38L40 58L80 10L94 24L40 86Z',
  squiggle: 'M0 50C8 20 17 20 25 50C33 80 42 80 50 50C58 20 67 20 75 50C83 80 92 80 100 50',
  line: 'M0 50H100',
  arrowline: 'M0 50H92M76 32L96 50L76 68',
};
export const LINEAR = new Set<ShapeKind>(['line', 'arrowline', 'squiggle']);
export const SHAPE_LIST: { k: ShapeKind; label: string }[] = [
  { k: 'rect', label: 'Rectangle' }, { k: 'round', label: 'Rounded' }, { k: 'pill', label: 'Pill' }, { k: 'ellipse', label: 'Circle' },
  { k: 'triangle', label: 'Triangle' }, { k: 'diamond', label: 'Diamond' }, { k: 'pentagon', label: 'Pentagon' }, { k: 'hexagon', label: 'Hexagon' },
  { k: 'star', label: 'Star' }, { k: 'burst', label: 'Burst' }, { k: 'sparkle', label: 'Sparkle' }, { k: 'flower', label: 'Flower' },
  { k: 'heart', label: 'Heart' }, { k: 'cloud', label: 'Cloud' }, { k: 'bubble', label: 'Speech' }, { k: 'moon', label: 'Moon' },
  { k: 'bolt', label: 'Bolt' }, { k: 'plus', label: 'Plus' }, { k: 'cross', label: 'Cross' }, { k: 'check', label: 'Tick' },
  { k: 'arrow', label: 'Arrow' }, { k: 'chevron', label: 'Chevron' }, { k: 'ring', label: 'Ring' }, { k: 'ticket', label: 'Ticket' },
  { k: 'trapezoid', label: 'Trapezoid' }, { k: 'parallelogram', label: 'Slant' }, { k: 'blob1', label: 'Blob 1' }, { k: 'blob2', label: 'Blob 2' },
  { k: 'blob3', label: 'Blob 3' }, { k: 'line', label: 'Line' }, { k: 'arrowline', label: 'Arrow line' }, { k: 'squiggle', label: 'Squiggle' },
];
