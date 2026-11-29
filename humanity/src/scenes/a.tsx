import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CamCtx, camAt, Layer, FPS, GY, W, sp, prog, clamp, lerp, backOut, rngOf, C} from '../theme';
import {Sky, Ridge, Ground, Fire, Glow, Stars, Lamp, Building, genCity, shade} from '../World';
import {Person, OUTFITS, Pose} from '../Person';

const Cam: React.FC<{keys: any[]; t: number; children: React.ReactNode}> = ({keys, t, children}) => (
  <CamCtx.Provider value={camAt(keys, t)}>{children}</CamCtx.Provider>
);
const Grass: React.FC<{t: number; y: number; seed: number; n?: number; h?: number; color?: string}> = ({t, y, seed, n = 40, h = 90, color = '#030816'}) => {
  const r = rngOf(seed); const els = [];
  for (let i = 0; i < n; i++) { const x = -60 + (W + 120) * (i / n) + r() * 20; const hh = h * (0.5 + r()); const sw = Math.sin(t * 1.4 + i * 0.7) * 10;
    els.push(<path key={i} d={`M ${x - 9} ${y + 40} Q ${x + sw * 0.4} ${y - hh * 0.5} ${x + sw} ${y - hh} Q ${x + 6 + sw * 0.3} ${y - hh * 0.4} ${x + 10} ${y + 40} Z`} fill={color} />); }
  return <g>{els}</g>;
};
const tribe = [
  {x: 395, y: 1372, d: 1, o: 0, hs: 'bun'}, {x: 318, y: 1398, d: 1, o: 1, hs: 'short'}, {x: 690, y: 1372, d: -1, o: 2, hs: 'long'},
  {x: 770, y: 1400, d: -1, o: 3, hs: 'short'}, {x: 470, y: 1412, d: 1, o: 4, hs: 'hood'}, {x: 625, y: 1415, d: -1, o: 5, hs: 'bun'},
];

export const Scene1: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const keys = [{t: 0, x: 0, y: 70, z: 1.32}, {t: 4.2, x: 0, y: 40, z: 1.08}, {t: 5.2, x: 0, y: 30, z: 1.04}, {t: 9.4, x: 0, y: -560, z: 1.0}];
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}><Sky t={t} moon={{x: 800, y: 520, r: 70}} stars={420} band seed={11} y0={-1000} /></Layer>
      <Layer par={0.3}><Ridge seed={4} base={1250} amp={230} color="#0a1946" /></Layer>
      <Layer par={0.55}><Ridge seed={9} base={1330} amp={110} color="#0c1f58" rough={0.8} /></Layer>
      <Layer par={1}>
        <Ground />
        <Fire x={540} y={1352} s={1.15} t={t} />
        {tribe.map((p, i) => (
          <Person key={i} x={p.x} y={p.y} s={0.95 + (p.y - 1372) / 600} dir={p.d as 1 | -1} pose={i === 4 ? 'stand' : 'sit'} t={t} phase={p.o * 1.7}
            body={['#8a5a3c', '#6a4a35', '#7d6a4a', '#58422f', '#8a5a3c', '#6a5030'][i]} outfit="fur" hairStyle={p.hs as any} skin={OUTFITS[i + 1].skin} light={1} t-={0} />
        ))}
      </Layer>
      <Layer par={1.35}><Grass t={t} y={1860} seed={5} n={26} h={150} /></Layer>
    </Cam>
  );
};

const icon = (k: number, s: number) => {
  const p = {stroke: '#ffd98a', strokeWidth: 5, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (k % 5) {
    case 0: return <g {...p}><circle r={22 * s} />{Array.from({length: 8}).map((_, i) => <line key={i} x1={Math.cos(i * 0.785) * 32 * s} y1={Math.sin(i * 0.785) * 32 * s} x2={Math.cos(i * 0.785) * 44 * s} y2={Math.sin(i * 0.785) * 44 * s} />)}</g>;
    case 1: return <g {...p}><path d={`M ${-44 * s} ${24 * s} L ${-10 * s} ${-26 * s} L ${8 * s} ${0} L ${22 * s} ${-14 * s} L ${46 * s} ${24 * s} Z`} /></g>;
    case 2: return <g {...p}><path d={`M ${-40 * s} ${14 * s} Q ${-30 * s} ${-22 * s} ${0} ${-16 * s} Q ${30 * s} ${-22 * s} ${40 * s} ${-2 * s} L ${36 * s} ${14 * s}`} /><line x1={-26 * s} y1={14 * s} x2={-26 * s} y2={34 * s} /><line x1={18 * s} y1={14 * s} x2={18 * s} y2={34 * s} /><path d={`M ${40 * s} ${-2 * s} Q ${54 * s} ${6 * s} ${44 * s} ${28 * s}`} /></g>;
    case 3: return <g {...p}><path d={`M ${-6 * s} ${-26 * s} A ${26 * s} ${26 * s} 0 1 0 ${-6 * s} ${26 * s} A ${20 * s} ${20 * s} 0 1 1 ${-6 * s} ${-26 * s} Z`} /></g>;
    default: return <g {...p}><path d={`M 0 ${-34 * s} L ${24 * s} ${18 * s} L ${-24 * s} ${18 * s} Z`} /><line x1={0} y1={18 * s} x2={0} y2={40 * s} /></g>;
  }
};
export const Scene2: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const keys = [{t: 0, x: 40, y: -140, z: 1.0}, {t: 7.1, x: -30, y: 10, z: 1.22}];
  const arrive = (t0: number, fromX: number, toX: number, y: number, i: number) => {
    const k = sp(t, t0, t0 + 2.6); const x = lerp(fromX, toX, k); const walking = k > 0 && k < 1;
    return <Person key={i} x={x} y={y} s={0.95 + (y - 1372) / 600} dir={(toX > fromX ? 1 : -1) * (walking ? 1 : -1) as 1 | -1} pose={walking ? 'walk' : 'sit'} t={t} phase={i} speed={5} body={OUTFITS[i % 8].body} skin={OUTFITS[i % 8].skin} outfit="fur" hairStyle={['short', 'bun', 'long'][i % 3] as any} light={1} />;
  };
  const heads: [number, number][] = [[395, 1260], [318, 1288], [690, 1260], [770, 1288], [470, 1302], [625, 1304], [560, 1218]];
  const net = sp(t, 4.6, 6.4);
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}><Sky t={t} moon={{x: 260, y: 350, r: 62}} stars={320} seed={11} band y0={-1000} /></Layer>
      <Layer par={0.3}><Ridge seed={4} base={1250} amp={230} color="#0a1946" /></Layer>
      <Layer par={0.55}><Ridge seed={9} base={1330} amp={110} color="#0c1f58" rough={0.8} /></Layer>
      <Layer par={1}>
        <Ground />
        <Fire x={540} y={1352} s={1.15} t={t} />
        {tribe.slice(0, 4).map((p, i) => <Person key={i} x={p.x} y={p.y} s={0.95 + (p.y - 1372) / 600} dir={p.d as 1 | -1} pose="sit" t={t} phase={p.o * 1.7} body={['#8a5a3c', '#6a4a35', '#7d6a4a', '#58422f'][i]} outfit="fur" hairStyle={p.hs as any} skin={OUTFITS[i + 1].skin} light={1} />)}
        {arrive(0.4, -120, 470, 1412, 4)}{arrive(1.4, 1200, 625, 1415, 5)}{arrive(2.6, -140, 250, 1425, 6)}{arrive(3.2, 1220, 850, 1428, 7)}
        <Person x={560} y={1332} s={1.1} dir={-1} pose="talk" t={t} body="#9a6a3f" outfit="fur" hairStyle="long" skin="#d0976b" light={1} />
        {/* connecting lines -> tribe */}
        <g opacity={net}>{heads.map((a, i) => heads.map((b, j) => j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 270 ? <line key={`${i}-${j}`} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * net} y2={a[1] + (b[1] - a[1]) * net} stroke="#ffd98a" strokeWidth={2.5} opacity={0.75} /> : null))}
          {heads.map((h, i) => <Glow key={i} x={h[0]} y={h[1]} r={26 * net} k="glowW" o={0.9} />)}</g>
        {/* stories rising from the fire */}
        {Array.from({length: 7}).map((_, i) => {
          const t0 = 0.8 + i * 0.85; const u = (t - t0) / 3.2; if (u < 0 || u > 1) return null;
          const x = 540 + Math.sin(i * 2.3 + u * 3) * (90 + i * 22); const y = 1150 - u * 620;
          return <g key={i} transform={`translate(${x} ${y})`} opacity={Math.sin(clamp(u) * Math.PI) ** 0.6}><Glow x={0} y={0} r={90} o={0.5} />{icon(i, 0.8 + 0.5 * backOut(u * 3))}</g>;
        })}
      </Layer>
      <Layer par={1.35}><Grass t={t} y={1860} seed={5} n={26} h={150} /></Layer>
    </Cam>
  );
};

// ---------- scene 3: village + fields ----------
const huts = [
  {x: 560, y: 1330, s: 0.9, t0: 1.0, kind: 'round'}, {x: 760, y: 1340, s: 1.0, t0: 1.7, kind: 'house'}, {x: 930, y: 1332, s: 0.85, t0: 2.3, kind: 'round'},
  {x: 1090, y: 1338, s: 1.0, t0: 2.9, kind: 'house'}, {x: 1260, y: 1330, s: 0.9, t0: 3.5, kind: 'round'},
];
const Hut: React.FC<{x: number; y: number; s: number; kind: string; t: number; u: number}> = ({x, y, s, kind, t, u}) => {
  const sc = backOut(u) * s; if (u <= 0) return null;
  const fl = 0.85 + 0.15 * Math.sin(t * 12 + x);
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <ellipse cx={0} cy={4} rx={120} ry={12} fill="#02040e" opacity={0.6} />
      {kind === 'round'
        ? <g><rect x={-72} y={-100} width={144} height={100} fill="#16306e" /><path d="M -96 -96 L 0 -214 L 96 -96 Z" fill="#0a1740" /></g>
        : <g><rect x={-90} y={-122} width={180} height={122} fill="#183474" /><path d="M -108 -118 L 0 -214 L 108 -118 Z" fill="#0b1844" /><rect x={-20} y={-168} width={40} height={36} fill="#0b1844" /></g>}
      <Glow x={0} y={-58} r={150} o={0.5 * fl} />
      <rect x={-22} y={-86} width={44} height={86} rx={20} fill="#ffc95a" opacity={fl} />
      {kind === 'house' && <rect x={46} y={-96} width={26} height={34} fill="#ffd27a" opacity={fl} />}
      {kind === 'house' && <rect x={-72} y={-96} width={26} height={34} fill="#ffd27a" opacity={0.9 * fl} />}
    </g>
  );
};
export const Scene3: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const keys = [{t: 0, x: -250, y: 10, z: 1.35}, {t: 2.4, x: -120, y: 0, z: 1.2}, {t: 4.6, x: 120, y: -30, z: 1.05}, {t: 7.1, x: 330, y: -60, z: 0.0 + 1.0}];
  const fx = lerp(120, 700, sp(t, 0, 5.2));
  const furrows = Array.from({length: 7});
  const seeds = Array.from({length: 18}).map((_, i) => {
    const t0 = i * 0.28; const u = ((t - t0) % 5.04) / 0.8; return u >= 0 && u <= 1 ? {i, u} : null;
  });
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}><Sky t={t} moon={{x: 760, y: 400, r: 70}} stars={260} seed={17} y0={-700} /></Layer>
      <Layer par={0.3}><Ridge seed={21} base={1250} amp={200} color="#0a1946" x1={W + 900} /></Layer>
      {/* distant first city -> appears at the end */}
      <Layer par={0.5}>
        <g opacity={sp(t, 4.5, 6.4)} transform={`translate(0 ${(1 - sp(t, 4.5, 6.4)) * 40})`}>
          {genCity(41, 380, 1500, {minH: 70, maxH: 150, minW: 40, maxW: 70, color: '#0d2058', roofs: ['gable', 'flat', 'tower'], dens: 0.6}).map((b, i) => <Building key={i} b={b} t={t} lit={sp(t, 5.2, 7)} y={1270} />)}
        </g>
      </Layer>
      <Layer par={0.8}><Ridge seed={7} base={1335} amp={60} color="#0c1f58" x1={W + 900} /></Layer>
      <Layer par={1}>
        <Ground />
        <rect x={-400} y={GY + 20} width={W + 1200} height={600} fill="#0a1a46" />
        {furrows.map((_, i) => <path key={i} d={`M ${-300} ${GY + 70 + i * 62} L ${W + 900} ${GY + 70 + i * 62}`} stroke="#1c3a86" strokeWidth={5 + i * 1.4} opacity={0.8} />)}
        {/* sprouts */}
        {furrows.map((_, row) => Array.from({length: 22}).map((_, c) => {
          const x = -200 + c * 80 + row * 20; const g = sp(t, 0.8 + c * 0.1, 1.8 + c * 0.1 + row * 0.1); const h = (22 + row * 9) * g; const y = GY + 66 + row * 62;
          return h > 1 ? <g key={`${row}-${c}`}><line x1={x} y1={y} x2={x} y2={y - h} stroke="#c8e07a" strokeWidth={3 + row * 0.5} strokeLinecap="round" /><circle cx={x} cy={y - h} r={4 + row * 0.8} fill="#ffe08a" /></g> : null;
        }))}
        {huts.map((h, i) => <Hut key={i} x={h.x} y={h.y} s={h.s} kind={h.kind} t={t} u={prog(t, h.t0, h.t0 + 0.9)} />)}
        {seeds.map((q) => q && <circle key={q.i} cx={fx + 40 + q.u * 130} cy={GY + 20 - Math.sin(q.u * Math.PI) * 70 + q.u * 90} r={4} fill="#ffe08a" opacity={1 - q.u * 0.5} />)}
        <Person x={fx} y={GY + 118} s={1.2} dir={1} pose="sow" t={t} speed={5} body="#b0803d" outfit="tunic" hairStyle="hat" skin="#c68a5e" light={1} />
        <Person x={fx - 150} y={GY + 150} s={1.15} dir={1} pose="walk" t={t} speed={5} phase={2} body="#4b6cb4" outfit="dress" hairStyle="bun" skin="#e8b88c" light={1} />
        {[300, 520, 860, 1000].map((x, i) => <Lamp key={i} x={x} y={GY + 12} h={150 + i * 6} t={t} kind="torch" flick on={sp(t, 2 + i * 0.6, 3 + i * 0.6)} />)}
      </Layer>
    </Cam>
  );
};
