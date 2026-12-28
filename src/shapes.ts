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
const gear = () => {
  const pts: string[] = [];
  for (let i = 0; i < 32; i++) {
    const r = i % 4 < 2 ? 48 : 38, a = (Math.PI * i) / 16 - Math.PI / 2;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`);
  }
  return 'M' + pts.join('L') + 'Z' + circ(50, 50, 17);
};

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
  blob1: 'M34 8C54 -2 78 6 88 24C98 42 82 52 90 70C96 88 70 98 50 92C30 86 22 96 10 78C-2 58 14 50 10 34C8 20 20 14 34 8Z',
  blob2: 'M22 14C40 -4 58 14 76 10C96 6 102 34 92 52C84 68 94 84 74 94C54 102 46 82 28 86C8 90 -4 68 6 48C12 34 6 28 22 14Z',
  blob3: 'M58 4C82 2 100 22 94 44C88 62 70 60 68 80C66 100 38 102 22 90C4 76 0 52 14 38C28 26 36 6 58 4Z',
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
  rtriangle: 'M2 2V98H98Z', octagon: 'M30 2H70L98 30V70L70 98H30L2 70V30Z', star6: star(6, 0.58), star8: star(8, 0.62), teardrop: 'M50 0H100V50A50 50 0 1 1 50 0Z', piewedge: 'M50 50V2A48 48 0 1 0 98 50Z',
  frame: 'M0 0H100V100H0ZM14 14V86H86V14Z', corner: 'M0 0H36V64H100V100H0Z', shield: 'M50 2L94 16V48C94 74 74 90 50 98C26 90 6 74 6 48V16Z', pin: 'M50 98C24 66 14 52 14 36A36 36 0 0 1 86 36C86 52 76 66 50 98ZM50 23A13 13 0 1 0 50 49A13 13 0 1 0 50 23Z',
  arrowl: 'M100 30H40V4L0 50L40 96V70H100Z', arrowu: 'M30 100V40H4L50 0L96 40H70V100Z', arrowd: 'M30 0V60H4L50 100L96 60H70V0Z', arrowlr: 'M0 50L26 14V34H74V14L100 50L74 86V66H26V86Z', homeplate: 'M0 4H68L100 50L68 96H0Z',
  oval: 'M50 4C78 4 98 20 98 42S78 80 50 80C44 80 38 79 33 78L14 96L18 70C8 63 2 53 2 42C2 20 22 4 50 4Z', banner: 'M0 20H100L84 50L100 80H0L16 50Z', document: 'M0 4H100V82C76 70 56 78 40 88S12 98 0 90Z', minus: 'M4 38H96V62H4Z', equals: 'M4 22H96V42H4ZM4 58H96V78H4Z',
  elbow: 'M0 2H50V98H100', elbowarrow: 'M0 8H50V84H95M80 68L96 84L80 100', curve: 'M0 98C45 98 55 2 100 2', arc: 'M2 98C2 40 40 2 98 2', arrowboth: 'M24 32L6 50L24 68M6 50H94M76 32L94 50L76 68', bracel: 'M80 2C50 2 50 10 50 26V38C50 48 40 50 22 50C40 50 50 52 50 62V74C50 90 50 98 80 98', bracer: 'M20 2C50 2 50 10 50 26V38C50 48 60 50 78 50C60 50 50 52 50 62V74C50 90 50 98 20 98',
  arch: 'M6 100V48A44 44 0 0 1 94 48V100Z',
  wave: 'M0 58C16 30 32 30 48 58C64 86 80 86 100 54V100H0Z',
  gear: gear(),
  tag: 'M8 8H56L94 46L52 88L14 50Z' + circ(29, 29, 7),
  play: 'M28 12L86 50L28 88Z',
  pause: 'M22 12H42V88H22ZM58 12H78V88H58Z',
  quote: 'M18 22C30 22 38 30 38 42C38 56 28 64 16 68L14 54C22 52 26 48 26 42H14V28C14 24 15 22 18 22ZM62 22C74 22 82 30 82 42C82 56 72 64 60 68L58 54C66 52 70 48 70 42H58V28C58 24 59 22 62 22Z',
  sunburst: star(16, 0.72),
  line: 'M0 50H100',
  arrowline: 'M0 50H92M76 32L96 50L76 68',
};
export const LINEAR = new Set<ShapeKind>(['line', 'arrowline', 'squiggle', 'arrowboth', 'elbow', 'elbowarrow', 'curve', 'arc', 'bracel', 'bracer']);
/** Lines that run straight across, so their box is wide and flat. */
export const FLAT = new Set<ShapeKind>(['line', 'arrowline', 'squiggle', 'arrowboth']);
const G = (...a: [ShapeKind, string][]) => a.map(([k, label]) => ({ k, label }));
export const SHAPE_GROUPS: { name: string; items: { k: ShapeKind; label: string }[] }[] = [
  { name: 'Lines and brackets', items: G(['line', 'Line'], ['arrowline', 'Arrow line'], ['arrowboth', 'Two-way arrow line'], ['elbow', 'Elbow line'], ['elbowarrow', 'Elbow arrow'], ['curve', 'Curve'], ['arc', 'Arc'], ['squiggle', 'Squiggle'], ['bracel', 'Left brace'], ['bracer', 'Right brace']) },
  { name: 'Basic shapes', items: G(['rect', 'Rectangle'], ['round', 'Rounded'], ['pill', 'Pill'], ['ellipse', 'Circle'], ['triangle', 'Triangle'], ['rtriangle', 'Right triangle'], ['diamond', 'Diamond'], ['parallelogram', 'Slant'], ['trapezoid', 'Trapezoid'], ['pentagon', 'Pentagon'], ['hexagon', 'Hexagon'], ['octagon', 'Octagon'], ['ring', 'Ring'], ['piewedge', 'Pie'], ['teardrop', 'Teardrop'], ['frame', 'Frame'], ['corner', 'L-shape'], ['document', 'Document'], ['heart', 'Heart'], ['moon', 'Moon'], ['bolt', 'Bolt'], ['cloud', 'Cloud'], ['shield', 'Shield'], ['pin', 'Map pin'], ['arch', 'Arch'], ['wave', 'Wave'], ['gear', 'Gear'], ['tag', 'Tag']) },
  { name: 'Block arrows', items: G(['arrow', 'Right arrow'], ['arrowl', 'Left arrow'], ['arrowu', 'Up arrow'], ['arrowd', 'Down arrow'], ['arrowlr', 'Two-way arrow'], ['chevron', 'Chevron'], ['homeplate', 'Arrow box'], ['play', 'Play'], ['pause', 'Pause']) },
  { name: 'Maths and marks', items: G(['plus', 'Plus'], ['minus', 'Minus'], ['cross', 'Cross'], ['equals', 'Equals'], ['check', 'Tick']) },
  { name: 'Stars, banners and callouts', items: G(['star', 'Star'], ['star6', 'Six-point star'], ['star8', 'Eight-point star'], ['burst', 'Burst'], ['sparkle', 'Sparkle'], ['flower', 'Flower'], ['banner', 'Banner'], ['ticket', 'Ticket'], ['bubble', 'Speech'], ['oval', 'Oval speech'], ['quote', 'Quote'], ['sunburst', 'Sunburst']) },
  { name: 'Soft shapes', items: G(['blob1', 'Blob 1'], ['blob2', 'Blob 2'], ['blob3', 'Blob 3']) },
];
export const SHAPE_LIST = SHAPE_GROUPS.flatMap((g) => g.items);
