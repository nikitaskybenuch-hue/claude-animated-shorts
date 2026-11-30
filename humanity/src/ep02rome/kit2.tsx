import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {clamp, lerp, rngOf, W} from '../theme';
import {Glow} from '../World';
import {Person} from '../Person2';
export {Cam, Fog, Motes, Rays, Grass, Hut, Defs2, e3, ei3, eio, pr, FPS, SH} from '../ep01hq/kit';
import {NightSky as BaseSky} from '../ep01hq/kit';
// night sky with the gradient continued smoothly below the horizon (no hard edge on map/water scenes)
export const NightSky: React.FC<React.ComponentProps<typeof BaseSky>> = (props) => (
  <g><BaseSky {...props} /><defs><linearGradient id="skyExt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24489c" /><stop offset="0.5" stopColor="#0d1f60" /><stop offset="1" stopColor="#050b26" /></linearGradient></defs><rect x={-400} y={1698} width={1880} height={900} fill="url(#skyExt)" /></g>
);
export const M: any = (TL as any).marks;
export const EV: any = (TL as any).ev;
export const PAGES: any[] = (TL as any).pages;
export const TOTAL: number = (TL as any).total;
export const useT = (from: number) => (from + useCurrentFrame()) / 30;

// ============ stylised 2D map of the Mediterranean world (lon -10..45, lat 28..54) ============
const PXD = 19.6, PYD = 25.4, MX0 = 0, MY0 = 560;
export const P = (lon: number, lat: number): [number, number] => [MX0 + (lon + 10) * PXD, MY0 + (54 - lat) * PYD];
const pts = (a: number[][]) => a.map(([lo, la]) => P(lo, la).join(',')).join(' ');
const ATL = [[-10.5, 54.5], [-10.5, 35.5], [-9.3, 36.9], [-9.5, 38.8], [-8.9, 41.1], [-9.3, 43.0], [-8.0, 43.8], [-2.0, 43.5], [-1.3, 46.0], [-2.4, 47.2], [-4.7, 48.3], [-3.0, 48.8], [-1.6, 49.6], [0.2, 49.5], [1.5, 50.9], [3.0, 51.4], [4.0, 52.2], [5.0, 53.2], [7.0, 53.6], [8.4, 54.2], [8.4, 54.5]];
const MED = [[-5.6, 35.95], [-2.0, 35.2], [1.0, 36.5], [3.0, 36.8], [6.0, 37.0], [8.5, 36.9], [10.2, 37.3], [11.1, 36.9], [10.9, 35.5], [10.3, 34.2], [11.5, 33.3], [13.5, 32.9], [15.2, 32.3], [17.8, 31.2], [19.5, 30.3], [20.1, 31.0], [21.8, 32.9], [23.5, 32.9], [25.2, 31.7], [28.0, 31.2], [30.2, 31.4], [32.0, 31.3], [34.2, 31.3], [34.9, 32.8], [35.6, 34.4], [35.9, 35.8], [36.0, 36.6], [34.5, 36.8], [33.0, 36.2], [31.0, 36.8], [29.5, 36.2], [27.8, 36.7], [27.2, 37.6], [26.7, 38.6], [26.3, 39.4], [26.6, 40.2], [25.6, 40.5], [24.0, 40.8], [23.0, 40.3], [23.6, 39.4], [22.9, 38.9], [24.0, 38.1], [23.2, 36.7], [22.5, 36.4], [21.6, 36.9], [21.2, 38.3], [20.3, 39.7], [19.5, 41.2], [18.7, 42.4], [16.5, 43.5], [15.2, 44.2], [13.8, 45.3], [12.4, 45.2], [12.5, 44.2], [13.6, 43.5], [14.5, 42.2], [16.1, 41.9], [18.0, 40.5], [18.5, 40.1], [17.2, 39.9], [16.6, 39.0], [17.1, 38.4], [16.0, 37.95], [15.7, 38.0], [15.7, 38.6], [16.0, 39.5], [15.3, 40.1], [14.0, 40.8], [13.2, 41.3], [12.3, 41.8], [11.0, 42.5], [10.3, 43.6], [9.6, 44.2], [8.5, 44.3], [7.2, 43.8], [5.6, 43.3], [4.0, 43.4], [3.2, 42.5], [3.0, 41.8], [1.2, 41.1], [0.2, 40.2], [-0.3, 39.2], [0.0, 38.6], [-0.7, 37.6], [-1.7, 36.8], [-4.5, 36.7]];
const BLACK = [[28.0, 41.2], [29.5, 41.2], [32, 41.8], [35, 42.1], [37.5, 41.0], [41.5, 41.2], [41.6, 42.8], [39, 44.3], [37, 45.2], [35.2, 45.2], [33.5, 44.4], [32.2, 45.5], [30.5, 46.3], [29.7, 45.2], [28.7, 43.5], [28.0, 42.3]];
const ISL: {p: number[][]; stage: number}[] = [
  {p: [[12.4, 38.1], [13.3, 38.2], [15.6, 38.25], [15.2, 37.0], [15.0, 36.7], [14.0, 37.0], [12.7, 37.6]], stage: 146},
  {p: [[8.4, 41.2], [9.2, 41.25], [9.8, 40.6], [9.65, 39.4], [9.0, 38.9], [8.4, 39.0], [8.2, 40.0]], stage: 146},
  {p: [[8.6, 42.9], [9.4, 43.0], [9.55, 42.1], [9.3, 41.4], [8.7, 41.6], [8.55, 42.3]], stage: 146},
  {p: [[23.5, 35.6], [26.2, 35.3], [26.0, 35.0], [23.6, 35.2]], stage: 44},
  {p: [[32.3, 35.0], [34.5, 35.6], [34.0, 34.9], [32.6, 34.6]], stage: 44},
  {p: [[-5.7, 50.1], [-3, 50.6], [1.3, 51.1], [1.7, 52.6], [0.2, 53.6], [-1.5, 54], [-3.2, 54], [-3.1, 53.3], [-4.5, 53.3], [-4.5, 52], [-5.3, 51.7], [-3.5, 51.4], [-5, 50.5]], stage: 117},
  {p: [[-10, 51.6], [-6.1, 52.2], [-6.1, 54], [-9.5, 54]], stage: 0},
];
export const ROME = P(12.5, 41.9);
// territories (coarse hulls; the sea is painted over them, so only land glows). Each stage includes the earlier ones.
const T264 = [[7.4, 44.6], [13.0, 44.6], [14.5, 42.2], [16.5, 41.9], [19, 40.2], [16.5, 37.8], [15.4, 38.5], [9, 44.0]];
const T146 = [[[12.3, 37.5], [15.8, 38.5], [15.2, 36.5]], [[8, 41.3], [9.8, 41.3], [9.8, 38.9], [8, 38.9]], [[7, 46], [13.5, 46], [13.5, 44.6], [7, 44.6]], [[-6.5, 36], [3.3, 36.5], [3.3, 42.5], [0, 42.5], [-2, 40.5], [-6.5, 38.5]], [[8, 35], [11.5, 37.6], [11.5, 33], [8, 34]], [[19.5, 39], [26.5, 41.5], [26.5, 38], [22, 36.3], [19.5, 38]]];
const T44 = [[[-2, 43.4], [7.5, 43.2], [7.5, 46], [7.5, 51], [4, 51.4], [-4.8, 48.5]], [[-9.5, 36], [3.3, 36.5], [3.3, 42.8], [-9.5, 43.7]], [[13, 45.8], [20, 42], [22.5, 41], [19.5, 39], [13.5, 44.2]], [[26, 36.5], [41, 36.5], [41, 41.8], [26, 41.8]], [[35.5, 32.8], [41, 32.8], [41, 36.6], [35.5, 36.6]], [[9, 32], [24.5, 32], [24.5, 33.6], [9, 33.6]]];
const T117 = [[-10, 30.5], [-10, 44], [-5, 48.5], [-5.7, 50], [-5.5, 53], [-3, 54], [1.7, 54], [1.7, 52.8], [7.2, 52.1], [8, 50], [10.5, 48.8], [14, 48.4], [17, 48], [21, 48.3], [26.5, 48.2], [28, 45.5], [29.6, 45.0], [29.6, 41.6], [41, 41.8], [45, 40.5], [45, 32], [39, 30.5], [34.5, 29.5], [34.5, 28], [25, 28], [25, 30.5]];
const GOLD = '#ffcf70';
const Terr: React.FC<{poly: number[][]; a: number; g: string}> = ({poly, a, g}) => a > 0.01 ? (<g opacity={a}><polygon points={pts(poly)} fill="#ffb83f" opacity={0.22} stroke="#ffd98a" strokeWidth={30} strokeLinejoin="round" strokeOpacity={0.14} /><polygon points={pts(poly)} fill={`url(#${g})`} stroke="#fff1c4" strokeWidth={4} strokeLinejoin="round" strokeOpacity={0.55} /></g>) : null;
// rev: progress 0..1 of each stage; clip radius expands from Rome so the light spreads outward
export const RomeMap: React.FC<{id?: string; t: number; s264?: number; s146?: number; s44?: number; s117?: number; dot?: number; route?: number; rings?: number}> = ({id = 'm', t, s264 = 0, s146 = 0, s44 = 0, s117 = 0, dot = 1, route = 0, rings = 0}) => {
  const clipR = (k: number, R: number) => 30 + k * R;
  const [rx, ry] = ROME;
  const routePts = [[-0.98, 37.6], [2.5, 41.8], [4.7, 43.8], [5.7, 45.1], [7.0, 45.1], [8.9, 45.0], [12, 43.5], [15.5, 41.3]];
  const rp = routePts.map(([lo, la]) => P(lo, la));
  return (
    <g>
      <defs><filter id={`${id}bl`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="13" /></filter><radialGradient id={`${id}tg`} gradientUnits="userSpaceOnUse" cx={rx} cy={ry} r={980}><stop offset="0" stopColor="#fff1c4" stopOpacity="0.92" /><stop offset="0.35" stopColor="#ffcf70" stopOpacity="0.7" /><stop offset="1" stopColor="#e0a030" stopOpacity="0.38" /></radialGradient></defs>
      <rect x={-300} y={-300} width={1680} height={2400} fill="#0d2058" />
      <rect x={-300} y={-300} width={1680} height={2400} fill="url(#fadeB)" opacity={0.25} />
      {[ATL, MED, BLACK].map((p, i) => <polygon key={i} points={pts(p)} fill="#050f33" />)}
      <clipPath id={`${id}264`}><circle cx={rx} cy={ry} r={clipR(s264, 520)} /></clipPath>
      <clipPath id={`${id}146`}><circle cx={rx} cy={ry} r={clipR(s146, 900)} /></clipPath>
      <clipPath id={`${id}44`}><circle cx={rx} cy={ry} r={clipR(s44, 1100)} /></clipPath>
      <clipPath id={`${id}117`}><circle cx={rx} cy={ry} r={clipR(s117, 1400)} /></clipPath>
      <g filter={`url(#${id}bl)`}>
      <g clipPath={`url(#${id}117)`}><Terr g={`${id}tg`} poly={T117} a={s117 > 0 ? 1 : 0} /></g>
      <g clipPath={`url(#${id}44)`}>{T44.map((p, i) => <Terr key={i} g={`${id}tg`} poly={p} a={s44 > 0 ? 1 : 0} />)}</g>
      <g clipPath={`url(#${id}146)`}>{T146.map((p, i) => <Terr key={i} g={`${id}tg`} poly={p} a={s146 > 0 ? 1 : 0} />)}</g>
      <g clipPath={`url(#${id}264)`}><Terr g={`${id}tg`} poly={T264} a={s264 > 0 ? 1 : 0} /></g>
      </g>
      {/* sea painted over the glow, with a faint gold coast line */}
      {[ATL, MED, BLACK].map((p, i) => <polygon key={i} points={pts(p)} fill="#050f33" stroke="#ffd98a" strokeWidth={2} strokeOpacity={0.28} strokeLinejoin="round" />)}
      {ISL.map((il, i) => { const cx = il.p.reduce((a, q) => a + P(q[0], q[1])[0], 0) / il.p.length, cy = il.p.reduce((a, q) => a + P(q[0], q[1])[1], 0) / il.p.length;
        const active = il.stage === 146 ? (s146 > 0 || s44 > 0 || s117 > 0) : il.stage === 44 ? (s44 > 0 || s117 > 0) : il.stage === 117 ? s117 > 0 : false;
        const R = Math.max(s264 > 0 ? clipR(s264, 520) : 0, s146 > 0 ? clipR(s146, 900) : 0, s44 > 0 ? clipR(s44, 1100) : 0, s117 > 0 ? clipR(s117, 1400) : 0);
        const lit = active && Math.hypot(cx - rx, cy - ry) < R;
        return <polygon key={i} points={pts(il.p)} fill={lit ? `url(#${id}tg)` : '#0d2058'} stroke={lit ? '#fff1c4' : '#ffd98a'} strokeWidth={lit ? 3 : 2} strokeOpacity={lit ? 0.55 : 0.28} />; })}
      {route > 0 && <g><polyline points={rp.map((q) => q.join(',')).join(' ')} fill="none" stroke="#fff1c4" strokeWidth={5} strokeDasharray="14 12" strokeLinecap="round" pathLength={1} strokeDashoffset={0} opacity={0.9} style={{clipPath: `inset(0 ${(1 - route) * 100}% 0 0)`}} />
        {route < 1 && (() => { const k = route * (rp.length - 1); const i = Math.min(rp.length - 2, Math.floor(k)); const f = k - i; return <Glow x={lerp(rp[i][0], rp[i + 1][0], f)} y={lerp(rp[i][1], rp[i + 1][1], f)} r={50} k="glowW" o={0.95} />; })()}</g>}
      {rings > 0 && [0, 1, 2].map((i) => { const u = (rings * 1.0 + i * 0.33) % 1; return <circle key={i} cx={rx} cy={ry} r={20 + u * 160} fill="none" stroke="#fff1c4" strokeWidth={3} opacity={(1 - u) * 0.8} />; })}
      {dot > 0 && <g opacity={dot}><Glow x={rx} y={ry} r={80 + 14 * Math.sin(t * 4)} k="glowW" o={0.95} /><circle cx={rx} cy={ry} r={9} fill="#fffaf0" /></g>}
    </g>
  );
};

// ============ Roman architecture ============
const ST = '#1a3482', ST2 = '#14296b', STL = '#233f94';
export const Column: React.FC<{x: number; y: number; h?: number; w?: number; broken?: number}> = ({x, y, h = 210, w = 26, broken = 0}) => {
  const hh = h * (1 - broken);
  return (<g>
    <rect x={x - w * 0.9} y={y - 12} width={w * 1.8} height={12} fill={ST2} /><rect x={x - w / 2} y={y - hh} width={w} height={hh - 10} fill={ST} />
    {[-0.25, 0.1].map((o, i) => <line key={i} x1={x + w * o} y1={y - hh + 6} x2={x + w * o} y2={y - 14} stroke={STL} strokeWidth={2} opacity={0.7} />)}
    <rect x={x - w / 2} y={y - hh} width={4} height={hh - 10} fill="#ffd98a" opacity={0.22} />
    {broken < 0.2 && <g><rect x={x - w * 0.95} y={y - hh - 10} width={w * 1.9} height={12} fill={ST2} /><rect x={x - w * 0.7} y={y - hh - 20} width={w * 1.4} height={10} fill={ST} /></g>}
  </g>);
};
export const Temple: React.FC<{x: number; y: number; w?: number; h?: number; n?: number; glow?: number; t?: number}> = ({x, y, w = 340, h = 230, n = 6, glow = 0.7, t = 0}) => {
  const cw = w / n; const fl = 0.88 + 0.12 * Math.sin(t * 9 + x);
  return (<g>
    <rect x={x - w / 2 - 14} y={y - 18} width={w + 28} height={18} fill={ST2} /><rect x={x - w / 2 - 6} y={y - 36} width={w + 12} height={18} fill={ST} />
    <rect x={x - w / 2 + cw * 1.4} y={y - h + 20} width={w - cw * 2.8} height={h - 56} fill="#0c1b52" />
    <Glow x={x} y={y - h / 2 + 10} r={w * 0.55} o={glow * fl} />
    <rect x={x - 26} y={y - h * 0.62} width={52} height={h * 0.62 - 36} rx={24} fill="#ffc95a" opacity={0.9 * fl} />
    {Array.from({length: n}).map((_, i) => <Column key={i} x={x - w / 2 + cw * (i + 0.5)} y={y - 36} h={h - 80} w={cw * 0.46} />)}
    <rect x={x - w / 2 - 6} y={y - h + 14} width={w + 12} height={22} fill={ST2} />
    <polygon points={`${x - w / 2 - 12},${y - h + 16} ${x},${y - h - 50} ${x + w / 2 + 12},${y - h + 16}`} fill={ST} /><polygon points={`${x - w / 2 + 40},${y - h + 10} ${x},${y - h - 18} ${x + w / 2 - 40},${y - h + 10}`} fill="#0f2058" />
    <polyline points={`${x - w / 2 - 12},${y - h + 16} ${x},${y - h - 50} ${x + w / 2 + 12},${y - h + 16}`} fill="none" stroke="#ffd98a" strokeWidth={3} opacity={0.5} />
  </g>);
};
export const Arcade: React.FC<{x0: number; x1: number; y: number; h: number; tiers?: number; t?: number; lit?: number}> = ({x0, x1, y, h, tiers = 1, t = 0, lit = 1}) => {
  const n = Math.floor((x1 - x0) / 96); const aw = (x1 - x0) / n; const th = h / tiers;
  return (<g>
    {Array.from({length: tiers}).map((_, k) => (<g key={k}>
      <rect x={x0} y={y - th * (k + 1)} width={x1 - x0} height={th + 1} fill={k % 2 ? ST : ST2} />
      {Array.from({length: n}).map((_, i) => { const ax = x0 + aw * (i + 0.5), ay = y - th * k; const fl = 0.85 + 0.15 * Math.sin(t * 5 + i * 1.7 + k);
        return <g key={i}><path d={`M ${ax - aw * 0.3} ${ay} L ${ax - aw * 0.3} ${ay - th * 0.55} A ${aw * 0.3} ${aw * 0.3} 0 0 1 ${ax + aw * 0.3} ${ay - th * 0.55} L ${ax + aw * 0.3} ${ay} Z`} fill="#06113a" /><path d={`M ${ax - aw * 0.3} ${ay} L ${ax - aw * 0.3} ${ay - th * 0.55} A ${aw * 0.3} ${aw * 0.3} 0 0 1 ${ax + aw * 0.3} ${ay - th * 0.55} L ${ax + aw * 0.3} ${ay} Z`} fill="#ffc95a" opacity={0.62 * fl * lit} /></g>; })}
      <rect x={x0} y={y - th * (k + 1)} width={x1 - x0} height={5} fill="#ffd98a" opacity={0.18} />
    </g>))}
  </g>);
};
export const Colosseum: React.FC<{x: number; y: number; w?: number; h?: number; t: number; lit?: number}> = ({x, y, w = 560, h = 250, t, lit = 1}) => (
  <g>
    <ellipse cx={x} cy={y + 6} rx={w * 0.6} ry={22} fill="#02060f" opacity={0.6} />
    <Glow x={x} y={y - h * 0.5} r={w * 0.7} o={0.55 * lit} />
    <path d={`M ${x - w / 2} ${y} L ${x - w / 2 + 14} ${y - h} Q ${x} ${y - h - 36} ${x + w / 2 - 14} ${y - h} L ${x + w / 2} ${y} Z`} fill={ST2} />
    <Arcade x0={x - w / 2 + 6} x1={x + w / 2 - 6} y={y} h={h - 8} tiers={3} t={t} lit={lit} />
    <path d={`M ${x - w / 2 + 14} ${y - h} Q ${x} ${y - h - 36} ${x + w / 2 - 14} ${y - h}`} fill="none" stroke="#ffd98a" strokeWidth={4} opacity={0.5} />
  </g>
);
export const Arch: React.FC<{x: number; y: number; w?: number; h?: number; t?: number; glow?: number}> = ({x, y, w = 280, h = 250, t = 0, glow = 0.8}) => (
  <g>
    <rect x={x - w / 2} y={y - h} width={w} height={h} fill={ST} /><rect x={x - w / 2 - 12} y={y - h - 20} width={w + 24} height={26} fill={ST2} />
    <rect x={x - w / 4} y={y - h - 54} width={w / 2} height={36} fill={ST2} /><rect x={x - w / 2} y={y - h} width={5} height={h} fill="#ffd98a" opacity={0.2} />
    <path d={`M ${x - w * 0.2} ${y} L ${x - w * 0.2} ${y - h * 0.55} A ${w * 0.2} ${w * 0.2} 0 0 1 ${x + w * 0.2} ${y - h * 0.55} L ${x + w * 0.2} ${y} Z`} fill="#ffc95a" opacity={glow * (0.88 + 0.12 * Math.sin(t * 7))} />
    <Glow x={x} y={y - h * 0.45} r={w * 0.7} o={glow * 0.6} />
  </g>
);
export const Fasces: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>{[-8, -4, 0, 4, 8].map((o, i) => <line key={i} x1={o} y1={0} x2={o} y2={-86} stroke="#c9a24a" strokeWidth={3.2} />)}
    {[-60, -36, -12].map((yy, i) => <line key={i} x1={-11} y1={yy} x2={11} y2={yy} stroke="#7a5a22" strokeWidth={3.5} />)}
    <path d="M 8 -80 Q 30 -86 28 -62 Q 18 -68 8 -62 Z" fill="#e8c76a" /></g>
);
export const Eagle: React.FC<{x: number; y: number; s?: number; t?: number}> = ({x, y, s = 1, t = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glow x={0} y={-150} r={110} o={0.8 + 0.1 * Math.sin(t * 5)} />
    <line x1={0} y1={0} x2={0} y2={-150} stroke="#6a4a1a" strokeWidth={5} />
    <g transform="translate(0 -150)"><path d="M 0 -12 L -36 -2 L -48 -26 L -22 -22 L -10 -34 L 0 -22 L 10 -34 L 22 -22 L 48 -26 L 36 -2 Z" fill="#e8c76a" /><circle cx={0} cy={-26} r={7} fill="#e8c76a" /><path d="M -4 -28 L -14 -26 L -4 -22 Z" fill="#b9953f" /></g>
    <rect x={-14} y={-110} width={28} height={7} fill="#c9a24a" /><rect x={-10} y={-84} width={20} height={6} fill="#c9a24a" />
  </g>
);
export const Legionary: React.FC<{x: number; y: number; s?: number; dir?: 1 | -1; t: number; phase?: number; walk?: boolean; shield?: boolean; spear?: boolean; light?: 1 | -1 | 0; speed?: number; look?: number; body?: string; shieldCol?: string; ground?: number}> = ({x, y, s = 1, dir = 1, t, phase = 0, walk = true, shield = true, spear = true, light = 0, speed = 5, look = 0, ground = 0, body = '#6a2a30', shieldCol = '#5a2228'}) => {
  const sw = Math.sin(t * speed + phase);
  return (
    <g>
      <Person x={x} y={y} s={s} dir={dir} pose={walk ? 'walk' : 'stand'} t={t} phase={phase} speed={speed} ground={ground} alive light={light} body={body} skin="#d7a177" outfit="armor" hairStyle="crest" look={look} />
      {spear && <line x1={x + dir * 20 * s} y1={y - 80 * s} x2={x + dir * 34 * s} y2={y - 235 * s} stroke="#8a6a2a" strokeWidth={4 * s} strokeLinecap="round" />}
      {shield && <g transform={`translate(${x - dir * 6 * s} ${y - 112 * s + (walk ? Math.abs(sw) * -3 * s : 0)}) scale(${s}) `}><rect x={-20 * (dir === 1 ? 0 : 1) - (dir === 1 ? 4 : 0)} y={-16} width={30} height={72} rx={8} fill={shieldCol} stroke="#e8c76a" strokeWidth={3.2} /><circle cx={-20 * (dir === 1 ? 0 : 1) - (dir === 1 ? 4 : 0) + 15} cy={20} r={6} fill="#e8c76a" /></g>}
    </g>
  );
};
export const Elephant: React.FC<{x: number; y: number; s?: number; dir?: 1 | -1; t: number; phase?: number}> = ({x, y, s = 1, dir = 1, t, phase = 0}) => {
  const sw = Math.sin(t * 2.4 + phase);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      <ellipse cx={0} cy={4} rx={120} ry={11} fill="#02040e" opacity={0.6} />
      {[-62, -30, 30, 62].map((lx, i) => <rect key={i} x={lx - 15 + (i % 2 ? -1 : 1) * sw * 14} y={-86} width={30} height={86 + (i % 2 ? Math.max(0, sw) : Math.max(0, -sw)) * -14} rx={12} fill="#142f7a" stroke="#ffd98a" strokeOpacity={0.5} strokeWidth={2.5} />)}
      <ellipse cx={0} cy={-128} rx={104} ry={66} fill="#1a3a8c" stroke="#ffd98a" strokeOpacity={0.55} strokeWidth={3} /><circle cx={92} cy={-150} r={42} fill="#1a3a8c" stroke="#ffd98a" strokeOpacity={0.55} strokeWidth={3} />
      <path d={`M 118 -138 Q ${150 + sw * 6} -90 ${128 + sw * 14} -40 Q ${120 + sw * 10} -34 ${112 + sw * 8} -50 Q ${126 + sw * 6} -96 106 -128 Z`} fill="#1a3a8c" stroke="#ffd98a" strokeOpacity={0.5} strokeWidth={2.5} />
      <path d="M 100 -126 Q 138 -118 142 -92" stroke="#fff1c4" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.9} />
      <ellipse cx={64} cy={-150} rx={30} ry={38} fill="#142f7a" stroke="#ffd98a" strokeOpacity={0.45} strokeWidth={2.5} /><circle cx={104} cy={-160} r={4} fill="#fff1c4" />
      <path d="M -102 -140 Q -122 -120 -116 -92" stroke="#0e2058" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M -94 -176 Q -10 -214 80 -176" fill="none" stroke="#ffd98a" strokeWidth={3} opacity={0.4} />
      <path d="M -40 -190 Q 0 -230 40 -190 L 40 -176 L -40 -176 Z" fill="#a88332" opacity={0.85} />
    </g>
  );
};
export const Alps: React.FC<{y: number; seed: number; col: string; snow?: number; amp?: number}> = ({y, seed, col, snow = 1, amp = 330}) => {
  const r = rngOf(seed); const peaks: [number, number][] = []; let x = -260;
  while (x < 1360) { peaks.push([x, y - amp * (0.35 + 0.65 * r())]); x += 130 + r() * 130; peaks.push([x - 60 + r() * 60, y - amp * 0.12 * r()]); }
  let d = `M -300 ${y + 700} L -300 ${y} `; peaks.forEach(([px, py]) => { d += `L ${px} ${py} `; }); d += `L 1400 ${y} L 1400 ${y + 700} Z`;
  return (<g><path d={d} fill={col} />{snow > 0 && peaks.filter((_, i) => i % 2 === 0).map(([px, py], i) => <path key={i} d={`M ${px} ${py} L ${px - 46} ${py + 62} L ${px - 18} ${py + 50} L ${px - 4} ${py + 76} L ${px + 14} ${py + 52} L ${px + 44} ${py + 66} Z`} fill="#bcd2ff" opacity={0.4 * snow} />)}</g>);
};

// map shown as a glass inset panel (used while the story continues underneath)
export const MapPanel: React.FC<{id: string; x: number; y: number; w: number; h: number; lon: number; lat: number; zoom: number; t: number; s264?: number; s146?: number; s44?: number; s117?: number; route?: number; dot?: number; op?: number}> = ({id, x, y, w, h, lon, lat, zoom, t, op = 1, ...rest}) => {
  const [fx, fy] = P(lon, lat);
  return (
    <g opacity={op}>
      <clipPath id={`mp-${id}`}><rect x={x} y={y} width={w} height={h} rx={26} /></clipPath>
      <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx={32} fill="#050f33" opacity={0.85} />
      <g clipPath={`url(#mp-${id})`}><g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${zoom}) translate(${-fx} ${-fy})`}><RomeMap id={`mm${id}`} t={t} {...rest} /></g></g>
      <rect x={x} y={y} width={w} height={h} rx={26} fill="none" stroke="#ffd98a" strokeWidth={3} opacity={0.75} />
    </g>
  );
};
// big year caption (world coordinates, not affected by the camera)
export const YearChip: React.FC<{t: number; at: number; text: string; y?: number; dur?: number}> = ({t, at, text, y = 470, dur = 2.6}) => {
  const u = (t - at) / dur; if (u < 0 || u > 1) return null;
  const a = Math.min(1, u * 7) * Math.min(1, (1 - u) * 6); const rise = (1 - Math.min(1, u * 6)) * 24;
  return (
    <g opacity={a} transform={`translate(0 ${rise})`}>
      <Glow x={540} y={y - 38} r={300} o={0.5} k="glowW" />
      <text x={540} y={y} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={118} letterSpacing={4} fill="#ffe6a3" stroke="#050b26" strokeWidth={16} paintOrder="stroke" style={{textShadow: '0 0 40px rgba(255,190,60,.8)'}}>{text}</text>
      <rect x={380} y={y + 22} width={320 * Math.min(1, u * 5)} height={4} rx={2} fill="#ffd98a" opacity={0.9} transform={`translate(${160 * (1 - Math.min(1, u * 5))} 0)`} />
    </g>
  );
};
