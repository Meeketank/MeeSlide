// The editor screen: top bar, slide list, stage, notes, inspector and keyboard shortcuts.
import { h, ic, toast } from './dom';
import { S, addSlide, baseline, canUndo, canRedo, commit, deleteSlide, dupSlideData, duplicateSlide, goSlide, moveSlide, on, openDeck, redo, saveNow, select, setMaster, undo } from './store';
import { Canvas } from './canvas';
import { Inspector } from './inspector';
import { connectSelection, setParaProps, groupSelection, ungroupSelection, copyFormat, pasteFormat, findInDeck, applyLayout, addImageFile, addText, cutSelection, copySelection, deleteSelection, duplicateSelection, pasteClip, reorder, setProps, toggleRun } from './actions';
import { slideFromLayout, deckFromOutline } from './layouts';
import { TEMPLATES, deckFromTemplate } from './templates';
import { THEMES } from './themes';
import { newSlide, newDeck, uid, type El, type Slide } from './model';
import { thumb } from './render';
import { startShow, type ShowOpts } from './show';
import { openSpeaker } from './speaker';
import { versionsDialog, watchVersions } from './versions';
import { meeAppName, refreshLinked, sourceUrl } from './meelink';
import { closePops, modal, popAt, popover } from './ui';
import { menu, menuBox, type Item } from './ribbonkit';
import { elementPng } from './io/raster';
import { icon } from './icons';
import { createQuickBar, swapPicture } from './quickbar';
import { openElements } from './elements';
import { linkDialog } from './review';
import { openMenu, rightClick, textItems } from './rightclick';
import { accountButton } from './account/ui';
import { alignItems, arrangeItems, createRibbon, handoutItems, paste as pasteAny, sectionDialog } from './ribbon';
import { layoutGallery } from './layoutpick';
import { cloudState, onCloud } from './sync';
import { chartEditor, chartGallery } from './chartui';
import { busy, download, saveDeckFile, saveDialog, openAnyFile, exportAs, saveToDriveUi, openFromDriveUi, importDialog, shareUi } from './files';
import { themeOf } from './themes';

export interface EditorApi { show: () => void; hide: () => void; root: HTMLElement; present: (from?: number) => void }

export function createEditor(host: HTMLElement, goHome: () => void, setTheme: () => HTMLElement): EditorApi {
  const root = h('div.app.editor', { hidden: true });
  const title = h('input.title', { 'aria-label': 'Presentation title', maxLength: 120, onchange: () => { S.deck.title = title.value.trim() || 'Untitled deck'; commit('title'); } });
  const undoB = h('button.ib', { title: 'Undo (Ctrl+Z)', 'aria-label': 'Undo', onclick: () => undo() }, ic('undo')), redoB = h('button.ib', { title: 'Redo (Ctrl+Y)', 'aria-label': 'Redo', onclick: () => redo() }, ic('redo'));
  const savedTxt = h('span', 'Save'), saved = h('button.savedtag', { onclick: () => saveDialog(), title: 'Save (Ctrl+S)' }, ic('cloud', 17), savedTxt);
  const sayCloud = (local?: string) => { const c = cloudState(), t = c === 'saved' ? 'Saved to Drive' : c === 'saving' ? 'Saving to Drive' : c === 'allow' ? 'Allow Google Drive' : c === 'retry' ? 'Drive is offline' : local ?? 'Save'; savedTxt.textContent = t; saved.dataset.c = c; saved.setAttribute('aria-label', t === 'Save' ? 'Save' : `Save. ${t}`); };
  onCloud(sayCloud);
  const main = h('div.main'), slidesCol = h('div.slides'), center = h('div.center'), inspHost = h('div.insphost');
  let cv!: Canvas, insp!: Inspector;

  // ---- toolbar -----------------------------------------------------------------------
  const fileInput = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: async (ev: Event) => { for (const f of (ev.target as HTMLInputElement).files ?? []) { try { await addImageFile(f); } catch (e) { toast((e as Error).message, 'err'); } } (ev.target as HTMLInputElement).value = ''; } });
  const presentB = h('button.btn.pri.present', { onclick: () => present(0), title: 'Present from the first slide (F5)', 'aria-label': 'Present' }, ic('play', 15), h('span', 'Present'));
  const presentMore = h('button.btn.pri.presentmore', { 'aria-label': 'More ways to present', 'aria-haspopup': 'menu', onclick: () => menu(presentMore, [{ icon: 'fromstart', label: 'From the start', sub: 'F5', f: () => present(0) }, { icon: 'fromhere', label: 'From this slide', sub: 'Shift+F5', f: () => present(S.cur) }, { icon: 'speaker', label: 'Speaker view in its own window', f: () => speakerView(S.cur) }, { icon: 'presenter', label: 'With notes on the slides', f: () => present(S.cur, true) }, { icon: 'loop', label: 'On a loop', f: () => present(0, false, true) }]) }, icon('chev', 11));
  const master = () => { setMaster(true); root.classList.add('mastering'); toast('Slide master: things you add here show behind every slide.'); };
  const fileMenu = (b: HTMLElement) => menu(b, [
    { icon: 'plus', label: 'New presentation…', f: () => newDeckDialog() }, { icon: 'file', label: 'Open file…', sub: '.meeslide, .pptx, .pdf', f: () => void openAnyFile() }, { icon: 'cloud', label: 'Open from Google Drive…', f: () => void openFromDriveUi() }, { icon: 'upload', label: 'Import into this deck…', f: () => importDialog() },
    'Save', { icon: 'check', label: 'Save…', sub: 'Ctrl+S', f: () => saveDialog() }, { icon: 'cloud', label: 'Save to Google Drive', f: () => void saveToDriveUi() }, { icon: 'download', label: 'Save a copy on this device', f: () => void saveDeckFile() }, { icon: 'share', label: 'Share…', f: () => void shareUi() }, { icon: 'history', label: 'Earlier versions…', f: () => void versionsDialog() },
    'Download as', { icon: 'pptx', label: 'PowerPoint (.pptx)', f: () => void exportAs('pptx') }, { icon: 'pdf', label: 'PDF', sub: 'Ctrl+P', f: () => void exportAs('pdf') }, { icon: 'film', label: 'Video…', f: () => void exportAs('video') }, { icon: 'webpage', label: 'Web page (.html)', f: () => void exportAs('html') }, { icon: 'picture', label: 'This slide as a picture', f: () => void exportAs('png') }, { icon: 'sorter', label: 'All slides as pictures', f: () => void exportAs('pngs') }, { icon: 'notes', label: 'Markdown outline', f: () => void exportAs('md') }, { icon: 'case', label: 'Plain text', f: () => void exportAs('txt') },
    'Print', { icon: 'print', label: 'Handouts and notes pages…', f: () => popover(b, menuBox(handoutItems()), { w: 'auto' }) },
    '-', { icon: 'home', label: 'Back to the start page', f: () => { void saveNow(); goHome(); } }]);

  const bar = h('header.topbar', h('button.ib.logo', { title: 'Start page', 'aria-label': 'Start page', onclick: () => { void saveNow(); goHome(); } }, h('img', { src: '/logo.svg', alt: '', width: 26, height: 26 })), title, undoB, redoB, saved, h('span.sp'), accountButton(), setTheme());
  const slidesOn = () => !root.classList.contains('no-slides'), paneOn = () => (innerWidth > 900 ? !root.classList.contains('no-pane') : root.classList.contains('show-insp'));
  const remember = () => localStorage.setItem('meeslide.panes', JSON.stringify({ s: !slidesOn(), p: root.classList.contains('no-pane') }));
  const toggleSlides = () => { root.classList.toggle(innerWidth > 900 ? 'no-slides' : 'show-slides'); remember(); ribbon.sync(); };
  const togglePane = () => { root.classList.toggle(innerWidth > 900 ? 'no-pane' : 'show-insp'); remember(); ribbon.sync(); };
  { const p = JSON.parse(localStorage.getItem('meeslide.panes') ?? 'null') as { s: boolean; p: boolean } | null; root.classList.toggle('no-slides', !!p?.s); root.classList.toggle('no-pane', p ? p.p : innerWidth < 1360); }
  const sorterOn = () => root.classList.contains('sorter');
  const toggleSorter = () => { cv.stopEdit(); root.classList.toggle('sorter'); drawList(); ribbon.sync(); };
  const toggleNotes = () => { notesBox.classList.toggle('closed'); ribbon.sync(); };
  const ribbon = createRibbon({ pickPicture: () => fileInput.click(), insp: () => insp, cv: () => cv, present: (f, n, l) => present(f, n, l), show: (f, o) => { show(f, o); }, speaker: speakerView, find: () => findDialog(), comments: () => commentsDialog(), master, outline: () => outlineDialog(), shortcuts: () => shortcuts(), fileMenu,
    showPane: (t) => { insp.go(t); root.classList.remove('no-pane'); root.classList.add('show-insp'); remember(); ribbon.sync(); },
    view: { notes: { on: () => !notesBox.classList.contains('closed'), toggle: toggleNotes }, pane: { on: paneOn, toggle: togglePane }, slides: { on: () => (innerWidth > 900 ? slidesOn() : root.classList.contains('show-slides')), toggle: toggleSlides }, sorter: { on: sorterOn, toggle: toggleSorter } } },
  [h('button.btn.cmtb', { onclick: () => commentsDialog(), title: 'Comments on this slide' }, icon('comments', 16), h('span', 'Comments')), h('button.btn.shareb', { onclick: () => void shareUi(), title: 'Invite people' }, icon('share', 15), h('span', 'Share')), h('div.presentgrp', presentB, presentMore)]);
  ribbon.root.append(fileInput);

  // ---- slide list ---------------------------------------------------------------------
  const list = h('div.slist', { 'aria-label': 'Slides' });
  const addB = h('button.addslide', { title: 'New slide (Ctrl+M)', onclick: () => popover(addB, layoutGallery((id) => addSlide(slideFromLayout(id, S.deck), S.deck.slides.length)), { w: 'auto' }) }, ic('plus', 16), h('span', 'New slide'));
  const folded = new Set<string>(); // ids of the slides whose section is folded away
  let dragFrom = -1;
  let slideClip: Slide | null = null;
  const pasteSlide = (at: number) => { if (slideClip) addSlide(dupSlideData(slideClip), at); };
  const slideMenu = (i: number, x: number, y: number) => { goSlide(i); const s = S.deck.slides[i]!; popAt(x, y, menuBox([
    { icon: 'cut', label: 'Cut slide', off: S.deck.slides.length < 2, f: () => { slideClip = structuredClone(s); deleteSlide(i); } }, { icon: 'copy', label: 'Copy slide', f: () => { slideClip = structuredClone(s); } }, { icon: 'paste', label: 'Paste slide after this', off: !slideClip, f: () => pasteSlide(i + 1) },
    '-', { icon: 'newslide', label: 'New slide after this', sub: 'Ctrl+M', f: () => addSlide(slideFromLayout('content', S.deck), i + 1) }, { icon: 'copy', label: 'Duplicate', sub: 'Ctrl+Shift+D', f: () => duplicateSlide(i) }, { icon: 'trash', label: 'Delete', sub: 'Del', off: S.deck.slides.length < 2, f: () => deleteSlide(i) },
    '-', { icon: 'earlier', label: 'Move up', off: i === 0, f: () => moveSlide(i, i - 1) }, { icon: 'later', label: 'Move down', off: i === S.deck.slides.length - 1, f: () => moveSlide(i, i + 1) },
    '-', { icon: 'section', label: s.sec ? 'Rename section…' : 'Add section here…', f: () => sectionDialog(i) }, { icon: 'newslide', label: 'Layout…', f: () => { popAt(x, y, layoutGallery((lid) => applyLayout(lid))); } }, { icon: 'hideslide', label: s.hide ? 'Show while presenting' : 'Hide while presenting', f: () => { s.hide = !s.hide || undefined; commit(); } }, { icon: 'fromhere', label: 'Present from here', f: () => present(i) }])); };
  const drawList = () => {
    const wide = sorterOn(), w = wide ? Math.round(sorterW) : innerWidth > 900 ? 172 : 104, items: HTMLElement[] = []; let hidden = false, count = 0;
    S.deck.slides.forEach((s, i) => {
      if (s.sec) {
        hidden = folded.has(s.id); count = 1; for (let j = i + 1; j < S.deck.slides.length && !S.deck.slides[j]!.sec; j++) count++;
        items.push(h('div.ssec', { oncontextmenu: (e: MouseEvent) => openMenu(e, [{ icon: 'section', label: 'Rename section…', f: () => sectionDialog(i) }, { icon: 'normal', label: hidden ? 'Unfold' : 'Fold', on: false, f: () => { if (!folded.delete(s.id)) folded.add(s.id); drawList(); } }, { label: 'Fold all', f: () => { S.deck.slides.forEach((q) => { if (q.sec) folded.add(q.id); }); drawList(); } }, { label: 'Unfold all', f: () => { folded.clear(); drawList(); } }, '-', { icon: 'trash', label: 'Remove section, keep slides', f: () => { delete s.sec; folded.delete(s.id); commit(); } }]) }, h('button', { type: 'button', 'aria-expanded': String(!hidden), title: hidden ? 'Unfold' : 'Fold', onclick: () => { if (!folded.delete(s.id)) folded.add(s.id); drawList(); }, ondblclick: () => sectionDialog(i) }, icon('chev', 11), h('b', s.sec), h('small', String(count)))));
      }
      if (hidden) return;
      const it = h('div.sitem' + (i === S.cur ? '.cur' : '') + (s.hide ? '.hid' : ''), { draggable: !matchMedia('(pointer: coarse)').matches, tabIndex: 0, role: 'button', 'aria-label': `Slide ${i + 1}${s.hide ? ', hidden' : ''}`, 'aria-current': i === S.cur ? 'true' : undefined,
        onclick: () => goSlide(i), ondblclick: () => { if (sorterOn()) toggleSorter(); }, onkeydown: (e: KeyboardEvent) => { if (e.key === 'Enter') { goSlide(i); if (sorterOn()) toggleSorter(); } },
        oncontextmenu: (e: MouseEvent) => { e.preventDefault(); slideMenu(i, e.clientX, e.clientY); },
        ondragstart: (e: DragEvent) => { dragFrom = i; e.dataTransfer?.setData('text/plain', String(i)); it.classList.add('drag'); }, ondragend: () => { dragFrom = -1; it.classList.remove('drag'); document.querySelectorAll('.dropat').forEach((x) => x.classList.remove('dropat')); },
        ondragover: (e: DragEvent) => { if (dragFrom >= 0) { e.preventDefault(); it.classList.add('dropat'); } }, ondragleave: () => it.classList.remove('dropat'),
        ondrop: (e: DragEvent) => { e.preventDefault(); it.classList.remove('dropat'); if (dragFrom >= 0) { moveSlide(dragFrom, i); dragFrom = -1; } } },
        h('div.sno', h('span', String(i + 1)), s.anims.length || s.tr.fx !== 'none' ? h('i', { title: s.anims.length ? 'Has animations' : 'Has a transition' }, icon('sticker', 11)) : null, s.cmts?.length ? h('i', { title: 'Has comments' }, icon('comments', 11)) : null), thumb(s, S.deck, w));
      items.push(it);
    });
    list.replaceChildren(...items, addB); list.querySelector('.cur')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  slidesCol.append(list);

  // ---- notes and status -------------------------------------------------------------------
  const notes = h('textarea.notes', { placeholder: 'Speaker notes for this slide. Only you see them, in the presenter notes.', 'aria-label': 'Speaker notes', rows: 3, oninput: () => { S.slide.notes = notes.value; commit('notes'); } });
  const zoomTxt = h('button.zoomtxt', { title: 'Zoom', 'aria-label': 'Zoom level', onclick: () => menu(zoomTxt, [{ label: 'Fit to window', on: cv.zoom === 'fit', f: () => cv.setZoom('fit') }, '-', ...[2, 1.5, 1, 0.75, 0.5, 0.25].map((z) => ({ label: z * 100 + '%', on: cv.zoom === z, f: () => cv.setZoom(z) }))]) }, 'Fit');
  const zoomIn = h('input', { type: 'range', min: 15, max: 400, 'aria-label': 'Zoom', oninput: () => cv.setZoom(Number(zoomIn.value) / 100) });
  const sb = (i: string, label: string, f: () => void, cls = '') => h('button.ib' + cls, { title: label, 'aria-label': label, onclick: f }, icon(i, 17));
  const status = h('div.status', h('span', { id: 'cnt' }, ''), h('span.sp'),
    h('button.ib.txt', { title: 'Speaker notes', 'aria-label': 'Toggle notes', onclick: toggleNotes }, icon('notes', 16), h('span.lbl', 'Notes')),
    h('span.sdiv'), sb('normal', 'Normal view', () => { if (sorterOn()) toggleSorter(); }), sb('sorter', 'Slide sorter', toggleSorter), sb('fromhere', 'Present from this slide', () => present(S.cur)), h('span.sdiv'),
    sb('slidespane', 'Slides', toggleSlides, '.mob'), sb('pane', 'Edit panel', togglePane),
    h('div.zoomer', h('button.ib', { title: 'Zoom out', 'aria-label': 'Zoom out', onclick: () => cv.setZoom(cv.scale * 0.85) }, '−'), zoomIn, h('button.ib', { title: 'Zoom in', 'aria-label': 'Zoom in', onclick: () => cv.setZoom(cv.scale * 1.18) }, '+')), zoomTxt, sb('fit', 'Fit to window', () => cv.setZoom('fit')));
  const notesBox = h('div.notesbox.closed', notes);
  const stageHost = h('div.stagehost');
  center.append(stageHost, notesBox);
  main.append(slidesCol, center, inspHost); root.append(bar, ribbon.root, main, status);
  host.append(root);
  watchVersions();
  cv = new Canvas(stageHost); insp = new Inspector(inspHost, cv);
  cv.onTable = (e) => tableDialog(e); cv.onChart = (e) => chartEditor(e);
  cv.onLink = () => undefined;
  // right-click on the slide
  const openPane = (t: Parameters<Inspector['go']>[0]) => { insp.go(t); root.classList.remove('no-pane'); root.classList.add('show-insp'); ribbon.sync(); };
  const savePicture = (el: El) => busy('Making the picture…', async () => { const p = await elementPng(el, S.deck, 2, 0); download(new Blob([p.data as BlobPart], { type: 'image/png' }), (el.name || 'picture').replace(/[^\w\- ]+/g, '') + '.png'); });
  cv.wrap.addEventListener('contextmenu', (e) => {
    const t = e.target as HTMLElement, x = e.clientX, y = e.clientY;
    if (cv.editing?.node.contains(t)) {
      if (e.shiftKey || (e as PointerEvent).pointerType === 'touch') return; // see rightclick.ts
      const st = (icon: string, label: string, sub: string, cmd: string) => ({ icon, label, sub, on: document.queryCommandState(cmd), f: () => { cv.exec(cmd); } });
      openMenu(e, [...textItems(cv.editing.node), '-', st('bold', 'Bold', 'Ctrl+B', 'bold'), st('italic', 'Italic', 'Ctrl+I', 'italic'), st('underline', 'Underline', 'Ctrl+U', 'underline'), '-', { icon: 'link', label: 'Link…', f: () => { cv.stopEdit(); linkDialog(); } }, { icon: 'options', label: 'Format text…', f: () => openPane('design') }]);
      return;
    }
    e.preventDefault(); if (cv.editing) cv.stopEdit();
    const node = (t.isConnected ? t : document.elementFromPoint(x, y) ?? t).closest<HTMLElement>('.sl-els:not(.sl-master) > .el'), id = node?.dataset.id;
    if (id && !S.sel.includes(id)) select([id]); else if (!id) select([]);
    slideContext(x, y);
  });
  function slideContext(x: number, y: number) {
    const el = S.els()[0], one = S.sel.length === 1, sub = (items: Item[]) => () => { popAt(x, y, menuBox(items)); };
    const own: Item[] = !el || !one ? [] : [
      ...((el.k === 'text' || el.k === 'shape') && !el.lock ? [{ icon: 'textbox', label: 'Edit text', sub: 'Enter', f: () => cv.startEdit(el.id) }] : []),
      ...(el.k === 'table' ? [{ icon: 'table', label: 'Edit cells…', f: () => tableDialog(el) }] : []), ...(el.k === 'chart' ? [{ icon: 'chart', label: 'Edit the chart…', f: () => chartEditor(el) }, { icon: 'chart', label: 'Other chart designs…', f: () => chartGallery(el) }] : []),
      ...(el.k === 'image' ? [{ icon: 'picture', label: 'Replace picture…', f: swapPicture }, { icon: 'art', label: 'Swap from Elements…', f: () => openElements({ swap: true }) }] : []),
      ...(el.k === 'image' && el.mee ? [{ icon: 'link', label: `Edit in ${meeAppName(el.mee.app)}`, f: () => { window.open(sourceUrl(el.mee!.app, el.mee!.src), '_blank', 'noopener'); toast('Opened. Save there and this picture updates when you come back.'); } }, { icon: 'cloud', label: `Update from ${meeAppName(el.mee.app)}`, f: () => void refreshLinked(el) }] : []),
      ...(el.k !== 'media' && el.k !== 'embed' ? [{ icon: 'picture', label: 'Save as picture', f: () => void savePicture(el) }] : []),
    ];
    popAt(x, y, menuBox(el ? [
      { icon: 'cut', label: 'Cut', sub: 'Ctrl+X', f: cutSelection }, { icon: 'copy', label: 'Copy', sub: 'Ctrl+C', f: copySelection }, { icon: 'paste', label: 'Paste', sub: 'Ctrl+V', f: () => void pasteAny() }, { icon: 'copy', label: 'Duplicate', sub: 'Ctrl+D', f: duplicateSelection }, { icon: 'trash', label: 'Delete', sub: 'Del', f: deleteSelection },
      '-', { icon: 'painter', label: 'Copy format', sub: 'Ctrl+Shift+C', f: () => { if (copyFormat()) toast('Format copied.'); } }, { icon: 'painter', label: 'Paste format', sub: 'Ctrl+Shift+V', f: () => { pasteFormat(); } },
      ...(own.length ? ['-' as const, ...own] : []), '-', { icon: 'front', label: 'Order and group…', f: sub(arrangeItems()) }, { icon: 'oleft', label: 'Line up…', f: sub(alignItems()) }, { icon: 'lock', label: el.lock ? 'Unlock' : 'Lock', f: () => setProps({ lock: !el.lock }) },
      '-', { icon: 'link', label: 'Link…', f: linkDialog }, { icon: 'sticker', label: 'Animate…', f: () => openPane('animate') }, { icon: 'options', label: 'Format…', f: () => openPane('design') },
    ] : [{ icon: 'paste', label: 'Paste', sub: 'Ctrl+V', f: () => void pasteAny() }, { icon: 'select', label: 'Select all', sub: 'Ctrl+A', off: !S.slide.els.length, f: () => select(S.slide.els.filter((o) => !o.hide).map((o) => o.id)) },
      '-', { icon: 'textbox', label: 'Add a text box', f: () => { addText(); } }, { icon: 'picture', label: 'Add a picture…', f: () => fileInput.click() }, { icon: 'art', label: 'Add from Elements…', f: () => openElements() }, { icon: 'comment', label: 'Comment…', f: () => commentsDialog() },
      '-', { icon: 'newslide', label: 'Layout…', f: () => { popAt(x, y, layoutGallery((lid) => applyLayout(lid))); } }, { icon: 'background', label: 'Format background…', f: () => openPane('slide') }, { icon: 'grid', label: 'Gridlines', on: cv.grid, f: () => { cv.grid = !cv.grid; cv.render(); ribbon.sync(); } },
      '-', { icon: 'fit', label: 'Fit to window', on: cv.zoom === 'fit', f: () => cv.setZoom('fit') }, { icon: 'fromhere', label: 'Present from here', sub: 'Shift+F5', f: () => present(S.cur) }]));
  }
  createQuickBar(main, stageHost, cv, { animate: () => openPane('animate'), format: () => openPane('design'), table: (e) => tableDialog(e), menuAt: (x, y) => { const n = cv.nodeOf(S.sel[0]!); if (n) slideContext(x, y); } });
  // right-click anywhere else in the editor
  const newAt = (at: number) => addSlide(slideFromLayout('content', S.deck), at);
  const toggles = (): Item[] => ['Show', { icon: 'normal', label: 'Ribbon', on: !ribbon.folded(), f: ribbon.fold }, { icon: 'slidespane', label: 'Slides', on: innerWidth > 900 ? slidesOn() : root.classList.contains('show-slides'), f: toggleSlides }, { icon: 'pane', label: 'Edit panel', on: paneOn(), f: togglePane }, { icon: 'notes', label: 'Notes', on: !notesBox.classList.contains('closed'), f: toggleNotes }];
  rightClick((t) => {
    if (root.hidden) return null;
    if (t.closest('.slides')) return [{ icon: 'newslide', label: 'New slide', sub: 'Ctrl+M', f: () => newAt(S.deck.slides.length) }, { icon: 'paste', label: 'Paste slide', off: !slideClip, f: () => pasteSlide(S.deck.slides.length) }, '-', { icon: 'sorter', label: 'Slide sorter', on: sorterOn(), f: toggleSorter }, { icon: 'section', label: 'Add section here…', f: () => sectionDialog(S.cur) }];
    if (t.closest('.status')) return ['Zoom', { icon: 'fit', label: 'Fit to window', on: cv.zoom === 'fit', f: () => cv.setZoom('fit') }, ...[2, 1, 0.5].map((z) => ({ label: z * 100 + '%', on: cv.zoom === z, f: () => cv.setZoom(z) })), ...toggles()];
    return [{ icon: 'undo', label: 'Undo', sub: 'Ctrl+Z', off: !canUndo(), f: () => { undo(); } }, { icon: 'redo', label: 'Redo', sub: 'Ctrl+Y', off: !canRedo(), f: () => { redo(); } }, ...toggles(), '-', { icon: 'find', label: 'Find and replace…', sub: 'Ctrl+F', f: findDialog }, { icon: 'keyboard', label: 'Keyboard shortcuts…', f: shortcuts }];
  });

  // ---- zoom with two fingers on a touchpad, or Ctrl and the wheel: the slide, never the page --------------
  let sorterW = 216, sorterT = 0;
  const zoomBy = (k: number, x: number, y: number) => {
    if (document.querySelector('.show,.mback')) return;
    if (sorterOn()) { sorterW = Math.max(110, Math.min(480, sorterW * k)); cancelAnimationFrame(sorterT); sorterT = requestAnimationFrame(() => { const top = list.scrollTop; drawList(); list.scrollTop = top; }); return; }
    const r = cv.wrap.getBoundingClientRect(), inside = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    cv.zoomAt(cv.scale * k, inside ? x : (r.left + r.right) / 2, inside ? y : (r.top + r.bottom) / 2);
  };
  document.addEventListener('wheel', (e) => {
    if (root.hidden || !(e.ctrlKey || e.metaKey)) return; e.preventDefault();
    const d = e.deltaY * (e.deltaMode ? 33 : 1); zoomBy(Math.exp(-Math.max(-12, Math.min(12, d)) / 100), e.clientX, e.clientY);
  }, { passive: false });
  // Safari sends its own events for a pinch. On an iPhone the canvas follows the fingers itself, and a pinch outside the slide area zooms the page.
  let gs = 1; type Gesture = UIEvent & { scale: number; clientX: number; clientY: number };
  const mine = (e: Event) => !root.hidden && (navigator.maxTouchPoints < 1 || cv.wrap.contains(e.target as Node));
  document.addEventListener('gesturestart', (e) => { if (!mine(e)) return; e.preventDefault(); gs = 1; });
  document.addEventListener('gesturechange', (e) => { if (!mine(e)) return; e.preventDefault(); const g = e as Gesture; if (navigator.maxTouchPoints < 1) zoomBy(g.scale / gs, g.clientX, g.clientY); gs = g.scale; });

  const showZoom = () => { const z = Math.round(cv.scale * 100); zoomTxt.textContent = z + '%'; zoomIn.value = String(z); };
  const refreshUi = () => {
    if (!S.deck) return;
    if (document.activeElement !== title) title.value = S.deck.title;
    undoB.toggleAttribute('disabled', !canUndo()); redoB.toggleAttribute('disabled', !canRedo());
    const c = root.querySelector('#cnt'); if (c) c.textContent = `Slide ${S.cur + 1} of ${S.deck.slides.length}`;
    if (document.activeElement !== notes) notes.value = S.slide.notes;
    showZoom();
    document.documentElement.style.setProperty('--slide-bg', themeOf(S.deck).dark ? '#0b1020' : '#e9edf5');
  };
  let tt = 0;
  on('change', () => { refreshUi(); clearTimeout(tt); tt = window.setTimeout(drawList, 220); sayCloud(S.dirty ? 'Saving' : undefined); });
  on('slide', () => { drawList(); refreshUi(); }); on('deck', () => { drawList(); refreshUi(); });
  on('saved', () => sayCloud('Saved in this browser'));
  cv.onZoom = showZoom;

  const present = (from = 0, notes = false, loop = false) => { show(from, { notes, loop }); };
  function show(from: number, o: Partial<ShowOpts>) {
    cv.stopEdit(); closePops(); saveNow().catch(() => undefined);
    return startShow(document.body, S.deck, { ...o, start: from, onExit: () => { o.onExit?.(); cv.render(); } });
  }
  function speakerView(from: number) {
    const sp = openSpeaker(S.deck); if (!sp) { toast('Your browser blocked the second window. Allow pop-ups for MeeSlide, or use With notes.', 'err'); return; }
    sp.attach(show(from, { onState: sp.update, onExit: sp.close }));
  }

  // ---- dialogs ----------------------------------------------------------------------------------
  function newDeckDialog() {
    const blankWith = (theme: string) => { close(); const d = newDeck('Untitled presentation', theme); d.slides.push(slideFromLayout('blank', d)); openDeck(d); baseline(); };
    const themeSel = h('select', h('option', { value: 'ink' }, 'Clean White (blank)'), ...THEMES.filter((t) => t.id !== 'ink').map((t) => h('option', { value: t.id }, t.name)));
    const grid = h('div.stgrid', h('button.stc', { onclick: () => blankWith('ink') }, h('b', 'Blank presentation'), h('small', 'Empty white slide, no theme forced')),
      ...TEMPLATES.slice(0, 23).map((t) => h('button.stc', { onclick: () => { close(); openDeck(deckFromTemplate(t)); baseline(); } }, h('b', t.name), h('small', t.cat + ' · ' + t.blurb))));
    const close = modal('New presentation', h('div', h('p.hint', 'Start blank, pick a theme only, or choose a template. Everything is editable.'), h('div.row2', h('span', 'Blank with theme'), themeSel, h('button.btn', { onclick: () => blankWith(themeSel.value) }, 'Start blank')), grid, h('button.btn.full', { onclick: () => { close(); outlineDialog(true); } }, ic('wand', 16), ' Make a deck from my own outline')), { wide: true });
  }
  function outlineDialog(newDeckMode = false) {
    const ta = h('textarea.outline', { rows: 12, placeholder: '# Title of my talk\n- one-line subtitle\n# First idea\n- A point\n- Another point\n# A quote\n> Something someone said\n# 40% 3.4x 120k\n# Thank you' }); ta.value = '# My talk\n- A short subtitle\n# The big idea\n- First point\n- Second point\n# Thank you\n- Questions?';
    const themeSel = h('select', ...['aurora', 'bubblegum', 'y2k', 'vapor', 'lofi', 'neon', 'matcha', 'mango', 'midnight', 'paper', 'cotton', 'ocean', 'ink'].map((t) => h('option', { value: t }, t)));
    themeSel.value = S.deck && !newDeckMode ? S.deck.theme : 'ink';
    const go = h('button.btn.pri', { onclick: () => { const d = deckFromOutline(ta.value, themeSel.value, 'wide'); close(); if (newDeckMode || !S.deck) { openDeck(d); } else { d.slides.forEach((s) => S.deck.slides.push(s)); S.cur = S.deck.slides.length - d.slides.length; commit(); toast(`${d.slides.length} slides added.`); } } }, newDeckMode ? 'Make the deck' : 'Add these slides');
    const close = modal('Make slides from an outline', h('div', h('p.hint', 'A line starting with # begins a slide. Lines under it become points. Start a line with > for a quote. Three numbers make a big-numbers slide. Illustrations are picked to match your words.'), ta, h('div.row2', h('span', 'Look'), themeSel), h('div.dfoot', go)));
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
    if (!root.hidden && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') e.preventDefault(); // never the browser's own "save page" box
    if (root.hidden || document.querySelector('.show,.mback')) return;
    const t = e.target as HTMLElement; const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && k === 's') { e.preventDefault(); saveDialog(); return; }
    if (e.key === 'F5') { e.preventDefault(); present(e.shiftKey ? S.cur : 0); return; }
    if (mod && k === 'l' && e.shiftKey && !t.isContentEditable) { e.preventDefault(); connectSelection(); return; }
    if (mod && k === 'f' && !e.shiftKey) { e.preventDefault(); findDialog(); return; }
    if (mod && k === 'p') { e.preventDefault(); void exportAs('pdf'); return; }
    if (mod && e.shiftKey && (e.key === '>' || e.key === '.')) { e.preventDefault(); insp.setSize((Number(S.els()[0]?.size) || 32) + 4); return; }
    if (mod && e.shiftKey && (e.key === '<' || e.key === ',')) { e.preventDefault(); insp.setSize((Number(S.els()[0]?.size) || 32) - 4); return; }
    if (mod && (e.key === '=' || e.key === '+') && (cv.editing || S.sel.length)) { e.preventDefault(); insp.script(e.shiftKey || e.key === '+' ? 'sup' : 'sub'); return; }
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
    else if (e.key === 'Escape') { select([]); }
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

  return {
    root,
    show() { root.hidden = false; requestAnimationFrame(() => { cv.fit(); cv.render(); drawList(); refreshUi(); }); },
    hide() { root.hidden = true; },
    present,
  };
}
