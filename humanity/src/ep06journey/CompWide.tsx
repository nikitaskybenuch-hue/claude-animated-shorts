// 16:9 YouTube version (1920x1080) of Episode 6. Same scenes, timing and audio; the scene world is framed landscape.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Defs, Stars} from '../World';
import {BEATS, CHAPTERS, WORDS, FPS, TOTAL, C} from './timeline';
import {SCENES_A} from './scenesA';
import {SCENES_B} from './scenesB';
import {SCENES_C} from './scenesC';
import {clamp, ease, easeOut, FONT} from './art';
import {makePages, SubsView, SW} from '../shared/SubsFromWords';

const SCENES: Record<string, React.FC<{t: number}>> = {...SCENES_A, ...SCENES_B, ...SCENES_C};
const PAGES = makePages(WORDS as SW[]);
const TR = 0.5, S = 0.9, CX = 540, CY = 740;
const rnd = (i: number, k = 0) => { const q = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return q - Math.floor(q); };
const Backdrop: React.FC<{t: number}> = ({t}) => (
  <g><defs><linearGradient id="e6wSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.navy0} /><stop offset="0.6" stopColor={C.navyMid} /><stop offset="1" stopColor={C.navy1} /></linearGradient></defs>
    <rect x={-800} y={-200} width={2700} height={2400} fill="url(#e6wSky)" />
    {[-1, 0, 1].map((k) => <g key={k} transform={`translate(${k * 1080 - ((t * 4) % 300)} ${-(t * 0.6) % 200})`}><Stars t={t} n={200} seed={606 + k} y0={-200} y1={1500} /></g>)}</g>
);
const enterStyle = (type: string, k: number, role: 'in' | 'out'): React.CSSProperties => {
  switch (type) {
    case 'whip': return role === 'in' ? {transform: `translateX(${(1 - k) * 1900}px)`} : {transform: `translateX(${-k * 500}px)`, opacity: 1 - k * 0.6};
    case 'zoom': return role === 'in' ? {transform: `scale(${2.0 - 1.0 * k})`, opacity: k, transformOrigin: '50% 45%'} : {transform: `scale(${1 + 0.4 * k})`, opacity: 1 - k, transformOrigin: '50% 45%'};
    case 'iris': return role === 'in' ? {clipPath: `circle(${k * 1500}px at 960px 500px)`} : {};
    default: return role === 'in' ? {opacity: k > 0.5 ? 1 : 0} : {opacity: k < 0.5 ? 1 : 0};
  }
};
const Dust: React.FC<{t: number}> = ({t}) => <AbsoluteFill style={{pointerEvents: 'none'}}>{Array.from({length: 46}).map((_, i) => {
  const sp = 12 + rnd(i, 1) * 30, sz = 3 + rnd(i, 2) * 7, x = rnd(i, 3) * 1920 + Math.sin(t * (0.4 + rnd(i, 6)) + i) * 24, y = 1140 - ((t * sp + rnd(i, 5) * 1200) % 1200);
  const o = clamp(Math.min(y / 200, (1100 - y) / 140)) * (0.14 + 0.3 * (0.5 + 0.5 * Math.sin(t * (1 + rnd(i, 7) * 2) + i)));
  return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: sz, background: 'radial-gradient(circle, #fff2c8 0%, rgba(255,200,90,.7) 45%, rgba(255,190,70,0) 72%)', opacity: o, transform: 'scale(1.6)'}} />; })}</AbsoluteFill>;
const Card: React.FC<{t: number}> = ({t}) => {
  const c = CHAPTERS.find((c) => t >= c.a - 0.35 && t < c.b + 0.4); if (!c) return null;
  const kin = ease((t - (c.a - 0.35)) / 0.45), kout = 1 - ease((t - (c.b - 0.05)) / 0.45), k = Math.min(kin, kout); const lt = t - c.a;
  const tk = easeOut((lt - 0.35) / 0.6), sk = easeOut((lt - 0.75) / 0.6);
  return <AbsoluteFill style={{background: C.navy0, opacity: k}}><svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}><Defs />
    <circle cx={960} cy={500} r={230 + lt * 30} fill="none" stroke={C.gold} strokeWidth={3} opacity={0.35} /><circle cx={960} cy={500} r={300 + lt * 45} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.18} /><ellipse cx={960} cy={500} rx={620} ry={360} fill="url(#glow)" opacity={0.5} />
    <text x={960} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} letterSpacing={14} fill={C.gold} opacity={easeOut(lt / 0.5)}>{`MOMENT ${c.n} OF 12`}</text>
    <text x={960} y={590} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={260} letterSpacing={-6} fill={C.goldHot} opacity={easeOut(lt / 0.5)} transform={`translate(960 500) scale(${0.9 + 0.1 * easeOut(lt / 0.6)}) translate(-960 -500)`}>{String(c.n).padStart(2, '0')}</text>
    <text x={960} y={760 + (1 - tk) * 30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={78} letterSpacing={3} fill={C.white} opacity={tk}>{c.title}</text>
    {Array.from({length: 12}).map((_, i) => <circle key={i} cx={960 + (i - 5.5) * 54} cy={860} r={i + 1 === c.n ? 12 : 8} fill={i + 1 <= c.n ? C.goldHot : '#2a3f8a'} opacity={sk} />)}</svg></AbsoluteFill>;
};
const Hud: React.FC<{t: number}> = ({t}) => {
  const idx = CHAPTERS.filter((c) => t >= c.b).length; if (!idx) return null; const c = CHAPTERS[idx - 1]; const next = CHAPTERS[idx];
  const endT = next ? next.a : BEATS.find((b) => b.ch === 13)!.a; if (t > endT - 0.3) return null; const p = clamp((t - c.b) / (endT - c.b)); const k = easeOut((t - c.b) / 0.8) * clamp((endT - 0.3 - t) / 0.5);
  return <div style={{position: 'absolute', left: 60, top: 26, width: 900, whiteSpace: 'nowrap', opacity: k * 0.9, fontFamily: FONT}}>
    <div style={{display: 'flex', gap: 18, color: C.gold, fontWeight: 800, fontSize: 22, letterSpacing: 4}}><span>{`${String(c.n).padStart(2, '0')} / 12`}</span><span style={{color: '#c9d4ff'}}>{c.title}</span></div>
    <div style={{marginTop: 10, height: 4, borderRadius: 2, background: 'rgba(42,63,138,.8)'}}><div style={{width: `${p * 100}%`, height: 4, borderRadius: 2, background: C.goldHot, boxShadow: '0 0 10px rgba(255,201,90,.8)'}} /></div></div>;
};

export const Episode6Wide: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const live = BEATS.map((b, i) => ({b, i})).filter(({b, i}) => t >= b.a - (i ? 0.35 : 0) && t < (BEATS[i + 1] ? BEATS[i + 1].a + 0.15 : 1e9));
  const fade = clamp((t - (TOTAL - 0.8)) / 0.8);
  return (
    <AbsoluteFill style={{background: C.navy0}}>
      <Audio src={staticFile('ep06journey/audio.m4a')} />
      {live.map(({b, i}) => {
        const next = BEATS[i + 1]; const kIn = i ? ease((t - (b.a - 0.35)) / TR) : 1; const kOut = next ? ease((t - (next.a - 0.35)) / TR) : 0;
        const u = clamp((t - b.a) / Math.max(0.1, b.b - b.a)); const z = S * (1 + 0.05 * ease(u)); const dx = Math.sin(t * 0.13 + i) * 10;
        const style = {...(kIn < 1 ? enterStyle(b.tr, kIn, 'in') : {}), ...(next && kOut > 0 ? enterStyle(next.tr, kOut, 'out') : {})};
        const Sc = SCENES[b.id];
        return (
          <AbsoluteFill key={b.id} style={style}>
            <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
              <Defs /><g transform={`translate(960 540) scale(${z}) translate(${-CX + dx} ${-CY})`}><Backdrop t={t} />{Sc ? <Sc t={t} /> : null}</g>
            </svg>
          </AbsoluteFill>
        );
      })}
      {BEATS.map((b, i) => { if (!i) return null; const k = clamp((t - (b.a - 0.35)) / TR); if (k <= 0 || k >= 1) return null; const m = Math.sin(k * Math.PI);
        if (b.tr === 'flash') return <AbsoluteFill key={b.id} style={{background: 'radial-gradient(circle at 50% 45%, #fff3cf, rgba(255,201,90,0) 70%)', opacity: m * 0.9}} />;
        if (b.tr === 'dip') return <AbsoluteFill key={b.id} style={{background: C.navy0, opacity: m}} />;
        if (b.tr === 'whip') return <AbsoluteFill key={b.id} style={{opacity: m * 0.7}}>{Array.from({length: 10}).map((_, j) => <div key={j} style={{position: 'absolute', left: 0, right: 0, top: j * 110 + (j % 3) * 18, height: 4 + (j % 4) * 3, background: 'linear-gradient(90deg, rgba(255,230,163,0), rgba(255,230,163,.85), rgba(255,230,163,0))', transform: `translateX(${(0.5 - k) * 2600}px)`}} />)}</AbsoluteFill>;
        if (b.tr === 'glitch') return <AbsoluteFill key={b.id} style={{opacity: m}}>{Array.from({length: 14}).map((_, j) => <div key={j} style={{position: 'absolute', left: ((j * 97 + Math.floor(t * 30) * 53) % 700) - 200, width: 1100 + (j % 5) * 160, top: (j * 109) % 1060, height: 8 + (j % 4) * 12, background: j % 2 ? 'rgba(143,166,224,.65)' : 'rgba(255,201,90,.6)'}} />)}</AbsoluteFill>;
        if (b.tr === 'iris') return <AbsoluteFill key={b.id}><svg width={1920} height={1080}><circle cx={960} cy={500} r={k * 1500} fill="none" stroke={C.goldHot} strokeWidth={10} opacity={(1 - k) * 0.9} /></svg></AbsoluteFill>;
        return null; })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(2,4,16,.6) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(2,4,16,0) 78%, rgba(2,4,16,.55) 100%)'}} />
      <Dust t={t} />
      <Hud t={t} />
      <SubsView t={t} PAGES={PAGES} left={260} width={1400} top={900} height={160} maxFs={72} />
      <Card t={t} />
      <AbsoluteFill style={{background: C.navy0, opacity: fade}} />
    </AbsoluteFill>
  );
};
