import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import timeline from '../public/timeline.json';
import words from './words.json';
import {CUTS, SCENES} from './shots';
import {Stage} from './fx';

const FPS = 30;
type Wd = {w: string; s: number; e: number};
import kw from './keywords.json';
const RED: string[] = kw.red; const YEL: string[] = kw.yellow;
const norm = (w: string) => w.toLowerCase().replace(/[^а-яё]/g, '');
const colorOf = (w: string, strict: boolean) => {const n = norm(w); if (!n) return '#fff'; if (RED.some((r) => n.startsWith(r))) return '#ff3a4a'; if (YEL.some((r) => (r.length < 2 ? n === r : n.startsWith(r)))) return strict ? '#ffd23a' : '#ffd23a'; return '#fff';};

// ---- subtitle chunks (absolute seconds)
type Chunk = {s: number; e: number; ws: Wd[]; scene: number};
const chunks: Chunk[] = [];
timeline.scenes.forEach((sc) => {
  const ws = (words as Record<string, {words: Wd[]}>)[String(sc.n)].words;
  let cur: Wd[] = [];
  const flush = () => {if (cur.length) {chunks.push({s: sc.voiceAt + cur[0].s, e: sc.voiceAt + cur[cur.length - 1].e, ws: cur, scene: sc.n}); cur = [];}};
  ws.forEach((w, i) => {
    cur.push(w);
    const last = /[.!?:]$/.test(w.w) || w.w.endsWith('—');
    if (cur.length >= 3 || last || (cur.length >= 2 && /[,]$/.test(w.w)) || (kw as any).splitOn?.includes(w.w) && i > 3) flush();
  });
  flush();
});

const Subs: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const idx = chunks.findIndex((c, i) => t >= c.s - 0.04 && t < (chunks[i + 1] && chunks[i + 1].s - 0.04 < c.e + 0.18 ? chunks[i + 1].s - 0.04 : c.e + 0.18));
  if (idx < 0) return null;
  const c = chunks[idx]; const k = interpolate(t - (c.s - 0.04), [0, 0.14], [0, 1], {extrapolateRight: 'clamp'});
  const sc = 0.92 + 0.08 * k;
  const top = (kw as any).topFrom && c.scene === (kw as any).topFrom.scene && c.s > timeline.scenes[(kw as any).topFrom.scene - 1].start + (kw as any).topFrom.after ? 90 : 1215;
  return (
    <div style={{position: 'absolute', left: 60, width: 960, top, height: 330, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', transform: `scale(${sc})`, opacity: k}}>
      <div style={{font: '900 92px Inter', lineHeight: 1.08, textTransform: 'uppercase', letterSpacing: 1, WebkitTextStroke: '11px #000', strokeLinejoin: 'round', paintOrder: 'stroke fill', textShadow: '0 8px 30px rgba(0,0,0,.85)'}}>
        {c.ws.filter((w) => norm(w.w) !== '').map((w, i) => <span key={i} style={{color: colorOf(w.w, false), marginRight: 22, display: 'inline-block'}}>{w.w.replace(/[.,]$/, '')}</span>)}
      </div>
    </div>
  );
};

const findWord = (ws: Wd[], spec: string, after: number) => {const [w, nth] = spec.split('#'); let need = nth ? parseInt(nth, 10) : 1; const n = norm(w); for (let i = after + 1; i < ws.length; i++) if (norm(ws[i].w) === n && --need === 0) return i; throw new Error('cut word not found: ' + spec);};
const Scene: React.FC<{n: number; dur: number; voiceOff: number}> = ({n, dur, voiceOff}) => {
  const defs = SCENES[n - 1]; const tot = defs.reduce((a, s) => a + s.w, 0);
  const ws = (words as Record<string, {words: Wd[]}>)[String(n)].words;
  const vt = (i: number) => Math.round((voiceOff + ws[i].s) * FPS);
  let lastIdx = -1;
  const starts = defs.map((_, i) => {
    if (i === 0) return 0; const c = CUTS[n - 1][i - 1];
    if (c === 'end') return dur - Math.round(((timeline as any).outro ?? 3.0) * FPS);
    if (typeof c === 'number') return Math.max(10, vt(c) - 3);
    if (typeof c === 'string') {const k = findWord(ws, c, lastIdx); lastIdx = k; return Math.max(10, vt(k) - 3);}
    return Math.round(dur * defs.slice(0, i).reduce((a, x) => a + x.w, 0) / tot);
  });
  return <>{defs.map((s, i) => {
    const from = starts[i]; const d = (i === defs.length - 1 ? dur : starts[i + 1]) - from;
    return <Sequence key={i} from={from} durationInFrames={d}><ShotRun def={s} d={d} vt={(k) => vt(k) - from} /></Sequence>;
  })}</>;
};
const ShotRun: React.FC<{def: (typeof SCENES)[0][0]; d: number; vt: (i: number) => number}> = ({def, d, vt}) => {
  const t = useCurrentFrame();
  return <AbsoluteFill>{def.render({t, d, vt})}{def.intro && def.intro !== 'cut' ? <IntroFx kind={def.intro} t={t} /> : null}</AbsoluteFill>;
};
const IntroFx: React.FC<{kind: string; t: number}> = ({kind, t}) => {
  if (kind === 'flash') return <AbsoluteFill style={{background: '#fff', opacity: interpolate(t, [0, 5], [0.5, 0], {extrapolateRight: 'clamp'})}} />;
  if (kind === 'dip') return <AbsoluteFill style={{background: '#000', opacity: interpolate(t, [0, 6], [0.9, 0], {extrapolateRight: 'clamp'})}} />;
  if (kind === 'whip') return <AbsoluteFill style={{background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.25), transparent)', opacity: interpolate(t, [0, 7], [1, 0], {extrapolateRight: 'clamp'}), transform: `translateX(${interpolate(t, [0, 7], [-600, 700], {extrapolateRight: 'clamp'})}px)`}} />;
  return null;
};

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [Math.round(timeline.total * FPS) - 10, Math.round(timeline.total * FPS) - 1], [0, 1], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('mix.wav')} />
      {timeline.scenes.map((sc) => (
        <Sequence key={sc.n} from={Math.round(sc.start * FPS)} durationInFrames={Math.round(sc.dur * FPS)}><Scene n={sc.n} dur={Math.round(sc.dur * FPS)} voiceOff={sc.voiceAt - sc.start} /></Sequence>
      ))}
      <Subs />
      <AbsoluteFill style={{background: '#000', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};
export const TOTAL_FRAMES = Math.round(timeline.total * FPS);
