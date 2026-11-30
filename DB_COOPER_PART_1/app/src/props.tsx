import React from 'react';
import {interpolate, random} from 'remotion';
import {useShot} from './fx';
const INK = '#14101a';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
type P = {x: number; y: number; s?: number; rot?: number; children?: React.ReactNode};
const At: React.FC<P & {children: React.ReactNode}> = ({x, y, s = 1, rot = 0, children}) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>{children}</g>;
export const Canvas: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>{children}</svg>;
export const Moon: React.FC<P & {r?: number}> = ({x, y, r = 90}) => <g><circle cx={x} cy={y} r={r * 2.4} fill="#cfe0ff" opacity={0.08} /><circle cx={x} cy={y} r={r} fill="#eef2ff" /><circle cx={x - r * .3} cy={y - r * .2} r={r * .18} fill="#c3cbe6" /><circle cx={x + r * .35} cy={y + r * .3} r={r * .24} fill="#c3cbe6" /><circle cx={x + r * .2} cy={y - r * .5} r={r * .1} fill="#c3cbe6" /></g>;
export const Stars: React.FC<{n?: number; seed?: string; h?: number}> = ({n = 60, seed = 'st', h = 1100}) => {
  const c = useShot();
  return <g>{[...Array(n)].map((_, i) => <circle key={i} cx={random(seed + 'x' + i) * 1080} cy={random(seed + 'y' + i) * h} r={1.5 + random(seed + 'r' + i) * 2.5} fill="#fff" opacity={0.3 + 0.7 * Math.abs(Math.sin(c.t / (18 + i % 9) + i))} />)}</g>;
};
/** airliner, side view, nose to the right (Boeing-727-like T-tail, three rear engines) */
export const Plane: React.FC<P> = ({x, y, s = 1, rot = 0}) => (
  <At x={x} y={y} s={s} rot={rot}>
    <path d="M-330 -10 L-250 -150 L-205 -150 L-195 -30 L-160 -10 Z" fill="#c7ced9" stroke={INK} strokeWidth={6} />
    <path d="M-345 -150 L-215 -150 L-215 -128 L-345 -128Z" fill="#aab3c2" stroke={INK} strokeWidth={5} />
    <path d="M-340 -12 C-340 -52 -300 -62 -250 -62 L250 -62 C330 -60 390 -34 400 -8 C390 20 330 40 250 42 L-250 42 C-300 42 -340 28 -340 -12Z" fill="#e7ebf2" stroke={INK} strokeWidth={6} />
    <path d="M-340 -12 C-340 -52 -300 -62 -250 -62 L-60 -62 L-60 42 L-250 42 C-300 42 -340 28 -340 -12Z" fill="#b01626" opacity={0.9} />
    <path d="M-60 -62 L-60 42" stroke={INK} strokeWidth={5} />
    {[...Array(15)].map((_, i) => <ellipse key={i} cx={-20 + i * 19} cy={-22} rx={6} ry={9} fill="#222a3c" />)}
    <path d="M300 -50 C340 -50 380 -34 392 -18 L300 -18Z" fill="#222a3c" stroke={INK} strokeWidth={4} />
    <path d="M-10 20 L-130 130 L-60 130 L90 20Z" fill="#c7ced9" stroke={INK} strokeWidth={6} />
    <rect x={-300} y={-4} width={90} height={32} rx={14} fill="#aab3c2" stroke={INK} strokeWidth={5} />
    <rect x={-230} y={-76} width={90} height={28} rx={12} fill="#aab3c2" stroke={INK} strokeWidth={5} />
  </At>
);
export const Plane2: React.FC<P> = Plane;
export const Folder: React.FC<{x: number; y: number; w?: number; title: string; lines?: string[]; children?: React.ReactNode}> = ({x, y, w = 760, title, lines = [], children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 1.3, background: 'linear-gradient(135deg,#e7cf9b,#d3b97a)', transform: 'rotate(-3deg)', boxShadow: '0 40px 80px rgba(0,0,0,.65)', borderRadius: 14, border: '4px solid #8a6d3b', color: '#241a10', font: '800 54px Inter', padding: '48px 50px'}}>
    <div style={{fontSize: 30, letterSpacing: 4, opacity: 0.7}}>ФБР · ОТДЕЛ РАССЛЕДОВАНИЙ</div>
    <div style={{fontSize: 84, fontWeight: 900, marginTop: 14}}>{title}</div>
    {lines.map((l, i) => <div key={i} style={{fontSize: 44, marginTop: 14, fontWeight: 700}}>{l}</div>)}{children}
  </div>
);
export const Ticket: React.FC<P & {name: string; route: string; note?: string}> = ({x, y, s = 1, rot = -6, name, route, note}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 760 * s, height: 330 * s, transform: `rotate(${rot}deg)`, background: 'linear-gradient(90deg,#f4ecd8,#e9dfc3)', borderRadius: 16, border: '5px solid #6a5a3a', boxShadow: '0 30px 60px rgba(0,0,0,.6)', color: '#1e1710', font: '800 40px Inter', padding: 28, overflow: 'hidden'}}>
    <div style={{fontSize: 26, letterSpacing: 4, color: '#a01626'}}>NORTHWEST ORIENT · РЕЙС 305</div>
    <div style={{marginTop: 18, fontSize: 56, fontWeight: 900}}>{name}</div>
    <div style={{marginTop: 10, fontSize: 40}}>{route}</div>{note && <div style={{marginTop: 10, fontSize: 30, opacity: 0.75}}>{note}</div>}
    <div style={{position: 'absolute', right: 150, top: 0, bottom: 0, width: 0, borderLeft: '5px dashed #6a5a3a'}} />
    <div style={{position: 'absolute', right: 30, top: 36, width: 90, height: 260, background: 'repeating-linear-gradient(90deg,#111 0 5px,transparent 5px 10px)', opacity: 0.8}} />
  </div>
);
export const Cash: React.FC<P & {n?: number}> = ({x, y, s = 1, rot = 0, n = 5}) => (
  <At x={x} y={y} s={s} rot={rot}>{[...Array(n)].map((_, i) => <g key={i} transform={`translate(${i * 14} ${-i * 14})`}><rect width={300} height={140} rx={8} fill="#5f9a62" stroke={INK} strokeWidth={5} /><rect x={14} y={14} width={272} height={112} rx={4} fill="none" stroke="#2f5a34" strokeWidth={3} /><circle cx={150} cy={70} r={36} fill="#7fbb82" stroke="#2f5a34" strokeWidth={3} /><text x={150} y={84} textAnchor="middle" font-size="44" fontWeight={900} fill="#2f5a34">$</text></g>)}</At>
);
export const Glass: React.FC<P & {fill?: number}> = ({x, y, s = 1, rot = 0, fill = 0.7}) => (
  <At x={x} y={y} s={s} rot={rot}><path d="M0 0 L190 0 L170 260 L20 260Z" fill="#d9ecf5" opacity={0.28} stroke="#eaf6ff" strokeWidth={6} /><path d={`M${20 - 10 * 0} ${260 - 260 * fill} L${190 - 20 * (1 - fill) * 0 - 0} ${260 - 260 * fill} L170 260 L20 260Z`} fill="#c8761c" opacity={0.92} /><rect x={50} y={100} width={56} height={56} rx={10} fill="#fff" opacity={0.5} transform="rotate(14 78 128)" /><rect x={100} y={150} width={50} height={50} rx={10} fill="#fff" opacity={0.45} transform="rotate(-12 125 175)" /></At>
);
export const Note: React.FC<{x: number; y: number; text: string; rot?: number; w?: number; type?: number}> = ({x, y, text, rot = 4, w = 640, type}) => {
  const c = useShot(); const shown = type === undefined ? text : text.slice(0, Math.floor(interpolate(c.t, [type, type + text.length * 1.3], [0, text.length], clamp)));
  return <div style={{position: 'absolute', left: x, top: y, width: w, minHeight: 360, background: '#f2ead3', transform: `rotate(${rot}deg)`, padding: 44, boxShadow: '0 30px 60px rgba(0,0,0,.6)', color: '#15120c', font: '800 56px Inter', lineHeight: 1.2, textTransform: 'uppercase', borderRadius: 6}}>{shown}</div>;
};
export const Briefcase: React.FC<P & {open?: number}> = ({x, y, s = 1, rot = 0, open = 1}) => (
  <At x={x} y={y} s={s} rot={rot}>
    <rect x={-260} y={-60} width={520} height={330} rx={26} fill="#2a2430" stroke={INK} strokeWidth={8} />
    <rect x={-236} y={-36} width={472} height={282} rx={16} fill="#181420" />
    {open > 0.2 && <g opacity={open}>
      <rect x={-210} y={-6} width={120} height={200} rx={30} fill="#b9bec9" stroke={INK} strokeWidth={5} /><rect x={-185} y={-26} width={70} height={26} rx={8} fill="#7d8494" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-60 + i * 62} y={-6} width={44} height={86} rx={10} fill="#c01c28" stroke={INK} strokeWidth={4} />)}
      {[0, 1, 2, 3].map((i) => <rect key={'b' + i} x={-60 + i * 62} y={108} width={44} height={86} rx={10} fill="#c01c28" stroke={INK} strokeWidth={4} />)}
      <path d="M-100 80 C-60 130 -20 90 20 130 S120 100 190 140" fill="none" stroke="#f2c81a" strokeWidth={6} /><path d="M-100 100 C-40 60 20 150 90 100 S160 130 200 90" fill="none" stroke="#3aa0ff" strokeWidth={6} /></g>}
    <path d="M-260 -60 L-200 -190 L200 -190 L260 -60Z" fill="#332c3a" stroke={INK} strokeWidth={8} opacity={1 - open * 0.0} transform={`rotate(${-open * 8} 0 -60)`} />
    <rect x={-60} y={-80} width={120} height={36} rx={10} fill="#8e8aa0" stroke={INK} strokeWidth={5} />
  </At>
);
export const Parachute: React.FC<P & {c?: string}> = ({x, y, s = 1, rot = 0, c = '#e8483a'}) => (
  <At x={x} y={y} s={s} rot={rot}>
    <path d="M-170 0 C-170 -150 170 -150 170 0 C110 -40 60 -30 0 0 C-60 -30 -110 -40 -170 0Z" fill={c} stroke={INK} strokeWidth={6} />
    <path d="M-60 -125 C-40 -40 -30 -10 0 0 M60 -125 C40 -40 30 -10 0 0" fill="none" stroke={INK} strokeWidth={4} />
    <path d="M-170 0 L-20 190 M170 0 L20 190 M0 0 L0 190 M-90 -6 L-10 190 M90 -6 L10 190" stroke="#222" strokeWidth={3} />
    <rect x={-34} y={188} width={68} height={60} rx={10} fill="#7a5a34" stroke={INK} strokeWidth={5} />
  </At>
);
export const Clock: React.FC<P & {h: number; m: number}> = ({x, y, s = 1, h, m}) => (
  <At x={x} y={y} s={s}><circle r={130} fill="#f3efe6" stroke={INK} strokeWidth={9} />{[...Array(12)].map((_, i) => <rect key={i} x={-4} y={-118} width={8} height={i % 3 ? 14 : 24} fill={INK} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-62} stroke={INK} strokeWidth={11} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m / 2})`} /><line x1={0} y1={0} x2={0} y2={-96} stroke="#c01c28" strokeWidth={7} strokeLinecap="round" transform={`rotate(${m * 6})`} /><circle r={9} fill={INK} /></At>
);
/** 36 passenger heads seen from behind, rows in a cabin */
export const Cabin: React.FC<{x: number; y: number; rows?: number; seed?: string; spot?: [number, number]}> = ({x, y, rows = 6, seed = 'p', spot}) => {
  const c = useShot();
  return <g transform={`translate(${x} ${y})`}>{[...Array(rows)].map((_, r) => [0, 1, 2, 4, 5, 6].map((k) => {
    const cx = k * 120 + (k > 2 ? 80 : 0), cy = r * 190, sp = spot && spot[0] === r && spot[1] === k;
    const col = ['#5a3a2a', '#2a2a34', '#8a6a3a', '#3a2a22', '#a8a8b0', '#6a3a30'][Math.floor(random(seed + r + k) * 6)];
    return <g key={r + '-' + k} transform={`translate(${cx} ${cy + Math.sin(c.t / 25 + r + k) * 3})`}><rect x={-50} y={20} width={100} height={110} rx={26} fill={sp ? '#c01c28' : '#2c5a8a'} stroke={INK} strokeWidth={5} /><circle cx={0} cy={0} r={44} fill={sp ? '#1a1a22' : col} stroke={INK} strokeWidth={5} />{sp && <circle cx={0} cy={0} r={74} fill="none" stroke="#f2c81a" strokeWidth={6} />}</g>;
  }))}</g>;
};
export const SeatMap: React.FC<{x: number; y: number; highlight?: boolean; at?: number}> = ({x, y, highlight = true, at = 0}) => {
  const c = useShot(); const pulse = 0.5 + 0.5 * Math.sin(c.t / 4);
  return <g transform={`translate(${x} ${y})`}><rect x={-50} y={-60} width={560} height={1200} rx={220} fill="#dfe4ee" stroke={INK} strokeWidth={8} />
    {[...Array(18)].map((_, r) => [0, 1, 2, 3, 4, 5].map((k) => {
      const cx = 30 + k * 76 + (k > 2 ? 40 : 0), cy = 60 + r * 62, hit = highlight && r === 17 && k === 4;
      return <rect key={r + '-' + k} x={cx} y={cy} width={56} height={46} rx={12} fill={hit ? `rgb(${200 + 55 * pulse},${30},${40})` : '#7a8aa6'} stroke={INK} strokeWidth={3} />;
    }))}
    <text x={225} y={1150} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={48} fill={INK}>ряд 18</text></g>;
};
export const Skyline2: React.FC<{y: number; color?: string; seed?: string}> = ({y, color = '#0b1224', seed = 'k'}) => (
  <g>{[...Array(16)].map((_, i) => {const bw = 70, bh = 120 + random(seed + i) * 360; return <g key={i}><rect x={i * bw - 20} y={y - bh} width={bw - 4} height={bh + 800} fill={color} />{[...Array(Math.floor(bh / 40))].map((_, r) => [0, 1].map((cc) => random(seed + i + r + cc) > 0.5 ? <rect key={r + '-' + cc} x={i * bw - 8 + cc * 28} y={y - bh + 10 + r * 40} width={14} height={18} fill="#ffd27a" opacity={0.7} /> : null))}</g>;})}</g>
);
export const Mountains: React.FC<{y: number; color: string; seed?: string; amp?: number}> = ({y, color, seed = 'm', amp = 260}) => {
  const pts = [...Array(14)].map((_, i) => `${i * 90 - 60},${y - random(seed + i) * amp}`).join(' L');
  return <path d={`M-60 ${y + 900} L${pts} L1200 ${y + 900}Z`} fill={color} />;
};
export const Forest: React.FC<{y: number; color: string; seed?: string}> = ({y, color, seed = 'f'}) => <g>{[...Array(26)].map((_, i) => {const h = 120 + random(seed + i) * 160, x = i * 46 - 20; return <path key={i} d={`M${x} ${y} L${x + 24} ${y - h} L${x + 48} ${y}Z`} fill={color} />;})}</g>;
export const Parachutes4: React.FC<{x: number; y: number}> = ({x, y}) => <g>{[0, 1, 2, 3].map((i) => <Parachute key={i} x={x + i * 190} y={y + (i % 2) * 40} s={0.55} c={['#e8483a', '#f2c81a', '#3a9ae8', '#3ac27a'][i]} />)}</g>;
export const Bills: React.FC<{x: number; y: number}> = ({x, y}) => <g><Cash x={x} y={y} s={1.1} n={7} /><rect x={x - 20} y={y + 30} width={360} height={110} rx={10} fill="#2f5a34" opacity={0} /></g>;
