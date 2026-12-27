// Stand-alone player. "Export as web page" inlines this file plus the deck, so the exported deck is one HTML file
// that plays offline with all its animations and transitions.
import { startShow } from './show';
import type { Deck } from './model';

declare global { interface Window { __MEESLIDE__?: Deck } }
function boot() {
  let deck = window.__MEESLIDE__;
  if (!deck) { const n = document.getElementById('meeslide-deck'); if (n?.textContent) deck = JSON.parse(n.textContent) as Deck; }
  if (!deck) return;
  document.title = deck.title;
  const host = document.getElementById('app') ?? document.body;
  const run = () => startShow(host, deck!, { onExit: () => setTimeout(run, 0), loop: false });
  run();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
