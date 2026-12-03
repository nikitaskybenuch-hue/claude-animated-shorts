// "HOW HUMANS CONQUERED THE NIGHT" (~30 min, 16:9). Real word times from the Kokoro take (tools/ep08night/build.py -> timing.json).
import beatsJson from './beats.json';
import timing from './timing.json';

export const FPS = 30;
const T: any = timing;
export const TOTAL: number = T.total;
export const VOICE_END: number = T.voiceEnd;
export type Sc = {type: string; [k: string]: any};
export type Beat = {id: string; ch: number; a: number; b: number; vo: string; tr: string; sc: Sc; idx: number};
export const BEATS: Beat[] = (beatsJson as any[]).map((b, idx) => ({...b, idx, a: T.beats[b.id].a, b: T.beats[b.id].b}));
export type Chapter = {n: number; title: string; a: number; b: number};
export const CHAPTERS: Chapter[] = T.chapters;
export type Word = {w: string; s: number; e: number; key: boolean; beat: string};
export const WORDS: Word[] = T.words;
export const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9.\-']/g, '').replace(/^\.+|\.+$/g, '');
const byId: Record<string, Beat> = Object.fromEntries(BEATS.map((b) => [b.id, b]));
export const beat = (id: string) => byId[id];
/** start time of a word in a beat; falls back to a fraction of the beat if the word is missing */
export const Wt = (id: string, word: string | undefined, frac = 0.4): number => {
  const b = byId[id];
  if (word) { const m = WORDS.find((w) => w.beat === id && norm(w.w) === norm(word)); if (m) return m.s; }
  return b.a + (b.b - b.a) * frac;
};
export const C = {navy0: '#02050f', navy1: '#1a3a86', navyMid: '#0b2260', gold: '#ffc95a', goldHot: '#ffe6a3', amber: '#ffab3d', white: '#ffffff', sea: '#0a2a6e', land: '#13276a', landHi: '#1d3a8a'};
// beats where each mystery gets solved (HUD ticks)
export const SOLVED_AT: number[] = [1, 2, 3].map((n) => { const b = BEATS.find((x) => x.sc.type === 'question' && x.sc.n === n && x.sc.solved); return b ? b.a + 1.2 : 1e9; });
