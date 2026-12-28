// The start screen: home (hero, your decks, featured looks) and a dedicated
// Templates page (full gallery). A card shows one ready-made picture (public/tpl),
// so a phone can scroll through hundreds of them. A template without a picture yet
// draws live slides instead, only near the screen, and drops them when far away.
import { h, ic, toast } from './dom';
import { icon } from './icons';
import { deleteSaved, listDecks, loadDeck, openDeck } from './store';
import { slideFromLayout } from './layouts';
import { TEMPLATES, TPL_CATS, cardPicture, cardSlides, deckFromTemplate, conceptOf, type Tpl } from './templates';
import { newDeck, uid } from './model';
import { openMenu, rightClick } from './rightclick';
import { thumb } from './render';
import { importDialog, openAnyFile, openFile, openFromDriveUi } from './files';
import { MEE_APPS, MAKER } from './apps';
import { accountButton } from './account/ui';
import { THEMES } from './themes';

const BATCH = 24;          // cards mounted per infinite-scroll batch
const DECK_CACHE = 36;     // generated decks kept for thumbnails

export function createHome(host: HTMLElement, themeBtn: () => HTMLElement, onOpen: () => void): { show: () => void; hide: () => void; readonly shown: boolean } {
  const root = h('div.app.home');
  const open = (d: Parameters<typeof openDeck>[0]) => { openDeck(d); onOpen(); };
  const blank = (theme = 'ink') => { const d = newDeck('Untitled presentation', theme); d.slides.push(slideFromLayout('blank', d)); open(d); };

  // ---------- your decks ----------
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

  // ---------- template data: interleaved so lookalikes are never neighbours ----------
  const baseOf = (t: Tpl) => t.blurb.toLowerCase(); // same pack = same blurb
  const interleave = (list: Tpl[]): Tpl[] => {
    const rest = [...list], out: Tpl[] = [];
    while (rest.length) {
      let best = 0, bestScore = -1;
      const scan = Math.min(rest.length, 60);
      for (let i = 0; i < scan; i++) {
        const t = rest[i]!, recent = out.slice(-8);
        let score = 10 - i * 0.05;
        for (const r of recent) {
          if (r.cat === t.cat) score -= 2;
          if (r.family && r.family === t.family) score -= 6;
          if (conceptOf(r).cover === conceptOf(t).cover) score -= 5;
          if (baseOf(r) === baseOf(t) || r.blurb === t.blurb) score -= 20;
          if (r.theme === t.theme) score -= 2;
        }
        if (score > bestScore) { bestScore = score; best = i; }
      }
      out.push(rest.splice(best, 1)[0]!);
    }
    return out;
  };

  // ---------- deck cache (bounded) + thumbnail render queue ----------
  const decks = new Map<string, ReturnType<typeof deckFromTemplate>>();
  const deckOf = (t: Tpl) => {
    let d = decks.get(t.id);
    if (!d) {
      d = deckFromTemplate(t); decks.set(t.id, d);
      if (decks.size > DECK_CACHE) { const first = decks.keys().next().value as string; if (first !== t.id) decks.delete(first); }
    } else { decks.delete(t.id); decks.set(t.id, d); }
    return d;
  };
  let renderQueue: Array<() => void> = [], queueRunning = false, galleryGen = 0;
  const pumpQueue = () => {
    if (queueRunning) return; queueRunning = true;
    const step = () => {
      const t0 = performance.now();
      while (renderQueue.length && performance.now() - t0 < 12) renderQueue.shift()!();
      if (renderQueue.length) requestAnimationFrame(step); else queueRunning = false;
    };
    requestAnimationFrame(step);
  };
  const queueRender = (job: () => void) => { renderQueue.push(job); pumpQueue(); };

  const preview = (t: Tpl) => {
    const d = deckOf(t);
    let themeId = t.theme;
    const strip = h('div.tprevstrip', { tabIndex: 0, 'aria-label': 'Slides. Swipe or use the arrow keys.' });
    const themeName = h('span.tprevtheme', ''), count = h('span.tprevcount', ''), dots = h('div.tprevdots');
    let at = 0, figs: HTMLElement[] = [];
    const wide = () => Math.min(400, strip.clientWidth || 320); // at 400 and under, thumb() leaves out the shadows, which phones pay for in memory
    /** Slides are drawn when you get near them, so a preview opens at once. */
    const near = () => { [at, at + 1, at - 1].forEach((k) => { const f = figs[k]; if (f && f.dataset.th !== themeId) { f.dataset.th = themeId; f.replaceChildren(thumb(d.slides[k]!, d, wide())); } }); };
    const mark = () => { count.textContent = `${at + 1} of ${d.slides.length}`; [...dots.children].forEach((x, k) => x.classList.toggle('on', k === at)); prevB.disabled = at === 0; nextB.disabled = at === d.slides.length - 1; near(); };
    const go = (k: number) => { k = Math.max(0, Math.min(d.slides.length - 1, k)); strip.scrollTo({ left: figs[k]!.offsetLeft - strip.offsetLeft, behavior: 'smooth' }); };
    const prevB = h('button.tprevnav.l', { type: 'button', 'aria-label': 'Previous slide', onclick: () => go(at - 1) }, icon('chev', 20)), nextB = h('button.tprevnav.r', { type: 'button', 'aria-label': 'Next slide', onclick: () => go(at + 1) }, icon('chev', 20));
    strip.addEventListener('scroll', () => { const k = Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth)); if (k !== at && figs[k]) { at = k; mark(); } }, { passive: true });
    const drawStrip = () => {
      d.theme = themeId; d.customTheme = null;
      themeName.textContent = THEMES.find((x) => x.id === themeId)?.name ?? themeId;
      if (!figs.length) { figs = d.slides.map((_, k) => h('figure.tprevfig', { 'aria-label': `Slide ${k + 1}` })); strip.replaceChildren(...figs); dots.append(...figs.map((_, k) => h('button', { type: 'button', 'aria-label': `Slide ${k + 1}`, onclick: () => go(k) }))); }
      mark();
    };
    const cycleTheme = (dir: number) => {
      const now = Math.max(0, THEMES.findIndex((x) => x.id === themeId));
      themeId = THEMES[(now + dir + THEMES.length) % THEMES.length]!.id;
      drawStrip();
    };
    const box = h('div.tprevbox', h('div.tprevhead', h('div', h('b', t.name), h('small', t.cat + ' · ' + conceptOf(t).label + ' · ' + d.slides.length + ' slides')), h('button.ib', { 'aria-label': 'Close preview', onclick: () => shut() }, ic('x', 18))),
      h('div.tprevview', strip, prevB, nextB), h('div.tprevpos', dots, count), h('div.tprevfoot',
        h('div.tprevthemes', h('span', 'Theme'), h('button.btn', { 'aria-label': 'Previous theme', onclick: () => cycleTheme(-1) }, '‹'), themeName,
          h('button.btn', { 'aria-label': 'Next theme', onclick: () => cycleTheme(1) }, '›')),
        h('button.btn.pri.big', { onclick: () => { const fresh = deckFromTemplate(t); fresh.theme = themeId; fresh.customTheme = null; shut(); open(fresh); } }, 'Use this template')));
    const keys = (e: KeyboardEvent) => { if (e.key === 'Escape') shut(); else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(at + (e.key === 'ArrowRight' ? 1 : -1)); } };
    const shut = () => { document.removeEventListener('keydown', keys); wrap.remove(); };
    const wrap = h('div.tprevwrap', { role: 'dialog', 'aria-modal': 'true', 'aria-label': t.name + ' preview', onclick: (e: Event) => { if (e.target === wrap) shut(); } }, box);
    document.addEventListener('keydown', keys);
    document.body.append(wrap); drawStrip();
  };

  // Thumbnail observer: render near viewport, unload far away (crash guard).
  const cardTpl = new WeakMap<HTMLElement, Tpl>();
  const io = new IntersectionObserver((es) => {
    for (const en of es) {
      const el = en.target as HTMLElement, t = cardTpl.get(el);
      if (!t) continue;
      if (en.isIntersecting) {
        if (el.dataset.done) continue;
        el.dataset.done = '1';
        const gen = galleryGen;
        queueRender(() => {
          if (gen !== galleryGen || !el.isConnected) return;
          const d = deckOf(t);
          const mini = h('div.tmini', ...cardSlides(t, d.slides.length).map((k) => thumb(d.slides[k]!, d, 76)));
          el.replaceChildren(thumb(d.slides[0]!, d, 240), mini,
            h('b', t.name), h('small', `${t.cat} · ${d.slides.length} slides · ${t.family ?? conceptOf(t).label}`));
          el.classList.remove('skel');
        });
      } else if (el.dataset.done && Math.abs(en.boundingClientRect.top) > innerHeight * 3) {
        // far off-screen: drop the heavy thumbnail DOM, keep a skeleton shell
        delete el.dataset.done;
        el.classList.add('skel');
        el.replaceChildren(h('div.tph'), h('div.tmini.tminiph'), h('b', t.name), h('small', t.cat));
      }
    }
  }, { rootMargin: '600px 0px' });

  /** The four parts of a card, all cut from its one picture. */
  const picture = (t: Tpl, missing: () => void) => {
    const part = (k: number) => h('img', { src: cardPicture(t), alt: '', loading: 'lazy', decoding: 'async', draggable: false, style: k < 0 ? {} : { width: '300%', left: `${-100 * k}%`, top: '-300%' }, onerror: k < 0 ? missing : undefined });
    return [h('div.tpic', part(-1)), h('div.tmini', ...[0, 1, 2].map((k) => h('div.tpic', part(k))))];
  };
  const makeCard = (t: Tpl): HTMLElement => {
    const c = h('button.tcard', { title: 'Preview ' + t.name, onclick: () => preview(t),
      oncontextmenu: (e: MouseEvent) => openMenu(e, [{ icon: 'grid', label: 'Preview every slide', f: () => preview(t) }, { icon: 'file', label: 'Use this design', f: () => open(deckFromTemplate(t)) }, { icon: 'grid', label: `Show only ${t.cat}`, f: () => { showView('templates'); showCat(t.cat); } }, { icon: 'reset', label: 'Show all designs', f: () => { showView('templates'); showCat('All'); } }]) },
      ...picture(t, () => { c.classList.add('skel'); c.replaceChildren(h('div.tph'), h('div.tmini.tminiph'), h('b', t.name), h('small', t.cat)); io.observe(c); }),
      h('b', t.name), h('small', `${t.cat} · ${t.family ?? conceptOf(t).label}`));
    cardTpl.set(c, t); return c;
  };
  // Blank card: pinned first everywhere.
  const blankCard = () => h('button.tcard.blankcard', { title: 'Start with a blank slide', onclick: () => blank() },
    h('div.blankthumb', ic('plus', 34)),
    h('b', 'Blank presentation'), h('small', 'Empty white slide · add your own theme'));

  // ---------- templates page gallery (windowed infinite scroll) ----------
  const gal = h('div.tgal'), chips = h('div.tcats');
  const countLine = h('p.hint.tcount', '');
  const sentinel = h('div.tsentinel', h('div.spin'), h('span', 'Loading more templates…'));
  let curCat = 'All', query = '', ordered: Tpl[] = [], mounted = 0, loadingBatch = false;
  const matches = (): Tpl[] => interleave(TEMPLATES.filter((t) =>
    (curCat === 'All' || t.cat === curCat) && (!query || query.split(/\s+/).every((w) =>
      (t.name + ' ' + t.cat + ' ' + t.blurb + ' ' + (t.kw ?? '') + ' ' + (t.family ?? '') + ' ' + conceptOf(t).label).toLowerCase().includes(w)))));
  const updateCount = () => {
    countLine.textContent = `${ordered.length} template${ordered.length === 1 ? '' : 's'}${curCat !== 'All' ? ' in ' + curCat : ''}${query ? ' matching “' + query + '”' : ''} · showing ${Math.min(mounted, ordered.length)}`;
    sentinel.style.display = mounted < ordered.length ? '' : 'none';
  };
  const mountBatch = () => {
    if (loadingBatch || mounted >= ordered.length) { updateCount(); return; }
    loadingBatch = true;
    const gen = galleryGen;
    // skeleton placeholders first so the user sees loading, then real cards
    const skels = Array.from({ length: Math.min(BATCH, ordered.length - mounted) }, () =>
      h('div.tcard.skelcard', h('div.tph.shimmer'), h('div.tmini.tminiph.shimmer'), h('div.skelline.shimmer'), h('div.skelline.short.shimmer')));
    gal.append(...skels);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (gen !== galleryGen) { loadingBatch = false; return; }
      const slice = ordered.slice(mounted, mounted + BATCH);
      slice.forEach((t, i) => skels[i]?.replaceWith(makeCard(t)));
      mounted += slice.length;
      loadingBatch = false; updateCount();
    }));
  };
  const drawGal = () => {
    galleryGen++; renderQueue = [];
    ordered = matches(); mounted = 0;
    gal.replaceChildren(blankCard());
    if (!ordered.length) gal.append(h('p.hint', 'No templates match that search yet. Try “pitch”, “invoice” or “wedding”.'));
    updateCount(); mountBatch();
  };
  const showCat = (cat: string) => { curCat = cat; chips.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.textContent === cat)); drawGal(); };
  TPL_CATS.forEach((c) => chips.append(h('button.chip', { onclick: () => showCat(c) }, c)));
  let searchTimer = 0;
  const search = h('input.tsearch', { type: 'search', placeholder: `Search ${TEMPLATES.length} templates — pitch, invoice, wedding, dashboard…`, 'aria-label': 'Search templates',
    oninput: (e: Event) => { const v = (e.target as HTMLInputElement).value.trim().toLowerCase();
      clearTimeout(searchTimer); searchTimer = window.setTimeout(() => { query = v; drawGal(); }, 180); } });
  new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) mountBatch(); }, { rootMargin: '900px 0px' }).observe(sentinel);

  // ---------- featured strip on home ----------
  const featGal = h('div.tgal.featgal');
  const drawFeatured = () => {
    const picks = interleave(TEMPLATES.filter((t) => conceptOf(t).pro)).slice(0, 11);
    featGal.replaceChildren(blankCard(), ...picks.map(makeCard));
  };

  // ---------- views: home / templates ----------
  const drop = h('div.dropz', ic('upload', 22), h('b', 'Drop a file here'), h('small', 'PowerPoint, Google Slides (.pptx), PDF, pictures, Markdown, CSV or .meeslide'));
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); }); drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', async (e) => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer?.files[0]; if (f) { await openFile(f); onOpen(); } });
  drop.addEventListener('click', async () => { await openAnyFile(); onOpen(); });

  const navBtn = (name: string, label: string, view: 'home' | 'templates' | 'recent') =>
    h('button.navlink', { title: label, 'aria-label': label, onclick: () => { showView(view === 'templates' ? 'templates' : 'home'); if (view === 'recent') document.getElementById('recent')?.scrollIntoView({ behavior: 'smooth' }); } }, icon(name, 19), h('span', label));
  const header = h('header.topbar.homebar',
    h('a.brand', { href: '/', onclick: (e: Event) => { e.preventDefault(); showView('home'); } }, h('img', { src: '/logo.svg', alt: '', width: 30, height: 30 }), h('span', 'MeeSlide')),
    h('span.sp'), navBtn('layout', 'Templates', 'templates'), navBtn('sorter', 'Your decks', 'recent'), accountButton(), themeBtn());

  const catTeaser = h('div.tcats.teaser', ...TPL_CATS.filter((c) => c !== 'All').slice(0, 12).map((c) =>
    h('button.chip', { onclick: () => { showView('templates'); showCat(c); } }, c)));

  const homeView = h('main.view', { id: 'view-home' },
    h('section.hero', h('div.heroin', h('div', h('span.eyebrow', '✨ Free, in your browser, on your phone too'), h('h1', 'Slides that move, glow and look like you.'), h('p', 'Animated illustrations, moving backgrounds, 22 transitions, a colour for every mood. Opens PowerPoint and Google Slides files, saves to your own Google Drive.'),
      h('div.herobtns', h('button.btn.pri.big', { onclick: () => blank() }, ic('plus', 18), ' Blank presentation'), h('button.btn.big', { onclick: () => showView('templates') }, icon('layout', 18), ' Templates'), h('button.btn.big', { onclick: async () => { importDialog(); } }, ic('upload', 18), ' Import'), h('button.btn.big', { onclick: async () => { await openFromDriveUi(); onOpen(); } }, ic('cloud', 18), ' Google Drive')),
      h('div.herochips', ...['PowerPoint .pptx in and out', 'PDF · PNG · web page out', 'Offline after first load', 'No watermark'].map((t) => h('span', '✓ ' + t)))),
      h('div.heroart', h('div.floaty.a', '🚀'), h('div.floaty.b', '✨'), h('div.floaty.c', '💖'), h('div.mock', h('i'), h('i'), h('i'), h('b', 'Hello, world'))))),
    h('div.wrap', drop),
    h('section#recent.wrap', h('h2', 'Your decks'), recents),
    h('section.wrap', h('h2', 'Start from a look'), h('p.hint', `${TEMPLATES.length} unique templates, 7–8 designed pages each — professional, solid, Canva-style.`), catTeaser, featGal,
      h('div.tmorewrap', h('button.btn.big', { onclick: () => showView('templates') }, `Browse all ${TEMPLATES.length} templates →`))),
    h('section.wrap.feat', h('h2', 'What you get'), h('div.fgrid', ...[['🎞️', 'Animations', '40 object effects, per-letter typing, emphasis loops, exits, and one-click preview.'], ['🌀', 'Transitions', 'Fade, cube, flip, heart wipe, glitch, morph and more, with direction and speed.'], ['🎨', 'Colour for everyone', '45 themes, 16 palettes, nine shades of any colour, gradients and moving backgrounds.'], ['🧩', '84 live illustrations', 'Rockets that flicker, suns that spin, hearts that beat, plus 67 shapes. They take your theme colours.'], ['📥', 'Open anything', 'PowerPoint, Google Slides (.pptx), PDF, pictures, Markdown, CSV.'], ['☁️', 'Your Google Drive', 'Saved as .meeslide in your own Drive. Only MeeBuilds can read them.'], ['🎤', 'Present like a pro', 'Laser, pen, highlighter, notes, timer, overview and a jump-to-slide key.'], ['📱', 'Works on a phone', 'Edit and present from your phone browser. Install it from the share menu.']].map(([e, t, d]) => h('div.fcard', h('span.fe', e), h('b', t), h('p', d))))),
  );
  const tplView = h('main.view', { id: 'view-templates' },
    h('section.wrap.tplpage',
      h('button.btn.backbtn', { onclick: () => showView('home') }, '← Home'),
      h('h2.tpltitle', 'Templates'),
      h('p.hint', `${TEMPLATES.length} unique templates, 7–8 designed pages each — professional, solid, Canva-style. Preview every slide and try themes before you open.`),
      h('div.ttools', search), chips, countLine, gal, sentinel),
  );
  const footer = h('footer.foot', h('div.wrap', h('div.fapps', h('b', 'More MeeBuilds Applications'), ...MEE_APPS.filter((a) => a.id !== 'meeslide').map((a) => h('a', { href: a.url, rel: 'noopener' }, h('b', a.name), h('small', a.blurb)))), h('p.hint', `Made by `, h('a', { href: MAKER.url, rel: 'noopener' }, MAKER.name), ' · ', h('a', { href: '/privacy' }, 'Privacy'), ' · ', h('a', { href: '/terms' }, 'Terms'), ' · ', h('a', { href: 'mailto:meeslide@meeket.in' }, 'meeslide@meeket.in'), ' · ', h('a', { href: 'https://meeket.in', rel: 'noopener' }, 'meeket.in'))));
  root.append(header, homeView, tplView, footer);
  host.append(root);

  let view: 'home' | 'templates' = 'home', featuredDrawn = false, galleryDrawn = false;
  function showView(v: 'home' | 'templates') {
    view = v;
    homeView.hidden = v !== 'home'; tplView.hidden = v !== 'templates';
    header.querySelectorAll('.navlink').forEach((b, i) => b.classList.toggle('on', (i === 0) === (v === 'templates')));
    if (location.hash !== (v === 'templates' ? '#templates' : '')) history.replaceState(null, '', v === 'templates' ? '#templates' : location.pathname);
    if (v === 'templates' && !galleryDrawn) { galleryDrawn = true; drawGal(); }
    if (v === 'home' && !featuredDrawn) { featuredDrawn = true; drawFeatured(); }
    window.scrollTo(0, 0);
  }
  showView(location.hash === '#templates' ? 'templates' : 'home');

  rightClick(() => root.hidden ? null : [{ icon: 'newslide', label: 'Blank presentation', f: () => blank() }, { icon: 'layout', label: 'Browse templates', f: () => showView('templates') }, { icon: 'file', label: 'Open or import a file…', f: importDialog }, { icon: 'cloud', label: 'Open from Google Drive…', f: () => void openFromDriveUi().then(onOpen) }, '-', { icon: 'background', label: 'Switch light and dark', f: () => root.querySelector<HTMLElement>('.themebtn')?.click() }]);
  return { get shown() { return !root.hidden; },
    show() { root.hidden = false; void drawRecents(); if (view === 'home' && !featuredDrawn) { featuredDrawn = true; drawFeatured(); } window.scrollTo(0, 0); },
    hide() { root.hidden = true; } };
}
