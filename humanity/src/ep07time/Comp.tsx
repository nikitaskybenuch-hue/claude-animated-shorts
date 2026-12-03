import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Defs, Stars} from '../World';
import {BEATS, WORDS, FPS, TOTAL, C} from './timeline';
import {SCENES, Dial} from './scenes';
import {clamp, ease, easeOut, FONT} from '../ep06journey/art';
import {makePages, SubsView, SW} from '../shared/SubsFromWords';

const PAGES = makePages(WORDS as SW[]);
const TR = 0.55;
const Backdrop: React.FC<{t: number}> = ({t}) => (
  <g><defs><linearGradient id="e7Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.navy0} /><stop offset="0.55" stopColor={C.navyMid} /><stop offset="1" stopColor={C.navy1} /></linearGradient></defs>
    <rect x={-300} y={-300} width={1700} height={2600} fill="url(#e7Sky)" /><g transform={`rotate(${t * 0.6} 540 760)`}><Stars t={t} n={260} seed={707} y0={-400} y1={1700} /></g></g>
);
/** the signature transition of this Short: a clock hand sweeps round and reveals the next scene */
const sweepClip = (k: number) => { const a = k * Math.PI * 2; const pts = ['540 760', '540 -2000']; for (let s = 0; s <= 24; s++) { const u = (s / 24) * a; pts.push(`${540 + Math.sin(u) * 3000} ${760 - Math.cos(u) * 3000}`); } return `polygon(${pts.map((p) => p.split(' ').map((v) => v + 'px').join(' ')).join(', ')})`; };
const enterStyle = (type: string, k: number, role: 'in' | 'out'): React.CSSProperties => {
  switch (type) {
    case 'sweep': return role === 'in' ? {clipPath: sweepClip(k)} : {};
    case 'zoom': return role === 'in' ? {transform: `scale(${2.0 - k})`, opacity: k, transformOrigin: '50% 40%'} : {transform: `scale(${1 + 0.35 * k})`, opacity: 1 - k, transformOrigin: '50% 40%'};
    case 'iris': return role === 'in' ? {clipPath: `circle(${k * 1700}px at 540px 720px)`} : {};
    default: return role === 'in' ? {opacity: k > 0.5 ? 1 : 0} : {opacity: k < 0.5 ? 1 : 0};
  }
};
/** retention HUD: a small clock whose hand sweeps once over the whole Short, with the question it promises to answer */
const Hud: React.FC<{t: number}> = ({t}) => {
  const p = clamp(t / TOTAL); const ans = BEATS.find((b) => b.id === 'b13')!; const solved = t > ans.a + 4; const k = easeOut((t - 1.5) / 0.8);
  return <div style={{position: 'absolute', left: 0, right: 0, top: 88, display: 'flex', justifyContent: 'center', opacity: k, fontFamily: FONT}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '10px 22px 10px 12px', borderRadius: 40, background: 'rgba(5,10,30,.75)', border: `2px solid ${C.gold}`}}>
      <svg width={46} height={46} viewBox="-23 -23 46 46"><circle r={20} fill="none" stroke="#2a3f8a" strokeWidth={4} /><path d={`M 0 -20 A 20 20 0 ${p > 0.5 ? 1 : 0} 1 ${Math.sin(p * 2 * Math.PI) * 20} ${-Math.cos(p * 2 * Math.PI) * 20}`} fill="none" stroke={C.goldHot} strokeWidth={4} strokeLinecap="round" /><line x1={0} y1={0} x2={Math.sin(p * 2 * Math.PI) * 14} y2={-Math.cos(p * 2 * Math.PI) * 14} stroke="#fff" strokeWidth={3} strokeLinecap="round" /></svg>
      <span style={{color: solved ? C.goldHot : '#fff', fontWeight: 900, fontSize: 30, letterSpacing: 3}}>{solved ? 'WHY 60? ✓ SOLVED' : 'WHY 60?'}</span></div></div>;
};

export const Episode7Time: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const live = BEATS.map((b, i) => ({b, i})).filter(({b, i}) => t >= b.a - (i ? 0.35 : 0) && t < (BEATS[i + 1] ? BEATS[i + 1].a + 0.2 : 1e9));
  return (
    <AbsoluteFill style={{background: C.navy0}}>
      <Audio src={staticFile('ep07time/audio.m4a')} />
      {live.map(({b, i}) => {
        const next = BEATS[i + 1]; const kIn = i ? ease((t - (b.a - 0.35)) / TR) : 1; const kOut = next ? ease((t - (next.a - 0.35)) / TR) : 0;
        const u = clamp((t - b.a) / Math.max(0.1, b.b - b.a)); const z = 1 + 0.05 * ease(u);
        const style = {...(kIn < 1 ? enterStyle(b.tr, kIn, 'in') : {}), ...(next && kOut > 0 ? enterStyle(next.tr, kOut, 'out') : {})};
        const S = SCENES[b.id];
        return <AbsoluteFill key={b.id} style={style}><svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}><Defs /><Backdrop t={t} /><g transform={`translate(540 760) scale(${z}) translate(-540 -760)`}><S t={t} /></g></svg></AbsoluteFill>;
      })}
      {BEATS.map((b, i) => { if (!i) return null; const k = clamp((t - (b.a - 0.35)) / TR); if (k <= 0 || k >= 1) return null; const m = Math.sin(k * Math.PI);
        if (b.tr === 'sweep') { const a = k * Math.PI * 2; return <AbsoluteFill key={b.id}><svg width={1080} height={1920}><line x1={540} y1={760} x2={540 + Math.sin(a) * 1600} y2={760 - Math.cos(a) * 1600} stroke={C.goldHot} strokeWidth={10} opacity={0.9} /><line x1={540} y1={760} x2={540 + Math.sin(a) * 1600} y2={760 - Math.cos(a) * 1600} stroke={C.gold} strokeWidth={40} opacity={0.2} /><circle cx={540} cy={760} r={18} fill={C.goldHot} /></svg></AbsoluteFill>; }
        if (b.tr === 'flash') return <AbsoluteFill key={b.id} style={{background: 'radial-gradient(circle at 50% 40%, #fff3cf, rgba(255,201,90,0) 75%)', opacity: m * 0.9}} />;
        if (b.tr === 'glitch') return <AbsoluteFill key={b.id} style={{opacity: m}}>{Array.from({length: 18}).map((_, j) => <div key={j} style={{position: 'absolute', left: ((j * 97 + Math.floor(t * 30) * 53) % 400) - 100, width: 700 + (j % 5) * 120, top: (j * 109) % 1900, height: 10 + (j % 4) * 14, background: j % 2 ? 'rgba(143,166,224,.65)' : 'rgba(255,201,90,.6)'}} />)}</AbsoluteFill>;
        if (b.tr === 'iris') return <AbsoluteFill key={b.id}><svg width={1080} height={1920}><circle cx={540} cy={720} r={k * 1700} fill="none" stroke={C.goldHot} strokeWidth={10} opacity={(1 - k) * 0.9} /></svg></AbsoluteFill>;
        return null; })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 52%, rgba(2,4,16,.55) 100%)'}} />
      <Hud t={t} />
      <SubsView t={t} PAGES={PAGES} />
    </AbsoluteFill>
  );
};

/** cover / thumbnail: vertical (Shorts) and 16:9 (YouTube) */
export const Ep7Cover: React.FC<{wide?: boolean}> = ({wide = false}) => {
  const W_ = wide ? 1280 : 1080, H_ = wide ? 720 : 1920;
  return <AbsoluteFill style={{background: C.navy0}}><svg width={W_} height={H_} viewBox={`0 0 ${W_} ${H_}`}><Defs />
    <defs><linearGradient id="cvSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.navy0} /><stop offset="0.6" stopColor={C.navyMid} /><stop offset="1" stopColor={C.navy1} /></linearGradient></defs>
    <rect width={W_} height={H_} fill="url(#cvSky)" /><Stars t={2} n={wide ? 160 : 260} seed={77} y0={0} y1={H_} />
    {wide ? <g><g><Dial x={250} y={360} r={215} h={11.9} m={59} s={59} /></g>
        <path d="M 360 360 L 360 140" stroke={C.goldHot} strokeWidth={6} opacity={0} />
        <text x={850} y={270} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill={C.goldHot} stroke={C.navy0} strokeWidth={10} paintOrder="stroke">WHY 60?</text>
        <text x={850} y={380} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} letterSpacing={2} fill="#fff" stroke={C.navy0} strokeWidth={8} paintOrder="stroke">A 4,000-YEAR-OLD SECRET</text>
        <text x={850} y={450} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} letterSpacing={2} fill={C.gold} stroke={C.navy0} strokeWidth={6} paintOrder="stroke">IN EVERY CLOCK</text>
        <g transform="translate(850 570)"><rect x={-210} y={-38} width={420} height={76} rx={38} fill={C.gold} /><text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill="#050a1e">BABYLON → YOU</text></g></g>
      : <g><text x={540} y={330} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={185} fill={C.goldHot} stroke={C.navy0} strokeWidth={14} paintOrder="stroke">WHY 60?</text>
        <Dial x={540} y={900} r={380} h={11.9} m={59} s={59} />
        <text x={540} y={1460} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={74} letterSpacing={2} fill="#fff" stroke={C.navy0} strokeWidth={10} paintOrder="stroke">A 4,000-YEAR-OLD</text>
        <text x={540} y={1550} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={74} letterSpacing={2} fill={C.gold} stroke={C.navy0} strokeWidth={10} paintOrder="stroke">SECRET IN EVERY CLOCK</text></g>}
  </svg></AbsoluteFill>;
};
