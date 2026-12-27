import { describe, expect, it } from 'vitest';
import { LOOKS, TEMPLATES } from './templates';

describe('templates look different from each other', () => {
  it('has at least 55 templates', () => expect(TEMPLATES.length).toBeGreaterThanOrEqual(55));
  it('never repeats a theme with the same decoration', () => {
    const seen = new Set(TEMPLATES.map((t, i) => t.theme + ':' + LOOKS[i]!.kit)); expect(seen.size).toBe(TEMPLATES.length);
  });
  it('gives every template its own hero picture', () => expect(new Set(LOOKS.map((l) => l.hero)).size).toBe(TEMPLATES.length));
  it('has no portrait option left', () => expect(JSON.stringify(TEMPLATES)).not.toMatch(/9:16/));
});
