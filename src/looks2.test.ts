import { describe, expect, it } from 'vitest';
import { filterSvg, recolor, svgColors } from './render';
import { score } from './artsearch';
import { themeById } from './themes';

const svg = '<svg><path fill="#F00" d="M0 0"/><path style="fill:#ff0000;stroke:#123456"/><g fill="none" id="#abc"/></svg>';
describe('picture looks', () => {
  it('finds and swaps the colours of a vector picture', () => {
    expect(svgColors(svg)).toEqual(['#ff0000', '#123456']);
    expect(recolor(svg, { '#ff0000': '#00ff00' })).toBe('<svg><path fill="#00ff00" d="M0 0"/><path style="fill:#00ff00;stroke:#123456"/><g fill="none" id="#abc"/></svg>');
  });
  it('writes an SVG filter only when one is needed, with sound numbers', () => {
    const t = themeById('ink'); expect(filterSvg({ br: 120, bl: 4 }, t)).toBe('');
    const f = filterSvg({ wa: 100, ti: -100, hi: -100, sh: 100, sp: 100, duo: ['th:a1', '#ffffff'] }, t);
    expect(f).toContain('feConvolveMatrix'); expect(f).not.toMatch(/NaN|undefined/); expect(f.match(/tableValues="[\d. ]+"/g)!.length).toBe(6);
  });
  it('ranks library search by name, then by search words, and needs every word', () => {
    const cat: [string, string, string] = ['a', 'Cat face', 'animal pet'], van: [string, string, string] = ['b', 'Delivery van', 'cat truck'];
    expect(score(cat, ['cat'])).toBeGreaterThan(score(van, ['cat'])); expect(score(cat, ['cat', 'truck'])).toBe(0); expect(score(['c', 'Education', ''], ['cat'])).toBe(0);
  });
});
