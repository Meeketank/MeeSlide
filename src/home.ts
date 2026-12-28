// The start screen: splash, hero, templates, recent decks and drop-a-file.
import { h, ic, toast } from './dom';
import { deleteSaved, listDecks, loadDeck, openDeck } from './store';
import { slideFromLayout } from './layouts';
import { TEMPLATES, TPL_CATS, deckFromTemplate, conceptOf } from './templates';
import { newDeck, uid } from './model';
import { openMenu, rightClick } from './rightclick';
import { thumb } from './render';
import { importDialog, openAnyFile, openFile, openFromDriveUi } from './files';
import { MEE_APPS, MAKER } from './apps';
import { accountButton } from './account/ui';
import { THEMES } from './themes';

export function createHome(host: HTMLElement, themeBtn: () => HTMLElement, onOpen: () => void): { show: () => void; hide: () => void; readonly shown: boolean } {
  const root = h('div.app.home');
  const open = (d: Parameters<typeof openDeck>[0]) => { openDeck(d); onOpen(); };
  const recents = h('div.rgrid');
  const drawRecents = async () => {
    const all = await listDecks(); recents.replaceChildren();
    if (!all.length) { recents.append(h('p.hint', 'Decks you make are kept on this device and show up here.')); return; }
    for (const s of all.slice(0, 12)) {
      const openIt = async () => { const d = await loadDeck(s.id); if (d) open(d); else toast('Could not open that deck.', 'err'); };
      const removeIt = async () => { if (confirm(`Delete "${s.title}" from this device? Copies on Google Drive stay.`)) { await deleteSaved(s.id); void drawRecents(); } };
      const copyIt = async () => { const d = await loadDeck(s.id); if (d) open({ ...d, id: uid('d'), title: d.title + ' copy', drive: null, modified: Date.now() }); else toast('Could not open that deck.', 'err'); };
      const card = h('div.rcard', { oncontextmenu: (e: MouseEvent) => openMenu(e, [{ icon: 'file', label: 'Open', f: () => void openIt() }, { icon: 'copy', label: 'Open a copy', f: () => void copyIt() }, '-', { icon: 'trash', label: 'Delete from this device…', f: () => void removeIt() }]) }, h('button.rthumb', { 'aria-label': 'Open ' + s.title, onclick: openIt }, thumb(s.deck.slides[0]!, s.deck, 260)),
        h('div.rmeta', h('b', s.title), h('small', new Date(s.modified).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) + ` · ${s.deck.slides.length} slides`)),
        h('button.ib.rdel', { title: 'Delete from this device', 'aria-label': 'Delete ' + s.title, onclick: removeIt }, ic('trash', 16)));
      recents.append(card);
    }
  };
  const gal = h('div.tgal'), chips = h('div.tcats');
  const decks = new Map<number, ReturnType<typeof deckFromTemplate>>();
  const deckOf = (i: number) => { let d = decks.get(i); if (!d) { d = deckFromTemplate(TEMPLATES[i]!); decks.set(i, d); } return d; };
  const preview = (i: number) => {
    const t = TEMPLATES[i]!, d = deckOf(i);
    let themeId = t.theme;
    const strip = h('div.tprevstrip');
    const themeName = h('span.tprevtheme', '');
    const drawStrip = () => {
      d.theme = themeId; d.customTheme = null;
      themeName.textContent = 'Theme: ' + (THEMES.find((x) => x.id === themeId)?.name ?? themeId);
      strip.replaceChildren(...d.slides.map((sl, k) => h('figure.tprevfig', thumb(sl, d, 300), h('figcaption', String(k + 1)))));
    };
    const cycleTheme = (dir: number) => {
      const at = Math.max(0, THEMES.findIndex((x) => x.id === themeId));
      themeId = THEMES[(at + dir + THEMES.length) % THEMES.length]!.id;
      drawStrip();
    };
    drawStrip();
    const box = h('div.tprevbox', h('div.tprevhead', h('div', h('b', t.name), h('small', t.cat + ' · ' + conceptOf(t.name).label + ' · ' + d.slides.length + ' slides')), h('button.ib', { 'aria-label': 'Close preview', onclick: () => wrap.remove() }, ic('x', 18))),
      strip, h('div.tprevfoot', h('p.hint', t.blurb + '. Every slide is designed and editable. Try themes here; the whole deck, illustrations and shapes recolour together.'),
        h('div.tprevthemes', h('button.btn', { 'aria-label': 'Previous theme', onclick: () => cycleTheme(-1) }, '‹'), themeName,
          h('button.btn', { 'aria-label': 'Next theme', onclick: () => cycleTheme(1) }, '›')),
        h('button.btn.pri.big', { onclick: () => { const fresh = deckFromTemplate(t); fresh.theme = themeId; fresh.customTheme = null; wrap.remove(); open(fresh); } }, 'Use this template')));
    const wrap = h('div.tprevwrap', { role: 'dialog', 'aria-label': t.name + ' preview', onclick: (e: Event) => { if (e.target === wrap) wrap.remove(); } }, box);
    document.body.append(wrap);
  };
  const io = new IntersectionObserver((es) => es.forEach((en) => { if (!en.isIntersecting) return; io.unobserve(en.target); const i = Number((en.target as HTMLElement).dataset.i), t = TEMPLATES[i]!, d = deckOf(i);
    const mini = h('div.tmini', ...d.slides.slice(1, 4).map((sl) => thumb(sl, d, 76)));
    en.target.replaceChildren(thumb(d.slides[0]!, d, 240), mini, h('b', t.name), h('small', t.cat + ' · ' + d.slides.length + ' slides · ' + t.blurb)); }), { rootMargin: '200px' });
  const cards = TEMPLATES.map((t, i) => { const c = h('button.tcard', { 'data-i': String(i), title: 'Preview ' + t.name, onclick: () => preview(i), oncontextmenu: (e: MouseEvent) => openMenu(e, [{ icon: 'grid', label: 'Preview every slide', f: () => preview(i) }, { icon: 'file', label: 'Use this design', f: () => open(deckFromTemplate(t)) }, { icon: 'grid', label: `Show only ${t.cat}`, f: () => showCat(t.cat) }, { icon: 'reset', label: 'Show all designs', f: () => showCat('All') }]) }, h('div.tph'), h('b', t.name), h('small', t.cat)); io.observe(c); return c; });
  let curCat = 'All', query = '';
  const showCat = (cat: string) => { curCat = cat; chips.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.textContent === cat));
    const list = cards.filter((_, i) => (cat === 'All' || TEMPLATES[i]!.cat === cat) && (!query || (TEMPLATES[i]!.name + ' ' + TEMPLATES[i]!.cat + ' ' + TEMPLATES[i]!.blurb + ' ' + conceptOf(TEMPLATES[i]!.name).label).toLowerCase().includes(query)));
    gal.replaceChildren(...(list.length ? list : [h('p.hint', 'No templates match that search yet. Try “pitch”, “wedding” or “dashboard”.')])); };
  TPL_CATS.forEach((c) => chips.append(h('button.chip', { onclick: () => showCat(c) }, c)));
  const search = h('input.tsearch', { type: 'search', placeholder: 'Search 56 templates — pitch, wedding, dashboard, comic…', 'aria-label': 'Search templates',
    oninput: (e: Event) => { query = (e.target as HTMLInputElement).value.trim().toLowerCase(); showCat(curCat); } });
  showCat('All');
  const tpl = h('div', h('div.ttools', chips, search), gal);
  const blank = () => { const d = newDeck('Untitled deck', 'aurora'); d.slides.push(slideFromLayout('title', d)); open(d); };
  const drop = h('div.dropz', ic('upload', 22), h('b', 'Drop a file here'), h('small', 'PowerPoint, Google Slides (.pptx), PDF, pictures, Markdown, CSV or .meeslide'));
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); }); drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', async (e) => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer?.files[0]; if (f) { await openFile(f); onOpen(); } });
  drop.addEventListener('click', async () => { await openAnyFile(); onOpen(); });
  root.append(
    h('header.topbar.homebar', h('a.brand', { href: '/' }, h('img', { src: '/logo.svg', alt: '', width: 30, height: 30 }), h('span', 'MeeSlide')), h('span.sp'), h('a.navlink', { href: '#templates' }, 'Templates'), h('a.navlink', { href: '#recent' }, 'Your decks'), accountButton(), themeBtn()),
    h('main',
      h('section.hero', h('div.heroin', h('div', h('span.eyebrow', '✨ Free, in your browser, on your phone too'), h('h1', 'Slides that move, glow and look like you.'), h('p', 'Animated illustrations, moving backgrounds, 22 transitions, a colour for every mood. Opens PowerPoint and Google Slides files, saves to your own Google Drive.'),
        h('div.herobtns', h('button.btn.pri.big', { onclick: blank }, ic('plus', 18), ' New presentation'), h('button.btn.big', { onclick: async () => { importDialog(); } }, ic('upload', 18), ' Import'), h('button.btn.big', { onclick: async () => { await openFromDriveUi(); onOpen(); } }, ic('cloud', 18), ' Google Drive')),
        h('div.herochips', ...['PowerPoint .pptx in and out', 'PDF · PNG · web page out', 'Offline after first load', 'No watermark'].map((t) => h('span', '✓ ' + t)))),
        h('div.heroart', h('div.floaty.a', '🚀'), h('div.floaty.b', '✨'), h('div.floaty.c', '💖'), h('div.mock', h('i'), h('i'), h('i'), h('b', 'Hello, world'))))),
      h('div.wrap', drop),
      h('section#recent.wrap', h('h2', 'Your decks'), recents),
      h('section#templates.wrap', h('h2', 'Start from a look'), h('p.hint', `${TEMPLATES.length} flagship decks, 7–8 designed pages each. Preview every slide, then make it yours.`), tpl),
      h('section.wrap.feat', h('h2', 'What you get'), h('div.fgrid', ...[['🎞️', 'Animations', '40 object effects, per-letter typing, emphasis loops, exits, and one-click preview.'], ['🌀', 'Transitions', 'Fade, cube, flip, heart wipe, glitch, morph and more, with direction and speed.'], ['🎨', 'Colour for everyone', '29 themes, 16 palettes, nine shades of any colour, gradients and moving backgrounds.'], ['🧩', '84 live illustrations', 'Rockets that flicker, suns that spin, hearts that beat, plus 67 shapes. They take your theme colours.'], ['📥', 'Open anything', 'PowerPoint, Google Slides (.pptx), PDF, pictures, Markdown, CSV.'], ['☁️', 'Your Google Drive', 'Saved as .meeslide in your own Drive. Only MeeBuilds can read them.'], ['🎤', 'Present like a pro', 'Laser, pen, highlighter, notes, timer, overview and a jump-to-slide key.'], ['📱', 'Works on a phone', 'Edit and present from your phone browser. Install it from the share menu.']].map(([e, t, d]) => h('div.fcard', h('span.fe', e), h('b', t), h('p', d)))))),
    ),
    h('footer.foot', h('div.wrap', h('div.fapps', h('b', 'More MeeBuilds Applications'), ...MEE_APPS.filter((a) => a.id !== 'meeslide').map((a) => h('a', { href: a.url, rel: 'noopener' }, h('b', a.name), h('small', a.blurb)))), h('p.hint', `Made by `, h('a', { href: MAKER.url, rel: 'noopener' }, MAKER.name), ' · ', h('a', { href: '/privacy' }, 'Privacy'), ' · ', h('a', { href: '/terms' }, 'Terms'), ' · ', h('a', { href: 'mailto:meeslide@meeket.in' }, 'meeslide@meeket.in'), ' · ', h('a', { href: 'https://meeket.in', rel: 'noopener' }, 'meeket.in'))));
  host.append(root);
  rightClick(() => root.hidden ? null : [{ icon: 'newslide', label: 'New presentation', f: blank }, { icon: 'file', label: 'Open or import a file…', f: importDialog }, { icon: 'cloud', label: 'Open from Google Drive…', f: () => void openFromDriveUi().then(onOpen) }, '-', { icon: 'background', label: 'Switch light and dark', f: () => root.querySelector<HTMLElement>('.themebtn')?.click() }]);
  return { get shown() { return !root.hidden; }, show() { root.hidden = false; void drawRecents(); window.scrollTo(0, 0); }, hide() { root.hidden = true; } };
}
