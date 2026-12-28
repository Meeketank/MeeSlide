import { describe, expect, it } from 'vitest';
import { TEMPLATES, LOOKS, deckFromTemplate, conceptOf } from './templates';
import { EXTRA_SLIDES } from './template-content';
import { ILLUSTRATIONS } from './illustrations';
import { SHAPE_LIST } from './shapes';

describe('flagship template designs', () => {
  it('has 56 templates, each with a named concept and detailed deep dives', () => {
    expect(TEMPLATES.length).toBe(56);
    for (const t of TEMPLATES) {
      expect(conceptOf(t.name).label.length, t.name).toBeGreaterThan(8);
      expect(EXTRA_SLIDES[t.name]?.length, t.name).toBeGreaterThanOrEqual(2);
      for (const x of EXTRA_SLIDES[t.name]!) {
        expect(x.items.length, `${t.name}: ${x.title}`).toBeGreaterThanOrEqual(3);
        expect(x.items.join(' ').length, `${t.name}: ${x.title}`).toBeGreaterThan(180);
      }
    }
  });
  it('every template builds 7-8 designed slides with varied compositions', () => {
    for (const t of TEMPLATES) {
      const d = deckFromTemplate(t);
      expect(d.slides.length, t.name).toBeGreaterThanOrEqual(7);
      expect(d.slides.length, t.name).toBeLessThanOrEqual(8);
      const kinds = new Set(d.slides.map((s) => s.layout?.split(':').pop()));
      expect(kinds.size, t.name).toBeGreaterThanOrEqual(5);
      for (const s of d.slides) expect(s.els.length, t.name).toBeGreaterThan(3);
    }
  });
  it('no two templates in a category share cover + full sequence', () => {
    const seen = new Set<string>();
    for (const t of TEMPLATES) {
      const c = conceptOf(t.name);
      const key = t.cat + ':' + c.cover + ':' + c.seq.join(',') + ':' + c.extra.join(',');
      expect(seen.has(key), t.name).toBe(false);
      seen.add(key);
    }
  });
  it('heroes are unique and the graphics libraries are stocked', () => {
    expect(new Set(LOOKS.map((x) => x.hero)).size).toBe(56);
    expect(ILLUSTRATIONS.length).toBe(84);
    expect(SHAPE_LIST.length).toBe(67);
    for (const look of LOOKS) expect(ILLUSTRATIONS.some((x) => x.id === look.hero), look.hero).toBe(true);
  });
  it('colours stay on theme tokens so the theme changer recolours everything', () => {
    for (const t of TEMPLATES) {
      const d = deckFromTemplate(t);
      const paints = JSON.stringify(d.slides.map((s) => s.els.map((e) => [e.fill, e.color, e.c1, e.c2, e.c3])));
      expect(paints, t.name).toContain('th:a1');
      expect(paints, t.name).toContain('th:a2');
    }
  });
});
