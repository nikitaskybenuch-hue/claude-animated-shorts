import React from 'react';
import {Glow} from '../World';
import {Person} from '../Person2';
import {C} from './timeline';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const FONT = 'Inter, "Inter Display", sans-serif';

export const Txt: React.FC<{x: number; y: number; size: number; fill?: string; children: React.ReactNode; anchor?: 'start' | 'middle' | 'end'; spacing?: number; op?: number; stroke?: number}> = ({x, y, size, fill = C.goldHot, children, anchor = 'middle', spacing = 2, op = 1, stroke}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={900} fontSize={size} letterSpacing={spacing} fill={fill} stroke={C.navy0} strokeWidth={stroke ?? size * 0.16} paintOrder="stroke" opacity={op}>{children}</text>
);

// ---------- minimalist geometric spacecraft (flat shapes, gold edge light) ----------
export const Probe: React.FC<{x: number; y: number; s?: number; rot?: number; power?: number; flame?: number; t: number; record?: boolean}> = ({x, y, s = 1, rot = 0, power = 1, flame = 0, t, record = true}) => {
  const pulse = 0.75 + 0.25 * Math.sin(t * 5);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <Glow x={0} y={-20} r={300} o={0.5 * power} />
      <line x1={60} y1={40} x2={310} y2={-70} stroke="#8fa6e0" strokeWidth={5} strokeLinecap="round" /><circle cx={310} cy={-70} r={7} fill={C.gold} opacity={power} />
      <line x1={-52} y1={52} x2={-240} y2={92} stroke="#8fa6e0" strokeWidth={8} strokeLinecap="round" />
      {[-140, -186, -232].map((cx) => <rect key={cx} x={cx - 20} y={cx === -140 ? 62 : cx === -186 ? 70 : 79} width={40} height={24} rx={8} fill="#0e2058" stroke={C.gold} strokeWidth={3} />)}
      <line x1={52} y1={62} x2={200} y2={104} stroke="#8fa6e0" strokeWidth={7} strokeLinecap="round" /><rect x={196} y={86} width={54} height={36} rx={8} fill="#0e2058" stroke={C.gold} strokeWidth={3} />
      <rect x={-66} y={0} width={132} height={96} rx={16} fill="#0e2058" stroke={C.gold} strokeWidth={4} />
      {[-36, 0, 36].map((px) => <rect key={px} x={px - 11} y={20} width={22} height={22} rx={5} fill={C.gold} opacity={0.2 + 0.55 * power * (px === 0 ? pulse : 1)} />)}
      {record && <g><circle cx={86} cy={52} r={24} fill={C.gold} stroke={C.goldHot} strokeWidth={3} /><circle cx={86} cy={52} r={14} fill="none" stroke="#e0a83a" strokeWidth={2} /><circle cx={86} cy={52} r={4} fill="#0e2058" /></g>}
      <path d="M -150 -50 Q 0 72 150 -50 Z" fill="#1c3f94" stroke={C.gold} strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={0} cy={-50} rx={150} ry={28} fill="#2650b0" stroke={C.gold} strokeWidth={4} /><ellipse cx={0} cy={-50} rx={104} ry={17} fill="#173a8a" />
      {[[-112, -50], [112, -50], [0, -78]].map(([sx, sy], i) => <line key={i} x1={sx} y1={sy} x2={0} y2={-196} stroke="#8fa6e0" strokeWidth={3} />)}
      <circle cx={0} cy={-196} r={10} fill={C.gold} opacity={0.4 + 0.6 * power} />
      {flame > 0 && <g><Glow x={0} y={150} r={240 * flame} o={0.9} k="glowW" />{[-40, 40].map((fx) => <path key={fx} d={`M ${fx - 16} 98 Q ${fx} ${98 + 130 * flame * (0.85 + 0.15 * Math.sin(t * 30 + fx))} ${fx + 16} 98 Z`} fill={C.goldHot} opacity={0.97} />)}</g>}
    </g>
  );
};
export const Earth: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g><Glow x={x} y={y} r={r * 2.4} o={0.5} k="glowB" /><circle cx={x} cy={y} r={r} fill="#1c4aa8" stroke={C.goldHot} strokeWidth={4} />
    <path d={`M ${x - r * 0.5} ${y - r * 0.3} q ${r * 0.3} ${-r * 0.35} ${r * 0.55} ${-r * 0.05} q ${r * 0.1} ${r * 0.5} ${-r * 0.35} ${r * 0.55} q ${-r * 0.4} ${-r * 0.1} ${-r * 0.2} ${-r * 0.5} z`} fill="#0e2e78" />
    <path d={`M ${x + r * 0.15} ${y + r * 0.25} q ${r * 0.35} ${-r * 0.2} ${r * 0.5} ${r * 0.1} q ${-r * 0.1} ${r * 0.4} ${-r * 0.4} ${r * 0.3} z`} fill="#0e2e78" /></g>
);
export const Jupiter: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g><clipPath id={`jc${x}`}><circle cx={x} cy={y} r={r} /></clipPath><circle cx={x} cy={y} r={r} fill="#2a52b0" />
    <g clipPath={`url(#jc${x})`}>{[-0.55, -0.2, 0.15, 0.5].map((o, i) => <rect key={i} x={x - r} y={y + o * r - r * 0.09} width={r * 2} height={r * 0.18} fill={i % 2 ? '#ffc95a' : '#1c3f94'} opacity={i % 2 ? 0.55 : 0.9} />)}<ellipse cx={x + r * 0.3} cy={y + r * 0.3} rx={r * 0.22} ry={r * 0.13} fill={C.goldHot} opacity={0.8} /></g>
    <circle cx={x} cy={y} r={r} fill="none" stroke={C.gold} strokeWidth={4} /></g>
);
export const Saturn: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g transform={`rotate(-16 ${x} ${y})`}><ellipse cx={x} cy={y} rx={r * 1.9} ry={r * 0.5} fill="none" stroke={C.gold} strokeWidth={r * 0.2} opacity={0.75} />
    <circle cx={x} cy={y} r={r} fill="#2a52b0" stroke={C.gold} strokeWidth={4} /><rect x={x - r} y={y - r * 0.08} width={r * 2} height={r * 0.16} fill="#1c3f94" opacity={0.9} />
    <path d={`M ${x - r * 1.9} ${y} A ${r * 1.9} ${r * 0.5} 0 0 0 ${x + r * 1.9} ${y}`} fill="none" stroke={C.goldHot} strokeWidth={r * 0.14} opacity={0.9} /></g>
);
export const Star8: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => (
  <g><Glow x={x} y={y} r={r * 3.4} o={0.9} k="glowW" /><g transform={`rotate(${t * 6} ${x} ${y})`}>{[0, 45, 90, 135].map((a) => <rect key={a} x={x - r * (a % 90 === 0 ? 1.3 : 0.8)} y={y - r * 0.09} width={r * (a % 90 === 0 ? 2.6 : 1.6)} height={r * 0.18} rx={r * 0.09} fill={C.goldHot} transform={`rotate(${a} ${x} ${y})`} />)}</g><circle cx={x} cy={y} r={r * 0.42} fill="#fffaf0" /></g>
);
// ECG-style signal line; flat=1 gives a dead line
export const Signal: React.FC<{x: number; y: number; w: number; amp: number; t: number; flat?: number; col?: string}> = ({x, y, w, amp, t, flat = 0, col = C.goldHot}) => {
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) { const u = (i / 120 + t * 0.55) % 1; const d = Math.abs(u - 0.5); let v = 0; if (d < 0.045) v = -amp * (1 - d / 0.045); else if (d < 0.09) v = amp * 0.35 * (1 - (d - 0.045) / 0.045);
    pts.push(`${(x - w / 2 + (w * i) / 120).toFixed(1)},${(y + v * (1 - flat)).toFixed(1)}`); }
  return <polyline points={pts.join(' ')} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />;
};
export const Clock24: React.FC<{x: number; y: number; r: number; hand: number; lit?: number}> = ({x, y, r, hand, lit = 1}) => (
  <g><Glow x={x} y={y} r={r * 1.8} o={0.35 * lit} /><circle cx={x} cy={y} r={r} fill="#07123a" stroke={C.gold} strokeWidth={8} />
    {Array.from({length: 24}).map((_, i) => { const a = (i / 24) * Math.PI * 2 - Math.PI / 2; const big = i % 6 === 0; return <line key={i} x1={x + Math.cos(a) * r * (big ? 0.78 : 0.86)} y1={y + Math.sin(a) * r * (big ? 0.78 : 0.86)} x2={x + Math.cos(a) * r * 0.94} y2={y + Math.sin(a) * r * 0.94} stroke={big ? C.goldHot : '#8fa6e0'} strokeWidth={big ? 7 : 4} strokeLinecap="round" />; })}
    <path d={`M ${x} ${y - r * 0.9} A ${r * 0.9} ${r * 0.9} 0 ${hand > 0.5 ? 1 : 0} 1 ${x + Math.sin(hand * Math.PI * 2) * r * 0.9} ${y - Math.cos(hand * Math.PI * 2) * r * 0.9}`} fill="none" stroke={C.gold} strokeWidth={14} opacity={0.35} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + Math.sin(hand * Math.PI * 2) * r * 0.78} y2={y - Math.cos(hand * Math.PI * 2) * r * 0.78} stroke={C.goldHot} strokeWidth={9} strokeLinecap="round" /><circle cx={x} cy={y} r={12} fill={C.goldHot} /></g>
);
export const RecordDisc: React.FC<{x: number; y: number; r: number; spin: number}> = ({x, y, r, spin}) => (
  <g><Glow x={x} y={y} r={r * 1.9} o={0.6} k="glowW" /><circle cx={x} cy={y} r={r} fill={C.gold} stroke={C.goldHot} strokeWidth={6} />
    {[0.9, 0.8, 0.7, 0.6, 0.5, 0.4].map((k) => <circle key={k} cx={x} cy={y} r={r * k} fill="none" stroke="#d99a2e" strokeWidth={3} />)}
    <g transform={`rotate(${spin} ${x} ${y})`}><path d={`M ${x} ${y} L ${x + r * 0.95} ${y}`} stroke={C.goldHot} strokeWidth={5} opacity={0.5} /><path d={`M ${x - r * 0.62} ${y - r * 0.5} A ${r * 0.8} ${r * 0.8} 0 0 1 ${x + r * 0.1} ${y - r * 0.8}`} fill="none" stroke="#fffaf0" strokeWidth={5} opacity={0.5} strokeLinecap="round" /></g>
    <circle cx={x} cy={y} r={r * 0.22} fill="#0e2058" stroke={C.goldHot} strokeWidth={4} /><circle cx={x} cy={y} r={r * 0.05} fill={C.goldHot} /></g>
);
export const Badge: React.FC<{x: number; y: number; k: number; kind: 'voice' | 'rain' | 'train' | 'kiss'}> = ({x, y, k, kind}) => {
  const sc = easeOut(k) * (1 + 0.15 * Math.sin(clamp(k * 1.4) * Math.PI)); if (k <= 0) return null;
  return (<g transform={`translate(${x} ${y}) scale(${sc})`} opacity={clamp(k * 4)}><circle r={78} fill="#07123a" stroke={C.gold} strokeWidth={6} /><Glow x={0} y={0} r={130} o={0.45} />
    {kind === 'voice' && <g fill="none" stroke={C.goldHot} strokeWidth={7} strokeLinejoin="round"><path d="M -40 -26 H 40 Q 50 -26 50 -16 V 14 Q 50 24 40 24 H 4 L -22 46 L -18 24 H -40 Q -50 24 -50 14 V -16 Q -50 -26 -40 -26 Z" /><line x1={-28} y1={-6} x2={28} y2={-6} /><line x1={-28} y1={8} x2={10} y2={8} /></g>}
    {kind === 'rain' && <g><path d="M -46 -8 Q -50 -34 -22 -34 Q -12 -52 12 -42 Q 40 -44 42 -16 Q 54 -8 40 2 H -34 Q -50 4 -46 -8 Z" fill="#8fa6e0" />{[-26, 0, 26].map((dx, i) => <line key={dx} x1={dx - 6} y1={14 + (i % 2) * 6} x2={dx - 14} y2={34 + (i % 2) * 6} stroke={C.goldHot} strokeWidth={7} strokeLinecap="round" />)}</g>}
    {kind === 'train' && <g><rect x={-46} y={-28} width={92} height={50} rx={12} fill="none" stroke={C.goldHot} strokeWidth={7} /><rect x={-32} y={-18} width={26} height={20} rx={4} fill={C.goldHot} /><rect x={6} y={-18} width={26} height={20} rx={4} fill={C.goldHot} />{[-26, 26].map((dx) => <circle key={dx} cx={dx} cy={34} r={11} fill={C.goldHot} />)}<line x1={-50} y1={50} x2={50} y2={50} stroke={C.goldHot} strokeWidth={6} strokeLinecap="round" /></g>}
    {kind === 'kiss' && <path d="M 0 40 C -60 0 -44 -42 -16 -34 C -6 -32 0 -24 0 -16 C 0 -24 6 -32 16 -34 C 44 -42 60 0 0 40 Z" fill={C.goldHot} />}</g>);
};
export const InstrumentWindow: React.FC<{x: number; y: number; on: number; t: number; i: number}> = ({x, y, on, t, i}) => (
  <g>{on > 0.02 && <Glow x={x} y={y} r={150} o={0.55 * on} />}<rect x={x - 62} y={y - 62} width={124} height={124} rx={20} fill={on > 0.5 ? C.gold : '#08143e'} stroke={on > 0.5 ? C.goldHot : '#1d3a8a'} strokeWidth={5} opacity={on > 0.5 ? 0.75 + 0.25 * on * (0.8 + 0.2 * Math.sin(t * 6 + i)) : 1} />
    <rect x={x - 34} y={y - 34} width={68} height={68} rx={10} fill="none" stroke={on > 0.5 ? '#fffaf0' : '#16307a'} strokeWidth={4} opacity={0.65} /></g>
);
export const Battery: React.FC<{x: number; y: number; level: number}> = ({x, y, level}) => (
  <g><rect x={x - 130} y={y - 56} width={260} height={112} rx={20} fill="#07123a" stroke={C.gold} strokeWidth={8} /><rect x={x + 130} y={y - 22} width={22} height={44} rx={6} fill={C.gold} />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={x - 114 + i * 46} y={y - 40} width={38} height={80} rx={8} fill={i < Math.round(level * 5) ? C.gold : '#10265e'} />)}</g>
);
export const ControlRoom: React.FC<{t: number; flat: number; spike: number; cheer: number}> = ({t, flat, spike, cheer}) => {
  const blink = Math.sin(t * 6) > 0;
  return (
    <g>
      <rect x={120} y={290} width={840} height={400} rx={28} fill="#06123a" stroke={C.gold} strokeWidth={7} /><Glow x={540} y={490} r={560} o={0.28 * (1 - flat * 0.6) + 0.32 * spike} />
      <Txt x={170} y={350} size={40} anchor="start" spacing={8}>VOYAGER 1</Txt>
      <Signal x={540} y={500} w={720} amp={120 * (spike > 0 ? 1.1 : 0.6)} t={t} flat={flat} col={flat > 0.5 ? '#8fa6e0' : C.goldHot} />
      {flat > 0.5 && blink && <Txt x={540} y={640} size={46} fill={C.gold} spacing={10}>NO SIGNAL</Txt>}
      {[170, 400, 630, 820].map((x, i) => <g key={i}><rect x={x - 66} y={1040} width={142} height={70} rx={10} fill="#0a1a4c" stroke="#1d3a8a" strokeWidth={4} /><rect x={x - 54} y={800} width={118} height={74} rx={8} fill="#102a70" stroke={C.gold} strokeWidth={3} opacity={0.9} /><Signal x={x + 5} y={838} w={86} amp={14} t={t} flat={flat} col={flat > 0.5 ? '#8fa6e0' : C.goldHot} /></g>)}
      {[170, 400, 630, 820].map((x, i) => <Person key={i} x={x + 5} y={1165} s={0.92} dir={1} pose={cheer > 0 ? 'cheer' : 'stand'} back t={t} phase={i * 1.3} alive light={1} body={['#3f5aa8', '#c9a24a', '#6a8ab8', '#8a4a6a'][i]} outfit="modern" hairStyle={['short', 'bun', 'cap', 'long'][i] as any} skin={['#e8b88c', '#c68a5e', '#f0cfa5', '#8d5a3c'][i]} headTilt={cheer > 0 ? -0.2 : 0.1} />)}
    </g>
  );
};
