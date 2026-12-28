// Pictures of every slide layout, shared by the ribbon, the slide list and the side pane.
import { h } from './dom';
import { closePops } from './ui';
import { S } from './store';
import { newSlide } from './model';
import { thumb } from './render';
import { LAYOUTS } from './layouts';

export const layoutGallery = (pick: (id: string) => void, cur?: string) => h('div.lgal', ...LAYOUTS.map((l) => h('button.lcard' + (cur === l.id ? '.on' : ''), { type: 'button', 'aria-label': l.name, onclick: () => { closePops(); pick(l.id); } }, thumb(newSlide({ els: l.build(S.deck) }), S.deck, 116), h('span', l.name))));
