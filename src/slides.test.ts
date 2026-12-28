import { describe, expect, it } from 'vitest';
import { DIAGRAMS, diagram } from './diagrams';
import { LAYOUTS, mergeLayout, slideFromLayout, untouched } from './layouts';
import { caseText, newDeck, newEl, para, plain } from './model';
import { LINEAR, PATHS, SHAPE_LIST } from './shapes';

const d = newDeck();
const build = (id: string) => LAYOUTS.find((l) => l.id === id)!.build(d);

describe('changing the layout', () => {
  it('keeps typed words and added objects, and drops untouched sample pieces', () => {
    const s = slideFromLayout('content', d); s.els.find((e) => e.name === 'Title')!.paras = [para('My title')]; s.els.find((e) => e.name === 'Body')!.paras = [para('My point')];
    s.els.push(newEl('shape', { shape: 'star', name: 'Mine' }));
    const out = mergeLayout(s.els, build('content'), build('titleonly'));
    expect(out.map((e) => plain(e.paras))).toEqual(['My title', 'My point', '']); expect(out[2]!.name).toBe('Mine');
    expect(mergeLayout(slideFromLayout('content', d).els, build('content'), build('blank'))).toEqual([]);
  });
  it('does not put the same words in both columns', () => {
    const s = slideFromLayout('two', d); const b = s.els.filter((e) => e.name === 'Body'); b[0]!.paras = [para('L')]; b[1]!.paras = [para('R')];
    expect(mergeLayout(s.els, build('two'), build('two')).filter((e) => e.name === 'Body').map((e) => plain(e.paras))).toEqual(['L', 'R']);
  });
});
describe('diagrams', () => {
  it('stay on the slide and hold every word, from one item to eight', () => {
    for (const { k } of DIAGRAMS) for (const n of [1, 2, 3, 5, 8]) {
      const words = Array.from({ length: n }, (_, i) => `Item ${i + 1}`), els = diagram(k, words, d);
      for (const w of words) expect(els.some((e) => plain(e.paras) === w), `${k} ${n} ${w}`).toBe(true);
      for (const e of els) { expect(e.x, `${k} ${n}`).toBeGreaterThanOrEqual(0); expect(e.y).toBeGreaterThanOrEqual(0); expect(e.x + e.w, `${k} ${n}`).toBeLessThanOrEqual(d.w + 1); expect(e.y + e.h, `${k} ${n}`).toBeLessThanOrEqual(d.h + 1); expect(e.w).toBeGreaterThan(0); expect(e.h).toBeGreaterThan(0); }
    }
  });
});
it('changes case', () => {
  expect(caseText('hELLO there. big IDEA', 'sentence')).toBe('Hello there. Big idea'); expect(caseText('the big-idea', 'title')).toBe('The Big-Idea'); expect(caseText('aB', 'toggle')).toBe('Ab');
});
it('has a drawing for every shape in the list', () => { for (const s of SHAPE_LIST) if (!['rect', 'round', 'pill', 'ellipse'].includes(s.k)) expect(PATHS[s.k], s.k).toBeTruthy(); expect([...LINEAR].every((k) => SHAPE_LIST.some((s) => s.k === k))).toBe(true); });

describe('untouched sample text', () => {
  it('is found until the person types', () => {
    const d = newDeck(), s = slideFromLayout('content', d), e = untouched(s, d)!;
    expect(e.k).toBe('text'); e.paras = [{ runs: [{ t: 'Mine' }] }]; expect(untouched(s, d)).toBeUndefined();
  });
});
