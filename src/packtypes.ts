// A content pack: one real-world presentation purpose with ready-to-edit copy.
// The catalog turns each pack into several design-family variants.
export interface PackExtra { title: string; kind: string; items: string[] }
export interface Pack {
  cat: string;        // gallery category
  name: string;       // e.g. 'Investor pitch'
  blurb: string;      // one-line description
  kw: string;         // search keywords, space separated
  hero: string;       // illustration id
  outline: string;    // '# Title\n- point' blocks: cover + 4 body + finale
  extra: PackExtra[]; // 2 detailed deep-dive slides
}

import type { Concept, ExtraLike } from './designs';
/** A generated catalog template: same shape as templates.Tpl plus design overrides. */
export interface GenTpl {
  id: string; cat: string; name: string; blurb: string; theme: string; tx: string; an: string;
  outline: string; concept: Concept; extra: ExtraLike[]; kw: string; family: string;
  hero: string; kit: number; style: string;
}
