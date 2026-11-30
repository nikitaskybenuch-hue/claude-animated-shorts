// "THE MACHINE THAT WENT SILENT" - Voyager 1, Part 1 (70 s, 9:16, 30 fps).
// Single source of truth: narration, timing windows, keywords, transitions and audio cues.
export const FPS = 30;
export const TOTAL = 70;
export const C = {navy0: '#02050f', navy1: '#1a3a86', navyMid: '#0b2260', gold: '#ffc95a', goldHot: '#ffe6a3', white: '#ffffff'};

export type TransitionType = 'cut' | 'whip' | 'zoom' | 'flash' | 'iris' | 'dip' | 'glitch';
export type Beat = {id: string; a: number; b: number; vo: string; kw: string[]; tr: TransitionType; music: string; sfx: string};

export const BEATS: Beat[] = [
  {id: 'hook', a: 0, b: 3.4, tr: 'cut', kw: ['farthest', 'silent'],
    vo: 'The farthest machine humans ever built… just went silent.',
    music: 'Sub-bass impact on frame 0, one cold sustained synth note.', sfx: 'Radio static swells, hard cut to silence on "silent".'},
  {id: 'distance', a: 3.4, b: 8.2, tr: 'whip', kw: ['Voyager', '1977', 'billion'],
    vo: 'Voyager 1. Launched in 1977. Now almost twenty-six billion kilometers from home.',
    music: '84 BPM sub-bass heartbeat starts.', sfx: 'Rising whoosh, counter ticks accelerate, thud when the number locks.'},
  {id: 'lightday', a: 8.2, b: 15.0, tr: 'zoom', kw: ['light-day', 'tomorrow', 'another'],
    vo: "That's one light-day. A message sent today arrives tomorrow, and the reply takes another day.",
    music: 'Rising high-string line.', sfx: 'Clock tick-tock accelerating, page flip, two sonar pings (send / return).'},
  {id: 'interstellar', a: 15.0, b: 22.0, tr: 'flash', kw: ['Jupiter', 'Saturn', '2012', 'interstellar'],
    vo: 'Built for Jupiter and Saturn, it kept going. In 2012, it became the first human-made object in interstellar space.',
    music: 'Brighter rising arpeggio.', sfx: 'One whoosh per planet, soft bubble pop at the heliopause.'},
  {id: 'record', a: 22.0, b: 29.5, tr: 'iris', kw: ['golden', 'record', 'kiss', 'bottle'],
    vo: "On its side: a golden record. Greetings in dozens of languages. Rain. A train. A kiss. Humanity's message in a bottle.",
    music: 'Warm solo piano melody (the beauty beat).', sfx: 'Vinyl crackle, then rain, train whistle and a soft kiss, each synced to its icon.'},
  {id: 'dying', a: 29.5, b: 36.5, tr: 'dip', kw: ['dying', 'four', 'watts'],
    vo: 'But Voyager is dying. Its plutonium power source fades by about four watts every year.',
    music: 'Piano cut off by a low drone, heartbeat returns.', sfx: 'Power-down sweep, electrical "bzzt" on each minus-4-watt pop.'},
  {id: 'instruments', a: 36.5, b: 43.5, tr: 'glitch', kw: ['switching', 'seven', 'dark'],
    vo: 'So NASA is switching it off, piece by piece. By spring, seven of its ten instruments were already dark.',
    music: 'Tension riser, pitch climbing.', sfx: 'Relay click for every window that goes dark.'},
  {id: 'silence', a: 43.5, b: 51.5, tr: 'cut', kw: ['nothing', 'signal', 'days'],
    vo: 'Then, in October… nothing. No signal. Engineers waited. Hours turned into days.',
    music: 'Drops to near silence: a faint heartbeat only.', sfx: 'One sonar ping with no echo, distant room hum.'},
  {id: 'answer', a: 51.5, b: 57.5, tr: 'whip', kw: ['answered', 'thruster'],
    vo: 'And then… it answered. A backup thruster had switched on.',
    music: 'Full release: strings swell, key lifts D minor to D major.', sfx: 'Rising whoosh into a bass drop, returning ping, crowd gasp.'},
  {id: 'future', a: 57.5, b: 64.5, tr: 'dip', kw: ['2030s', 'forty', 'thousand'],
    vo: 'It may keep talking into the early 2030s. Then it drifts on, and in forty thousand years, passes another star.',
    music: 'Hopeful, unresolved theme over a sustained high string.', sfx: 'Time-lapse whoosh, faint star shimmer.'},
  {id: 'cliff', a: 64.5, b: 70, tr: 'dip', kw: ['last', 'instrument', 'Part', 'two'],
    vo: 'When the last instrument dies… what will Voyager tell us? Part two.',
    music: 'Unresolved suspended chord, no final note.', sfx: 'One last radio blip that cuts off, then silence.'},
];

// ---- word timing (proportional to letters, with extra weight for pauses); replace with real transcript times when the voice exists ----
export type Word = {w: string; s: number; e: number; key: boolean};
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9-]/g, '');
const pauseWeight = (tok: string) => (/[…]$/.test(tok) ? 11 : /[.?!]$/.test(tok) ? 7 : /,$/.test(tok) ? 3 : 0);
export const beatWords = (b: Beat): Word[] => {
  const toks = b.vo.split(/\s+/);
  const t0 = b.a + 0.12, t1 = b.b - (b.id === 'cliff' ? 0.5 : 0.3);
  const wts = toks.map((k) => norm(k).length + 2);
  const total = wts.reduce((x, y) => x + y, 0) + toks.reduce((x, k) => x + pauseWeight(k), 0);
  let acc = 0; const kw = new Set(b.kw.map(norm));
  return toks.map((k, i) => {
    const s = t0 + ((t1 - t0) * acc) / total; acc += wts[i]; const e = t0 + ((t1 - t0) * acc) / total; acc += pauseWeight(k);
    return {w: k, s, e, key: kw.has(norm(k))};
  });
};
export const ALL_WORDS: Word[] = BEATS.flatMap(beatWords);
export const wordAt = (beatId: string, word: string): number => {
  const b = BEATS.find((x) => x.id === beatId)!; const w = beatWords(b).find((x) => norm(x.w) === norm(word));
  if (!w) throw new Error(`no word ${word} in ${beatId}`); return w.s;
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
