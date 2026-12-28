// MeeSlide's own right-click menus everywhere, in place of the browser's.
import { toast } from './dom';
import { popAt } from './ui';
import { menuBox, type Item } from './ribbonkit';

type Source = (t: HTMLElement) => Item[] | null;
const sources: Source[] = [];
/** Adds a menu for a part of the app. The first source that returns items wins. */
export const rightClick = (s: Source) => { sources.push(s); };
export const openMenu = (e: MouseEvent, items: Item[]) => { e.preventDefault(); popAt(e.clientX, e.clientY, menuBox(items)); };

const TYPED = /^(text|search|url|email|tel|password|number)$/;
type Field = HTMLInputElement | HTMLTextAreaElement;
export const fieldAt = (t: HTMLElement): HTMLElement | null => t.closest<HTMLElement>('textarea,[contenteditable="true"]') ?? (t instanceof HTMLInputElement && TYPED.test(t.type) ? t : null);

/** Cut, copy, paste and select all for any place where text is typed. */
export function textItems(n: HTMLElement): Item[] {
  const f = 'value' in n ? (n as Field) : null, ro = !!f && (f.readOnly || f.disabled), sel = getSelection();
  const a = f?.selectionStart ?? null, b = f?.selectionEnd ?? null, range = !f && sel?.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
  const picked = f ? (a === null ? f.value !== '' : a !== b) : !!range && !range.collapsed;
  const back = () => { n.focus({ preventScroll: true }); if (f) { if (a !== null) f.setSelectionRange(a, b); } else if (range) { sel!.removeAllRanges(); sel!.addRange(range); } };
  const run = (cmd: string) => () => { back(); document.execCommand(cmd); };
  const paste = async () => {
    let t = ''; try { t = await navigator.clipboard.readText(); } catch { back(); toast('Your browser did not allow it here. Press Ctrl+V to paste.', 'err'); return; }
    back(); if (t) document.execCommand('insertText', false, t); else toast('There is no text to paste.');
  };
  return [
    { icon: 'cut', label: 'Cut', sub: 'Ctrl+X', off: !picked || ro, f: run('cut') }, { icon: 'copy', label: 'Copy', sub: 'Ctrl+C', off: !picked, f: run('copy') }, { icon: 'paste', label: 'Paste', sub: 'Ctrl+V', off: ro, f: () => void paste() },
    '-', { icon: 'select', label: 'Select all', sub: 'Ctrl+A', f: () => { n.focus({ preventScroll: true }); if (f) f.select(); else document.execCommand('selectAll'); } }, { icon: 'undo', label: 'Undo typing', sub: 'Ctrl+Z', off: ro, f: run('undo') }, { icon: 'redo', label: 'Redo typing', sub: 'Ctrl+Y', off: ro, f: run('redo') },
    ...(n.spellcheck && !(f instanceof HTMLInputElement) ? ['-' as const, { icon: 'spelling', label: 'Spelling suggestions', sub: 'Shift+right-click', f: () => toast('Hold Shift and right-click the underlined word to see suggestions.') }] : []),
  ];
}

document.addEventListener('contextmenu', (e) => {
  if (e.defaultPrevented) return;
  if (e.shiftKey && e.button === 2) return; // the way to the browser's spelling suggestions, which a page cannot read
  const t = e.target as HTMLElement, field = fieldAt(t);
  if (field && (e as PointerEvent).pointerType === 'touch') return; // a long press on a phone selects words; its own bar has cut, copy and paste
  e.preventDefault();
  if (t.closest('.show')) return;
  if (field) { openMenu(e, textItems(field)); return; }
  const link = t.closest<HTMLAnchorElement>('a[href]'), picked = getSelection();
  if (link) { openMenu(e, [{ icon: 'link', label: 'Open', f: () => link.click() }, { icon: 'webpage', label: 'Open in a new tab', f: () => { window.open(link.href, '_blank', 'noopener'); } }, { icon: 'copy', label: 'Copy link', f: () => void navigator.clipboard.writeText(link.href.replace(/^mailto:/, '')).then(() => toast('Link copied.'), () => toast('Could not copy the link.', 'err')) }]); return; }
  if (picked && !picked.isCollapsed && picked.containsNode(t, true)) { const s = String(picked); openMenu(e, [{ icon: 'copy', label: 'Copy', sub: 'Ctrl+C', f: () => void navigator.clipboard.writeText(s).catch(() => toast('Press Ctrl+C to copy.')) }]); return; }
  if (t.closest('.pop,.mback,#splash')) return;
  for (const s of sources) { const items = s(t); if (items) { openMenu(e, items); return; } }
});

// ---- long press: a finger held still opens the same menus. An iPhone sends no event for it, so it is timed here. ----
let timer = 0, from: { x: number; y: number } | null = null, own = false, last = 0;
const drop = () => { clearTimeout(timer); from = null; };
document.addEventListener('touchstart', (e) => {
  drop(); const t = e.target as HTMLElement, p = e.touches[0]!;
  if (e.touches.length !== 1 || fieldAt(t) || t.closest('input,select,.pop')) return;
  from = { x: p.clientX, y: p.clientY };
  timer = window.setTimeout(() => { from = null; last = Date.now(); own = true;
    t.addEventListener('touchend', (x) => { if (x.cancelable) x.preventDefault(); }, { passive: false, once: true }); // no tap after a long press. On the element itself, as the menu may redraw the list it is in
     t.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: p.clientX, clientY: p.clientY, button: 2 })); own = false; navigator.vibrate?.(12); }, 480);
}, { passive: true });
document.addEventListener('touchmove', (e) => { const p = e.touches[0]!; if (from && Math.hypot(p.clientX - from.x, p.clientY - from.y) > 10) drop(); }, { passive: true });
document.addEventListener('touchend', drop, { passive: true });
document.addEventListener('touchcancel', drop);
// Android sends its own event as well: whichever comes first opens the menu
document.addEventListener('contextmenu', (e) => { if (own) return; if (Date.now() - last < 1200) { e.preventDefault(); e.stopImmediatePropagation(); } else drop(); }, true);
