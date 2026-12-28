import { describe, expect, it } from 'vitest';
import { FX, newAnim } from '../anim';
import { newDeck, newEl, newSlide } from '../model';
import { wrap } from './pdf';
import { inRange } from './raster';
import { shotsOf } from './video';

describe('fonts in pictures of slides', () => {
  it('reads unicode ranges the way browsers write them', () => {
    expect(inRange('U+0-FF, U+131', 'a')).toBe(true); expect(inRange('U+0000-00FF', 'a')).toBe(true);
    expect(inRange('U+400-45F', 'abc')).toBe(false); expect(inRange('U+4??', 'я')).toBe(true); expect(inRange('U+20B9', '₹')).toBe(true);
  });
});
describe('handouts', () => {
  it('wraps notes and keeps blank lines', () => { expect(wrap('one two three\n\nfour', 7, (s) => s.length)).toEqual(['one two', 'three', '', 'four']); });
});
describe('video timing', () => {
  it('follows the recorded clicks, and skips hidden slides', () => {
    const d = newDeck(), a = newEl('shape'), b = newEl('shape');
    d.slides = [newSlide({ els: [a, b], anims: [{ ...newAnim(b.id, FX.find((f) => f.kind === 'in')!.id), kind: 'in', trig: 'click' }], rec: { dur: 9000, clicks: [2500] } }), newSlide({ hide: true }), newSlide({ tr: { fx: 'none', dur: 0, auto: 3 } })];
    const s = shotsOf(d); expect(s.map((x) => [x.slide, x.ms, x.pic.els.length])).toEqual([[0, 2500, 1], [0, 6500, 2], [2, 3000, 0]]);
  });
});
