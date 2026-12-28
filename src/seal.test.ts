import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { exportMeeSlide, importMeeSlide } from './io/meeslide';
import { newDeck } from './model';

const bytes = (b: Blob) => b.arrayBuffer();
describe('sealed .meeslide', () => {
  it('round trips and is not a readable zip', async () => {
    const d = newDeck('Secret deck'); const buf = await bytes(await exportMeeSlide(d));
    expect(new TextDecoder().decode(new Uint8Array(buf).subarray(0, 4))).toBe('MEEB');
    await expect(JSZip.loadAsync(buf)).rejects.toBeTruthy();
    expect((await importMeeSlide(buf)).title).toBe('Secret deck');
  });
  it('still opens an older unsealed file', async () => {
    const z = new JSZip(); z.file('deck.json', JSON.stringify(newDeck('Old deck')));
    expect((await importMeeSlide(await z.generateAsync({ type: 'arraybuffer' }))).title).toBe('Old deck');
  });
});
