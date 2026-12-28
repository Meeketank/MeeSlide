import '@fontsource-variable/inter';
import '@fontsource/outfit/400.css'; import '@fontsource/outfit/700.css'; import '@fontsource/outfit/800.css';
import '@fontsource/poppins/400.css'; import '@fontsource/poppins/600.css'; import '@fontsource/poppins/700.css';
import '@fontsource/fredoka/400.css'; import '@fontsource/fredoka/600.css';
import '@fontsource/space-grotesk/400.css'; import '@fontsource/space-grotesk/700.css';
import '@fontsource/space-mono/400.css'; import '@fontsource/space-mono/700.css';
import '@fontsource/syne/700.css'; import '@fontsource/syne/800.css';
import '@fontsource/bungee/400.css'; import '@fontsource/caveat/400.css'; import '@fontsource/caveat/700.css';
import '@fontsource/dm-serif-display/400.css'; import '@fontsource/playfair-display/400.css'; import '@fontsource/playfair-display/700.css';
import './style.css';
import './editor.css';
import './handoff';
import { h, ic, toast } from './dom';
import { createHome } from './home';
import { createEditor } from './editor';
import { startAnalytics } from './account/account';
import { openDeck, loadDeck, S, on } from './store';
import { openFromDrive } from './drive';
import { startSync } from './sync';

const KEY = 'meeslide.theme';
const sysDark = () => matchMedia('(prefers-color-scheme: dark)').matches;
const btns: HTMLElement[] = [];
function setTheme(t: 'light' | 'dark', save = true) {
  document.documentElement.dataset.theme = t; if (save) localStorage.setItem(KEY, t);
  btns.forEach((b) => { b.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'); b.replaceChildren(ic(t === 'dark' ? 'sun' : 'moon', 20)); });
}
const paintBtns = () => setTheme(document.documentElement.dataset.theme as 'light' | 'dark', false);
const themeBtn = () => { const b = h('button.ib.themebtn', { onclick: () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark') }); btns.push(b); if (document.documentElement.dataset.theme) paintBtns(); return b; };
setTheme((localStorage.getItem(KEY) as 'light' | 'dark' | null) ?? (sysDark() ? 'dark' : 'light'), false);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => { if (!localStorage.getItem(KEY)) setTheme(e.matches ? 'dark' : 'light', false); });

const app = document.getElementById('app')!;
let ed: ReturnType<typeof createEditor> | null = null;
const home = createHome(app, themeBtn, () => enter());
function enter() { home.hide(); if (!ed) ed = createEditor(app, () => { ed?.hide(); home.show(); }, themeBtn); ed.show(); }
home.show();
// any file opened while the start screen is showing (Import, Drive, drop) takes you into the editor
on('deck', () => { if (home.shown) enter(); });
startSync();
startAnalytics();

// splash
const sp = document.getElementById('splash'); if (sp) { setTimeout(() => sp.classList.add('out'), 900); setTimeout(() => sp.remove(), 1400); }

// coming back from the Google Drive permission screen: reopen the deck that was being saved
const q = new URLSearchParams(location.search);
if (q.get('drive')) { history.replaceState(null, '', location.pathname); toast(q.get('drive') === 'ok' ? 'Google Drive is allowed. Press Save to Google Drive again.' : 'Google Drive was not allowed.', q.get('drive') === 'ok' ? 'ok' : 'err'); }
const open = q.get('open');
if (open) { history.replaceState(null, '', location.pathname); void openFromDrive(open).then((d) => { openDeck(d); enter(); }).catch((e) => toast((e as Error).message, 'err')); }
void loadDeck; void S;
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => undefined);
