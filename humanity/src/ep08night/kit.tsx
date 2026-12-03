// Episode 8 drawing kit (native 1920x1080). Navy world, gold light only. Flat 2D shapes.
import React from 'react';
import {Glow} from '../World';
import {C} from './timeline';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const pr = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const rnd = (i: number, k = 0) => { const q = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return q - Math.floor(q); };
export const FONT = 'Inter, "Inter Display", sans-serif';
export const GY = 770;   // ground line
export const WD = 1920, HT = 1080;
export const flick = (t: number, s = 0) => 0.86 + 0.1 * Math.sin(t * 17 + s) * Math.sin(t * 7.3 + s * 2) + 0.04 * Math.sin(t * 41 + s);

/** centered label with navy stroke, auto-shrinks to maxW */
export const Lbl: React.FC<{x?: number; y: number; size?: number; k?: number; fill?: string; sp?: number; anchor?: 'start' | 'middle' | 'end'; maxW?: number; weight?: number; children: React.ReactNode}> = ({x = 960, y, size = 54, k = 1, fill = C.goldHot, sp = 4, anchor = 'middle', maxW = 1650, weight = 900, children}) => {
  if (k <= 0.001) return null;
  const n = Math.max(1, String(children).length);
  const s = Math.min(size, Math.floor(maxW / (n * (0.68 + sp * 0.012))));
  return <text x={x} y={y + (1 - k) * 18} textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={s} letterSpacing={sp} fill={fill} stroke={C.navy0} strokeWidth={s * 0.16} paintOrder="stroke" opacity={k}>{children}</text>;
};
export const Big: React.FC<{x?: number; y: number; k: number; size?: number; fill?: string; maxW?: number; children: React.ReactNode}> = ({x = 960, y, k, size = 200, fill = C.goldHot, maxW = 1600, children}) => {
  if (k <= 0.001) return null;
  const s = Math.min(size, Math.floor(maxW / (Math.max(1, String(children).length) * 0.62)));
  return <g opacity={k} transform={`translate(${x} ${y}) scale(${0.86 + 0.14 * easeOut(k)}) translate(${-x} ${-y})`}><Glow x={x} y={y - s * 0.35} r={s * 2.4} o={0.3 * k} />
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={s} letterSpacing={-2} fill={fill} stroke={C.navy0} strokeWidth={s * 0.06} paintOrder="stroke">{children}</text></g>;
};

// ---------------- sky ----------------
export const SkyGrad: React.FC<{glow?: number; id?: string}> = ({glow = 0, id = 'e8sky'}) => (
  <g><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#01030b" /><stop offset="0.55" stopColor="#071640" /><stop offset="1" stopColor="#163584" /></linearGradient>
    <linearGradient id={id + 'g'} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ff9a3d" stopOpacity="0.75" /><stop offset="0.35" stopColor="#c07a4a" stopOpacity="0.35" /><stop offset="1" stopColor="#3a3f6a" stopOpacity="0" /></linearGradient></defs>
    <rect x={-200} y={-200} width={2320} height={1480} fill={`url(#${id})`} />
    {glow > 0 && <rect x={-200} y={-200} width={2320} height={1480} fill={`url(#${id}g)`} opacity={glow} />}</g>
);
/** star field over the full 16:9 frame; vis 0..1 = how many stars survive the sky glow */
export const StarField: React.FC<{t: number; n?: number; seed?: number; vis?: number; y1?: number; band?: number}> = ({t, n = 260, seed = 8, vis = 1, y1 = 820, band = 0}) => (
  <g>{Array.from({length: n}).map((_, i) => {
    const mag = rnd(i, seed + 3); if (mag > vis * 1.02 + 0.02) return null;
    const x = rnd(i, seed) * 2000 - 40, y = rnd(i, seed + 1) * (y1 + 60) - 40; const r = 0.8 + Math.pow(1 - mag, 3) * 2.6;
    const o = (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * (0.8 + rnd(i, seed + 4) * 2) + i))) * clamp((vis * 1.02 + 0.02 - mag) * 8);
    return <circle key={i} cx={x} cy={y} r={r} fill={rnd(i, seed + 5) > 0.82 ? '#ffe7a8' : '#ffffff'} opacity={o} />; })}
    {band > 0 && <MilkyWay t={t} k={band * vis} />}</g>
);
export const MilkyWay: React.FC<{t: number; k: number}> = ({t, k}) => k <= 0 ? null : (
  <g opacity={k}><defs><radialGradient id="mwG"><stop offset="0" stopColor="#dfe6ff" stopOpacity="0.32" /><stop offset="0.5" stopColor="#9fb0e8" stopOpacity="0.12" /><stop offset="1" stopColor="#6a7fc8" stopOpacity="0" /></radialGradient></defs>
    <g transform="translate(960 420) rotate(-28)">
      <ellipse cx={0} cy={0} rx={1250} ry={170} fill="url(#mwG)" /><ellipse cx={120} cy={10} rx={700} ry={90} fill="url(#mwG)" />
      <ellipse cx={-200} cy={-14} rx={380} ry={26} fill="#020614" opacity={0.45} /><ellipse cx={260} cy={18} rx={300} ry={18} fill="#020614" opacity={0.35} />
      {Array.from({length: 420}).map((_, i) => { const u = rnd(i, 71) * 2 - 1, v = (rnd(i, 72) + rnd(i, 73) + rnd(i, 74) - 1.5) * 120;
        return <circle key={i} cx={u * 1200} cy={v} r={0.6 + rnd(i, 75) * 1.4} fill="#fff" opacity={(0.3 + 0.6 * rnd(i, 76)) * (0.7 + 0.3 * Math.sin(t * 2 + i))} />; })}</g></g>
);
export const Moon: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 46, o = 1}) => (
  <g opacity={o}><Glow x={x} y={y} r={r * 5} k="glowW" o={0.4} /><circle cx={x} cy={y} r={r} fill="#fff1c9" /><circle cx={x - r * 0.3} cy={y + r * 0.12} r={r * 0.22} fill="#e9d6a4" opacity={0.6} /><circle cx={x + r * 0.32} cy={y - r * 0.3} r={r * 0.13} fill="#e9d6a4" opacity={0.6} /></g>
);
export const GroundBand: React.FC<{y?: number; col?: string}> = ({y = GY, col = '#060c26'}) => (
  <g><rect x={-200} y={y} width={2320} height={500} fill={col} /><rect x={-200} y={y - 2} width={2320} height={3} fill="#1d3a86" opacity={0.6} /></g>
);
export const Hills: React.FC<{y: number; seed: number; amp?: number; col?: string}> = ({y, seed, amp = 60, col = '#0a1640'}) => {
  const pts = Array.from({length: 26}).map((_, i) => { const x = -200 + i * 96; return `${x},${y - amp * (0.4 + 0.6 * rnd(i, seed))}`; });
  return <polygon points={`-200,${y + 400} ${pts.join(' ')} 2300,${y + 400}`} fill={col} />;
};
export const Grass: React.FC<{y: number; t: number; n?: number; col?: string}> = ({y, t, n = 80, col = '#0a1640'}) => <g>{Array.from({length: n}).map((_, i) => {
  const x = -40 + i * (2000 / n), h = 30 + (i * 37) % 46; return <path key={i} d={`M ${x} ${y} q ${4 + Math.sin(t * 1.5 + i) * 6} ${-h / 2} ${2 + Math.sin(t * 1.5 + i) * 10} ${-h}`} stroke={col} strokeWidth={6} fill="none" />; })}</g>;
export const Acacia: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -6 0 L -4 -120 L -40 -170 M -4 -120 L 30 -175" stroke="#081236" strokeWidth={12} fill="none" strokeLinecap="round" /><ellipse cx={-10} cy={-190} rx={140} ry={30} fill="#081236" /><ellipse cx={30} cy={-205} rx={80} ry={20} fill="#081236" /></g>
);

// ---------------- flames & light sources ----------------
const flamePath = (w: number, h: number, sway: number) => `M ${-w} 0 C ${-w * 1.1} ${-h * 0.45}, ${sway * 0.4} ${-h * 0.6}, ${sway} ${-h} C ${sway * 0.5 + w * 0.3} ${-h * 0.6}, ${w * 1.1} ${-h * 0.4}, ${w} 0 Z`;
export const Flame: React.FC<{x: number; y: number; s?: number; t: number; on?: number; seed?: number; glow?: number}> = ({x, y, s = 1, t, on = 1, seed = 0, glow = 1}) => on <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * on})`}>
    <Glow x={0} y={-14} r={110 * flick(t, seed)} o={0.75 * glow} />
    <path d={flamePath(9, 34 * flick(t, seed), Math.sin(t * 9 + seed) * 3)} fill="#ffb83f" />
    <path d={flamePath(5, 22 * flick(t, seed + 1), Math.sin(t * 11 + seed) * 2)} fill="#fff3cf" /></g>
);
export const Candle: React.FC<{x: number; y: number; s?: number; t: number; on?: number; col?: string; h?: number; seed?: number}> = ({x, y, s = 1, t, on = 1, col = '#e8dcb8', h = 90, seed = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-14} y={-h} width={28} height={h} rx={4} fill={col} /><path d={`M -14 ${-h + 6} q 6 10 4 22`} stroke={col} strokeWidth={6} fill="none" opacity={0.8} />
    <rect x={-1.5} y={-h - 10} width={3} height={10} fill="#2a1a12" /><Flame x={0} y={-h - 8} t={t} on={on} seed={seed} /></g>
);
export const OilLamp: React.FC<{x: number; y: number; s?: number; t: number; on?: number; kind?: 'stone' | 'clay' | 'roman'; stamp?: string}> = ({x, y, s = 1, t, on = 1, kind = 'clay', stamp}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {kind === 'stone' && <g><path d="M -90 -10 Q -80 -60 0 -62 Q 70 -60 80 -20 L 170 -34 Q 182 -18 168 -6 L 78 6 Q 40 20 -40 16 Q -90 10 -90 -10 Z" fill="#8a3a22" stroke="#c0603a" strokeWidth={4} /><ellipse cx={-6} cy={-48} rx={62} ry={14} fill="#3a1a10" /><path d="M -40 -12 l 18 0 M -20 0 l 30 0" stroke="#5a2414" strokeWidth={4} /></g>}
    {kind === 'clay' && <g><path d="M -80 -20 Q -80 -64 -10 -64 Q 50 -64 60 -40 L 120 -44 Q 132 -30 118 -18 L 56 -10 Q 30 8 -20 6 Q -80 4 -80 -20 Z" fill="#9a6a3a" stroke="#d29a5a" strokeWidth={4} /><ellipse cx={-14} cy={-52} rx={40} ry={10} fill="#3a2414" /></g>}
    {kind === 'roman' && <g><path d="M -96 -24 Q -96 -78 -10 -78 Q 70 -78 76 -46 L 138 -42 Q 152 -30 138 -16 L 74 -12 Q 50 10 -20 8 Q -96 6 -96 -24 Z" fill="#b5703c" stroke="#e0a466" strokeWidth={4} /><circle cx={-14} cy={-48} r={28} fill="#8a5028" stroke="#e0a466" strokeWidth={3} /><circle cx={-14} cy={-48} r={6} fill="#3a2010" />
      {stamp && <g><rect x={-74} y={18} width={132} height={40} rx={8} fill="#7a4420" stroke="#e0a466" strokeWidth={2} /><text x={-8} y={48} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={28} letterSpacing={3} fill="#ffe0a8">{stamp}</text></g>}</g>}
    <Flame x={kind === 'stone' ? 150 : kind === 'clay' ? 110 : 128} y={kind === 'stone' ? -32 : kind === 'clay' ? -40 : -40} t={t} on={on} s={1.2} /></g>
);
export const Lantern: React.FC<{x: number; y: number; s?: number; t: number; on?: number; seed?: number}> = ({x, y, s = 1, t, on = 1, seed = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><Glow x={0} y={30} r={140 * on * flick(t, seed)} o={0.8 * on} />
    <path d="M -22 0 L 22 0 L 16 -10 L -16 -10 Z" fill="#1a2550" /><rect x={-20} y={0} width={40} height={56} fill={on > 0 ? '#ffd27a' : '#1a2550'} opacity={0.35 + 0.6 * on} stroke="#0a1233" strokeWidth={4} />
    <line x1={0} y1={0} x2={0} y2={56} stroke="#0a1233" strokeWidth={3} /><path d="M -24 56 L 24 56 L 18 66 L -18 66 Z" fill="#1a2550" /><Flame x={0} y={44} t={t} on={on * 0.7} seed={seed} glow={0.3} /></g>
);
/** street lamp of an era; on 0..1 */
export const StreetLamp: React.FC<{x: number; y?: number; t: number; on?: number; kind?: 'gas' | 'arc' | 'led' | 'shielded' | 'neon'; h?: number; seed?: number}> = ({x, y = GY, t, on = 1, kind = 'gas', h = 300, seed = 0}) => {
  const f = kind === 'gas' ? flick(t, seed) : 1, o = on * f;
  return <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={4} rx={190 * o} ry={20} fill="url(#glow)" opacity={0.7 * o} />
    {kind === 'shielded' && <path d={`M -40 ${-h + 30} L -170 0 L 170 0 L 40 ${-h + 30} Z`} fill="#ffe6a3" opacity={0.08 * on} />}
    <rect x={-5} y={-h} width={10} height={h} fill="#0a1233" /><rect x={-14} y={-24} width={28} height={24} fill="#0a1233" />
    {kind === 'gas' && <g><path d={`M -22 ${-h - 50} L 22 ${-h - 50} L 14 ${-h} L -14 ${-h} Z`} fill={on > 0 ? '#ffd27a' : '#14205a'} opacity={0.35 + 0.6 * o} stroke="#0a1233" strokeWidth={4} /><path d={`M -28 ${-h - 50} L 0 ${-h - 70} L 28 ${-h - 50} Z`} fill="#0a1233" /><Glow x={0} y={-h - 26} r={170 * o} o={0.9 * o} /></g>}
    {kind === 'arc' && <g><path d={`M -5 ${-h} Q 0 ${-h - 40} 60 ${-h - 40}`} stroke="#0a1233" strokeWidth={8} fill="none" /><circle cx={60} cy={-h - 26} r={16} fill={on > 0 ? '#ffffff' : '#14205a'} /><Glow x={60} y={-h - 26} r={330 * o} k="glowW" o={0.95 * o} /></g>}
    {(kind === 'led' || kind === 'shielded') && <g><path d={`M -5 ${-h} Q 0 ${-h - 30} 70 ${-h - 30}`} stroke="#0a1233" strokeWidth={8} fill="none" /><rect x={30} y={-h - 36} width={80} height={14} rx={6} fill="#0a1233" /><rect x={36} y={-h - 24} width={68} height={6} rx={3} fill={on > 0 ? '#fff6dc' : '#14205a'} /><Glow x={70} y={-h - 10} r={230 * o} k="glowW" o={0.8 * o} /></g>}
  </g>;
};
export const Bulb: React.FC<{x: number; y: number; s?: number; t: number; on?: number; dim?: number}> = ({x, y, s = 1, t, on = 1, dim = 1}) => {
  const o = on * dim;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glow x={0} y={-60} r={300 * o} k="glowW" o={0.9 * o} />
    <rect x={-22} y={-10} width={44} height={36} rx={4} fill="#3a3f5a" /><path d="M -22 0 L 22 0 M -22 10 L 22 10 M -22 20 L 22 20" stroke="#6a6f8a" strokeWidth={3} />
    <path d="M -22 -12 Q -70 -60 -64 -100 Q -56 -160 0 -160 Q 56 -160 64 -100 Q 70 -60 22 -12 Z" fill={o > 0.05 ? '#fff4d0' : '#24315f'} opacity={0.25 + 0.5 * o} stroke="#9fb0e0" strokeWidth={3} />
    <path d="M -8 -12 L -10 -80 Q 0 -120 10 -80 L 8 -12" stroke={o > 0.05 ? '#fff' : '#5a3a22'} strokeWidth={o > 0.05 ? 4 : 3} fill="none" />
    {o > 0.05 && <path d="M -10 -80 Q 0 -120 10 -80" stroke="#ffd27a" strokeWidth={8} fill="none" opacity={o} />}</g>;
};
export const Torch: React.FC<{x: number; y: number; s?: number; t: number; on?: number; seed?: number; rot?: number}> = ({x, y, s = 1, t, on = 1, seed = 0, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><rect x={-4} y={0} width={8} height={70} fill="#3a2414" /><rect x={-7} y={-6} width={14} height={12} fill="#5a3418" />
    {on > 0 && <g><Glow x={0} y={-30} r={200 * on * flick(t, seed)} o={0.85 * on} /><path d={flamePath(12, 44 * flick(t, seed) * on, Math.sin(t * 9 + seed) * 5)} transform="translate(0 -4)" fill="#ff9a2e" /><path d={flamePath(7, 28 * flick(t, seed + 2) * on, Math.sin(t * 11 + seed) * 3)} transform="translate(0 -4)" fill="#ffe08a" /></g>}</g>
);
export const Sparks: React.FC<{x: number; y: number; t: number; n?: number; k?: number; spread?: number; h?: number}> = ({x, y, t, n = 18, k = 1, spread = 70, h = 360}) => k <= 0 ? null : (
  <g opacity={k}>{Array.from({length: n}).map((_, i) => { const sp = 0.25 + rnd(i, 3) * 0.4; const u = (t * sp + rnd(i, 4)) % 1;
    return <circle key={i} cx={x + (rnd(i, 5) - 0.5) * spread + Math.sin(u * 9 + i) * 26 * u} cy={y - u * h} r={2.4 * (1 - u) + 0.6} fill="#ffd27a" opacity={(1 - u) * 0.95} />; })}</g>
);
/** darkness overlay with a soft hole of light at (x,y) radius r */
export const Dark: React.FC<{k: number; x?: number; y?: number; r?: number; id: string}> = ({k, x = 960, y = 600, r = 420, id}) => k <= 0 ? null : (
  <g><defs><radialGradient id={id} cx={x} cy={y} r={r} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#01030b" stopOpacity="0" /><stop offset="0.55" stopColor="#01030b" stopOpacity="0.15" /><stop offset="1" stopColor="#01030b" stopOpacity="0.92" /></radialGradient></defs>
    <rect x={-200} y={-200} width={2320} height={1480} fill={`url(#${id})`} opacity={k} /></g>
);
export const Rays: React.FC<{x: number; y: number; t: number; k?: number; n?: number; r?: number}> = ({x, y, t, k = 1, n = 16, r = 900}) => (
  <g opacity={0.1 * k} transform={`translate(${x} ${y}) rotate(${t * 4})`}>{Array.from({length: n}).map((_, i) => <path key={i} d={`M 0 0 L ${r * Math.cos((i / n) * Math.PI * 2 - 0.06)} ${r * Math.sin((i / n) * Math.PI * 2 - 0.06)} L ${r * Math.cos((i / n) * Math.PI * 2 + 0.06)} ${r * Math.sin((i / n) * Math.PI * 2 + 0.06)} Z`} fill={C.goldHot} />)}</g>
);
export const Pedestal: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 320}) => (
  <g><ellipse cx={x} cy={y + 150} rx={w * 0.75} ry={22} fill="#000" opacity={0.35} /><rect x={x - w / 2} y={y} width={w} height={26} rx={6} fill="#1d3a86" /><rect x={x - w / 2 + 24} y={y + 26} width={w - 48} height={124} fill="#12276a" /><rect x={x - w / 2 + 10} y={y + 140} width={w - 20} height={14} rx={4} fill="#1d3a86" /></g>
);
/** a little sleeping/working figure under a blanket (bed scenes) */
export const Sleeper: React.FC<{x: number; y: number; t: number; up?: number; skin?: string; hair?: string; seed?: number; dir?: 1 | -1}> = ({x, y, t, up = 0, skin = '#e8b88c', hair = '#14142b', seed = 0, dir = 1}) => {
  const br = Math.sin(t * 1.4 + seed) * 2;
  const hx = x + dir * lerp(-150, -60, up), hy = y + lerp(-38, -140, up);
  return <g><path d={`M ${x - 170} ${y} Q ${x - 160} ${y - 60 - br} ${x} ${y - 66 - br} Q ${x + 150} ${y - 60} ${x + 170} ${y} Z`} fill="#33508f" opacity={1 - up * 0.3} />
    {up > 0.05 && <rect x={hx - 30} y={hy + 24} width={60} height={90 * up} rx={20} fill="#c9b48a" />}
    <circle cx={hx} cy={hy} r={30} fill={skin} /><path d={`M ${hx - 30} ${hy - 4} Q ${hx} ${hy - 44} ${hx + 30} ${hy - 4} Q ${hx} ${hy - 22} ${hx - 30} ${hy - 4} Z`} fill={hair} />
    {up < 0.2 && <path d={`M ${hx - 12} ${hy + 2} q 6 4 12 0 M ${hx + 4} ${hy + 2} q 6 4 12 0`} stroke="#3a2418" strokeWidth={3} fill="none" />}
    {up >= 0.2 && <g fill="#14142b"><circle cx={hx - 9} cy={hy} r={3.5} /><circle cx={hx + 9} cy={hy} r={3.5} /></g>}</g>;
};
export const Zz: React.FC<{x: number; y: number; t: number; k?: number}> = ({x, y, t, k = 1}) => k <= 0 ? null : <g opacity={k}>{[0, 1, 2].map((i) => { const u = (t * 0.4 + i / 3) % 1;
  return <text key={i} x={x + u * 60} y={y - u * 120} fontFamily={FONT} fontWeight={900} fontSize={30 + u * 22} fill={C.goldHot} opacity={Math.sin(u * Math.PI)}>z</text>; })}</g>;
export const WallClock: React.FC<{x: number; y: number; r?: number; hrs: number}> = ({x, y, r = 56, hrs}) => (
  <g><circle cx={x} cy={y} r={r} fill="#0c1a4e" stroke={C.gold} strokeWidth={5} />{Array.from({length: 12}).map((_, i) => <line key={i} x1={x + Math.sin(i * Math.PI / 6) * r * 0.8} y1={y - Math.cos(i * Math.PI / 6) * r * 0.8} x2={x + Math.sin(i * Math.PI / 6) * r * 0.92} y2={y - Math.cos(i * Math.PI / 6) * r * 0.92} stroke={C.gold} strokeWidth={3} />)}
    <line x1={x} y1={y} x2={x + Math.sin(hrs * Math.PI / 6) * r * 0.5} y2={y - Math.cos(hrs * Math.PI / 6) * r * 0.5} stroke={C.goldHot} strokeWidth={7} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + Math.sin(hrs * 2 * Math.PI) * r * 0.75} y2={y - Math.cos(hrs * 2 * Math.PI) * r * 0.75} stroke="#fff" strokeWidth={4} strokeLinecap="round" /><circle cx={x} cy={y} r={6} fill={C.gold} /></g>
);
export const Fog: React.FC<{t: number; k?: number; y?: number}> = ({t, k = 1, y = 700}) => k <= 0 ? null : <g opacity={k}>{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={((t * (20 + i * 9) + i * 600) % 2600) - 300} cy={y + i * 50} rx={700} ry={60} fill="#8fa6e0" opacity={0.07} />)}</g>;
