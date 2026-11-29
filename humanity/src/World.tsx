import React, {useMemo} from 'react';
import {C, rngOf, clamp, lerp, W, GY, sp} from './theme';

export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="glow"><stop offset="0" stopColor="#ffd98a" stopOpacity="0.95" /><stop offset="0.25" stopColor="#ffb83f" stopOpacity="0.45" /><stop offset="1" stopColor="#ff9a1f" stopOpacity="0" /></radialGradient>
    <radialGradient id="glowW"><stop offset="0" stopColor="#fff3cf" stopOpacity="1" /><stop offset="0.3" stopColor="#ffe08a" stopOpacity="0.5" /><stop offset="1" stopColor="#ffc95a" stopOpacity="0" /></radialGradient>
    <radialGradient id="glowB"><stop offset="0" stopColor="#6fa0ff" stopOpacity="0.55" /><stop offset="1" stopColor="#3a63d6" stopOpacity="0" /></radialGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#01030b" /><stop offset="0.45" stopColor="#071235" /><stop offset="0.8" stopColor="#12297a" /><stop offset="1" stopColor="#24489c" /></linearGradient>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d1a4a" /><stop offset="0.25" stopColor="#081235" /><stop offset="1" stopColor="#03071a" /></linearGradient>
    <linearGradient id="fadeB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050b24" stopOpacity="0" /><stop offset="1" stopColor="#050b24" stopOpacity="0.9" /></linearGradient>
  </defs>
);

export const Glow: React.FC<{x: number; y: number; r: number; o?: number; k?: 'glow' | 'glowW' | 'glowB'}> = ({x, y, r, o = 1, k = 'glow'}) => (
  <circle cx={x} cy={y} r={r} fill={`url(#${k})`} opacity={o} />
);

export const Stars: React.FC<{t: number; y0?: number; y1?: number; n?: number; seed?: number; band?: boolean}> = ({t, y0 = -900, y1 = 1250, n = 260, seed = 3, band}) => {
  const stars = useMemo(() => {
    const r = rngOf(seed); const a: any[] = [];
    for (let i = 0; i < n; i++) {
      let x = r() * W, y = y0 + (y1 - y0) * Math.pow(r(), 0.8);
      if (band && i % 2 === 0) { const u = r(); x = u * W; y = 200 + (1 - u) * 800 + (r() - 0.5) * 260 * (r() + 0.3); }
      a.push({x, y, r: 0.7 + Math.pow(r(), 3) * 2.8, f: 0.8 + r() * 2.2, p: r() * 9, gold: r() > 0.8});
    }
    return a;
  }, [seed, n, y0, y1, band]);
  return (
    <g>
      {stars.map((s, i) => {
        const o = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.f + s.p));
        return <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.gold ? '#ffe7a8' : '#ffffff'} opacity={o * (s.r > 2 ? 1 : 0.85)} />;
      })}
    </g>
  );
};

export const Sky: React.FC<{t: number; moon?: {x: number; y: number; r: number}; stars?: number; seed?: number; horizonGold?: number; band?: boolean; y0?: number}> = ({t, moon, stars = 240, seed = 3, horizonGold = 0.18, band, y0 = -900}) => (
  <g>
    <rect x={-300} y={y0} width={W + 600} height={1500 - y0 + 300} fill="url(#sky)" />
    <ellipse cx={540} cy={1330} rx={900} ry={420} fill="url(#glowB)" opacity={0.7} />
    <ellipse cx={540} cy={1360} rx={800} ry={300} fill="url(#glow)" opacity={horizonGold} />
    <Stars t={t} n={stars} seed={seed} band={band} y0={y0} />
    {moon && <g><Glow x={moon.x} y={moon.y} r={moon.r * 4} k="glowW" o={0.45} /><circle cx={moon.x} cy={moon.y} r={moon.r} fill="#fff1c9" /><circle cx={moon.x - moon.r * 0.3} cy={moon.y + moon.r * 0.1} r={moon.r * 0.22} fill="#e9d6a4" opacity={0.6} /><circle cx={moon.x + moon.r * 0.35} cy={moon.y - moon.r * 0.3} r={moon.r * 0.14} fill="#e9d6a4" opacity={0.5} /></g>}
  </g>
);

export const Ridge: React.FC<{seed: number; base: number; amp: number; color: string; x0?: number; x1?: number; step?: number; rough?: number; bottom?: number}> = ({seed, base, amp, color, x0 = -300, x1 = W + 300, step = 36, rough = 0.5, bottom = 2300}) => {
  const d = useMemo(() => {
    const r = rngOf(seed); const p1 = r() * 6, p2 = r() * 6, p3 = r() * 6; let s = `M ${x0} ${bottom} `;
    for (let x = x0; x <= x1; x += step) {
      const y = base - amp * (0.55 * Math.sin(x * 0.004 + p1) + 0.3 * Math.sin(x * 0.011 + p2) + rough * 0.25 * Math.sin(x * 0.03 + p3) + 0.5);
      s += `L ${x} ${y.toFixed(1)} `;
    }
    return s + `L ${x1} ${bottom} Z`;
  }, [seed, base, amp, x0, x1, step, rough, bottom]);
  return <path d={d} fill={color} />;
};

export const Ground: React.FC<{y?: number; h?: number}> = ({y = GY, h = 1100}) => (
  <g><rect x={-400} y={y} width={W + 800} height={h} fill="url(#ground)" /><rect x={-400} y={y - 2} width={W + 800} height={3} fill="#1d3a86" opacity={0.6} /></g>
);

// ---- fire ----
const flame = (w: number, h: number, sway: number) =>
  `M ${-w} 0 C ${-w * 1.1} ${-h * 0.45}, ${sway * 0.4} ${-h * 0.6}, ${sway} ${-h} C ${sway * 0.5 + w * 0.3} ${-h * 0.6}, ${w * 1.1} ${-h * 0.4}, ${w} 0 Z`;
export const Fire: React.FC<{x: number; y: number; s?: number; t: number; glow?: number}> = ({x, y, s = 1, t, glow = 1}) => {
  const fl = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 9.7) + 0.05 * Math.sin(t * 41);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={420 * fl} ry={70} fill="url(#glow)" opacity={0.55 * glow} />
      <Glow x={0} y={-70} r={430 * fl} o={0.8 * glow} />
      <rect x={-52} y={-12} width={104} height={16} rx={7} fill="#2a1710" transform="rotate(-8)" />
      <rect x={-52} y={-12} width={104} height={16} rx={7} fill="#3a2216" transform="rotate(10)" />
      {[0, 1, 2, 3].map((i) => {
        const sw = Math.sin(t * (7 + i * 2.3) + i) * 9;
        const h = (150 - i * 22) * (0.9 + 0.12 * Math.sin(t * (11 + i * 3) + i * 2));
        return <path key={i} d={flame(46 - i * 9, h, sw + (i - 1.5) * 4)} fill={['#ff8a1e', '#ffb83f', '#ffd980', '#fff3cf'][i]} />;
      })}
      {Array.from({length: 16}).map((_, i) => {
        const r = rngOf(i * 17 + 5); const sp0 = 0.25 + r() * 0.4; const u = (t * sp0 + r()) % 1;
        return <circle key={i} cx={(r() - 0.5) * 60 + Math.sin(u * 9 + i) * 26 * u} cy={-80 - u * (300 + r() * 160)} r={2.2 * (1 - u) + 0.6} fill="#ffd27a" opacity={(1 - u) * 0.95} />;
      })}
    </g>
  );
};

// ---- street lamp ----
export const Lamp: React.FC<{x: number; y?: number; h?: number; t: number; on?: number; kind?: 'gas' | 'electric' | 'torch'; flick?: boolean; s?: number}> = ({x, y = GY, h = 250, t, on = 1, kind = 'electric', flick = false, s = 1}) => {
  const f = flick ? 0.8 + 0.2 * Math.sin(t * 17 + x) * Math.sin(t * 7.3) : 1;
  const o = on * f;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={150 * o} ry={16} fill="url(#glow)" opacity={0.7 * o} />
      <rect x={-4} y={-h} width={8} height={h} fill="#0a1233" />
      {kind === 'torch' ? <rect x={-3} y={-h} width={6} height={h} fill="#2a1a12" /> : <path d={`M ${-4} ${-h} Q ${-4} ${-h - 34} ${22} ${-h - 34} L ${22} ${-h - 28} Q ${4} ${-h - 28} ${4} ${-h} Z`} fill="#0a1233" />}
      <Glow x={kind === 'electric' ? 20 : 0} y={-h - (kind === 'torch' ? 8 : 26)} r={(kind === 'electric' ? 190 : 120) * o} o={0.9 * o} k={kind === 'electric' ? 'glowW' : 'glow'} />
      {kind === 'torch' ? <path d={flame(9, 26 * f, Math.sin(t * 9 + x) * 4)} transform={`translate(0 ${-h})`} fill="#ffc95a" /> : <circle cx={kind === 'electric' ? 20 : 0} cy={-h - 26} r={kind === 'electric' ? 8 : 7} fill={C.goldHot} opacity={clamp(o + 0.2)} />}
    </g>
  );
};

// ---- buildings ----
export type Bld = {x: number; w: number; h: number; roof?: 'flat' | 'gable' | 'dome' | 'tower' | 'spire' | 'crenel' | 'step' | 'slant' | 'cone' | 'ant'; cols?: number; rows?: number; seed?: number; color?: string; dens?: number; chim?: boolean; brick?: boolean};
const WCOL = ['#ffd27a', '#ffc95a', '#ffe3a0', '#ffb347', '#fff0c4'];
export const Building: React.FC<{b: Bld; t: number; lit?: number; y?: number; wwin?: number; flick?: boolean; outline?: boolean}> = ({b, t, lit = 1, y = GY, wwin, flick = true, outline}) => {
  const {x, w, h, roof = 'flat', cols = Math.max(1, Math.floor(w / 46)), rows = Math.max(1, Math.floor(h / 60)), seed = 1, color = C.mid, dens = 0.55} = b;
  const geo = useMemo(() => {
    const r = rngOf(seed * 131 + Math.floor(x));
    const ww = wwin ?? Math.min(24, (w / cols) * 0.5), wh = ww * 1.35;
    const wins: any[] = [];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const on = r() < dens; const order = r();
      wins.push({cx: x + (w / cols) * (i + 0.5), cy: y - h + (h / (rows + 0.35)) * (j + 0.75), on, order, c: WCOL[(r() * WCOL.length) | 0], f: r() * 20, wob: r() < 0.08});
    }
    return {wins, ww, wh};
  }, [x, w, h, cols, rows, seed, dens, y, wwin]);
  const top = y - h;
  let roofEl: React.ReactNode = null;
  if (roof === 'gable') roofEl = <path d={`M ${x - 8} ${top + 2} L ${x + w / 2} ${top - w * 0.45} L ${x + w + 8} ${top + 2} Z`} fill={shade(color, 0.8)} />;
  if (roof === 'dome') roofEl = <path d={`M ${x} ${top} A ${w / 2} ${w * 0.5} 0 0 1 ${x + w} ${top} Z`} fill={shade(color, 1.15)} />;
  if (roof === 'tower') roofEl = <path d={`M ${x - 6} ${top} L ${x + w / 2} ${top - w * 0.8} L ${x + w + 6} ${top} Z`} fill={shade(color, 0.85)} />;
  if (roof === 'cone') roofEl = <path d={`M ${x - 12} ${top + 2} L ${x + w / 2} ${top - w * 0.9} L ${x + w + 12} ${top + 2} Z`} fill="#0a1236" />;
  if (roof === 'spire') roofEl = <g><path d={`M ${x} ${top} L ${x + w / 2} ${top - w * 2.1} L ${x + w} ${top} Z`} fill={shade(color, 0.85)} /><rect x={x + w / 2 - 1.5} y={top - w * 2.1 - 26} width={3} height={28} fill={shade(color, 0.85)} /></g>;
  if (roof === 'crenel') { const n = Math.max(3, Math.floor(w / 26)); const cw = w / (n * 2 - 1); roofEl = <g fill={color}>{Array.from({length: n}).map((_, i) => <rect key={i} x={x + i * cw * 2} y={top - 18} width={cw} height={20} />)}</g>; }
  if (roof === 'step') roofEl = <g fill={shade(color, 1.1)}><rect x={x + w * 0.12} y={top - 34} width={w * 0.76} height={36} /><rect x={x + w * 0.26} y={top - 66} width={w * 0.48} height={34} /><rect x={x + w * 0.38} y={top - 92} width={w * 0.24} height={28} /></g>;
  if (roof === 'slant') roofEl = <path d={`M ${x} ${top} L ${x + w} ${top - 28} L ${x + w} ${top + 2} L ${x} ${top + 2} Z`} fill={shade(color, 1.1)} />;
  if (roof === 'ant') roofEl = <g><rect x={x + w / 2 - 2} y={top - 110} width={4} height={112} fill={shade(color, 1.1)} /><circle cx={x + w / 2} cy={top - 112} r={5 + 1.5 * Math.sin(t * 4)} fill="#ffd27a" opacity={0.6 + 0.4 * Math.sin(t * 4)} /></g>;
  return (
    <g>
      {roofEl}
      <rect x={x} y={top} width={w} height={h + 4} fill={color} />
      {b.brick && <rect x={x} y={top} width={w} height={h + 4} fill="url(#fadeB)" opacity={0.25} />}
      {b.chim && <g><rect x={x + w * 0.62} y={top - 160} width={26} height={170} fill={shade(color, 0.8)} /><rect x={x + w * 0.62 - 4} y={top - 168} width={34} height={14} fill={shade(color, 0.7)} /></g>}
      {outline && <rect x={x} y={top} width={w} height={3} fill="#2a4aa0" opacity={0.7} />}
      {geo.wins.map((q, i) => {
        const wasOn = q.on && lit > q.order * 0.98;
        if (!wasOn) return <rect key={i} x={q.cx - geo.ww / 2} y={q.cy - geo.wh / 2} width={geo.ww} height={geo.wh} fill="#0a1536" opacity={0.9} />;
        const fl = flick ? 0.88 + 0.12 * Math.sin(t * 2.4 + q.f) + (q.wob ? 0.15 * Math.sin(t * 15 + q.f) : 0) : 1;
        const pop = clamp((lit - q.order * 0.98) * 14 + 0.25, 0, 1);
        return (
          <g key={i} opacity={clamp(fl * pop)}>
            <rect x={q.cx - geo.ww * 0.95} y={q.cy - geo.wh * 0.85} width={geo.ww * 1.9} height={geo.wh * 1.7} rx={5} fill="#ffb347" opacity={0.18} />
            <rect x={q.cx - geo.ww / 2} y={q.cy - geo.wh / 2} width={geo.ww} height={geo.wh} fill={q.c} />
          </g>
        );
      })}
    </g>
  );
};
export const Skyline: React.FC<{items: Bld[]; t: number; lit?: number; y?: number; flick?: boolean}> = ({items, t, lit = 1, y = GY, flick = true}) => (
  <g>{items.map((b, i) => <Building key={i} b={b} t={t} lit={lit} y={y} flick={flick} />)}</g>
);
export const genCity = (seed: number, x0: number, x1: number, o: {minH: number; maxH: number; minW: number; maxW: number; color: string; roofs: Bld['roof'][]; dens?: number; gap?: number; chim?: number}): Bld[] => {
  const r = rngOf(seed); const a: Bld[] = []; let x = x0;
  while (x < x1) {
    const w = o.minW + r() * (o.maxW - o.minW);
    a.push({x, w, h: o.minH + r() * (o.maxH - o.minH), roof: o.roofs[(r() * o.roofs.length) | 0], seed: (r() * 1000) | 0, color: o.color, dens: o.dens ?? 0.55, chim: r() < (o.chim ?? 0)});
    x += w + (o.gap ?? 4) + r() * 6;
  }
  return a;
};

export const Constellation: React.FC<{pts: [number, number][]; edges: [number, number][]; p: number; t: number}> = ({pts, edges, p, t}) => (
  <g>
    {edges.map(([a, b], i) => {
      const k = clamp(p * edges.length - i);
      return <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[a][0] + (pts[b][0] - pts[a][0]) * k} y2={pts[a][1] + (pts[b][1] - pts[a][1]) * k} stroke="#ffd98a" strokeWidth={2.5} opacity={0.85} strokeLinecap="round" />;
    })}
    {pts.map((q, i) => { const k = clamp(p * edges.length - (i - 1)); return <g key={i} opacity={clamp(k * 2)}><Glow x={q[0]} y={q[1]} r={34 + 5 * Math.sin(t * 3 + i)} k="glowW" o={0.9} /><circle cx={q[0]} cy={q[1]} r={5} fill="#fff6d8" /></g>; })}
  </g>
);
function shade(hex: string, k: number) {
  if (!hex.startsWith('#')) return hex;
  const n = parseInt(hex.slice(1), 16);
  const r = clamp(((n >> 16) & 255) * k, 0, 255), g = clamp(((n >> 8) & 255) * k, 0, 255), b = clamp((n & 255) * k, 0, 255);
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
export {shade};
