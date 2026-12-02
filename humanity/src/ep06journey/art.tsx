// Episode 6 art library: flat 2D shapes on navy, gold light. Everything is a pure function of time (no still images).
import React from 'react';
import {Glow} from '../World';
import {LAND, ISLES, Ring} from './geo';
import {C} from './timeline';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const pr = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const FONT = 'Inter, "Inter Display", sans-serif';
const rnd = (i: number, k = 0) => { const q = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return q - Math.floor(q); };

/** Bold label with a navy stroke; fades and rises in with k (0..1). Auto-shrinks to fit 960 px. */
export const Label: React.FC<{x?: number; y: number; size?: number; k?: number; fill?: string; spacing?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode}> = ({x = 540, y, size = 60, k = 1, fill = C.goldHot, spacing = 4, anchor = 'middle', children}) => {
  if (k <= 0) return null;
  const s = Math.min(size, Math.floor(940 / (Math.max(1, String(children).length) * (0.7 + spacing * 0.012))));
  return <text x={x} y={y + (1 - k) * 22} textAnchor={anchor} fontFamily={FONT} fontWeight={900} fontSize={s} letterSpacing={spacing} fill={fill} stroke={C.navy0} strokeWidth={s * 0.16} paintOrder="stroke" opacity={k}>{children}</text>;
};

// ---------------- maps ----------------
export type Proj = (lon: number, lat: number) => [number, number];
export const makeProj = (lon0: number, lat0: number, scale: number, cx = 540, cy = 760): Proj => (lon, lat) => {
  let d = lon - lon0; while (d > 180) d -= 360; while (d < -180) d += 360;
  return [cx + d * scale, cy - (lat - lat0) * scale * 1.12];
};
const ringPath = (r: Ring, p: Proj) => {
  const pts = r.map(([lo, la]) => p(lo, la));
  // drop rings that wrap across the seam (their projected width would explode)
  for (let i = 1; i < pts.length; i++) if (Math.abs(pts[i][0] - pts[i - 1][0]) > 1500) return '';
  return 'M ' + pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L ') + ' Z';
};
/** Flat world map. hi: land keys to light up gold; glow: 0..1 */
export const WorldMap: React.FC<{p: Proj; hi?: string[]; hiK?: number; dimK?: number; isles?: boolean; t?: number; dark?: string[]; darkK?: number}> = ({p, hi = [], hiK = 1, dimK = 0, isles = false, t = 0, dark = [], darkK = 0}) => (
  <g>
    {Object.entries(LAND).map(([k, r]) => {
      const d = ringPath(r, p); if (!d) return null; const h = hi.includes(k) ? hiK : 0; const dk = dark.includes(k) ? darkK : 0;
      return <g key={k}><path d={d} fill={h > 0 ? '#2a4aa0' : C.land} stroke={h > 0 ? C.goldHot : '#2f55b5'} strokeWidth={h > 0 ? 3 + 2 * h : 2} strokeLinejoin="round" opacity={1 - dimK * 0.6} />
        {h > 0 && <path d={d} fill={C.gold} opacity={0.18 * h} />}{dk > 0 && <path d={d} fill="#02050f" opacity={0.75 * dk} />}</g>;
    })}
    {isles && ISLES.map(([lo, la], i) => { const [x, y] = p(lo, la); return <circle key={i} cx={x} cy={y} r={4 + 1.5 * Math.sin(t * 2 + i)} fill={C.goldHot} opacity={0.75} />; })}
  </g>
);
/** A route that draws itself (k 0..1), slightly arched between waypoints, with a glowing head. */
export const Route: React.FC<{pts: [number, number][]; p: Proj; k: number; arc?: number; width?: number; color?: string; dash?: boolean}> = ({pts, p, k, arc = 0.18, width = 6, color = C.goldHot, dash = true}) => {
  if (k <= 0) return null;
  const P = pts.map(([lo, la]) => p(lo, la)); const samples: [number, number][] = [];
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1]; const mx = (x0 + x1) / 2 - (y1 - y0) * arc, my = (y0 + y1) / 2 + (x1 - x0) * arc;
    for (let s = 0; s <= 24; s++) { const u = s / 24; samples.push([(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1]); }
  }
  let tot = 0; const L = [0]; for (let i = 1; i < samples.length; i++) { tot += Math.hypot(samples[i][0] - samples[i - 1][0], samples[i][1] - samples[i - 1][1]); L.push(tot); }
  const cut = tot * clamp(k); const vis = samples.filter((_, i) => L[i] <= cut); if (vis.length < 2) return null; const head = vis[vis.length - 1];
  const d = 'M ' + vis.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L ');
  return <g><path d={d} fill="none" stroke={color} strokeWidth={width * 2.6} opacity={0.18} strokeLinecap="round" /><path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash ? `${width * 2.4} ${width * 1.6}` : undefined} />
    {k < 1 && <g><Glow x={head[0]} y={head[1]} r={60} k="glowW" o={0.9} /><circle cx={head[0]} cy={head[1]} r={width * 1.3} fill="#fff6d8" /></g>}</g>;
};
export const Pin: React.FC<{x: number; y: number; t: number; k?: number; label?: string; dy?: number}> = ({x, y, t, k = 1, label, dy = -40}) => {
  if (k <= 0) return null; const ring = (t * 0.8) % 1;
  return <g opacity={k}><circle cx={x} cy={y} r={14 + ring * 60} fill="none" stroke={C.goldHot} strokeWidth={4} opacity={1 - ring} /><Glow x={x} y={y} r={70} k="glowW" o={0.8} /><circle cx={x} cy={y} r={11} fill="#fff6d8" />
    {label && <Label x={x} y={y + dy} size={36} k={k}>{label}</Label>}</g>;
};

// ---------------- water and sky ----------------
export const Waves: React.FC<{y: number; t: number; n?: number; amp?: number; col?: string; speed?: number; gap?: number; op?: number}> = ({y, t, n = 5, amp = 14, col = '#0d2a72', speed = 40, gap = 46, op = 1}) => (
  <g opacity={op}>{Array.from({length: n}).map((_, i) => {
    const yy = y + i * gap, a = amp * (1 + i * 0.25), sh = (t * speed * (1 + i * 0.3)) % 240; let d = `M -700 ${yy}`;
    for (let x = -700; x <= 1800; x += 40) d += ` L ${x} ${yy + Math.sin((x + sh) / 60 + i) * a}`;
    return <path key={i} d={d + ` L 1800 2000 L -700 2000 Z`} fill={i % 2 ? col : '#0a2160'} opacity={0.9} />;
  })}<rect x={-700} y={y - 2} width={2500} height={3} fill={C.goldHot} opacity={0.15} /></g>
);
export const Bird: React.FC<{x: number; y: number; s?: number; t: number; ph?: number}> = ({x, y, s = 1, t, ph = 0}) => { const f = Math.sin(t * 9 + ph) * 14;
  return <path d={`M ${x - 26 * s} ${y + f * s * 0.4} Q ${x - 12 * s} ${y - 10 * s} ${x} ${y} Q ${x + 12 * s} ${y - 10 * s} ${x + 26 * s} ${y + f * s * 0.4}`} fill="none" stroke={C.goldHot} strokeWidth={4 * s} strokeLinecap="round" />; };
export const Cloud: React.FC<{x: number; y: number; s?: number; op?: number; gold?: number}> = ({x, y, s = 1, op = 0.9, gold = 0}) => (
  <g opacity={op}>{gold > 0 && <Glow x={x} y={y + 30 * s} r={220 * s} o={gold} />}<path d={`M ${x - 140 * s} ${y + 30 * s} Q ${x - 140 * s} ${y - 20 * s} ${x - 80 * s} ${y - 10 * s} Q ${x - 60 * s} ${y - 60 * s} ${x} ${y - 45 * s} Q ${x + 60 * s} ${y - 80 * s} ${x + 90 * s} ${y - 20 * s} Q ${x + 150 * s} ${y - 20 * s} ${x + 140 * s} ${y + 30 * s} Z`} fill="#16307c" stroke="#3a5fc0" strokeWidth={3} /></g>
);
export const Island: React.FC<{x: number; y: number; w?: number; t: number; lit?: number}> = ({x, y, w = 260, t, lit = 0}) => (
  <g><path d={`M ${x - w / 2} ${y} Q ${x - w * 0.2} ${y - w * 0.35} ${x} ${y - w * 0.28} Q ${x + w * 0.25} ${y - w * 0.4} ${x + w / 2} ${y} Z`} fill="#0e2058" />
    {[-0.15, 0.1].map((o, i) => <g key={i} transform={`translate(${x + o * w} ${y - w * 0.3}) rotate(${Math.sin(t * 1.2 + i) * 3})`}><line x1={0} y1={0} x2={6} y2={-w * 0.32} stroke="#0e2058" strokeWidth={8} />{[-50, -15, 20, 55].map((a, j) => <path key={j} d={`M 6 ${-w * 0.32} q ${Math.cos((a * Math.PI) / 180) * 30} -20 ${Math.cos((a * Math.PI) / 180) * 60} 6`} fill="none" stroke="#0e2058" strokeWidth={7} strokeLinecap="round" />)}</g>)}
    {lit > 0 && <Glow x={x} y={y - w * 0.1} r={w} o={0.4 * lit} />}</g>
);

// ---------------- boats ----------------
export const Raft: React.FC<{x: number; y: number; s?: number; t: number; people?: number}> = ({x, y, s = 1, t, people = 3}) => {
  const bob = Math.sin(t * 1.6) * 6, rot = Math.sin(t * 1.1) * 2.5;
  return <g transform={`translate(${x} ${y + bob}) rotate(${rot}) scale(${s})`}>
    <rect x={-150} y={-14} width={300} height={22} rx={10} fill="#3a2a1a" stroke={C.gold} strokeWidth={3} />{[-110, -50, 10, 70].map((o, i) => <line key={i} x1={o} y1={-14} x2={o} y2={8} stroke="#24180e" strokeWidth={4} />)}
    {Array.from({length: people}).map((_, i) => { const px = -90 + i * 80, sw = Math.sin(t * 2.2 + i) * 0.5;
      return <g key={i} transform={`translate(${px} -14)`}><path d="M -14 0 L -12 -46 L 12 -46 L 14 0 Z" fill="#5a3a24" /><circle cx={0} cy={-60} r={15} fill="#b98258" /><path d="M -15 -64 A 15 15 0 0 1 15 -64 Z" fill="#1a1008" />
        <line x1={6} y1={-40} x2={6 + 50 * Math.cos(0.9 + sw)} y2={-40 + 50 * Math.sin(0.9 + sw)} stroke="#8a6a3a" strokeWidth={5} strokeLinecap="round" /><line x1={-4} y1={-44} x2={12} y2={-30} stroke="#b98258" strokeWidth={7} strokeLinecap="round" /></g>; })}
  </g>;
};
export const Canoe: React.FC<{x: number; y: number; s?: number; t: number; crew?: boolean; cargo?: boolean}> = ({x, y, s = 1, t, crew = true, cargo = false}) => {
  const bob = Math.sin(t * 1.4) * 7, rot = Math.sin(t * 0.9) * 2;
  return <g transform={`translate(${x} ${y + bob}) rotate(${rot}) scale(${s})`}>
    <g transform="translate(40 -26)" opacity={0.75}><path d="M -230 -6 Q -250 -40 -270 -50 Q -200 18 0 18 Q 200 18 270 -50 Q 250 -40 230 -6 Z" fill="#24160c" stroke={C.gold} strokeWidth={2} /></g>
    <path d="M -230 -6 Q -250 -40 -270 -50 Q -200 18 0 18 Q 200 18 270 -50 Q 250 -40 230 -6 Z" fill="#3a2414" stroke={C.gold} strokeWidth={3} />
    <path d="M -210 -26 Q -228 -56 -244 -64 Q -180 -6 0 -6 Q 180 -6 244 -64 Q 228 -56 210 -26 Z" fill="#2c1a0e" opacity={0.85} />
    <rect x={-190} y={-34} width={380} height={12} rx={4} fill="#5a3a20" />
    <line x1={-20} y1={-34} x2={-30} y2={-330} stroke="#5a3a20" strokeWidth={9} />
    <path d={`M -28 -320 Q ${70 + Math.sin(t * 2) * 8} -230 ${40 + Math.sin(t * 2) * 6} -60 L -22 -60 Z`} fill="#c9a24a" stroke={C.goldHot} strokeWidth={3} opacity={0.95} />
    <path d="M -28 -320 L -150 -210" stroke="#5a3a20" strokeWidth={6} />
    {crew && [-140, 80, 150].map((px, i) => <g key={i} transform={`translate(${px} -34)`}><path d="M -13 0 L -11 -44 L 11 -44 L 13 0 Z" fill={['#6a3a2a', '#2f6a6a', '#8a5a2a'][i]} /><circle cx={0} cy={-58} r={14} fill="#a8704a" /><path d="M -14 -62 A 14 14 0 0 1 14 -62 Z" fill="#140c06" /></g>)}
    {cargo && <g><ellipse cx={-90} cy={-44} rx={26} ry={16} fill="#d89a8a" /><circle cx={-66} cy={-50} r={10} fill="#d89a8a" />{[0, 1, 2].map((i) => <path key={i} d={`M ${120 + i * 18} -34 q -10 -30 0 -48 q 10 18 0 48`} fill="#3f8a4a" />)}<circle cx={20} cy={-48} r={11} fill="#c9905a" /><path d="M 12 -38 L 28 -38 L 26 -20 L 14 -20 Z" fill="#9a4a3a" /></g>}
  </g>;
};
export const Ship: React.FC<{x: number; y: number; s?: number; t: number; rock?: number; sails?: number; dir?: 1 | -1}> = ({x, y, s = 1, t, rock = 1, sails = 1, dir = 1}) => {
  const bob = Math.sin(t * 1.3) * 8 * rock, rot = Math.sin(t * 0.9) * 3 * rock;
  return <g transform={`translate(${x} ${y + bob}) rotate(${rot}) scale(${s * dir} ${s})`}>
    <path d="M -190 -40 L 200 -40 L 170 30 L -160 30 Z" fill="#3a2414" stroke={C.gold} strokeWidth={4} />
    <path d="M -190 -40 L -220 -90 L -130 -90 L -120 -40 Z" fill="#2c1a0e" stroke={C.gold} strokeWidth={3} /><path d="M 200 -40 L 220 -70 L 150 -70 L 140 -40 Z" fill="#2c1a0e" stroke={C.gold} strokeWidth={3} />
    {[-140, -80, -20, 40, 100].map((o, i) => <rect key={i} x={o} y={-24} width={20} height={14} rx={3} fill={C.gold} opacity={0.6 + 0.3 * Math.sin(t * 3 + i)} />)}
    {[-60, 60].map((mx, i) => <g key={i}><line x1={mx} y1={-40} x2={mx} y2={-360 + i * 40} stroke="#5a3a20" strokeWidth={8} />
      {[0, 1].map((j) => { const top = -340 + i * 40 + j * 140, h = 120 * sails, bw = 6 * Math.sin(t * 1.5 + i + j); return <path key={j} d={`M ${mx - 80} ${top} Q ${mx + bw} ${top + h / 2} ${mx - 80} ${top + h} L ${mx + 80} ${top + h} Q ${mx + 10 + bw} ${top + h / 2} ${mx + 80} ${top} Z`} fill="#e8dcb8" stroke="#c9a24a" strokeWidth={3} opacity={0.95 * clamp(sails * 1.4)} />; })}</g>)}
    <line x1={190} y1={-60} x2={290} y2={-110} stroke="#5a3a20" strokeWidth={6} />
  </g>;
};

// ---------------- animals ----------------
/** Wolf / dog silhouette. pose: stand | trot | howl | sit | sleep */
export const Canine: React.FC<{x: number; y: number; s?: number; dir?: 1 | -1; t: number; pose?: 'stand' | 'trot' | 'howl' | 'sit' | 'sleep'; col?: string; eyes?: number}> = ({x, y, s = 1, dir = 1, t, pose = 'stand', col = '#3a4a7a', eyes = 0}) => {
  const ph = t * 9; const leg = (o: number) => pose === 'trot' ? Math.sin(ph + o) * 0.5 : 0; const head = pose === 'howl' ? -0.9 : 0;
  const L = (hx: number, a: number) => <line x1={hx} y1={-46} x2={hx + Math.sin(a) * 44} y2={-46 + Math.cos(a) * 44} stroke={col} strokeWidth={11} strokeLinecap="round" />;
  if (pose === 'sleep') return <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}><ellipse cx={0} cy={-26} rx={78} ry={28} fill={col} /><circle cx={58} cy={-30} r={22} fill={col} /><path d="M 64 -46 L 72 -66 L 80 -44 Z" fill={col} /><path d="M -74 -20 Q -96 -10 -70 -6" stroke={col} strokeWidth={14} fill="none" strokeLinecap="round" /><path d="M -60 -50 Q 0 -60 50 -50" stroke={C.gold} strokeWidth={3} fill="none" opacity={0.6} transform={`translate(0 ${Math.sin(t * 1.5) * 2})`} /></g>;
  const sit = pose === 'sit';
  return <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
    <ellipse cx={0} cy={0} rx={70} ry={8} fill="#02040c" opacity={0.5} />
    {!sit ? <g>{L(-48, leg(0))}{L(-30, leg(Math.PI))}{L(36, leg(Math.PI))}{L(52, leg(0))}<ellipse cx={0} cy={-62} rx={70} ry={26} fill={col} /></g>
      : <g>{L(30, 0.15)}{L(46, 0.1)}<path d="M -50 -6 Q -60 -60 0 -80 Q 40 -90 50 -50 L 50 -6 Z" fill={col} /></g>}
    <path d={`M ${sit ? -54 : -66} ${sit ? -20 : -70} Q ${sit ? -90 : -100} ${sit ? -10 : -60 + Math.sin(t * 6) * 8} ${sit ? -84 : -106} ${sit ? 0 : -40}`} stroke={col} strokeWidth={13} fill="none" strokeLinecap="round" />
    <g transform={`translate(${sit ? 46 : 62} ${sit ? -84 : -76}) rotate(${head * 57})`}>
      <path d="M -10 10 L 0 -24 Q 20 -34 40 -18 L 72 -6 Q 76 6 62 10 L 20 18 Z" fill={col} /><path d="M 6 -20 L 12 -50 L 26 -24 Z" fill={col} />
      <circle cx={30} cy={-12} r={eyes > 0 ? 5 : 3.5} fill={eyes > 0 ? C.goldHot : '#0a0f22'} />{eyes > 0 && <Glow x={30} y={-12} r={40} k="glowW" o={eyes} />}
      {pose === 'howl' && <g opacity={0.7}>{[0, 1, 2].map((i) => { const u = ((t * 0.9) + i / 3) % 1; return <path key={i} d={`M ${80 + u * 60} ${-20 - u * 40} q 16 10 0 26`} fill="none" stroke={C.goldHot} strokeWidth={4} opacity={1 - u} />; })}</g>}
    </g>
    <path d={`M ${sit ? -40 : -60} ${sit ? -70 : -86} Q 0 ${sit ? -96 : -96} ${sit ? 40 : 60} ${sit ? -88 : -84}`} stroke={C.gold} strokeWidth={3} fill="none" opacity={0.8} />
  </g>;
};
export const Cow: React.FC<{x: number; y: number; s?: number; op?: number}> = ({x, y, s = 1, op = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}><rect x={-60} y={-80} width={120} height={50} rx={20} fill="#3a4a7a" />{[-45, -25, 30, 48].map((o, i) => <rect key={i} x={o - 5} y={-34} width={10} height={34} rx={4} fill="#3a4a7a" />)}<rect x={50} y={-96} width={40} height={34} rx={12} fill="#3a4a7a" /><path d="M 56 -96 L 50 -110 M 84 -96 L 90 -110" stroke="#3a4a7a" strokeWidth={6} strokeLinecap="round" /></g>;
export const Sheep: React.FC<{x: number; y: number; s?: number; op?: number}> = ({x, y, s = 1, op = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>{[-30, -10, 10, 30].map((o, i) => <circle key={i} cx={o} cy={-56 + (i % 2) * -10} r={24} fill="#4a5a8a" />)}{[-30, 26].map((o, i) => <rect key={i} x={o} y={-36} width={9} height={36} rx={4} fill="#2a3a6a" />)}<ellipse cx={56} cy={-60} rx={16} ry={20} fill="#2a3a6a" /></g>;
export const WheatStalk: React.FC<{x: number; y: number; h: number; t: number; k?: number; ph?: number; col?: string}> = ({x, y, h, t, k = 1, ph = 0, col = '#c9a24a'}) => {
  const H = h * k, sw = Math.sin(t * 1.4 + ph) * 8 * k;
  return <g><path d={`M ${x} ${y} Q ${x + sw * 0.4} ${y - H / 2} ${x + sw} ${y - H}`} stroke="#6a7a3a" strokeWidth={4} fill="none" />{k > 0.6 && Array.from({length: 6}).map((_, i) => <ellipse key={i} cx={x + sw + (i % 2 ? 7 : -7)} cy={y - H + i * 11 - 4} rx={5} ry={9} fill={col} transform={`rotate(${i % 2 ? 25 : -25} ${x + sw} ${y - H + i * 11})`} opacity={(k - 0.6) / 0.4} />)}</g>;
};

// ---------------- Gobekli Tepe ----------------
const Relief: React.FC<{kind: string; k: number}> = ({kind, k}) => {
  if (k <= 0) return null; const st = {fill: 'none', stroke: C.goldHot, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, opacity: k};
  if (kind === 'fox') return <path {...st} d="M -40 20 L 30 20 L 46 0 L 40 -24 L 30 -10 L 20 -22 L 18 -2 L -20 0 L -44 14 Q -60 30 -70 10" />;
  if (kind === 'snake') return <path {...st} d="M -60 -40 Q -20 -60 -10 -30 Q 0 0 30 -10 Q 60 -20 40 20 Q 20 50 -20 40" />;
  if (kind === 'boar') return <g><path {...st} d="M -50 20 L -50 -10 Q -40 -30 0 -30 Q 40 -30 50 -8 L 62 -2 L 50 6 L 40 20 M -30 20 L -30 30 M 30 20 L 30 30" /><path {...st} d="M 52 -6 L 62 -18" /></g>;
  return <g><path {...st} d="M -50 -10 L 0 -30 L 50 -10 M -40 -14 L -46 10 M 40 -14 L 46 10 M 0 -30 L 0 30 M -12 30 L 12 30" /><circle cx={0} cy={-38} r={8} {...st} /></g>;
};
export const Pillar: React.FC<{x: number; y: number; s?: number; animal?: string; k?: number; lit?: number}> = ({x, y, s = 1, animal, k = 1, lit = 0.5}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={90} ry={12} fill="#02040c" opacity={0.5} />
    <rect x={-34} y={-330} width={68} height={330} fill="#7a6a52" stroke="#3a2e1e" strokeWidth={3} /><rect x={-110} y={-400} width={190} height={80} rx={6} fill="#8a7a60" stroke="#3a2e1e" strokeWidth={3} />
    <path d="M -34 -330 L -34 0" stroke={C.gold} strokeWidth={4} opacity={lit} /><path d="M -110 -400 L 80 -400" stroke={C.gold} strokeWidth={4} opacity={lit} />
    {[-260, -200].map((yy, i) => <path key={i} d={`M -26 ${yy} q 26 18 52 0`} stroke="#5a4a36" strokeWidth={4} fill="none" />)}
    {animal && <g transform="translate(0 -140) scale(0.6)"><Relief kind={animal} k={k} /></g>}
  </g>
);

// ---------------- Antikythera ----------------
export const Gear: React.FC<{x: number; y: number; r: number; teeth?: number; rot?: number; col?: string; edge?: string; spokes?: boolean}> = ({x, y, r, teeth = 24, rot = 0, col = '#9a6a2a', edge = C.goldHot, spokes = true}) => {
  const pts: string[] = []; const tw = r * 0.12;
  for (let i = 0; i < teeth * 2; i++) { const a = (i / (teeth * 2)) * Math.PI * 2; const rr = i % 2 ? r - tw : r; pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`); }
  return <g transform={`translate(${x} ${y}) rotate(${rot})`}><polygon points={pts.join(' ')} fill={col} stroke={edge} strokeWidth={2.5} strokeLinejoin="round" /><circle r={r * 0.72} fill="none" stroke="#3a2410" strokeWidth={r * 0.06} />
    {spokes && [0, 60, 120].map((a) => <rect key={a} x={-r * 0.64} y={-r * 0.06} width={r * 1.28} height={r * 0.12} fill="#3a2410" transform={`rotate(${a})`} />)}<circle r={r * 0.14} fill="#3a2410" stroke={edge} strokeWidth={2} /></g>;
};
export const Mechanism: React.FC<{x: number; y: number; s?: number; t: number; spin?: number; reveal?: number}> = ({x, y, s = 1, t, spin = 1, reveal = 1}) => {
  const a = t * 30 * spin;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-230} y={-300} width={460} height={600} rx={18} fill="#2a1c10" stroke={C.gold} strokeWidth={5} />
    <g opacity={reveal}><Gear x={-40} y={-40} r={150} teeth={40} rot={a} /><Gear x={140} y={-150} r={70} teeth={18} rot={-a * 2.2} col="#a87a3a" /><Gear x={120} y={120} r={90} teeth={24} rot={-a * 1.6} col="#8a5a20" /><Gear x={-150} y={170} r={60} teeth={16} rot={-a * 2.5} col="#b8883a" /><Gear x={-150} y={-200} r={45} teeth={12} rot={-a * 3.3} col="#a87a3a" /></g>
    <Glow x={0} y={0} r={360} o={0.25 * reveal} />
  </g>;
};
/** front dial: Sun and Moon pointers on a zodiac ring; eclipse k shows a dark disc crossing */
export const Dial: React.FC<{x: number; y: number; r: number; t: number; speed?: number; eclipse?: number}> = ({x, y, r, t, speed = 1, eclipse = 0}) => {
  const sa = t * 20 * speed, ma = t * 20 * speed * 13.37;
  return <g transform={`translate(${x} ${y})`}><circle r={r} fill="#1a120a" stroke={C.gold} strokeWidth={5} /><circle r={r * 0.82} fill="none" stroke="#6a4a1a" strokeWidth={3} />
    {Array.from({length: 36}).map((_, i) => { const a = (i / 36) * Math.PI * 2; return <line key={i} x1={Math.cos(a) * r * 0.84} y1={Math.sin(a) * r * 0.84} x2={Math.cos(a) * r * (i % 3 ? 0.92 : 0.98)} y2={Math.sin(a) * r * (i % 3 ? 0.92 : 0.98)} stroke={C.gold} strokeWidth={3} />; })}
    <g transform={`rotate(${sa})`}><line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke={C.goldHot} strokeWidth={6} /><circle cy={-r * 0.78} r={r * 0.1} fill="#ffd27a" /><Glow x={0} y={-r * 0.78} r={r * 0.3} k="glowW" o={0.8} /></g>
    <g transform={`rotate(${ma})`}><line x1={0} y1={0} x2={0} y2={-r * 0.6} stroke="#cfd8ff" strokeWidth={4} /><circle cy={-r * 0.6} r={r * 0.08} fill="#e8eeff" /></g>
    <circle r={r * 0.08} fill={C.gold} />
    {eclipse > 0 && <g opacity={eclipse}><circle cx={0} cy={0} r={r * 0.28} fill="#ffd27a" /><circle cx={lerp(-r * 0.5, r * 0.02, eclipse)} cy={0} r={r * 0.27} fill="#0a0f22" /></g>}
  </g>;
};

// ---------------- labs, factories, molecules ----------------
export const Dish: React.FC<{x: number; y: number; r: number; t: number; mold?: number; kill?: number}> = ({x, y, r, t, mold = 0, kill = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={r * 0.08} rx={r * 1.05} ry={r * 1.05} fill="#02040c" opacity={0.4} /><circle r={r} fill="#14306e" stroke="#bcd0ff" strokeWidth={6} opacity={0.95} /><circle r={r * 0.94} fill="#1e3a80" />
    {Array.from({length: 70}).map((_, i) => { const a = rnd(i, 1) * Math.PI * 2, d = Math.sqrt(rnd(i, 2)) * r * 0.88, bx = Math.cos(a) * d, by = Math.sin(a) * d; const near = d < r * 0.62;
      const dead = near ? clamp(kill * 1.6 - d / r) : 0; return <circle key={i} cx={bx} cy={by} r={7 + 3 * rnd(i, 3)} fill={dead > 0.5 ? '#3a4a7a' : '#ffb347'} opacity={1 - dead * 0.85} />; })}
    {mold > 0 && <g><circle r={r * 0.34 * mold + 4} fill="#cfe6b0" opacity={0.95} />{Array.from({length: 9}).map((_, i) => { const a = (i / 9) * Math.PI * 2 + t * 0.1; return <circle key={i} cx={Math.cos(a) * r * 0.3 * mold} cy={Math.sin(a) * r * 0.3 * mold} r={r * 0.09 * mold} fill="#e8f4d0" />; })}
      <circle r={r * (0.34 * mold + 0.28 * kill)} fill="none" stroke={C.goldHot} strokeWidth={4} opacity={0.6 * kill} strokeDasharray="10 10" /></g>}
  </g>
);
export const Flask: React.FC<{x: number; y: number; s?: number; t: number; col?: string}> = ({x, y, s = 1, t, col = '#ffc95a'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -16 -90 L -16 -40 L -56 30 Q -60 44 -46 44 L 46 44 Q 60 44 56 30 L 16 -40 L 16 -90 Z" fill="#1e3a80" stroke="#bcd0ff" strokeWidth={4} /><path d="M -44 22 L 44 22 L 50 34 Q 52 40 44 40 L -44 40 Q -52 40 -50 34 Z" fill={col} opacity={0.85} />
    {[0, 1, 2].map((i) => { const u = (t * 0.6 + i / 3) % 1; return <circle key={i} cx={-10 + i * 10} cy={30 - u * 110} r={4 + u * 4} fill={col} opacity={1 - u} />; })}</g>
);
export const Factory: React.FC<{x: number; y: number; s?: number; t: number; glow?: number; smoke?: string}> = ({x, y, s = 1, t, glow = 1, smoke = '#6a7fb8'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -300 0 L -300 -200 L -220 -260 L -220 -200 L -140 -260 L -140 -200 L -60 -260 L -60 0 Z" fill="#0f2058" stroke="#2f55b5" strokeWidth={3} />
    <rect x={-60} y={-320} width={260} height={320} fill="#132a6e" stroke="#2f55b5" strokeWidth={3} />{[0, 1].map((i) => <rect key={i} x={40 + i * 80} y={-520} width={44} height={200} fill="#0f2058" stroke="#2f55b5" strokeWidth={3} />)}
    {[0, 1, 2].map((i) => <ellipse key={i} cx={260} cy={-100 - i * 70} rx={60} ry={26} fill="#1a3a8a" stroke={C.gold} strokeWidth={3} />)}<rect x={210} y={-260} width={100} height={260} fill="#14306e" stroke={C.gold} strokeWidth={3} />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-260 + (i % 3) * 70} y={-150 + Math.floor(i / 3) * 70} width={40} height={40} fill={C.gold} opacity={(0.55 + 0.35 * Math.sin(t * 2 + i)) * glow} />)}
    {[0, 1, 2, 3].map((i) => <rect key={'w' + i} x={-30 + i * 55} y={-250} width={36} height={60} fill={C.goldHot} opacity={(0.6 + 0.3 * Math.sin(t * 3 + i)) * glow} />)}
    {[0, 1].map((c) => [0, 1, 2, 3].map((j) => { const u = ((t * 0.35 + j * 0.25 + c * 0.13) % 1); return <circle key={`${c}${j}`} cx={62 + c * 80 + u * 120} cy={-530 - u * 360} r={34 + u * 80} fill={smoke} opacity={(1 - u) * 0.3} />; }))}
    <Glow x={0} y={-150} r={420} o={0.3 * glow} />
  </g>
);
export const N2: React.FC<{x: number; y: number; s?: number; rot?: number; col?: string}> = ({x, y, s = 1, rot = 0, col = '#9fb8ff'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><line x1={-16} y1={0} x2={16} y2={0} stroke={col} strokeWidth={6} /><circle cx={-18} cy={0} r={14} fill={col} /><circle cx={18} cy={0} r={14} fill={col} /></g>
);

// ---------------- space ----------------
export const MoonHorizon: React.FC<{y: number; t: number}> = ({y, t}) => (
  <g><path d={`M -700 ${y + 60} Q 540 ${y - 170} 1780 ${y + 60} L 1780 2400 L -700 2400 Z`} fill="#4a5070" /><path d={`M -700 ${y + 60} Q 540 ${y - 170} 1780 ${y + 60}`} fill="none" stroke="#c8cee8" strokeWidth={5} />
    {[[120, 60, 50], [430, 30, 28], [760, 80, 64], [960, 40, 34], [300, 180, 70], [680, 220, 46]].map(([cx, dy, r], i) => <ellipse key={i} cx={cx} cy={y - 120 + dy + 20} rx={r} ry={r * 0.3} fill="#3a4060" />)}</g>
);
export const EarthDisc: React.FC<{x: number; y: number; r: number; t: number; borders?: number; spin?: number}> = ({x, y, r, t, borders = 0, spin = 0}) => {
  const id = `ed${Math.round(x)}${Math.round(y)}${Math.round(r)}`; const off = ((t * 6 * spin) % 360);
  const p = (lo: number, la: number): [number, number] => { let d = lo + off - 20; while (d > 180) d -= 360; while (d < -180) d += 360; return [x + d * r / 90, y - la * r / 90 * 1.05]; };
  return <g><Glow x={x} y={y} r={r * 2.2} k="glowB" o={0.6} /><defs><clipPath id={id}><circle cx={x} cy={y} r={r} /></clipPath></defs><circle cx={x} cy={y} r={r} fill="#1c4aa8" />
    <g clipPath={`url(#${id})`}>{Object.values(LAND).map((rg, i) => { const d = (() => { const pts = rg.map(([lo, la]) => p(lo, la)); for (let k = 1; k < pts.length; k++) if (Math.abs(pts[k][0] - pts[k - 1][0]) > r) return ''; return 'M ' + pts.map((q) => q.join(' ')).join(' L ') + ' Z'; })(); return d ? <path key={i} d={d} fill="#2f6a4a" stroke={borders > 0 ? C.goldHot : 'none'} strokeWidth={2} strokeOpacity={borders} /> : null; })}
      <rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill="url(#glowW)" opacity={0.15} /><circle cx={x + r * 0.45} cy={y} r={r * 1.05} fill="#02050f" opacity={0.45} /></g>
    <circle cx={x} cy={y} r={r} fill="none" stroke="#9fc4ff" strokeWidth={4} opacity={0.8} /></g>;
};
export const ISS: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><rect x={-150} y={-6} width={300} height={12} fill="#9aa4c0" />{[-130, -70, 70, 130].map((o) => <g key={o}><rect x={o - 22} y={-90} width={44} height={80} fill="#1e3a80" stroke={C.gold} strokeWidth={2} /><rect x={o - 22} y={10} width={44} height={80} fill="#1e3a80" stroke={C.gold} strokeWidth={2} /></g>)}
    <rect x={-40} y={-18} width={80} height={36} rx={10} fill="#c8cee0" /><rect x={-14} y={-40} width={28} height={80} rx={8} fill="#c8cee0" /><circle cx={0} cy={0} r={6} fill={C.goldHot} /></g>
);
export const Apollo: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M -60 -26 L -60 26 L 40 26 L 40 -26 Z" fill="#c8cee0" stroke={C.gold} strokeWidth={3} /><path d="M 40 -26 L 90 -10 L 90 10 L 40 26 Z" fill="#dfe4f0" stroke={C.gold} strokeWidth={3} /><path d="M -60 -16 L -84 -24 L -84 24 L -60 16 Z" fill="#6a7090" /><rect x={-40} y={-30} width={8} height={60} fill="#8a90a8" /><circle cx={66} cy={0} r={4} fill={C.goldHot} /></g>
);

// ---------------- computers ----------------
export const Cabinet: React.FC<{x: number; y: number; s?: number; t: number; on?: number}> = ({x, y, s = 1, t, on = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-90} y={-420} width={180} height={420} rx={6} fill="#1a2a6a" stroke="#3a5fc0" strokeWidth={3} />
    {[0, 1].map((i) => <g key={i}><circle cx={-40 + i * 80} cy={-330} r={34} fill="#0e1a48" stroke="#8fa6e0" strokeWidth={3} /><g transform={`translate(${-40 + i * 80} -330) rotate(${t * 90 * on * (i ? -1 : 1)})`}><rect x={-4} y={-30} width={8} height={60} fill="#8fa6e0" /><rect x={-30} y={-4} width={60} height={8} fill="#8fa6e0" /></g></g>)}
    {Array.from({length: 18}).map((_, i) => <circle key={i} cx={-60 + (i % 6) * 24} cy={-220 + Math.floor(i / 6) * 26} r={6} fill={rnd(i + Math.floor(t * 4), 5) > 0.45 && on > 0.5 ? C.goldHot : '#334a8a'} />)}
    <rect x={-70} y={-130} width={140} height={100} rx={4} fill="#0e1a48" /></g>
);
export const Terminal: React.FC<{x: number; y: number; s?: number; text?: string; glow?: number; static_?: number; t: number}> = ({x, y, s = 1, text = '', glow = 1, static_ = 0, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-160} y={-260} width={320} height={240} rx={18} fill="#1a2a6a" stroke="#3a5fc0" strokeWidth={4} /><rect x={-136} y={-236} width={272} height={180} rx={10} fill="#04102e" />
    <Glow x={0} y={-146} r={220} o={0.3 * glow} /><text x={-116} y={-130} fontFamily="Courier New, monospace" fontWeight={700} fontSize={54} fill="#ffd27a" opacity={glow}>{text}{Math.sin(t * 8) > 0 ? '_' : ''}</text>
    {static_ > 0 && Array.from({length: 12}).map((_, i) => <rect key={i} x={-136} y={-236 + rnd(i, Math.floor(t * 20)) * 170} width={272} height={4 + rnd(i, 9) * 10} fill="#8fa6e0" opacity={static_ * 0.7} />)}
    <rect x={-190} y={-14} width={380} height={40} rx={8} fill="#132a6e" stroke="#3a5fc0" strokeWidth={3} /></g>
);
export const Phone: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode; glow?: number}> = ({x, y, s = 1, children, glow = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><Glow x={0} y={0} r={360} o={0.4 * glow} /><rect x={-160} y={-300} width={320} height={600} rx={48} fill="#0a1440" stroke={C.gold} strokeWidth={6} /><rect x={-140} y={-272} width={280} height={544} rx={30} fill="#10245e" />
    <g>{children}</g><rect x={-40} y={-288} width={80} height={10} rx={5} fill="#02050f" /></g>
);
export const Hand: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -200 420 Q -210 250 -150 170 L -120 60 Q -110 30 -86 44 L -90 160 L 120 180 Q 150 150 176 170 L 160 260 Q 140 420 60 460 Z" fill="#c98a5e" /><path d="M -150 170 Q -200 120 -190 60 Q -180 30 -156 50 L -120 120" fill="#b97a50" /></g>
);

// ---------------- data ----------------
export const TimelineBar: React.FC<{y: number; k: number; items: {p: number; label: string; sub?: string; k?: number; hot?: boolean}[]; x0?: number; x1?: number}> = ({y, k, items, x0 = 190, x1 = 890}) => (
  <g><line x1={x0} y1={y} x2={lerp(x0, x1, ease(k))} y2={y} stroke={C.goldHot} strokeWidth={6} strokeLinecap="round" />
    {items.map((it, i) => { const kk = it.k ?? clamp(k * 1.2 - it.p * 0.5); if (kk <= 0) return null; const x = lerp(x0, x1, it.p);
      return <g key={i} opacity={kk}><circle cx={x} cy={y} r={it.hot ? 18 : 12} fill={it.hot ? '#fff6d8' : C.gold} />{it.hot && <Glow x={x} y={y} r={90} k="glowW" o={0.8} />}
        <Label x={x} y={y - 40 - (i % 2) * 70} size={36} k={kk} fill={it.hot ? C.goldHot : C.white}>{it.label}</Label>{it.sub && <Label x={x} y={y + 64 + (i % 2) * 50} size={28} k={kk} fill={C.gold}>{it.sub}</Label>}</g>; })}
  </g>
);
export const LineChart: React.FC<{x: number; y: number; w: number; h: number; pts: [number, number][]; k: number; xr: [number, number]; yr: [number, number]}> = ({x, y, w, h, pts, k, xr, yr}) => {
  const P = pts.map(([a, b]) => [x + ((a - xr[0]) / (xr[1] - xr[0])) * w, y + h - ((b - yr[0]) / (yr[1] - yr[0])) * h]);
  const n = Math.max(2, Math.ceil(P.length * clamp(k))); const vis = P.slice(0, n); const last = vis[vis.length - 1];
  return <g><line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke="#3a5fc0" strokeWidth={3} /><line x1={x} y1={y} x2={x} y2={y + h} stroke="#3a5fc0" strokeWidth={3} />
    <path d={'M ' + vis.map((q) => q.join(' ')).join(' L ') + ` L ${last[0]} ${y + h} L ${vis[0][0]} ${y + h} Z`} fill={C.gold} opacity={0.15} />
    <path d={'M ' + vis.map((q) => q.join(' ')).join(' L ')} fill="none" stroke={C.goldHot} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" /><Glow x={last[0]} y={last[1]} r={70} k="glowW" o={0.9} /><circle cx={last[0]} cy={last[1]} r={10} fill="#fff6d8" /></g>;
};
export const BigNum: React.FC<{y: number; k: number; children: React.ReactNode; size?: number; fill?: string}> = ({y, k, children, size: size0 = 190, fill = C.goldHot}) => { const size = Math.min(size0, Math.floor(980 / (Math.max(1, String(children).length) * 0.64))); return k <= 0 ? null : (
  <g opacity={k} transform={`translate(540 ${y}) scale(${0.85 + 0.15 * easeOut(k)}) translate(-540 ${-y})`}><Glow x={540} y={y - size * 0.35} r={size * 2.2} o={0.35 * k} /><text x={540} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} letterSpacing={-2} fill={fill} stroke={C.navy0} strokeWidth={size * 0.06} paintOrder="stroke">{children}</text></g>
); };

// ---------------- buildings and houses ----------------
export const House: React.FC<{x: number; y: number; w?: number; h?: number; lit?: number; t: number; seed?: number}> = ({x, y, w = 150, h = 170, lit = 1, t, seed = 1}) => (
  <g><rect x={x - w / 2} y={y - h} width={w} height={h} fill="#14286a" stroke="#2f55b5" strokeWidth={3} /><path d={`M ${x - w / 2 - 14} ${y - h} L ${x} ${y - h - w * 0.55} L ${x + w / 2 + 14} ${y - h} Z`} fill="#0e1d52" stroke="#2f55b5" strokeWidth={3} />
    {[0, 1].map((i) => <rect key={i} x={x - w * 0.34 + i * w * 0.42} y={y - h * 0.72} width={w * 0.26} height={h * 0.26} fill={C.gold} opacity={lit * (0.75 + 0.2 * Math.sin(t * 2.5 + seed + i))} />)}
    <rect x={x - w * 0.12} y={y - h * 0.38} width={w * 0.24} height={h * 0.38} fill="#0a1440" />{lit > 0 && <Glow x={x} y={y - h * 0.6} r={w * 1.1} o={0.28 * lit} />}</g>
);
export const Acacia: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -6 0 L -4 -120 L -40 -170 M -4 -120 L 30 -175" stroke="#0a1640" strokeWidth={12} fill="none" strokeLinecap="round" /><ellipse cx={-10} cy={-190} rx={140} ry={30} fill="#0a1640" /><ellipse cx={30} cy={-205} rx={80} ry={20} fill="#0a1640" /></g>
);
