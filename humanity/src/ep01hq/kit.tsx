import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {clamp, lerp, rngOf, W} from '../theme';
export const M: any = (TL as any).marks;
export const EV: any = (TL as any).ev;
export const PAGES: any[] = (TL as any).pages;
export const FPS = 30;
export const SH = -230; // whole world is lifted so the lower third stays free for subtitles / platform UI
export const e3 = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const ei3 = (x: number) => Math.pow(clamp(x), 3);
export const eio = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const pr = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const useT = (from: number) => (from + useCurrentFrame()) / FPS;

export const Defs2: React.FC = () => (
  <defs>
    <radialGradient id="fogG"><stop offset="0" stopColor="#6a8de0" stopOpacity="0.40" /><stop offset="1" stopColor="#6a8de0" stopOpacity="0" /></radialGradient>
    <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd98a" stopOpacity="0.55" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></linearGradient>
    <radialGradient id="darkG" cx="0.5" cy="0.5" r="0.5"><stop offset="0.22" stopColor="#02050f" stopOpacity="0" /><stop offset="1" stopColor="#02050f" stopOpacity="0.9" /></radialGradient>
    <radialGradient id="earthG" cx="0.5" cy="0.1" r="0.95"><stop offset="0" stopColor="#12306f" /><stop offset="0.45" stopColor="#081843" /><stop offset="1" stopColor="#03081f" /></radialGradient>
    <linearGradient id="riverG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#16347c" /><stop offset="1" stopColor="#081640" /></linearGradient>
    <linearGradient id="rimG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fc4ff" stopOpacity="0.9" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></linearGradient>
  </defs>
);

// drifting low fog bands (cheap volumetric depth)
export const Fog: React.FC<{t: number; y: number; h?: number; op?: number; speed?: number; seed?: number}> = ({t, y, h = 220, op = 0.35, speed = 10, seed = 1}) => (
  <g opacity={op}>{[0, 1, 2, 3].map((i) => {
    const x = ((i * 470 + seed * 130 + t * speed * (0.7 + i * 0.25)) % 1900) - 400;
    return <ellipse key={i} cx={x} cy={y + (i % 2) * 50} rx={430} ry={h / 2} fill="url(#fogG)" />;
  })}</g>
);
// floating embers / dust / bokeh
export const Motes: React.FC<{t: number; n?: number; seed?: number; y0?: number; y1?: number; rise?: number; big?: boolean; op?: number; x0?: number; x1?: number}> = ({t, n = 30, seed = 1, y0 = 700, y1 = 1500, rise = 18, big = false, op = 1, x0 = -100, x1 = W + 100}) => {
  const r = rngOf(seed * 77);
  return (<g opacity={op}>{Array.from({length: n}).map((_, i) => {
    const bx = x0 + r() * (x1 - x0), by = r(), sz = big ? 7 + r() * 20 : 1.4 + r() * 3.4, sp0 = 0.5 + r(), ph = r() * 9;
    const y = y1 - ((by * (y1 - y0) + t * rise * sp0) % (y1 - y0));
    const x = bx + Math.sin(t * 0.6 * sp0 + ph) * 28;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2 * sp0 + ph));
    return <circle key={i} cx={x} cy={y} r={sz} fill={big ? '#ffcf70' : '#ffd98a'} opacity={(big ? 0.13 : 0.75) * tw} />;
  })}</g>);
};
export const Rays: React.FC<{x: number; y: number; w?: number; len?: number; op?: number; skew?: number}> = ({x, y, w = 36, len = 300, op = 0.5, skew = 0}) => (
  <polygon points={`${x - w},${y} ${x + w},${y} ${x + w * 3.4 + skew},${y + len} ${x - w * 3.4 + skew},${y + len}`} fill="url(#ray)" opacity={op} />
);
export const Crowd: React.FC<{n: number; seed: number; y: number; t: number}> = () => null;

import {CamCtx, camAt, CamKey} from '../theme';
import {Glow, Stars, genCity, Bld} from '../World';
export const Cam: React.FC<{keys: CamKey[]; t: number; children: React.ReactNode}> = ({keys, t, children}) => (
  <CamCtx.Provider value={camAt(keys, t)}>{children}</CamCtx.Provider>
);
// night sky whose stars can slowly rotate (time-lapse) and whose city glow can change
export const NightSky: React.FC<{t: number; angle?: number; moon?: {x: number; y: number; r: number}; hg?: number; stars?: number; seed?: number; veil?: number; band?: boolean}> = ({t, angle = 0, moon, hg = 0.15, stars = 380, seed = 11, veil = 0, band = true}) => (
  <g>
    <rect x={-400} y={-1200} width={W + 800} height={2900} fill="url(#sky)" />
    <g transform={`rotate(${angle} 540 600)`}><Stars t={t} n={stars} seed={seed} band={band} y0={-900} y1={1250} /></g>
    {veil > 0 && <rect x={-400} y={-1200} width={W + 800} height={2900} fill="#0b1a4a" opacity={veil} />}
    <ellipse cx={540} cy={1330} rx={950} ry={430} fill="url(#glowB)" opacity={0.7} />
    <ellipse cx={540} cy={1360} rx={850} ry={320} fill="url(#glow)" opacity={hg} />
    {moon && <g><Glow x={moon.x} y={moon.y} r={moon.r * 4.2} k="glowW" o={0.4} /><circle cx={moon.x} cy={moon.y} r={moon.r} fill="#fff1c9" /><circle cx={moon.x - moon.r * 0.3} cy={moon.y + moon.r * 0.1} r={moon.r * 0.22} fill="#e9d6a4" opacity={0.55} /><circle cx={moon.x + moon.r * 0.35} cy={moon.y - moon.r * 0.3} r={moon.r * 0.14} fill="#e9d6a4" opacity={0.45} /></g>}
  </g>
);
export const Hut: React.FC<{x: number; y: number; s: number; kind: string; t: number; u: number}> = ({x, y, s, kind, t, u}) => {
  if (u <= 0) return null;
  const k = 1 + (1.7 + 1) * Math.pow(clamp(u) - 1, 3) + 1.7 * Math.pow(clamp(u) - 1, 2); const sc = k * s; const fl = 0.85 + 0.15 * Math.sin(t * 12 + x);
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <ellipse cx={0} cy={4} rx={120} ry={12} fill="#02040e" opacity={0.6} />
      {kind === 'round'
        ? <g><rect x={-72} y={-100} width={144} height={100} fill="#16306e" /><path d="M -96 -96 L 0 -214 L 96 -96 Z" fill="#0a1740" /></g>
        : <g><rect x={-90} y={-122} width={180} height={122} fill="#183474" /><path d="M -108 -118 L 0 -214 L 108 -118 Z" fill="#0b1844" /><rect x={-20} y={-168} width={40} height={36} fill="#0b1844" /></g>}
      <Glow x={0} y={-58} r={160} o={0.55 * fl} />
      <rect x={-22} y={-86} width={44} height={86} rx={20} fill="#ffc95a" opacity={fl} />
      {kind === 'house' && <rect x={46} y={-96} width={26} height={34} fill="#ffd27a" opacity={fl} />}
      {kind === 'house' && <rect x={-72} y={-96} width={26} height={34} fill="#ffd27a" opacity={0.9 * fl} />}
    </g>
  );
};
const ROOFS: any[] = ['flat', 'ant', 'slant', 'step', 'flat'];
export const MFAR: Bld[] = genCity(201, -300, 1500, {minH: 260, maxH: 620, minW: 70, maxW: 120, color: '#0a1a48', roofs: ROOFS, dens: 0.7, gap: 3});
export const MMID: Bld[] = genCity(202, -300, 1500, {minH: 360, maxH: 820, minW: 90, maxW: 150, color: '#0d2054', roofs: ROOFS, dens: 0.72, gap: 5});
export const MNEAR: Bld[] = [{x: -120, w: 300, h: 1000}, {x: 640, w: 260, h: 900}, {x: 930, w: 320, h: 1150}].map((b, i) => ({...b, roof: 'flat' as const, seed: 300 + i, color: '#112665', dens: 0.7, cols: Math.floor(b.w / 52)}));
export const Grass: React.FC<{t: number; y: number; seed: number; n?: number; h?: number; color?: string}> = ({t, y, seed, n = 40, h = 90, color = '#030816'}) => {
  const r = rngOf(seed); const els = [];
  for (let i = 0; i < n; i++) { const x = -60 + (W + 120) * (i / n) + r() * 20; const hh = h * (0.5 + r()); const sw = Math.sin(t * 1.4 + i * 0.7) * 10;
    els.push(<path key={i} d={`M ${x - 9} ${y + 40} Q ${x + sw * 0.4} ${y - hh * 0.5} ${x + sw} ${y - hh} Q ${x + 6 + sw * 0.3} ${y - hh * 0.4} ${x + 10} ${y + 40} Z`} fill={color} />); }
  return <g>{els}</g>;
};
