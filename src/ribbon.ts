// The ribbon: tabs of grouped, labelled commands (Home, Insert, Design, Transitions, Animations, Slide Show, Review, View).
// Every button calls the same actions the side panel uses, so both stay in step.
import { h, ic, svgIcon, toast } from './dom';
import { S, commit, goSlide } from './store';
import { addAnim, allRuns, applyLayout, copyFormat, copySelection, cutSelection, distribute, align, flip, groupSelection, pasteClip, pasteFormat, reorder, setParaProps, setProps, toggleRun, ungroupSelection, connectSelection, deleteSelection, duplicateSelection } from './actions';
import { colorBtn, popover } from './ui';
import { FONTS } from './inspector';
import type { Inspector } from './inspector';
import type { Canvas } from './canvas';
import { THEMES, themeOf, col } from './themes';
import { SHAPE_LIST, LINEAR } from './shapes';
import { shapeSvg } from './render';
import { newEl } from './model';
import { FX, TRANSITIONS, previewSlide } from './anim';
import { LAYOUTS } from './layouts';
import type { LibTab } from './library';
import { pen, setPen } from './draw';
import { webPictures } from './webpics';

export interface RibbonApi { openLib: (t: LibTab, label: string) => void; pickPicture: () => void; insp: () => Inspector; cv: () => Canvas; present: (from: number, notes?: boolean) => void; find: () => void; comments: () => void; newSlide: (anchor: HTMLElement) => void; toggleNotes: () => void; master: () => void; settings: () => void; showPane: (tab: 'animate' | 'slide' | 'theme' | 'design') => void }

const X: Record<string, string> = {
  paste: '<rect x="6" y="5" width="12" height="16" rx="2"/><path d="M9 5V3h6v2M9 11h6M9 15h4"/>', cut: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M7.5 16L18 3M16.5 16L6 3"/>', painter: '<rect x="4" y="3" width="13" height="6" rx="1.5"/><path d="M17 6h3v5h-9v4M11 15v6"/>',
  sup: '<path d="M4 18l8-9M12 18L4 9M16 8l2-3h2.5a1.5 1.5 0 0 1 0 3L16 11h5"/>', sub: '<path d="M4 15l8-9M12 15L4 6M16 21l2-3h2.5a1.5 1.5 0 0 1 0 3L16 24h5"/>',
  indent: '<path d="M4 6h16M12 10h8M12 14h8M4 18h16M4 9l3 3-3 3"/>', outdent: '<path d="M4 6h16M12 10h8M12 14h8M4 18h16M7 9l-3 3 3 3"/>', cols: '<rect x="3" y="4" width="8" height="16" rx="1"/><rect x="13" y="4" width="8" height="16" rx="1"/>',
  find: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>', replace: '<path d="M4 8h12l-3-3M20 16H8l3 3"/>', select: '<path d="M5 3l12 9-5.5 1L14 19l-2.5 1-2.5-6-4 3z"/>', group: '<rect x="3" y="3" width="10" height="10" rx="1.5"/><rect x="11" y="11" width="10" height="10" rx="1.5"/>',
  newslide: '<rect x="3" y="5" width="15" height="12" rx="1.5"/><path d="M19 3v6M16 6h6"/>', layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M10 9v11"/>', comment: '<path d="M4 5h16v11H9l-5 4z"/>', link: '<path d="M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1"/>',
  zoomin: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5M10.5 8v5"/>', zoomout: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5"/>', fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', notes: '<path d="M5 3h14v18H5zM8 8h8M8 12h8M8 16h5"/>', conn: '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="12" r="2.5"/><path d="M7.5 12h9"/>',
  fromstart: '<path d="M6 4l12 8-12 8z"/>', fromhere: '<path d="M4 4v16M9 4l11 8-11 8z"/>', presenter: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8"/>', arrange: '<rect x="3" y="3" width="11" height="11" rx="1.5"/><rect x="10" y="10" width="11" height="11" rx="1.5"/>', master: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 8h18M8 8v13"/>',
};
const ri = (n: string, s = 22) => X[n] ? svgIcon(X[n]!, s) : ic(n, s);

export function createRibbon(api: RibbonApi): HTMLElement {
  const big = (icon: string, label: string, f: (b: HTMLElement) => void, title = label) => { const b = h('button.rb.big', { title, 'aria-label': label, onclick: () => f(b) }, ri(icon, 26), h('span', label)); return b; };
  const small = (icon: string, label: string, f: (b: HTMLElement) => void, title = label) => { const b = h('button.rb.sm', { title, 'aria-label': label, onclick: () => f(b) }, ri(icon, 16), h('span', label)); return b; };
  const mini = (icon: string, title: string, f: (b: HTMLElement) => void) => { const b = h('button.rb.mini', { title, 'aria-label': title, onclick: () => f(b) }, ri(icon, 17)); return b; };
  const grp = (name: string, ...kids: (Node | null)[]) => h('div.rg', h('div.rgb', ...kids), h('div.rgn', name));
  const stack = (...k: Node[]) => h('div.rstack', ...k);
  const row = (...k: Node[]) => h('div.rrow', ...k);
  const sel = () => S.els();
  const cur = () => sel().find((e) => e.paras) ?? sel()[0];
  const drop = (a: HTMLElement, items: [string, () => void][]) => popover(a, h('div.menu', ...items.map(([l, f]) => h('button.mi', { onclick: () => { document.querySelectorAll('.pop').forEach((p) => p.remove()); f(); } }, h('span', l)))), { w: 220 });
  const act = (f: () => void) => () => { if (!sel().length && !api.cv().editing) { toast('Click something on the slide first.'); return; } f(); };
  const edit = (cmd: string, fallback: () => void) => () => { if (api.cv().editing && api.cv().hasSel()) api.cv().exec(cmd); else act(fallback)(); };

  // ---- Home
  const fontSel = h('select.rfont', { 'aria-label': 'Font', onchange: (ev: Event) => { const v = (ev.target as HTMLSelectElement).value; if (api.cv().hasSel() && v !== 'body' && v !== 'head') api.cv().exec('fontName', v); else act(() => setProps({ font: v }))(); } }, ...FONTS.map((f) => h('option', { value: f.v }, f.label)));
  const sizeIn = h('input.rsize', { type: 'number', min: 6, max: 400, 'aria-label': 'Font size', placeholder: '32', onchange: () => api.insp().setSize(Number(sizeIn.value) || 32) });
  const step = (d: number) => api.insp().setSize((Number(sizeIn.value) || Math.round(cur()?.size ?? 32)) + d);
  const shapesRow = h('div.rshapes', ...SHAPE_LIST.slice(0, 12).map((s) => { const el = newEl('shape', { shape: s.k, w: 22, h: LINEAR.has(s.k) ? 8 : 22, fill: LINEAR.has(s.k) ? null : '#6b7090', stroke: LINEAR.has(s.k) ? { c: '#6b7090', w: 3 } : null }); const b = h('button.rb.shp', { title: s.label, 'aria-label': s.label, onclick: () => void import('./actions').then((m) => m.addShape(s.k)) }); b.innerHTML = shapeSvg(el, themeOf(S.deck)); return b; }));
  const home = h('div.rpanel', { 'data-t': 'Home' },
    grp('Clipboard', big('paste', 'Paste', () => { if (!pasteClip()) toast('Copy something first, or press Ctrl+V.'); }), stack(small('cut', 'Cut', act(cutSelection)), small('copy', 'Copy', act(copySelection)), small('painter', 'Format painter', () => { if (copyFormat()) toast('Format copied. Click another object, then Paste format.'); else toast('Click an object first.'); }), small('painter', 'Paste format', () => { if (!pasteFormat()) toast('Copy a format first.'); }))),
    grp('Slides', big('newslide', 'New slide', (b) => api.newSlide(b)), stack(small('layout', 'Layout', (b) => drop(b, LAYOUTS.map((l) => [l.name, () => applyLayout(l.id)] as [string, () => void]))))),
    grp('Font', row(fontSel, sizeIn, mini('up', 'Bigger text', () => step(4)), mini('down', 'Smaller text', () => step(-4))),
      row(mini('bold', 'Bold (Ctrl+B)', edit('bold', () => toggleRun('b'))), mini('italic', 'Italic (Ctrl+I)', edit('italic', () => toggleRun('i'))), mini('underline', 'Underline (Ctrl+U)', edit('underline', () => toggleRun('u'))), mini('strike', 'Strikethrough', edit('strikeThrough', () => toggleRun('s'))), mini('sup', 'Superscript', () => api.insp().script('sup')), mini('sub', 'Subscript', () => api.insp().script('sub')),
        colorBtn('Text colour', cur()?.color ?? 'th:text', (c) => { if (api.cv().hasSel()) api.cv().exec('foreColor', col(c, themeOf(S.deck)).slice(0, 7)); else act(() => setProps({ color: c }))(); }),
        colorBtn('Highlight', undefined, (c) => { if (api.cv().hasSel()) api.cv().exec('hiliteColor', col(c, themeOf(S.deck)).slice(0, 7)); else act(() => { sel().forEach((e) => allRuns(e).forEach((r) => { r.hl = c; })); commit(); })(); }))),
    grp('Paragraph', row(mini('list', 'Bullets', act(() => setParaProps({ bul: 'dot' }))), mini('listn', 'Numbering', act(() => setParaProps({ bul: 'num' }))), mini('outdent', 'Decrease indent', act(() => { sel().forEach((e) => e.paras?.forEach((p) => { p.lvl = Math.max(0, (p.lvl ?? 0) - 1); })); commit('lvl'); })), mini('indent', 'Increase indent', act(() => { sel().forEach((e) => e.paras?.forEach((p) => { p.lvl = Math.min(5, (p.lvl ?? 0) + 1); })); commit('lvl'); })), mini('cols', 'Columns', (b) => drop(b, [1, 2, 3, 4].map((n) => [n + (n === 1 ? ' column' : ' columns'), () => act(() => setProps({ cols: n }, 'cols'))()] as [string, () => void])))),
      row(mini('alignl', 'Align left', edit('justifyLeft', () => setParaProps({ al: 'l' }))), mini('alignc', 'Centre', edit('justifyCenter', () => setParaProps({ al: 'c' }))), mini('alignr', 'Align right', edit('justifyRight', () => setParaProps({ al: 'r' }))), mini('alignj', 'Justify', edit('justifyFull', () => setParaProps({ al: 'j' }))))),
    grp('Drawing', shapesRow, small('shape', 'All shapes', () => api.openLib('shapes', 'Shapes')), h('div.rrow', small('arrange', 'Arrange', (b) => drop(b, [['Bring to front', () => reorder('front')], ['Send to back', () => reorder('back')], ['Forward', () => reorder('forward')], ['Backward', () => reorder('backward')], ['Group', groupSelection], ['Ungroup', ungroupSelection], ['Align left', () => align('l')], ['Align centre', () => align('c')], ['Align right', () => align('r')], ['Distribute across', () => distribute('h')], ['Flip horizontal', () => flip('x')], ['Flip vertical', () => flip('y')]] as [string, () => void][])),
      colorBtn('Shape fill', undefined, (c) => act(() => setProps({ fill: c }, 'fill'))(), { none: true }), colorBtn('Shape outline', undefined, (c) => act(() => setProps({ stroke: c ? { c, w: 4 } : null }, 'stroke'))(), { none: true }), mini('conn', 'Connect two selected objects', () => { if (!connectSelection()) toast('Select two objects with Shift first.'); }))),
    grp('Editing', stack(mini('find', 'Find (Ctrl+F)', api.find), mini('replace', 'Replace', api.find), mini('select', 'Select all', () => import('./store').then((m) => m.select(S.slide.els.filter((e) => !e.hide).map((e) => e.id)))), mini('trash', 'Delete', act(deleteSelection)))));

  // ---- Insert
  const insert = h('div.rpanel', { 'data-t': 'Insert' },
    grp('Slides', big('newslide', 'New slide', (b) => api.newSlide(b))),
    grp('Tables', big('table', 'Table', () => api.openLib('tables', 'Table'))),
    grp('Images', big('image', 'Picture', api.pickPicture), big('cloud', 'Online pictures', webPictures), big('magic', 'Animated art', () => api.openLib('art', 'Animated illustrations')), big('sticker', 'Stickers', () => api.openLib('stickers', 'Stickers and emoji'))),
    grp('Illustrations', big('shape', 'Shapes', () => api.openLib('shapes', 'Shapes')), big('chart', 'Chart', () => api.openLib('charts', 'Charts'))),
    grp('Media', big('embed', 'Video or web', () => api.openLib('more', 'Pictures, video and web'))),
    grp('Text', big('text', 'Text and styles', () => api.openLib('text', 'Text')), big('link', 'Link', () => { api.showPane('design'); toast('Pick an object, then type the link in the panel on the right.'); })),
    grp('Comments', big('comment', 'Comment', api.comments)));

  // ---- Design
  const design = h('div.rpanel', { 'data-t': 'Design' },
    grp('Themes', h('div.rthemes', ...THEMES.map((t) => h('button.rtheme' + (S.deck?.theme === t.id ? '.on' : ''), { title: t.name + ': ' + t.mood, 'aria-label': t.name, style: { background: !t.bg ? '#fff' : typeof t.bg === 'string' ? t.bg : `linear-gradient(${t.bg.a}deg,${t.bg.g.join(',')})` }, onclick: () => { S.deck.theme = t.id; S.deck.customTheme = null; commit(); } }, h('i', { style: { background: t.c.a1 } }), h('i', { style: { background: t.c.a2 } }), h('i', { style: { background: t.c.a3 } }))))),
    grp('Customize', big('sliders', 'Slide size', api.settings), big('palette', 'Colours and fonts', () => api.showPane('theme')), big('image', 'Background', () => api.showPane('slide')), big('master', 'Slide master', api.master)));

  // ---- Transitions
  const trTab = h('div.rpanel', { 'data-t': 'Transitions' },
    grp('Preview', big('play', 'Preview', () => void api.insp().tryTransition())),
    grp('Transition to this slide', h('div.rgal', ...TRANSITIONS.map((t) => h('button.rb.gal', { title: t.label, onclick: () => { S.slide.tr = { ...S.slide.tr, fx: t.id, dir: t.dirs ? S.slide.tr.dir ?? 'l' : undefined }; commit(); } }, h('span.e', t.emoji), h('span', t.label))))),
    grp('Timing', big('film', 'Apply to all', () => { const t = S.slide.tr; S.deck.slides.forEach((s) => { s.tr = { ...t }; }); commit(); toast('Same transition on every slide.'); }), big('sliders', 'More options', () => api.showPane('slide'))));

  // ---- Animations
  const anTab = h('div.rpanel', { 'data-t': 'Animations' },
    grp('Preview', big('play', 'Preview', () => { const c = api.cv(); c.stopEdit(); c.render(); if (c.slideEl) void previewSlide(c.slideEl, S.slide); })),
    grp('Animation', h('div.rgal', ...FX.map((f) => h('button.rb.gal', { title: f.kind === 'in' ? 'Entrance: ' + f.label : f.kind === 'out' ? 'Exit: ' + f.label : 'Emphasis: ' + f.label, onclick: () => { if (!S.sel.length) { toast('Click an object first.'); return; } addAnim(f.id); } }, h('span.e', f.emoji), h('span', f.label))))),
    grp('Advanced', big('fx', 'Animation pane', () => api.showPane('animate'))));

  // ---- Draw
  const penBtn = big('pencil', 'Pen', () => { setPen(api.cv(), !pen.on); penBtn.classList.toggle('on', pen.on); });
  const hlBtn = big('pencil', 'Highlighter', () => { pen.hl = !pen.hl; hlBtn.classList.toggle('on', pen.hl); if (!pen.on) { setPen(api.cv(), true); penBtn.classList.add('on'); } });
  const draw = h('div.rpanel', { 'data-t': 'Draw' },
    grp('Tools', penBtn, hlBtn, big('eyeoff', 'Stop drawing', () => { setPen(api.cv(), false); penBtn.classList.remove('on'); })),
    grp('Pen', colorBtn('Pen colour', pen.color, (c) => { pen.color = col(c, themeOf(S.deck)).slice(0, 7); }), h('label.rwidth', 'Thickness ', h('input', { type: 'range', min: 2, max: 30, value: String(pen.w), 'aria-label': 'Pen thickness', oninput: (e: Event) => { pen.w = Number((e.target as HTMLInputElement).value); } }))),
    grp('Shapes', shapesRow.cloneNode(true) as HTMLElement),
    grp('Convert', big('trash', 'Delete selected', act(deleteSelection))));

  // ---- Slide Show / Review / View
  const show = h('div.rpanel', { 'data-t': 'Slide Show' },
    grp('Start slide show', big('fromstart', 'From beginning', () => api.present(0)), big('fromhere', 'From current slide', () => api.present(S.cur)), big('presenter', 'With notes', () => api.present(S.cur, true))),
    grp('Set up', big('eyeoff', 'Hide slide', () => { S.slide.hide = !S.slide.hide; commit(); })));
  const review = h('div.rpanel', { 'data-t': 'Review' },
    grp('Comments', big('comment', 'Comments', api.comments)), grp('Notes', big('notes', 'Notes', api.toggleNotes)), grp('Proofing', big('text', 'Spelling', () => toast('Misspelled words are underlined while you type. Right-click one to fix it.'))), grp('Find', big('find', 'Find and replace', api.find)));
  const view = h('div.rpanel', { 'data-t': 'View' },
    grp('Zoom', big('zoomin', 'Zoom in', () => { const c = api.cv(); c.setZoom((typeof c.zoom === 'number' ? c.zoom : 0.67) * 1.2); }), big('zoomout', 'Zoom out', () => { const c = api.cv(); c.setZoom((typeof c.zoom === 'number' ? c.zoom : 0.67) / 1.2); }), big('fit', 'Fit to window', () => api.cv().setZoom('fit'))),
    grp('Show', big('grid', 'Gridlines', () => { const c = api.cv(); c.grid = !c.grid; c.render(); }), big('notes', 'Notes', api.toggleNotes)),
    grp('Master', big('master', 'Slide master', api.master)));

  const tabs: [string, HTMLElement][] = [['Home', home], ['Insert', insert], ['Draw', draw], ['Design', design], ['Transitions', trTab], ['Animations', anTab], ['Slide Show', show], ['Review', review], ['View', view]];
  const strip = h('div.rtabs', { role: 'tablist' });
  const body = h('div.rbody');
  const open = (name: string) => { strip.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.textContent === name)); body.replaceChildren(tabs.find((t) => t[0] === name)![1]); localStorage.setItem('meeslide.tab', name); };
  tabs.forEach(([n]) => strip.append(h('button.rtab', { role: 'tab', onclick: () => open(n) }, n)));
  const wrap = h('div.ribbon', strip, body);
  open(localStorage.getItem('meeslide.tab') && tabs.some((t) => t[0] === localStorage.getItem('meeslide.tab')) ? localStorage.getItem('meeslide.tab')! : 'Home');
  // keep the font and size boxes in step with the selection
  document.addEventListener('selectionchange', () => { const e = cur(); if (e) { sizeIn.value = String(Math.round(e.size ?? 32)); fontSel.value = e.font ?? 'body'; } });
  void goSlide; void duplicateSelection;
  return wrap;
}
