// Makes the pictures the template gallery shows (public/tpl). Run it after adding or changing templates:
//   npx vite --port 5199   (in one window)
//   node scripts/template-pictures.mjs [only the names that contain this]
// Needs Playwright (npx playwright install chromium). Templates without a picture still work, the card draws itself.
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)('playwright');
const only = (process.argv[2] ?? '').toLowerCase(), W = 624, b = await chromium.launch();
let next = 0, bytes = 0, done = 0;
const worker = async () => {
  const p = await b.newPage({ viewport: { width: W, height: 480 } }); await p.goto('http://localhost:5199/', { waitUntil: 'networkidle' });
  await p.evaluate((w) => { document.body.innerHTML = `<div id="pic" style="position:fixed;inset:0 auto auto 0;width:${w}px;z-index:9999;background:#fff"></div>`; }, W);
  for (;;) {
    const i = next++;
    const file = await p.evaluate(async ([i, w, only]) => {
      const T = await import('/src/templates.ts'), { thumb } = await import('/src/render.ts'), t = T.TEMPLATES[i]; if (!t) return null; if (!t.name.toLowerCase().includes(only)) return '';
      const d = T.deckFromTemplate(t), row = document.createElement('div'); row.style.display = 'flex'; row.append(...T.cardSlides(t, d.slides.length).map((k) => thumb(d.slides[k], d, w / 3)));
      document.getElementById('pic').replaceChildren(thumb(d.slides[0], d, w), row);
      const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await frame(); await document.fonts.ready; await frame(); await new Promise((r) => setTimeout(r, 60)); return T.cardPicture(t);
    }, [i, W, only]);
    if (file === null) break; if (!file) continue;
    const png = await p.screenshot({ clip: { x: 0, y: 0, width: W, height: 468 } });
    const url = await p.evaluate(async (s) => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/webp', 0.74); }, png.toString('base64'));
    const buf = Buffer.from(url.split(',')[1], 'base64'); writeFileSync('public' + file, buf); bytes += buf.length; done++;
  }
};
await Promise.all([1, 2, 3, 4].map(worker)); await b.close(); console.log(done, 'pictures,', Math.round(bytes / 1024), 'KB');
