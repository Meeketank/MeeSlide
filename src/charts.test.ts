import { describe, expect, it } from 'vitest';
import { CHART_DESIGNS, CHART_KINDS, NATIVE, chartSvg, defaultChart } from './charts';
import { chartXml } from './io/pptx-chart';
import { THEMES } from './themes';

const t = THEMES[0]!, bad = /NaN|Infinity|undefined/;
describe('charts', () => {
  it('has a design for every kind', () => expect(CHART_KINDS.filter((k) => !CHART_DESIGNS.some((d) => d.chart.kind === k.k))).toEqual([]));
  it('draws every kind with awkward numbers', () => {
    for (const { k } of CHART_KINDS) for (const [labels, vals] of [[['A', 'B', 'C'], [3, -4, 0]], [['A'], [0]], [['A', 'B'], [5]], [[], []], [['A', 'B'], [1e7, 2.55]]] as [string[], number[]][]) for (const look of ['solid', 'gradient', 'soft'] as const)
      expect(chartSvg({ ...defaultChart(k), look, labels, series: [{ name: 'One', vals }, { name: 'Two', vals: vals.map((v) => v * 2) }], pre: '$', title: 'T' }, 300, 180, t, 'Inter'), k + ' ' + labels.length).not.toMatch(bad);
  });
  it('escapes names people type', () => expect(chartSvg({ ...defaultChart('progress'), labels: ['<img src=x>'], series: [{ name: '"', vals: [1] }], suf: '<b>' }, 300, 180, t, 'Inter')).not.toMatch(/<img|<b>/));
  it('writes balanced XML for each kind PowerPoint can edit', () => { for (const k of NATIVE) { const x = chartXml({ ...defaultChart(k), vary: true, pre: '$', suf: '%' }, () => '112233', '000000', 'Inter', 'rId1', 14); expect(x).not.toMatch(bad); expect((x.match(/<c:ser>/g) ?? []).length).toBe((x.match(/<\/c:ser>/g) ?? []).length); } });
});
