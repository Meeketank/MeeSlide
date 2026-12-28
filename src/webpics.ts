// Online pictures: searches Wikimedia Commons (free, no account). Only the words typed are sent. Licences differ per picture,
// so the picture's name and author go into its alt text and the dialog links to the source.
import { h, toast } from './dom';
import { modal } from './ui';
import { addImageFile } from './actions';

interface Hit { title: string; thumb: string; page: string; by: string }
async function search(q: string): Promise<Hit[]> {
  const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=30&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=640&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap');
  const j = (await (await fetch(u)).json()) as { query?: { pages: Record<string, { title: string; imageinfo?: { thumburl?: string; descriptionurl?: string; extmetadata?: { Artist?: { value: string }; LicenseShortName?: { value: string } } }[] }> } };
  return Object.values(j.query?.pages ?? {}).flatMap((p) => { const i = p.imageinfo?.[0]; if (!i?.thumburl) return []; const by = (i.extmetadata?.Artist?.value ?? '').replace(/<[^>]*>/g, '').trim().slice(0, 60); return [{ title: p.title.replace(/^File:/, '').replace(/\.\w+$/, ''), thumb: i.thumburl, page: i.descriptionurl ?? '', by: `${by || 'Unknown'}, ${i.extmetadata?.LicenseShortName?.value ?? 'see source'}` }]; });
}
export function webPictures() {
  const q = h('input', { placeholder: 'Search free pictures: mountains, laptop, birthday…', 'aria-label': 'Search pictures' }), grid = h('div.wpgrid'), note = h('p.hint', 'Free pictures from Wikimedia Commons. Licences vary: the author is saved in the picture\u2019s alt text.');
  const go = async () => {
    if (!q.value.trim()) return; grid.replaceChildren(h('p.hint', 'Searching…'));
    try {
      const hits = await search(q.value.trim()); grid.replaceChildren(...(hits.length ? hits.map((x) => { const b = h('button.wpi', { title: x.title + ' by ' + x.by, onclick: async () => { try { const r = await fetch(x.thumb); await addImageFile(await r.blob()); const { S } = await import('./store'); const e = S.els()[0]; if (e) { e.alt = `${x.title} (${x.by})`; } toast('Added. Credit: ' + x.by); close(); } catch { toast('Could not fetch that picture. Try another.', 'err'); } } }, h('img', { src: x.thumb, alt: x.title, loading: 'lazy' })); return b; }) : [h('p.hint', 'Nothing found. Try another word.')]));
    } catch { grid.replaceChildren(h('p.hint', 'Could not reach the picture library. Check your connection.')); }
  };
  q.addEventListener('keydown', (e) => { if (e.key === 'Enter') void go(); });
  const close = modal('Online pictures', h('div.wp', h('div.row2', q, h('button.btn.pri', { onclick: () => void go() }, 'Search')), note, grid));
  setTimeout(() => q.focus(), 30);
}
