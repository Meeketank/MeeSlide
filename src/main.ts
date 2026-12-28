import '@fontsource-variable/inter';
import '@fontsource/outfit/400.css'; import '@fontsource/outfit/700.css'; import '@fontsource/outfit/800.css';
import '@fontsource/poppins/400.css'; import '@fontsource/poppins/600.css'; import '@fontsource/poppins/700.css';
import '@fontsource/fredoka/400.css'; import '@fontsource/fredoka/600.css';
import '@fontsource/space-grotesk/400.css'; import '@fontsource/space-grotesk/700.css';
import '@fontsource/space-mono/400.css'; import '@fontsource/space-mono/700.css';
import '@fontsource/syne/700.css'; import '@fontsource/syne/800.css';
import '@fontsource/bungee/400.css'; import '@fontsource/caveat/400.css'; import '@fontsource/caveat/700.css';
import '@fontsource/dm-serif-display/400.css'; import '@fontsource/playfair-display/400.css'; import '@fontsource/playfair-display/700.css';
// Innovative font library (Canva/PowerPoint mix): woff2 files download only
// when a design actually uses the family, font-display: swap via Fontsource.
import '@fontsource/manrope/400.css'; import '@fontsource/manrope/700.css';
import '@fontsource/sora/400.css'; import '@fontsource/sora/700.css';
import '@fontsource/plus-jakarta-sans/400.css'; import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/libre-franklin/400.css'; import '@fontsource/libre-franklin/700.css';
import '@fontsource/work-sans/400.css'; import '@fontsource/work-sans/700.css';
import '@fontsource/dm-sans/400.css'; import '@fontsource/dm-sans/700.css';
import '@fontsource/fraunces/400.css'; import '@fontsource/fraunces/700.css';
import '@fontsource/lora/400.css'; import '@fontsource/lora/700.css';
import '@fontsource/merriweather/400.css'; import '@fontsource/merriweather/700.css';
import '@fontsource/archivo/400.css'; import '@fontsource/archivo/700.css';
import '@fontsource/oswald/400.css'; import '@fontsource/oswald/700.css';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/anton/400.css';
import '@fontsource/montserrat/400.css'; import '@fontsource/montserrat/700.css';
import '@fontsource/raleway/400.css'; import '@fontsource/raleway/700.css';
import '@fontsource/nunito/400.css'; import '@fontsource/nunito/700.css';
import '@fontsource/quicksand/400.css'; import '@fontsource/quicksand/700.css';
import '@fontsource/pacifico/400.css';
import '@fontsource/dancing-script/400.css'; import '@fontsource/dancing-script/700.css';
import '@fontsource/permanent-marker/400.css';
import '@fontsource/jetbrains-mono/400.css'; import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/ibm-plex-sans/400.css'; import '@fontsource/ibm-plex-sans/700.css';
import '@fontsource/crimson-pro/400.css'; import '@fontsource/crimson-pro/700.css';
import '@fontsource/cinzel/400.css'; import '@fontsource/cinzel/700.css';
import '@fontsource/jost/400.css'; import '@fontsource/jost/700.css';
import '@fontsource/lexend/400.css'; import '@fontsource/lexend/700.css';
import '@fontsource/urbanist/400.css'; import '@fontsource/urbanist/700.css';
import '@fontsource/comfortaa/400.css'; import '@fontsource/comfortaa/700.css';
import './style.css';
import './editor.css';
import './handoff';
import { h, ic, toast } from './dom';
import { createHome } from './home';
import { createEditor } from './editor';
import { startAnalytics } from './account/account';
import { openDeck, loadDeck, saveNow, S, on } from './store';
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
void import('./meelink').then((m) => m.watchLinked());
startAnalytics();

// splash
const sp = document.getElementById('splash'); if (sp) { setTimeout(() => sp.classList.add('out'), 900); setTimeout(() => sp.remove(), 1400); }

// coming back from the Google Drive permission screen: reopen the deck that was being saved
const q = new URLSearchParams(location.search);
if (q.get('drive')) { history.replaceState(null, '', location.pathname); toast(q.get('drive') === 'ok' ? 'Google Drive is allowed. Your decks save there by themselves now.' : 'Google Drive was not allowed.', q.get('drive') === 'ok' ? 'ok' : 'err');
  const back = sessionStorage.getItem('meeslide.back'); sessionStorage.removeItem('meeslide.back'); if (back) void loadDeck(back).then((d) => { if (d) { openDeck(d); enter(); } }); }
const open = q.get('open');
if (open) { history.replaceState(null, '', location.pathname); void openFromDrive(open).then((d) => { openDeck(d); enter(); }).catch((e) => toast((e as Error).message, 'err')); }
void loadDeck; void S;
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => undefined);

// A phone keeps the page open for days. When it comes back into view, see whether a newer MeeSlide is online.
let asked = 0;
document.addEventListener('visibilitychange', async () => {
  const mine = document.querySelector<HTMLScriptElement>('script[src^="/assets/"]')?.getAttribute('src'); if (document.hidden || !mine || Date.now() - asked < 60_000) return; asked = Date.now();
  try {
    const page = await (await fetch('/', { cache: 'no-store' })).text(); if (!page.includes('/assets/') || page.includes(mine)) return;
    if (home.shown && !document.querySelector('.mback')) { location.reload(); return; }
    if (!document.querySelector('.newver')) { const b = h('button.btn.pri.newver', { onclick: async () => { await saveNow(); location.reload(); } }, 'New version ready. Tap to update'); document.body.append(b); }
  } catch { /* offline */ }
});
