export type Item = [file: string, name: string, tags: string];
/** How well a picture matches the words typed: every word has to be in its name or its search words. 0 is no match. */
export function score(it: Item, words: string[]): number {
  const name = it[1].toLowerCase(), tags = ' ' + it[2].toLowerCase(); let n = 0;
  for (const w of words) { const s = name === w ? 9 : name.startsWith(w) ? 6 : (' ' + name).includes(' ' + w) ? 5 : tags.includes(' ' + w + ' ') || tags.endsWith(' ' + w) ? 3 : tags.includes(' ' + w) ? 2 : name.includes(w) && w.length > 3 ? 1 : 0; if (!s) return 0; n += s; }
  return n;
}
