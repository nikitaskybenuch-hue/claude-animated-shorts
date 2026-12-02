// "12 MOMENTS THAT MADE HUMANITY" (~15 min). Real word times from the Kokoro take (tools/ep06journey/build.py -> timing.json).
// Picture, subtitles, music and SFX all read the same file, so nothing can drift.
import beatsJson from './beats.json';
import timing from './timing.json';

export const FPS = 30;
const T: any = timing;
export const TOTAL: number = T.total;
export const VOICE_END: number = T.voiceEnd;
export type TransitionType = 'cut' | 'whip' | 'zoom' | 'flash' | 'iris' | 'dip' | 'glitch';
export type Beat = {id: string; ch: number; a: number; b: number; vo: string; kw: string[]; tr: TransitionType};
export const BEATS: Beat[] = (beatsJson as any[]).map((b) => ({...b, a: T.beats[b.id].a, b: T.beats[b.id].b}));
export type Chapter = {n: number; title: string; a: number; b: number};
export const CHAPTERS: Chapter[] = T.chapters;
export type Word = {w: string; s: number; e: number; key: boolean; beat: string};
export const WORDS: Word[] = T.words;
export const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9.\-']/g, '').replace(/^\.+|\.+$/g, '');
const byId: Record<string, Beat> = Object.fromEntries(BEATS.map((b) => [b.id, b]));
export const beat = (id: string) => byId[id];
/** start time (s) of the nth occurrence of a word inside a beat */
export const W = (id: string, word: string, nth = 0): number => {
  const m = WORDS.filter((w) => w.beat === id && norm(w.w) === norm(word));
  if (!m[nth]) throw new Error(`no word "${word}" in beat ${id}`);
  return m[nth].s;
};
export const WE = (id: string, word: string, nth = 0): number => {
  const m = WORDS.filter((w) => w.beat === id && norm(w.w) === norm(word));
  if (!m[nth]) throw new Error(`no word "${word}" in beat ${id}`);
  return m[nth].e;
};
export const C = {navy0: '#02050f', navy1: '#1a3a86', navyMid: '#0b2260', gold: '#ffc95a', goldHot: '#ffe6a3', amber: '#ffab3d', white: '#ffffff', sea: '#0a2a6e', land: '#13276a', landHi: '#1d3a8a'};
