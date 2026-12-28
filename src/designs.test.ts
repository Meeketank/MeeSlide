import { describe, expect, it } from 'vitest';
import { TEMPLATES, FLAGSHIP, LOOKS, deckFromTemplate, conceptOf } from './templates';
import { EXTRA_SLIDES } from './template-content';
import { ILLUSTRATIONS } from './illustrations';
import { SHAPE_LIST } from './shapes';
import { THEMES } from './themes';
import { axisLabel } from './designs';

describe('flagship template designs', () => {
  it('56 flagship decks each with a named concept and detailed deep dives', () => {
    expect(FLAGSHIP.length).toBe(56);
    for (const t of FLAGSHIP) {
      expect(conceptOf(t).label.length, t.name).toBeGreaterThan(8);
      expect(EXTRA_SLIDES[t.name]?.length, t.name).toBeGreaterThanOrEqual(2);
      for (const x of EXTRA_SLIDES[t.name]!) {
        expect(x.items.length, `${t.name}: ${x.title}`).toBeGreaterThanOrEqual(3);
        expect(x.items.join(' ').length, `${t.name}: ${x.title}`).toBeGreaterThan(180);
      }
    }
  });
});

describe('unique template catalog', () => {
  it('has at least 400 genuinely distinct templates across many categories, majority professional', () => {
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(400);
    const cats = new Map<string, number>();
    for (const t of TEMPLATES) cats.set(t.cat, (cats.get(t.cat) ?? 0) + 1);
    expect(cats.size).toBeGreaterThanOrEqual(16);
    for (const c of ['Business', 'Startup', 'Marketing', 'Sales', 'Finance', 'Tech & SaaS', 'Education', 'Healthcare', 'Real Estate', 'HR & People', 'Legal', 'Nonprofit'])
      expect(cats.get(c) ?? 0, c).toBeGreaterThanOrEqual(8);
    const pro = TEMPLATES.filter((t) => conceptOf(t).pro).length;
    expect(pro / TEMPLATES.length).toBeGreaterThan(0.6);
  });
  it('names are unique and design combos do not repeat', () => {
    expect(new Set(TEMPLATES.map((t) => t.name)).size).toBe(TEMPLATES.length);
    const combos = TEMPLATES.map((t, i) => { const c = conceptOf(t), l = LOOKS[i]!;
      return [t.cat, c.cover, c.seq.join(','), t.theme, c.font, l.kit, l.style, l.hero].join(':'); });
    expect(new Set(combos).size / combos.length).toBeGreaterThan(0.9);
    const families = new Set(TEMPLATES.map((t) => t.family).filter(Boolean));
    expect(families.size).toBeGreaterThanOrEqual(40);
  });
  it('every sampled template builds 7-8 designed slides with varied compositions', () => {
    const sample = TEMPLATES.filter((_, i) => i < 56 || i % 4 === 0);
    for (const t of sample) {
      const d = deckFromTemplate(t);
      expect(d.slides.length, t.name).toBeGreaterThanOrEqual(7);
      expect(d.slides.length, t.name).toBeLessThanOrEqual(8);
      const kinds = new Set(d.slides.map((s) => s.layout?.split(':').pop()));
      expect(kinds.size, t.name).toBeGreaterThanOrEqual(5);
      for (const s of d.slides) expect(s.els.length, t.name).toBeGreaterThan(3);
    }
  }, 60000);
  it('heroes exist and the graphics libraries are stocked', () => {
    expect(new Set(LOOKS.slice(0, 56).map((x) => x.hero)).size).toBe(56);
    expect(ILLUSTRATIONS.length).toBe(84);
    expect(SHAPE_LIST.length).toBe(67);
    expect(THEMES.length).toBeGreaterThanOrEqual(45);
    for (const look of LOOKS) expect(ILLUSTRATIONS.some((x) => x.id === look.hero), look.hero).toBe(true);
    for (const t of TEMPLATES) expect(THEMES.some((x) => x.id === t.theme), t.name + ' theme ' + t.theme).toBe(true);
  });
  it('colours stay on theme tokens so the theme changer recolours everything', () => {
    for (const t of TEMPLATES.filter((_, i) => i % 9 === 0)) {
      const d = deckFromTemplate(t);
      const paints = JSON.stringify(d.slides.map((s) => s.els.map((e) => [e.fill, e.color, e.c1, e.c2, e.c3])));
      expect(paints, t.name).toContain('th:a1');
      expect(paints, t.name).toContain('th:a2');
    }
  }, 60000);
});

describe('uniqueness over count', () => {
  it('no pack appears more than twice and variants never share a cover', () => {
    const byBlurb = new Map<string, typeof TEMPLATES>();
    for (const t of TEMPLATES.slice(56)) byBlurb.set(t.blurb, [...(byBlurb.get(t.blurb) ?? []), t]);
    for (const [, group] of byBlurb) {
      expect(group.length).toBeLessThanOrEqual(2);
      if (group.length === 2) expect(conceptOf(group[0]!).cover).not.toBe(conceptOf(group[1]!).cover);
    }
    const covers = new Set(TEMPLATES.map((t) => conceptOf(t).cover));
    expect(covers.size).toBeGreaterThanOrEqual(22);
  });
});

describe('sizes are in the units the slides use', () => {
  it('letter spacing is in em and text sizes are in pixels', () => {
    for (const t of TEMPLATES) for (const s of deckFromTemplate(t).slides) for (const e of s.els) {
      expect(e.ls ?? 0, `${t.name}: ${e.name}`).toBeLessThan(0.6);
      for (const p of e.paras ?? []) for (const r of p.runs) if (r.z) expect(r.z, `${t.name}: ${r.t}`).toBeGreaterThan(8);
    }
  }, 60000);
  it('chart labels are whole words without the amount', () => {
    expect(axisLabel('Mean time to detect: 38 minutes')).toBe('Mean time to');
    expect(axisLabel('40% video')).toBe('video');
    expect(axisLabel('$4.2M revenue in Q3')).toBe('revenue in');
  });
});
