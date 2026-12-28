// Saves the deck as a video: each slide is drawn once per click step, then played onto a canvas in real time with the
// recorded voice and the slides' sounds.
// shortcut: animations become quick fades and videos on slides show as a still. Frame by frame rendering would lift that.
import type { Deck, Slide } from '../model';
import { mediaUrl } from '../model';
import { buildSteps } from '../anim';
import { canvasBlob, slidesToCanvases } from './raster';

export interface Shot { slide: number; pic: Slide; ms: number; first: boolean }
/** What is on screen and for how long. A recorded slide keeps its own times. */
export function shotsOf(deck: Deck): Shot[] {
  return deck.slides.flatMap((s, slide) => {
    if (s.hide) return [];
    const steps = buildSteps(s), gone = new Set(s.anims.filter((a) => a.kind === 'in').map((a) => a.el)), states: Set<string>[] = [];
    const auto = !!s.anims[0] && s.anims[0].trig !== 'click';
    if (!auto || !steps.length) states.push(new Set(gone));
    for (const st of steps) { st.forEach((a) => { if (a.kind === 'in') gone.delete(a.el); else if (a.kind === 'out') gone.add(a.el); }); states.push(new Set(gone)); }
    const n = states.length, rec = deck.norec ? undefined : s.rec, dur = rec?.dur ?? (s.tr.auto ? s.tr.auto * 1000 : Math.max(5000, n * 2000));
    const at = [0, ...Array.from({ length: n - 1 }, (_, i) => Math.min(dur, rec?.clicks[i] ?? (dur * (i + 1)) / n))];
    return states.map((g, i) => ({ slide, pic: { ...s, els: s.els.filter((e) => !g.has(e.id)) }, ms: Math.max(0, (at[i + 1] ?? dur) - at[i]!), first: i === 0 }));
  });
}
export const videoMs = (deck: Deck) => shotsOf(deck).reduce((a, s) => a + s.ms, 0);

export async function exportVideo(deck: Deck, say: (t: string) => void, stop: AbortSignal): Promise<{ blob: Blob; ext: string }> {
  if (!('MediaRecorder' in window) || !HTMLCanvasElement.prototype.captureStream) throw new Error('This browser cannot make videos. Chrome, Edge and Firefox can.');
  const type = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm', 'video/mp4'].find((t) => MediaRecorder.isTypeSupported(t)); if (!type) throw new Error('This browser cannot make videos.');
  const shots = shotsOf(deck), scale = 1920 / Math.max(deck.w, deck.h * 16 / 9), pics: Blob[] = [];
  if (!shots.length) throw new Error('Every slide is hidden, so there is nothing to save.');
  for (const [i, s] of shots.entries()) {
    say(`Drawing ${i + 1} of ${shots.length}…`); if (stop.aborted) throw new Error('Stopped.');
    const [c] = await slidesToCanvases([s.pic], { ...deck, slides: deck.slides.map((x, k) => (k === s.slide ? s.pic : x)) }, scale); pics.push(await canvasBlob(c!, 'image/jpeg', 0.95));
  }
  const cv = document.createElement('canvas'), even = (n: number) => Math.round(n / 2) * 2; cv.width = even(deck.w * scale); cv.height = even(deck.h * scale); const g = cv.getContext('2d')!;
  const ac = new AudioContext(), out = ac.createMediaStreamDestination(); await ac.resume();
  const quiet = ac.createGain(); quiet.gain.value = 0; const osc = ac.createOscillator(); osc.connect(quiet).connect(out); osc.start(); // keeps the sound track running through silence
  const sounds = new Map<string, AudioBuffer>();
  const loadSound = async (src: string) => { try { sounds.set(src, await ac.decodeAudioData(await (await fetch(mediaUrl(src))).arrayBuffer())); } catch { /* a sound this browser cannot read is left out */ } };
  for (const s of deck.slides) { if (s.hide) continue; if (s.rec?.src && !deck.norec) await loadSound(s.rec.src); for (const e of s.els) if (e.k === 'media' && !e.vid && e.play?.auto && e.src) await loadSound(e.src); }
  const stream = new MediaStream([...cv.captureStream(30).getTracks(), ...out.stream.getTracks()]);
  const mr = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8_000_000 }), parts: Blob[] = [], done = new Promise<void>((ok) => { mr.onstop = () => ok(); }); mr.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  const FADE = 400, total = shots.reduce((a, s) => a + s.ms, 0); let playing: AudioBufferSourceNode[] = [], last: ImageBitmap | null = null, upcoming = createImageBitmap(pics[0]!), t = 0;
  const start = (src: string, loop = false, keep = false, vol = 1) => { const b = sounds.get(src); if (!b) return; const n = ac.createBufferSource(), v = ac.createGain(); v.gain.value = vol; n.buffer = b; n.loop = loop; n.connect(v).connect(out); n.start(); if (!keep) playing.push(n); };
  const frame = () => new Promise<void>((r) => setTimeout(r, 1000 / 30));
  let t0 = 0;
  try {
    for (const [i, s] of shots.entries()) {
      const pic = await upcoming; if (pics[i + 1]) upcoming = createImageBitmap(pics[i + 1]!);
      if (i === 0) { g.drawImage(pic, 0, 0, cv.width, cv.height); mr.start(1000); t0 = performance.now(); }
      if (s.first) { playing.forEach((n) => n.stop()); playing = []; const sl = deck.slides[s.slide]!; if (sl.rec?.src && !deck.norec) start(sl.rec.src); for (const e of sl.els) if (e.k === 'media' && !e.vid && e.play?.auto && e.src) start(e.src, e.play.loop, e.play.all, e.play.vol); }
      const begin = t, end = (t += s.ms), fade = s.first && deck.slides[s.slide]!.tr.fx === 'none' ? 0 : Math.min(FADE, s.ms / 2);
      for (;;) {
        if (stop.aborted) throw new Error('Stopped.');
        const now = performance.now() - t0; if (now >= end) break;
        const k = fade && last ? Math.min(1, (now - begin) / fade) : 1;
        g.globalAlpha = 1; if (k < 1 && last) g.drawImage(last, 0, 0, cv.width, cv.height); g.globalAlpha = Math.max(0, k); g.drawImage(pic, 0, 0, cv.width, cv.height);
        say(`Making the video: ${Math.min(99, Math.floor((now / total) * 100))}%. Keep this tab open.`); await frame();
      }
      last?.close(); last = pic;
    }
    mr.stop(); await done;
  } finally { if (mr.state !== 'inactive') mr.stop(); stream.getTracks().forEach((x) => x.stop()); void ac.close(); }
  return { blob: new Blob(parts, { type: type.split(';')[0] }), ext: type.includes('mp4') ? 'mp4' : 'webm' };
}
