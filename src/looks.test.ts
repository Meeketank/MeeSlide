import { describe, expect, it } from 'vitest';
import { FLAGSHIP, LOOKS, TEMPLATES, deckFromTemplate } from './templates';

describe('templates look different from each other', () => {
  it('has at least 55 templates', () => expect(TEMPLATES.length).toBeGreaterThanOrEqual(55));
  it('never repeats a theme with the same decoration', () => {
    const seen = new Set(FLAGSHIP.map((t, i) => t.theme + ':' + LOOKS[i]!.kit)); expect(seen.size).toBe(FLAGSHIP.length);
  });
  it('gives every template its own hero picture', () => expect(new Set(LOOKS.slice(0, FLAGSHIP.length).map((l) => l.hero)).size).toBe(FLAGSHIP.length));
  it('has no portrait option left', () => expect(TEMPLATES.map(deckFromTemplate).filter((d) => d.h > d.w)).toEqual([]));
});
