// Sound and video files on slides, recording the screen, and recording a run through the deck.
import { h, toast } from './dom';
import { S, commit } from './store';
import { addElement } from './actions';
import { addMedia, newEl, type Rec } from './model';
import { modal } from './ui';

const MAX_MB = 80;
export const toData = (b: Blob) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = () => no(new Error('That file could not be read.')); r.readAsDataURL(new Blob([b], { type: b.type.split(';')[0] })); });

/** The size of a video and a picture of its first moments, for thumbnails and exports. */
async function look(file: Blob): Promise<{ w: number; h: number; poster?: string }> {
  const v = document.createElement('video'), url = URL.createObjectURL(file); v.muted = true; v.preload = 'auto'; v.src = url;
  const wait = (ev: string) => new Promise<void>((ok, no) => { v.addEventListener(ev, () => ok(), { once: true }); v.addEventListener('error', () => no(new Error('This browser cannot play that video. MP4 (H.264) works everywhere.')), { once: true }); setTimeout(ok, 6000); });
  try {
    if (v.readyState < 2) await wait('loadeddata'); const w = v.videoWidth, hh = v.videoHeight; if (!w) throw new Error('This browser cannot play that video. MP4 (H.264) works everywhere.');
    v.currentTime = Math.min(0.5, (Number.isFinite(v.duration) ? v.duration : 1) / 3); await wait('seeked');
    const c = document.createElement('canvas'), k = Math.min(1, 1280 / w); c.width = Math.round(w * k); c.height = Math.round(hh * k); c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height);
    return { w, h: hh, poster: c.toDataURL('image/jpeg', 0.85) };
  } finally { URL.revokeObjectURL(url); }
}
export async function addMediaFile(file: Blob & { name?: string }, at?: { x: number; y: number }) {
  if (file.size > MAX_MB * 1048576) throw new Error(`That file is over ${MAX_MB} MB. Make it shorter, or put it on YouTube and add the link.`);
  const name = (file.name ?? 'Recording').replace(/\.[^.]+$/, '');
  if (file.type.startsWith('audio/')) return addElement(newEl('media', { w: 110, h: 110, src: addMedia(await toData(file)), name, play: { auto: true } }), at ?? { x: S.deck.w - 80, y: S.deck.h - 80 });
  if (!file.type.startsWith('video/')) throw new Error('Pick a sound or video file.');
  const v = await look(file), k = Math.min(1, (S.deck.w * 0.7) / v.w, (S.deck.h * 0.7) / v.h);
  return addElement(newEl('media', { vid: true, w: Math.round(v.w * k), h: Math.round(v.h * k), src: addMedia(await toData(file)), poster: v.poster && addMedia(v.poster), name }), at);
}
export function pickMedia(accept: 'audio/*' | 'video/*') {
  const f = h('input', { type: 'file', accept, hidden: true, onchange: async () => { const x = f.files?.[0]; f.remove(); if (!x) return; try { await addMediaFile(x); } catch (e) { toast((e as Error).message, 'err'); } } });
  document.body.append(f); f.click();
}

const denied = (e: unknown, what: string) => toast((e as Error).name === 'NotAllowedError' ? `${what} was not allowed. You can allow it from the lock in the address bar.` : `${what} is not available on this device.`, 'err');

/** Records a window or the whole screen, then puts the video on the slide. */
export async function recordScreen() {
  if (!navigator.mediaDevices?.getDisplayMedia) { toast('This browser cannot record the screen. Chrome, Edge and Firefox on a computer can.', 'err'); return; }
  let st: MediaStream; try { st = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true }); } catch (e) { denied(e, 'Screen recording'); return; }
  const parts: Blob[] = [], mr = new MediaRecorder(st, { videoBitsPerSecond: 4_000_000 }), t0 = Date.now();
  const time = h('b', '0:00'), stop = h('button.btn.pri', { onclick: () => mr.state !== 'inactive' && mr.stop() }, 'Stop'), bar = h('div.recbar', { role: 'status' }, h('i'), 'Recording the screen', time, stop);
  const tick = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); time.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 500);
  mr.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  mr.onstop = async () => { clearInterval(tick); bar.remove(); st.getTracks().forEach((t) => t.stop()); try { await addMediaFile(new Blob(parts, { type: mr.mimeType || 'video/webm' })); toast('The recording is on your slide.'); } catch (e) { toast((e as Error).message, 'err'); } };
  st.getVideoTracks()[0]!.onended = () => mr.state !== 'inactive' && mr.stop();
  mr.start(1000); document.body.append(bar);
}

export const mmss = (ms: number) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
type Show = (from: number, o: { record: { mic: MediaStream | null; done: (t: Map<string, Rec & { voice?: Blob }>) => void } }) => void;
/** Presents while keeping the time of every slide and click, and the voice if asked. */
export async function recordRun(show: Show, from: number, voice: boolean) {
  let mic: MediaStream | null = null;
  if (voice) { try { mic = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { denied(e, 'The microphone'); return; } }
  show(from, { record: { mic, done: (takes) => {
    mic?.getTracks().forEach((t) => t.stop()); if (!takes.size) return;
    const total = [...takes.values()].reduce((a, t) => a + t.dur, 0);
    const keep = async () => { close(); try { for (const s of S.deck.slides) { const t = takes.get(s.id); if (t) s.rec = { dur: t.dur, clicks: t.clicks, ...(t.voice ? { src: addMedia(await toData(t.voice)) } : {}) }; } delete S.deck.norec; commit(); toast('Saved. Present now plays by itself with it.'); } catch (e) { toast((e as Error).message, 'err'); } };
    const close = modal(voice ? 'Keep this recording?' : 'Keep these timings?', h('div', h('p', `${takes.size} ${takes.size === 1 ? 'slide' : 'slides'}, ${mmss(total)} in all.`), h('p.hint', 'When you present, each slide moves on by itself. Press any arrow key to take over.'), h('div.btns', h('button.btn', { onclick: () => close() }, 'Throw away'), h('button.btn.pri', { onclick: () => void keep() }, 'Keep'))));
  } } });
}
export const hasRec = () => S.deck.slides.some((s) => s.rec);
export function clearRec(all: boolean) { if (all ? !hasRec() : !S.slide.rec) { toast('There is no recording to remove.'); return; } (all ? S.deck.slides : [S.slide]).forEach((s) => { delete s.rec; }); commit(); toast(all ? 'All recordings removed.' : 'Recording removed from this slide.'); }
