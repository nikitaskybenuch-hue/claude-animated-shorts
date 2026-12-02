import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Defs, Stars} from '../World';
import {BEATS, CHAPTERS, WORDS, FPS, TOTAL, C, Beat} from './timeline';
import {SCENES_A} from './scenesA';
import {SCENES_B} from './scenesB';
import {SCENES_C} from './scenesC';
import {clamp, ease, easeOut, FONT} from './art';
import {Dust} from '../shared/Polish';
import {makePages, SubsView, SW} from '../shared/SubsFromWords';

const SCENES: Record<string, React.FC<{t: number}>> = {...SCENES_A, ...SCENES_B, ...SCENES_C};
const PAGES = makePages(WORDS as SW[]);
const TR = 0.5;
const Backdrop: React.FC<{t: number}> = ({t}) => (
  <g><defs><linearGradient id="e6Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.navy0} /><stop offset="0.6" stopColor={C.navyMid} /><stop offset="1" stopColor={C.navy1} /></linearGradient></defs>
    <rect x={-100} y={-100} width={1280} height={2120} fill="url(#e6Sky)" /><g transform={`translate(${-((t * 4) % 300)} ${-t * 0.6 % 200})`}><Stars t={t} n={240} seed={606} y0={-200} y1={1500} /></g></g>
);
const enterStyle = (type: string, k: number, role: 'in' | 'out'): React.CSSProperties => {
  switch (type) {
    case 'whip': return role === 'in' ? {transform: `translateX(${(1 - k) * 1100}px)`} : {transform: `translateX(${-k * 320}px)`, opacity: 1 - k * 0.6};
    case 'zoom': return role === 'in' ? {transform: `scale(${2.0 - 1.0 * k})`, opacity: k, transformOrigin: '50% 40%'} : {transform: `scale(${1 + 0.4 * k})`, opacity: 1 - k, transformOrigin: '50% 40%'};
    case 'iris': return role === 'in' ? {clipPath: `circle(${k * 1700}px at 540px 760px)`} : {};
    default: return role === 'in' ? {opacity: k > 0.5 ? 1 : 0} : {opacity: k < 0.5 ? 1 : 0};
  }
};
const Card: React.FC<{t: number}> = ({t}) => {
  const c = CHAPTERS.find((c) => t >= c.a - 0.35 && t < c.b + 0.4); if (!c) return null;
  const kin = ease((t - (c.a - 0.35)) / 0.45), kout = 1 - ease((t - (c.b - 0.05)) / 0.45), k = Math.min(kin, kout); const lt = t - c.a;
  const n = String(c.n).padStart(2, '0'); const tk = easeOut((lt - 0.35) / 0.6), sk = easeOut((lt - 0.75) / 0.6);
  return <AbsoluteFill style={{background: C.navy0, opacity: k}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}><Defs />
      <circle cx={540} cy={760} r={260 + lt * 30} fill="none" stroke={C.gold} strokeWidth={3} opacity={0.35} /><circle cx={540} cy={760} r={330 + lt * 45} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.18} />
      <ellipse cx={540} cy={760} rx={520} ry={420} fill="url(#glow)" opacity={0.5} />
      <text x={540} y={830} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={300} letterSpacing={-6} fill={C.goldHot} opacity={easeOut(lt / 0.5)} transform={`translate(540 760) scale(${0.9 + 0.1 * easeOut(lt / 0.6)}) translate(-540 -760)`}>{n}</text>
      <text x={540} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} letterSpacing={14} fill={C.gold} opacity={easeOut(lt / 0.5)}>{`MOMENT ${c.n} OF 12`}</text>
      <text x={540} y={1010 + (1 - tk) * 30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={Math.min(70, Math.floor(980 / (c.title.length * 0.66)))} letterSpacing={2} fill={C.white} opacity={tk}>{c.title}</text>
      {Array.from({length: 12}).map((_, i) => <circle key={i} cx={540 + (i - 5.5) * 54} cy={1130} r={i + 1 === c.n ? 12 : 8} fill={i + 1 <= c.n ? C.goldHot : '#2a3f8a'} opacity={sk} />)}
    </svg></AbsoluteFill>;
};
const Hud: React.FC<{t: number}> = ({t}) => {
  const idx = CHAPTERS.filter((c) => t >= c.b).length; if (!idx) return null; const c = CHAPTERS[idx - 1]; const next = CHAPTERS[idx];
  const endT = next ? next.a : BEATS.find((b) => b.ch === 13)!.a; if (t > endT - 0.3) return null; const p = clamp((t - c.b) / (endT - c.b)); const k = easeOut((t - c.b) / 0.8) * clamp((endT - 0.3 - t) / 0.5);
  return <div style={{position: 'absolute', left: 90, right: 90, top: 96, opacity: k * 0.9, fontFamily: FONT}}>
    <div style={{display: 'flex', justifyContent: 'space-between', color: C.gold, fontWeight: 800, fontSize: 26, letterSpacing: 5}}><span>{`${String(c.n).padStart(2, '0')} / 12`}</span><span style={{color: '#c9d4ff'}}>{c.title}</span></div>
    <div style={{marginTop: 12, height: 5, borderRadius: 3, background: 'rgba(42,63,138,.8)'}}><div style={{width: `${p * 100}%`, height: 5, borderRadius: 3, background: C.goldHot, boxShadow: '0 0 12px rgba(255,201,90,.8)'}} /></div></div>;
};

export const Episode6Journey: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const live = BEATS.map((b, i) => ({b, i})).filter(({b, i}) => t >= b.a - (i ? 0.35 : 0) && t < (BEATS[i + 1] ? BEATS[i + 1].a + 0.15 : 1e9));
  const fade = clamp((t - (TOTAL - 0.8)) / 0.8);
  return (
    <AbsoluteFill style={{background: C.navy0}}>
      <Audio src={staticFile('ep06journey/audio.m4a')} />
      {live.map(({b, i}) => {
        const next = BEATS[i + 1]; const kIn = i ? ease((t - (b.a - 0.35)) / TR) : 1; const kOut = next ? ease((t - (next.a - 0.35)) / TR) : 0;
        const u = clamp((t - b.a) / Math.max(0.1, b.b - b.a)); const z = 1 + 0.06 * ease(u); const dx = Math.sin(t * 0.13 + i) * 8;
        const style = {...(kIn < 1 ? enterStyle(b.tr, kIn, 'in') : {}), ...(next && kOut > 0 ? enterStyle(next.tr, kOut, 'out') : {})};
        const S = SCENES[b.id];
        return (
          <AbsoluteFill key={b.id} style={style}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
              <Defs /><Backdrop t={t} /><g transform={`translate(540 760) scale(${z}) translate(${-540 + dx} -760)`}>{S ? <S t={t} /> : null}</g>
            </svg>
          </AbsoluteFill>
        );
      })}
      {BEATS.map((b, i) => { if (!i) return null; const k = clamp((t - (b.a - 0.35)) / TR); if (k <= 0 || k >= 1) return null; const m = Math.sin(k * Math.PI);
        if (b.tr === 'flash') return <AbsoluteFill key={b.id} style={{background: 'radial-gradient(circle at 50% 45%, #fff3cf, rgba(255,201,90,0) 75%)', opacity: m * 0.9}} />;
        if (b.tr === 'dip') return <AbsoluteFill key={b.id} style={{background: C.navy0, opacity: m}} />;
        if (b.tr === 'whip') return <AbsoluteFill key={b.id} style={{opacity: m * 0.7}}>{Array.from({length: 14}).map((_, j) => <div key={j} style={{position: 'absolute', left: 0, right: 0, top: j * 140 + (j % 3) * 22, height: 4 + (j % 4) * 3, background: 'linear-gradient(90deg, rgba(255,230,163,0), rgba(255,230,163,.85), rgba(255,230,163,0))', transform: `translateX(${(0.5 - k) * 1600}px)`}} />)}</AbsoluteFill>;
        if (b.tr === 'glitch') return <AbsoluteFill key={b.id} style={{opacity: m}}>{Array.from({length: 18}).map((_, j) => <div key={j} style={{position: 'absolute', left: ((j * 97 + Math.floor(t * 30) * 53) % 400) - 100, width: 700 + (j % 5) * 120, top: (j * 109) % 1900, height: 10 + (j % 4) * 14, background: j % 2 ? 'rgba(143,166,224,.65)' : 'rgba(255,201,90,.6)'}} />)}</AbsoluteFill>;
        if (b.tr === 'iris') return <AbsoluteFill key={b.id}><svg width={1080} height={1920}><circle cx={540} cy={760} r={k * 1700} fill="none" stroke={C.goldHot} strokeWidth={10} opacity={(1 - k) * 0.9} /></svg></AbsoluteFill>;
        return null; })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 52%, rgba(2,4,16,.55) 100%)'}} />
      <Dust t={t} />
      <Hud t={t} />
      <SubsView t={t} PAGES={PAGES} />
      <Card t={t} />
      <AbsoluteFill style={{background: C.navy0, opacity: fade}} />
    </AbsoluteFill>
  );
};
