import { describe, expect, it } from 'vitest';
import { cloudIsNewer, needsCloud } from './model';

describe('automatic saving to Google Drive', () => {
  it('uploads edited decks only', () => {
    expect(needsCloud({ created: 5, modified: 5 })).toBe(false); // an untouched template
    expect(needsCloud({ created: 5, modified: 9 })).toBe(true);
    expect(needsCloud({ created: 5, modified: 9, drive: { id: 'x', saved: 9 } })).toBe(false);
    expect(needsCloud({ created: 5, modified: 12, drive: { id: 'x', saved: 9 } })).toBe(true);
    expect(needsCloud({ created: 5, modified: 12, drive: { id: 'x' } })).toBe(false); // saved by an older MeeSlide: compare with Drive first
  });
  it('notices a newer copy on Drive, also after a reload', () => {
    const at = '2026-12-28T10:00:00.000Z', t = Date.parse(at);
    expect(cloudIsNewer({ modified: t, drive: { id: 'x', at } }, at)).toBe(false);
    expect(cloudIsNewer({ modified: t + 9e6, drive: { id: 'x', at } }, '2026-12-28T10:05:00.000Z')).toBe(true);
    expect(cloudIsNewer({ modified: t, drive: { id: 'x' } }, '2026-12-28T10:00:20.000Z')).toBe(false);
  });
});
