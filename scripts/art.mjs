// Puts the free picture library into public/art: one file per picture, plus index.json with names and search words.
// Sources are pinned npm packages (see PKG below); art/ holds the people and scenes, which are public domain drawings.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';

const OUT = 'public/art/', NM = 'node_modules/', json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const stamp = JSON.stringify([readFileSync('scripts/art.mjs', 'utf8').length, ...Object.entries(json('package.json').devDependencies), readdirSync('art/people').length]);
if (existsSync(OUT + '.stamp') && readFileSync(OUT + '.stamp', 'utf8') === stamp) process.exit(0);
rmSync(OUT, { recursive: true, force: true });

const emoji = json(NM + 'emojilib/dist/emoji-en-US.json'), info = json(NM + 'unicode-emoji-json/data-by-emoji.json');
const TONE = /[-_ ](light|medium|dark)(-(light|medium|dark))*$|[\u{1F3FB}-\u{1F3FF}]/u;
const nice = (s) => s.replace(/[-_]+/g, ' ').trim().replace(/^./, (c) => c.toUpperCase());
const packs = [];
const pack = (id, name, ext, items, more = {}) => { packs.push({ id, name, ext, ...more, items }); mkdirSync(OUT + id, { recursive: true }); };
const svg = (set, icon, ink) => { const w = icon.width ?? set.width ?? 16, h = icon.height ?? set.height ?? 16, k = 512 / Math.max(w, h); return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${icon.left ?? 0} ${icon.top ?? 0} ${w} ${h}" width="${Math.round(w * k)}" height="${Math.round(h * k)}">${ink ? icon.body.replaceAll('currentColor', ink) : icon.body}</svg>`; };
const icons = (id, name, from, pick, more = {}) => {
  const set = json(`${NM}@iconify-json/${from}/icons.json`), items = [];
  pack(id, name, 'svg', items, more);
  for (const [k, icon] of Object.entries(set.icons)) { const got = pick(k); if (!got) continue; items.push([k, ...got]); writeFileSync(`${OUT}${id}/${k}.svg`, svg(set, icon, more.ink)); }
};

// ---- people and scenes
const own = json('art/index.json');
pack('scenes', 'Scenes', 'svg', own.scenes, { map: { '#ff5678': 'th:a1' } }); cpSync('art/scenes', OUT + 'scenes', { recursive: true });
pack('people', 'People', 'svg', own.people); cpSync('art/people', OUT + 'people', { recursive: true });

// ---- 3D
const three = []; pack('3d', '3D', 'webp', three);
const words = new Map(); // name -> search words, also for the flat set below
for (const [ch, v] of Object.entries(info)) words.set(v.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), `${v.group} ${(emoji[ch] ?? []).join(' ').replaceAll('_', ' ')}`.toLowerCase());
const byCode = new Map(Object.keys(info).map((ch) => [[...ch].map((c) => c.codePointAt(0).toString(16)).filter((c) => c !== 'fe0f').join('-'), ch]));
for (const f of readdirSync(NM + '@lobehub/fluent-emoji-3d/assets')) {
  const code = f.replace('.webp', ''), ch = byCode.get(code.split('-').map((c) => c.replace(/^0+/, '')).filter((c) => c !== 'fe0f').join('-')), v = ch && info[ch];
  if (!v || TONE.test(ch) || v.group === 'Flags') continue; // flags have a pack of their own
  three.push([code, nice(v.name), words.get(v.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')) ?? '']); cpSync(`${NM}@lobehub/fluent-emoji-3d/assets/${f}`, `${OUT}3d/${f}`);
}
const order = Object.values(info).map((v) => nice(v.name)); const at = new Map(order.map((n, i) => [n, i])); three.sort((a, b) => at.get(a[1]) - at.get(b[1]));

// ---- flat, business, weather, hand drawn, two tone, flags
const cat = {}; for (const [g, list] of Object.entries(json(NM + '@iconify-json/fluent-emoji-flat/metadata.json').categories)) for (const k of list) cat[k] = g.toLowerCase();
icons('flat', 'Flat', 'fluent-emoji-flat', (k) => !TONE.test(k) && !/-(light|medium|dark)(-|$)/.test(k) && [nice(k), `${cat[k] ?? ''} ${words.get(k) ?? ''}`.trim()]);
const BRAND = /^(android-os|bbc|cd-logo|debian|dribbble|dvd-logo|google|icons8-cup|ipad|iphone|kindle|linux|nook|reddit|steam|stumbleupon|vlc|wikipedia|wi-fi-logo|tablet-android|phone-android)$/;
icons('business', 'Business', 'flat-color-icons', (k) => !BRAND.test(k) && [nice(k), 'business office work']);
icons('weather', 'Moving weather', 'meteocons', (k) => k.endsWith('-fill') && [nice(k.slice(0, -5)), 'weather sky animated moving climate forecast']);
icons('doodle', 'Hand drawn', 'doodle-icons', (k) => [nice(k), 'doodle sketch hand drawn'], { ink: '#111827', map: { '#111827': 'th:text' } });
icons('duo', 'Two tone', 'ph', (k) => k.endsWith('-duotone') && !k.includes('-logo') && [nice(k.slice(0, -8)), 'icon line'], { ink: '#6d5dfc', map: { '#6d5dfc': 'th:a1' } });
const region = new Intl.DisplayNames(['en'], { type: 'region' });
icons('flags', 'Flags', 'circle-flags', (k) => { if (!/^[a-z]{2}$/.test(k)) return null; let n = ''; try { n = region.of(k.toUpperCase()); } catch { return null; } return n && n.toLowerCase() !== k && !/^Pseudo|Unknown/.test(n) ? [n, 'flag country ' + k] : null; });

const PKG = { '@iconify-json/fluent-emoji-flat': 'Fluent Emoji (flat), Microsoft', '@lobehub/fluent-emoji-3d': 'Fluent Emoji (3D), Microsoft', '@iconify-json/flat-color-icons': 'Flat Color Icons, Icons8', '@iconify-json/meteocons': 'Meteocons, Bas Milius', '@iconify-json/doodle-icons': 'Oreo Doodle Icons, Nicole Tang', '@iconify-json/ph': 'Phosphor Icons', '@iconify-json/circle-flags': 'Circle Flags, HatScripts' };
const MIT = 'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.';
writeFileSync(OUT + 'credits.txt', `Pictures in MeeSlide's Elements library\n\nPublic domain (CC0): Open Peeps (People) and Open Doodles (Scenes) by Pablo Stanley.\n\nMIT licence:\n${Object.values(PKG).map((n) => '- ' + n).join('\n')}\n\n${MIT}\n`);
writeFileSync(OUT + 'index.json', JSON.stringify(packs));
writeFileSync(OUT + '.stamp', stamp);
console.log('art:', packs.map((p) => `${p.id} ${p.items.length}`).join(', '), 'total', packs.reduce((n, p) => n + p.items.length, 0));
