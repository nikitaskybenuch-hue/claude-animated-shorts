// "THE MACHINE THAT WENT SILENT" - Voyager 1, Part 1.
// Narration, keywords, transitions and sound cues live in beats.json; the REAL word times come from the voice transcript
// (tools/ep03voyager/build.py -> timing.json). Picture, subtitles and audio all read the same times, so they cannot drift.
import beatsJson from './beats.json';
import timing from './timing.json';

export const FPS = 30;
export const TOTAL: number = (timing as any).total;
export const VOICE_END: number = (timing as any).voiceEnd;
export const END_CARD: number = (timing as any).endCard;
export const C = {navy0: '#02050f', navy1: '#1a3a86', navyMid: '#0b2260', gold: '#ffc95a', goldHot: '#ffe6a3', white: '#ffffff'};

export type TransitionType = 'cut' | 'whip' | 'zoom' | 'flash' | 'iris' | 'dip' | 'glitch';
export type Beat = {id: string; a: number; b: number; vo: string; kw: string[]; tr: TransitionType; music: string; sfx: string};
export const BEATS: Beat[] = (beatsJson as any[]).map((b) => ({...b, a: (timing as any).beats[b.id].a, b: (timing as any).beats[b.id].b}));

export type Word = {w: string; s: number; e: number; key: boolean};
export const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9-]/g, '');
export const beatWords = (b: Beat): Word[] => {
  const kw = new Set(b.kw.map(norm));
  return ((timing as any).words as any[]).filter((w) => w.beat === b.id).map((w) => ({w: w.w, s: w.s, e: w.e, key: kw.has(norm(w.w))}));
};
export const ALL_WORDS: Word[] = BEATS.flatMap(beatWords);
export const wordAt = (beatId: string, word: string, nth = 0): number => {
  const b = BEATS.find((x) => x.id === beatId)!; const m = beatWords(b).filter((x) => norm(x.w) === norm(word));
  if (!m[nth]) throw new Error(`no word ${word} in ${beatId}`); return m[nth].s;
};
export const wordEnd = (beatId: string, word: string, nth = 0): number => {
  const b = BEATS.find((x) => x.id === beatId)!; const m = beatWords(b).filter((x) => norm(x.w) === norm(word)); return m[nth].e;
};

// ---- subtitle pages: <= 26 chars, <= 5 words, never a one-word fragment, never overlapping ----
export type Page = {s: number; e: number; words: Word[]};
export const PAGES: Page[] = (() => {
  const pages: Word[][] = [];
  BEATS.forEach((b) => {
    let cur: Word[] = []; const flush = () => { if (cur.length) { pages.push(cur); cur = []; } };
    beatWords(b).forEach((w) => {
      if (cur.length && ([...cur, w].map((x) => x.w).join(' ').length > 26 || cur.length >= 5)) flush();
      cur.push(w); if (/[.?!…]$/.test(w.w) || (/,$/.test(w.w) && cur.length >= 3)) flush();
    }); flush();
  });
  for (let k = 1; k < pages.length; k++) if (pages[k].length === 1 && !/[.?!…]$/.test(pages[k - 1][pages[k - 1].length - 1].w) && pages[k - 1].length >= 3) {
    const mv = Math.min(2, pages[k - 1].length - 2); pages[k] = [...pages[k - 1].slice(-mv), ...pages[k]]; pages[k - 1] = pages[k - 1].slice(0, -mv);
  }
  return pages.map((p, k) => { const nxt = k + 1 < pages.length ? pages[k + 1][0].s - 0.08 : 99; return {s: p[0].s - 0.08, e: Math.min(p[p.length - 1].e + 0.35, nxt), words: p}; });
})();
