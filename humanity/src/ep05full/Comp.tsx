import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Defs, Stars} from '../World';
import layout from './layout.json';
import {SCENES as S3} from '../ep03voyager/scenes';
import {SCENES as S4} from '../ep04voyager2/scenes';
import {NewHook, NewReveal, NewDot, NewEnd, NP} from './newScenes';
import {Dust} from '../shared/Polish';
import {clamp, ease, FONT} from '../ep03voyager/art';

export const FPS = 30;
export const TOTAL: number = (layout as any).total;
const C = {navy0: '#02050f', navy1: '#1a3a86', navyMid: '#0b2260', gold: '#ffc95a', goldHot: '#ffe6a3', white: '#ffffff'};
type Item = {id: string; src: 'new' | 'e3' | 'e4'; a: number; b: number; tr: string; off: number};
const ITEMS: Item[] = (layout as any).items;
const MARKS: Record<string, number> = (layout as any).marks;
const NEW: Record<string, React.FC<NP>> = {hook: NewHook, reveal: NewReveal, dot: NewDot, end: NewEnd};
const TR = 0.5;

const Backdrop: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs><linearGradient id="vgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.navy0} /><stop offset="0.6" stopColor={C.navyMid} /><stop offset="1" stopColor={C.navy1} /></linearGradient></defs>
    <rect x={-100} y={-100} width={1280} height={2120} fill="url(#vgSky)" />
    <g transform={`translate(${-t * 5} ${-t * 1.5})`}><Stars t={t} n={260} seed={91} y0={-200} y1={1500} /></g>
  </g>
);
const enterStyle = (type: string, k: number, role: 'in' | 'out'): React.CSSProperties => {
  switch (type) {
    case 'whip': return role === 'in' ? {transform: `translateX(${(1 - k) * 1100}px)`} : {transform: `translateX(${-k * 320}px)`, opacity: 1 - k * 0.6};
    case 'zoom': return role === 'in' ? {transform: `scale(${2.1 - 1.1 * k})`, opacity: k, transformOrigin: '50% 40%'} : {transform: `scale(${1 + 0.4 * k})`, opacity: 1 - k, transformOrigin: '50% 40%'};
    case 'iris': return role === 'in' ? {clipPath: `circle(${k * 1700}px at 540px 700px)`} : {};
    default: return role === 'in' ? {opacity: k > 0.5 ? 1 : 0} : {opacity: k < 0.5 ? 1 : 0};
  }
};

// ---- subtitle pages (<= 26 chars, <= 5 words, no one-word fragments) from the REAL word times ----
type W = {w: string; s: number; e: number; key: boolean; beat: string};
const WORDS: W[] = (layout as any).words;
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9-]/g, '');
const PAGES = (() => {
  const pages: W[][] = []; const byBeat: W[][] = []; let last = '';
  WORDS.forEach((w) => { if (w.beat !== last) { byBeat.push([]); last = w.beat; } byBeat[byBeat.length - 1].push(w); });
  byBeat.forEach((ws) => {
    let cur: W[] = []; const flush = () => { if (cur.length) { pages.push(cur); cur = []; } };
    ws.forEach((w) => { if (cur.length && ([...cur, w].map((x) => x.w).join(' ').length > 26 || cur.length >= 5)) flush(); cur.push(w); if (/[.?!…]$/.test(w.w) || (/,$/.test(w.w) && cur.length >= 3)) flush(); }); flush();
  });
  for (let k = 1; k < pages.length; k++) if (pages[k].length === 1 && !/[.?!…]$/.test(pages[k - 1][pages[k - 1].length - 1].w) && pages[k - 1].length >= 3) {
    const mv = Math.min(2, pages[k - 1].length - 2); pages[k] = [...pages[k - 1].slice(-mv), ...pages[k]]; pages[k - 1] = pages[k - 1].slice(0, -mv);
  }
  return pages.map((p, k) => { const nxt = k + 1 < pages.length ? pages[k + 1][0].s - 0.08 : 99; return {s: p[0].s - 0.08, e: Math.min(p[p.length - 1].e + 0.35, nxt), words: p}; });
})();
const Subs: React.FC<{t: number}> = ({t}) => {
  const k = PAGES.findIndex((p) => t >= p.s && t < p.e); const p = PAGES[k]; if (!p) return null;
  const inK = ease((t - p.s) / 0.14), nx = PAGES[k + 1], abut = nx && nx.s - p.e < 0.12, outK = abut ? 1 : clamp((p.e - t) / 0.14);
  const CW = 0.76, GAP = 0.42, Wd = 900; const lines = (fs: number) => { let n = 1, cur = 0; for (const w of p.words) { const wd = w.w.length * CW * fs; const add = cur === 0 ? wd : cur + GAP * fs + wd; if (add > Wd && cur > 0) { n++; cur = wd; } else cur = add; } return n; };
  let fs = 100; while (fs > 60 && lines(fs) > 2) fs -= 2;
  return (
    <div style={{position: 'absolute', left: 90, width: 900, top: 1325, height: 250, display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', columnGap: fs * 0.42, rowGap: 4, opacity: Math.min(inK, outK), transform: `translateY(${(1 - inK) * 22}px) scale(${0.95 + 0.05 * inK})`}}>
      {p.words.map((w, i) => { const spoken = t >= w.s, cur = t >= w.s && t < w.e; const pop = cur ? 1 + 0.08 * Math.sin(clamp((t - w.s) / 0.16) * Math.PI) : 1;
        return <span key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: fs * (w.key ? 1.06 : 1), lineHeight: 1.06, letterSpacing: -1.5, textTransform: 'uppercase', color: w.key ? C.gold : cur ? C.goldHot : C.white, opacity: spoken ? 1 : 0.5, WebkitTextStroke: `${Math.round(fs * 0.13)}px ${C.navy0}`, paintOrder: 'stroke fill', display: 'inline-block', transform: `scale(${pop})`, textShadow: w.key || cur ? '0 0 34px rgba(255,190,60,.55), 0 8px 0 rgba(2,5,15,.5)' : '0 8px 0 rgba(2,5,15,.5)'}}>{w.w}</span>; })}
    </div>
  );
};

const renderScene = (it: Item, t: number) => {
  if (it.src === 'new') { const N = NEW[it.id]; return <N t={t} a={it.a} b={it.b} m={MARKS} />; }
  const S = (it.src === 'e3' ? S3 : S4)[it.id]; return <S t={t - it.off} />;
};

export const Episode5Full: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const live = ITEMS.map((b, i) => ({b, i})).filter(({b, i}) => t >= b.a - (i ? 0.35 : 0) && t < (ITEMS[i + 1] ? ITEMS[i + 1].a + 0.15 : 1e9));
  const fade = clamp((t - (TOTAL - 0.8)) / 0.8);
  return (
    <AbsoluteFill style={{background: C.navy0}}>
      <Audio src={staticFile('ep05full/audio.wav')} />
      {live.map(({b, i}) => {
        const next = ITEMS[i + 1]; const kIn = i ? ease((t - (b.a - 0.35)) / TR) : 1; const kOut = next ? ease((t - (next.a - 0.35)) / TR) : 0;
        const z1 = b.id === 'silence' || b.id === 'needle' ? 1.05 : 1.1; const z = 1 + (z1 - 1) * clamp((t - b.a) / Math.max(0.1, b.b - b.a));
        const style = {...(kIn < 1 ? enterStyle(b.tr, kIn, 'in') : {}), ...(next && kOut > 0 ? enterStyle(next.tr, kOut, 'out') : {})};
        return (
          <AbsoluteFill key={b.src + b.id} style={style}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
              <Defs /><Backdrop t={t} /><g transform={`translate(540 700) scale(${z}) translate(-540 -700)`}>{renderScene(b, t)}</g>
            </svg>
          </AbsoluteFill>
        );
      })}
      {ITEMS.map((b, i) => { if (!i) return null; const k = clamp((t - (b.a - 0.35)) / TR); if (k <= 0 || k >= 1) return null; const m = Math.sin(k * Math.PI);
        if (b.tr === 'flash') return <AbsoluteFill key={b.src + b.id} style={{background: 'radial-gradient(circle at 50% 45%, #fff3cf, rgba(255,201,90,0) 75%)', opacity: m * 0.95}} />;
        if (b.tr === 'dip') return <AbsoluteFill key={b.src + b.id} style={{background: C.navy0, opacity: m}} />;
        if (b.tr === 'whip') return <AbsoluteFill key={b.src + b.id} style={{opacity: m * 0.7}}>{Array.from({length: 14}).map((_, j) => <div key={j} style={{position: 'absolute', left: 0, right: 0, top: j * 140 + (j % 3) * 22, height: 4 + (j % 4) * 3, background: 'linear-gradient(90deg, rgba(255,230,163,0), rgba(255,230,163,.85), rgba(255,230,163,0))', transform: `translateX(${(0.5 - k) * 1600}px)`}} />)}</AbsoluteFill>;
        if (b.tr === 'glitch') return <AbsoluteFill key={b.src + b.id} style={{opacity: m}}>{Array.from({length: 18}).map((_, j) => <div key={j} style={{position: 'absolute', left: ((j * 97 + Math.floor(t * 30) * 53) % 400) - 100, width: 700 + (j % 5) * 120, top: (j * 109) % 1900, height: 10 + (j % 4) * 14, background: j % 2 ? 'rgba(143,166,224,.65)' : 'rgba(255,201,90,.6)'}} />)}</AbsoluteFill>;
        if (b.tr === 'iris') return <AbsoluteFill key={b.src + b.id}><svg width={1080} height={1920}><circle cx={540} cy={700} r={k * 1700} fill="none" stroke={C.goldHot} strokeWidth={10} opacity={(1 - k) * 0.9} /></svg></AbsoluteFill>;
        return null; })}
      <Dust t={t} />
      <Subs t={t} />
      <AbsoluteFill style={{background: C.navy0, opacity: fade}} />
    </AbsoluteFill>
  );
};
