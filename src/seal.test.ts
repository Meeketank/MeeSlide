import JSZip from 'jszip';
import { expect, it } from 'vitest';
import { importMeeSlide } from './io/meeslide';
import { seal } from './meeseal';
import { newDeck } from './model';

it('opens a .meeslide that was sealed during the short sealing window, and a plain one', async () => {
  const z = new JSZip(); z.file('deck.json', JSON.stringify(newDeck('Kept deck')));
  const plain = await z.generateAsync({ type: 'uint8array' });
  expect((await importMeeSlide(plain.buffer as ArrayBuffer)).title).toBe('Kept deck');
  expect((await importMeeSlide((await seal(plain)).buffer as ArrayBuffer)).title).toBe('Kept deck');
});
