// The editor screen: top bar, slide list, stage, notes, inspector and keyboard shortcuts.
import { h, ic, toast } from './dom';
import { S, addSlide, baseline, canUndo, canRedo, commit, deleteSlide, duplicateSlide, goSlide, moveSlide, on, openDeck, redo, saveNow, select, setMaster, undo } from './store';
import { Canvas } from './canvas';
import { Inspector } from './inspector';
import { buildLibrary, type LibTab } from './library';
import { connectSelection, setParaProps, groupSelection, ungroupSelection, copyFormat, pasteFormat, findInDeck, addHeading, addImageFile, addText, cutSelection, copySelection, deleteSelection, duplicateSelection, pasteClip, reorder, toggleRun } from './actions';
import { LAYOUTS, slideFromLayout, deckFromOutline } from './layouts';
import { TEMPLATES, deckFromTemplate } from './templates';
import { newSlide, SIZES, newDeck, uid } from './model';
import { thumb } from './render';
import { startShow } from './show';
import { modal, popover } from './ui';
import { accountButton } from './account/ui';
import { saveDeckFile, openAnyFile, exportAs, saveToDriveUi, openFromDriveUi, importDialog, shareUi } from './files';
import { themeOf } from './themes';

export interface EditorApi { show: () => void; hide: () => void; root: HTMLElement; present: (from?: number) => void }

export function createEditor(host: HTMLElement, goHome: () => void, setTheme: () => HTMLElement): EditorApi {
  const root = h('div.app.editor', { hidden: true });
  const title = h('input.title', { 'aria-label': 'Presentation title', maxLength: 120, onchange: () => { S.deck.title = title.value.trim() || 'Untitled deck'; commit('title'); } });
  const undoB = h('button.ib', { title: 'Undo (Ctrl+Z)', 'aria-label': 'Undo', onclick: () => undo() }, ic('undo')), redoB = h('button.ib', { title: 'Redo (Ctrl+Y)', 'aria-label': 'Redo', onclick: () => redo() }, ic('redo'));
  const saved = h('span.savedtag', '');
  const main = h('div.main'), slidesCol = h('div.slides'), center = h('div.center'), inspHost = h('div.insphost');
  const drawer = h('div.drawer', { hidden: true });
  let cv!: Canvas, insp!: Inspector;

  // ---- toolbar -----------------------------------------------------------------------
  const tb = (icon: string, label: string, f: (b: HTMLElement) => void, cls = '') => { const b = h('button.tbtn' + cls, { title: label, 'aria-label': label, onclick: () => f(b) }, ic(icon, 20), h('span', label)); return b; };
  const openLib = (tab: LibTab, label: string) => {
    if (!drawer.hidden && drawer.dataset.tab === tab) { drawer.hidden = true; return; }
    drawer.dataset.tab = tab; drawer.hidden = false;
    const close = () => { drawer.hidden = true; };
    drawer.replaceChildren(h('div.dhead', h('b', label), h('button.ib', { 'aria-label': 'Close', onclick: close }, ic('x'))), buildLibrary(tab, close));
  };
  const fileInput = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: async (ev: Event) => { for (const f of (ev.target as HTMLInputElement).files ?? []) { try { await addImageFile(f); } catch (e) { toast((e as Error).message, 'err'); } } (ev.target as HTMLInputElement).value = ''; } });
  const presentB = h('button.btn.pri.present', { onclick: () => present(0), title: 'Present from the first slide (F5)' }, ic('play', 16), h('span', 'Present'));
  const presentMore = h('button.btn.pri.presentmore', { 'aria-label': 'More ways to present', onclick: (e: Event) => { const b = e.currentTarget as HTMLElement; const m = h('div.menu', mi('From this slide', () => present(S.cur)), mi('From the start', () => present(0)), mi('With speaker notes showing', () => present(S.cur, true)), mi('On a loop', () => present(0, false, true))); popover(b, m, { w: 230 }); } }, ic('down', 14));
  function mi(label: string, f: () => void, icon?: string, sub?: string) { const b = h('button.mi', { onclick: () => { document.querySelectorAll('.pop').forEach((p) => p.remove()); f(); } }, icon ? ic(icon, 16) : null, h('span', label), sub ? h('small', sub) : null); return b; }
  const fileMenu = (anchor: HTMLElement) => {
    const m = h('div.menu',
      mi('New presentation', () => newDeckDialog(), 'plus'), mi('Open file…', () => void openAnyFile(), 'file', '.meeslide, .pptx, .pdf, .md, .csv, pictures'), mi('Import…', () => importDialog(), 'upload', 'PowerPoint, Google Slides, PDF…'),
      h('hr'), mi('Save a copy (.meeslide)', () => void saveDeckFile(), 'download'), mi('Save to Google Drive', () => void saveToDriveUi(), 'cloud'), mi('Share and live sync…', () => void shareUi(), 'cloud', 'Invite people, edit together'), mi('Open from Google Drive', () => void openFromDriveUi(), 'cloud'),
      h('hr'), mi('Download as PowerPoint (.pptx)', () => void exportAs('pptx'), 'film', 'Also opens in Google Slides'), mi('Download as PDF', () => void exportAs('pdf'), 'file'), mi('This slide as picture (PNG)', () => void exportAs('png'), 'image'), mi('All slides as pictures (zip)', () => void exportAs('pngs'), 'image'),
      mi('Web page (one .html file)', () => void exportAs('html'), 'embed', 'Plays offline with animations'), h('hr'), mi('Find and replace…', () => findDialog(), 'text', 'Ctrl+F'), mi('Edit slide master', () => { setMaster(true); root.classList.add('mastering'); toast('Master: things you add here show behind every slide.'); }, 'wand'), mi('Connect two objects with an arrow', () => { if (!connectSelection()) toast('Select exactly two objects first (hold Shift)', 'err'); }, 'copy', 'Ctrl+Shift+L'), mi('Group', () => groupSelection(), 'copy', 'Ctrl+G'), mi('Ungroup', () => ungroupSelection(), 'copy', 'Ctrl+Shift+G'), mi('Copy format', () => { if (copyFormat()) toast('Format copied'); }, 'wand', 'Ctrl+Shift+C'), mi('Paste format', () => pasteFormat(), 'wand', 'Ctrl+Shift+V'),
      h('hr'), mi('Markdown outline', () => void exportAs('md'), 'note'), mi('Plain text', () => void exportAs('txt'), 'note'),
      h('hr'), mi('Make slides from an outline…', () => outlineDialog(), 'wand'), mi('Slide size and settings…', () => settingsDialog(), 'sliders'), mi('Keyboard shortcuts', () => shortcuts(), 'grid'), mi('Back to home', () => { void saveNow(); goHome(); }, 'home'));
    popover(anchor, m, { w: 300 });
  };
  const fileB = h('button.btn', { onclick: (e: Event) => fileMenu(e.currentTarget as HTMLElement) }, ic('menu', 16), h('span', 'File'));

  const bar = h('header.topbar', h('button.ib.logo', { title: 'Home', 'aria-label': 'Home', onclick: () => { void saveNow(); goHome(); } }, h('img', { src: '/logo.svg', alt: '', width: 28, height: 28 })), title, saved, undoB, redoB, h('span.sp'), presentB, presentMore, fileB, accountButton(), setTheme());
  const tools = h('div.toolbar',
    tb('text', 'Text', () => openLib('text', 'Text')), tb('shape', 'Shapes', () => openLib('shapes', 'Shapes')), tb('image', 'Picture', () => fileInput.click()), tb('magic', 'Art', () => openLib('art', 'Animated illustrations')), tb('sticker', 'Stickers', () => openLib('stickers', 'Stickers and emoji')),
    tb('chart', 'Chart', () => openLib('charts', 'Charts')), tb('table', 'Table', () => openLib('tables', 'Table')), tb('embed', 'Video / web', () => openLib('more', 'Pictures, video and web')),
    h('span.sp'), tb('fx', 'Animate', () => { insp.go('animate'); root.classList.add('show-insp'); }), tb('film', 'Transition', () => { insp.go('slide'); root.classList.add('show-insp'); }), tb('palette', 'Themes', () => { insp.go('theme'); root.classList.add('show-insp'); }), fileInput);

  // ---- slide list ---------------------------------------------------------------------
  const list = h('div.slist');
  const addB = h('button.btn.full.addslide', { onclick: (e: Event) => { const b = e.currentTarget as HTMLElement; const m = h('div.layoutpick', ...LAYOUTS.map((l) => h('button.mi', { onclick: () => { document.querySelectorAll('.pop').forEach((p) => p.remove()); addSlide(slideFromLayout(l.id, S.deck)); } }, h('span', l.name)))); popover(b, m, { w: 220 }); } }, ic('plus', 16), h('span', 'New slide'));
  let dragFrom = -1;
  const drawList = () => {
    list.replaceChildren();
    S.deck.slides.forEach((s, i) => {
      const th = thumb(s, S.deck, 150);
      const it = h('div.sitem' + (i === S.cur ? '.cur' : '') + (s.hide ? '.hid' : ''), { draggable: true, tabIndex: 0, role: 'button', 'aria-label': `Slide ${i + 1}`,
        onclick: () => goSlide(i), onkeydown: (e: KeyboardEvent) => { if (e.key === 'Enter') goSlide(i); },
        ondragstart: (e: DragEvent) => { dragFrom = i; e.dataTransfer?.setData('text/plain', String(i)); it.classList.add('drag'); }, ondragend: () => { it.classList.remove('drag'); document.querySelectorAll('.dropat').forEach((x) => x.classList.remove('dropat')); },
        ondragover: (e: DragEvent) => { if (dragFrom >= 0) { e.preventDefault(); it.classList.add('dropat'); } }, ondragleave: () => it.classList.remove('dropat'),
        ondrop: (e: DragEvent) => { e.preventDefault(); it.classList.remove('dropat'); if (dragFrom >= 0) { moveSlide(dragFrom, i); dragFrom = -1; } } },
        h('span.num', String(i + 1)), th,
        h('div.sact', h('button.ib', { title: 'Duplicate', 'aria-label': 'Duplicate slide', onclick: (e: Event) => { e.stopPropagation(); duplicateSlide(i); } }, ic('copy', 14)), h('button.ib', { title: 'Delete', 'aria-label': 'Delete slide', onclick: (e: Event) => { e.stopPropagation(); if (!deleteSlide(i)) toast('A deck needs at least one slide.'); } }, ic('trash', 14))));
      list.append(it);
    });
    list.querySelector('.cur')?.scrollIntoView({ block: 'nearest' });
  };
  slidesCol.append(addB, list);

  // ---- notes and status -------------------------------------------------------------------
  const notes = h('textarea.notes', { placeholder: 'Speaker notes for this slide. Only you see them, in the presenter notes.', 'aria-label': 'Speaker notes', rows: 3, oninput: () => { S.slide.notes = notes.value; commit('notes'); } });
  const zoomTxt = h('span.zoomtxt', 'Fit');
  const status = h('div.status', h('span', { id: 'cnt' }, ''), h('span.sp'),
    h('button.ib', { title: 'Comments for this slide', 'aria-label': 'Comments', onclick: () => commentsDialog() }, ic('note', 16), h('span.lbl', ' Comments')),
    h('button.ib', { title: 'Notes', 'aria-label': 'Toggle notes', onclick: () => notesBox.classList.toggle('closed') }, ic('note', 16), h('span.lbl', ' Notes')),
    h('button.ib', { title: 'Grid', 'aria-label': 'Toggle grid', onclick: () => { cv.grid = !cv.grid; cv.render(); } }, ic('grid', 16)),
    h('button.ib', { title: 'Zoom out', 'aria-label': 'Zoom out', onclick: () => cv.setZoom(cv.scale * 0.85) }, '−'), zoomTxt, h('button.ib', { title: 'Zoom in', 'aria-label': 'Zoom in', onclick: () => cv.setZoom(cv.scale * 1.18) }, '+'), h('button.ib.txt', { title: 'Fit to window', onclick: () => cv.setZoom('fit') }, 'Fit'),
    h('button.ib.mob', { title: 'Slides', 'aria-label': 'Slides', onclick: () => root.classList.toggle('show-slides') }, ic('layers', 16)), h('button.ib.mob', { title: 'Edit panel', 'aria-label': 'Edit panel', onclick: () => root.classList.toggle('show-insp') }, ic('sliders', 16)));
  const notesBox = h('div.notesbox.closed', notes);
  const stageHost = h('div.stagehost');
  center.append(stageHost, notesBox, status);
  main.append(slidesCol, center, inspHost); root.append(bar, tools, main, drawer);
  host.append(root);
  cv = new Canvas(stageHost); insp = new Inspector(inspHost, cv);
  cv.onTable = (e) => tableDialog(e);
  cv.onLink = () => undefined;

  const refreshUi = () => {
    if (!S.deck) return;
    if (document.activeElement !== title) title.value = S.deck.title;
    undoB.toggleAttribute('disabled', !canUndo()); redoB.toggleAttribute('disabled', !canRedo());
    const c = root.querySelector('#cnt'); if (c) c.textContent = `Slide ${S.cur + 1} of ${S.deck.slides.length}`;
    if (document.activeElement !== notes) notes.value = S.slide.notes;
    zoomTxt.textContent = Math.round(cv.scale * 100) + '%';
    document.documentElement.style.setProperty('--slide-bg', themeOf(S.deck).dark ? '#0b1020' : '#e9edf5');
  };
  let tt = 0;
  on('change', () => { refreshUi(); clearTimeout(tt); tt = window.setTimeout(drawList, 220); saved.textContent = 'Saving…'; });
  on('slide', () => { drawList(); refreshUi(); }); on('deck', () => { drawList(); refreshUi(); });
  on('saved', () => { saved.textContent = 'Saved on this device'; setTimeout(() => { if (saved.textContent === 'Saved on this device') saved.textContent = ''; }, 2500); });
  new ResizeObserver(() => { zoomTxt.textContent = Math.round(cv.scale * 100) + '%'; }).observe(stageHost);

  function present(from = 0, withNotes = false, loop = false) {
    cv.stopEdit(); drawer.hidden = true; saveNow().catch(() => undefined);
    const f = from; startShow(document.body, S.deck, { start: f, notes: withNotes, loop, onExit: () => { cv.render(); } });
  }

  // ---- dialogs ----------------------------------------------------------------------------------
  function newDeckDialog() {
    const grid = h('div.stgrid', ...TEMPLATES.slice(0, 24).map((t) => h('button.stc', { onclick: () => { close(); openDeck(deckFromTemplate(t)); baseline(); } }, h('b', t.name), h('small', t.cat + ' · ' + t.blurb))), h('button.stc', { onclick: () => { close(); const d = newDeck('Untitled deck', 'aurora'); d.slides.push(slideFromLayout('title', d)); openDeck(d); } }, h('b', 'Blank'), h('small', 'Start from a title slide')));
    const close = modal('New presentation', h('div', h('p.hint', 'Pick a start. Everything is editable, and the outline is just to save you typing.'), grid, h('button.btn.full', { onclick: () => { close(); outlineDialog(true); } }, ic('wand', 16), ' Make a deck from my own outline')), { wide: true });
  }
  function outlineDialog(newDeckMode = false) {
    const ta = h('textarea.outline', { rows: 12, placeholder: '# Title of my talk\n- one-line subtitle\n# First idea\n- A point\n- Another point\n# A quote\n> Something someone said\n# 40% 3.4x 120k\n# Thank you' }); ta.value = '# My talk\n- A short subtitle\n# The big idea\n- First point\n- Second point\n# Thank you\n- Questions?';
    const themeSel = h('select', ...['aurora', 'bubblegum', 'y2k', 'vapor', 'lofi', 'neon', 'matcha', 'mango', 'midnight', 'paper', 'cotton', 'ocean', 'ink'].map((t) => h('option', { value: t }, t)));
    themeSel.value = S.deck && !newDeckMode ? S.deck.theme : 'aurora';
    const go = h('button.btn.pri', { onclick: () => { const d = deckFromOutline(ta.value, themeSel.value, 'wide'); close(); if (newDeckMode || !S.deck) { openDeck(d); } else { d.slides.forEach((s) => S.deck.slides.push(s)); S.cur = S.deck.slides.length - d.slides.length; commit(); toast(`${d.slides.length} slides added.`); } } }, newDeckMode ? 'Make the deck' : 'Add these slides');
    const close = modal('Make slides from an outline', h('div', h('p.hint', 'A line starting with # begins a slide. Lines under it become points. Start a line with > for a quote. Three numbers make a big-numbers slide. Illustrations are picked to match your words.'), ta, h('div.row2', h('span', 'Look'), themeSel), h('div.dfoot', go)));
  }
  function settingsDialog() {
    const sel = h('select', ...Object.entries(SIZES).map(([k, v]) => h('option', { value: k, selected: v.w === S.deck.w && v.h === S.deck.h }, v.label)));
    modal('Slide size and settings', h('div', h('div.row2', h('span', 'Slide size'), sel), h('button.btn.pri', { onclick: () => { insp.go('slide'); const ev = new Event('change'); void ev; (insp as unknown as { resize: (k: string) => void }).resize(sel.value); } }, 'Apply size'), h('p.hint', 'Changing the size scales everything. Check each slide afterwards.')));
  }
  function tableDialog(e: import('./model').El) {
    const t = e.table!; const ta = h('textarea.outline', { rows: Math.min(14, t.rows.length + 2), spellcheck: false }); ta.value = t.rows.map((r) => r.join('\t')).join('\n');
    const close = modal('Edit table', h('div', h('p.hint', 'One row per line, columns separated by a tab (paste straight from a spreadsheet).'), ta, h('div.dfoot', h('button.btn.pri', { onclick: () => { const rows = ta.value.replace(/\r/g, '').split('\n').filter((r) => r.length).map((r) => r.split('\t')); const w = Math.max(...rows.map((r) => r.length)); t.rows = rows.map((r) => Array.from({ length: w }, (_, i) => r[i] ?? '')); e.h = Math.max(e.h, t.rows.length * 40); commit('table'); close(); } }, 'Update table'))));
  }
  function shortcuts() {
    const rows: [string, string][] = [['Ctrl + F', 'Find and replace'], ['Ctrl + Shift + L', 'Connect two selected objects'], ['Ctrl + G / Shift + G', 'Group / ungroup'], ['Ctrl + Shift + C / V', 'Copy / paste format'], ['Ctrl + Shift + > / <', 'Bigger / smaller text'], ['Ctrl + = / Shift + =', 'Subscript / superscript'], ['Ctrl + E / L / R / J', 'Centre, left, right, justify'], ['Ctrl + Shift + D', 'Duplicate slide'], ['Ctrl + Shift + Up / Down', 'Move slide'], ['Ctrl + P', 'Download as PDF'], ['Ctrl + Z / Y', 'Undo / redo'], ['Ctrl + C / X / V', 'Copy / cut / paste (pictures too)'], ['Ctrl + D', 'Duplicate'], ['Delete', 'Remove selected'], ['Arrow keys', 'Nudge (Shift = bigger steps)'], ['Enter', 'Edit text of selected'], ['Shift + click', 'Select several'], ['Alt while dragging', 'Switch snapping off'], ['Shift while resizing', 'Keep the shape'], ['Ctrl + B / I / U', 'Bold / italic / underline'], ['Ctrl + ] / [', 'Bring forward / send back'], ['Ctrl + M', 'New slide'], ['F5', 'Present from the start'], ['Shift + F5', 'Present from this slide'], ['Ctrl + S', 'Save a copy (.meeslide)'], ['Page Up / Down', 'Previous / next slide']];
    modal('Keyboard shortcuts', h('table.keys', ...rows.map(([k, d]) => h('tr', h('td', h('kbd', k)), h('td', d)))));
  }

  // ---- keyboard ---------------------------------------------------------------------------------------
  const doneB = h('button.btn.pri.mdone', { onclick: () => { setMaster(false); root.classList.remove('mastering'); } }, 'Done with master');
  root.append(doneB);
  function commentsDialog() {
    const list = h('div.cmts'); const inp = h('textarea', { placeholder: 'Write a comment for this slide', rows: 2, 'aria-label': 'New comment' });
    const draw = () => { list.replaceChildren(...(S.slide.cmts ?? []).map((c) => h('div.cmt', h('p', c.t), h('small', new Date(c.at).toLocaleString()), h('button.ib', { 'aria-label': 'Delete comment', onclick: () => { S.slide.cmts = (S.slide.cmts ?? []).filter((x) => x.id !== c.id); commit('cmt'); draw(); } }, '×'))), ...((S.slide.cmts ?? []).length ? [] : [h('p.hint', 'No comments yet. Comments stay in the file and are not shown when presenting.')])); };
    draw(); modal('Comments', h('div', list, inp, h('div.btns', h('button.btn.pri', { onclick: () => { const t = inp.value.trim(); if (!t) return; (S.slide.cmts ??= []).push({ id: uid('c'), t, at: Date.now() }); inp.value = ''; commit('cmt'); draw(); } }, 'Add comment'))));
  }
  function findDialog() {
    const f = h('input', { placeholder: 'Find', 'aria-label': 'Find' }), r = h('input', { placeholder: 'Replace with', 'aria-label': 'Replace with' }), mc = h('input', { type: 'checkbox' });
    const out = h('p.hint', 'Type to count matches.');
    f.addEventListener('input', () => { const n = findInDeck(f.value, undefined, mc.checked); out.textContent = f.value ? `${n} match${n === 1 ? '' : 'es'} in this deck` : 'Type to count matches.'; });
    const close = modal('Find and replace', h('div.fr', f, r, h('label.chk', mc, 'Match case'), out, h('div.btns', h('button.btn.pri', { onclick: () => { const n = findInDeck(f.value, r.value, mc.checked); out.textContent = `Replaced ${n}`; cv.render(); drawList(); } }, 'Replace all'), h('button.btn', { onclick: () => close() }, 'Close'))));
    setTimeout(() => f.focus(), 30);
  }
  document.addEventListener('keydown', (e) => {
    if (root.hidden || document.querySelector('.show,.mback')) return;
    const t = e.target as HTMLElement; const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && k === 's') { e.preventDefault(); void saveDeckFile(); return; }
    if (e.key === 'F5') { e.preventDefault(); present(e.shiftKey ? S.cur : 0); return; }
    if (mod && k === 'l' && e.shiftKey && !t.isContentEditable) { e.preventDefault(); connectSelection(); return; }
    if (mod && k === 'f' && !e.shiftKey) { e.preventDefault(); findDialog(); return; }
    if (mod && k === 'p') { e.preventDefault(); void exportAs('pdf'); return; }
    if (mod && e.shiftKey && (e.key === '>' || e.key === '.')) { e.preventDefault(); insp.setSize((Number(S.els()[0]?.size) || 32) + 4); return; }
    if (mod && e.shiftKey && (e.key === '<' || e.key === ',')) { e.preventDefault(); insp.setSize((Number(S.els()[0]?.size) || 32) - 4); return; }
    if (mod && (e.key === '=' || e.key === '+')) { e.preventDefault(); insp.script(e.shiftKey || e.key === '+' ? 'sup' : 'sub'); return; }
    if (mod && !e.shiftKey && ['e', 'l', 'r', 'j'].includes(k) && (t.isContentEditable || S.sel.length)) { e.preventDefault(); const a = { e: 'c', l: 'l', r: 'r', j: 'j' }[k] as 'c'; if (cv.editing) cv.exec({ c: 'justifyCenter', l: 'justifyLeft', r: 'justifyRight', j: 'justifyFull' }[a]); else setParaProps({ al: a }); return; }
    if (typing) { if (t.isContentEditable && mod && ['b', 'i', 'u'].includes(k)) return; if (mod && k === 'z' && !t.isContentEditable) { /* let inputs undo themselves */ } return; }
    if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
    else if (mod && k === 'y') { e.preventDefault(); redo(); }
    else if (mod && k === 'c') { if (S.sel.length) { copySelection(); } }
    else if (mod && k === 'x') { if (S.sel.length) { e.preventDefault(); cutSelection(); } }
    else if (mod && k === 'v') { /* paste event handles pictures and text */ }
    else if (mod && k === 'd') { e.preventDefault(); duplicateSelection(); }
    else if (mod && k === 'a') { e.preventDefault(); select(S.slide.els.filter((x) => !x.hide).map((x) => x.id)); }
    else if (mod && k === 'g') { e.preventDefault(); if (e.shiftKey) ungroupSelection(); else groupSelection(); }
    else if (mod && e.shiftKey && k === 'c') { e.preventDefault(); if (copyFormat()) toast('Format copied. Select something and press Ctrl+Shift+V.'); }
    else if (mod && e.shiftKey && k === 'v') { e.preventDefault(); pasteFormat(); }
    else if (mod && e.shiftKey && k === 'd') { e.preventDefault(); duplicateSlide(); }
    else if (mod && e.shiftKey && e.key === 'ArrowUp') { e.preventDefault(); moveSlide(S.cur, S.cur - 1); goSlide(S.cur - 1); }
    else if (mod && e.shiftKey && e.key === 'ArrowDown') { e.preventDefault(); moveSlide(S.cur, S.cur + 1); goSlide(S.cur + 1); }
    else if (mod && k === 'm') { e.preventDefault(); addSlide(newSlide({ ...slideFromLayout('content', S.deck) })); }
    else if (mod && ['b', 'i', 'u'].includes(k)) { e.preventDefault(); toggleRun(k as 'b'); }
    else if (mod && e.key === ']') { e.preventDefault(); reorder(e.shiftKey ? 'front' : 'forward'); } else if (mod && e.key === '[') { e.preventDefault(); reorder(e.shiftKey ? 'back' : 'backward'); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { if (S.sel.length) { e.preventDefault(); deleteSelection(); } else if (t.closest('.slist')) deleteSlide(); }
    else if (e.key === 'Escape') { select([]); drawer.hidden = true; }
    else if (e.key === 'Enter' && S.sel.length === 1) { e.preventDefault(); cv.startEdit(S.sel[0]!); }
    else if (e.key.startsWith('Arrow') && S.sel.length) { e.preventDefault(); const st = e.shiftKey ? 20 : 2; S.els().forEach((x) => { if (x.lock) return; if (e.key === 'ArrowLeft') x.x -= st; else if (e.key === 'ArrowRight') x.x += st; else if (e.key === 'ArrowUp') x.y -= st; else x.y += st; }); commit('nudge'); }
    else if (e.key === 'PageDown' || (e.key === 'ArrowDown' && !S.sel.length)) { e.preventDefault(); goSlide(S.cur + 1); } else if (e.key === 'PageUp' || (e.key === 'ArrowUp' && !S.sel.length)) { e.preventDefault(); goSlide(S.cur - 1); }
    else if (!mod && S.sel.length === 1 && e.key.length === 1 && /[\w]/.test(e.key) && S.els()[0]!.k === 'text' && !S.els()[0]!.lock) { cv.startEdit(S.sel[0]!, true); }
  });
  document.addEventListener('paste', async (e) => {
    if (root.hidden || cv.editing) return; const t = e.target as HTMLElement; if (/^(INPUT|TEXTAREA)$/.test(t.tagName)) return;
    const files = [...(e.clipboardData?.files ?? [])].filter((f) => f.type.startsWith('image/'));
    if (files.length) { e.preventDefault(); for (const f of files) await addImageFile(f); return; }
    if (S.clip.length) { e.preventDefault(); pasteClip(); return; }
    const txt = e.clipboardData?.getData('text/plain')?.trim(); if (txt) { e.preventDefault(); addText(txt.slice(0, 2000), { w: 640, h: Math.min(500, 60 + txt.split('\n').length * 50) }); }
  });
  document.addEventListener('pointerdown', (e) => { if (!drawer.hidden && !(e.target as HTMLElement).closest('.drawer,.toolbar,.pop')) { drawer.hidden = true; } }, true);
  void addHeading;

  return {
    root,
    show() { root.hidden = false; requestAnimationFrame(() => { cv.fit(); cv.render(); drawList(); refreshUi(); }); },
    hide() { root.hidden = true; },
    present,
  };
}
