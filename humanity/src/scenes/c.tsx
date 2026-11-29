import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CamCtx, camAt, Layer, FPS, GY, W, sp, prog, clamp, lerp, rngOf, backOut} from '../theme';
import {Sky, Ridge, Ground, Glow, Lamp, Building, genCity, Constellation, Stars} from '../World';
import {Person, OUTFITS} from '../Person';

const Cam: React.FC<{keys: any[]; t: number; children: React.ReactNode}> = ({keys, t, children}) => (
  <CamCtx.Provider value={camAt(keys, t)}>{children}</CamCtx.Provider>
);
const Smoke: React.FC<{x: number; y: number; t: number; seed?: number; n?: number; size?: number; col?: string; dx?: number}> = ({x, y, t, seed = 1, n = 12, size = 1, col = '#1d3068', dx = 90}) => (
  <g>{Array.from({length: n}).map((_, i) => {
    const u = ((t * 0.35 + i / n + seed * 0.13) % 1);
    return <circle key={i} cx={x + u * dx + Math.sin(u * 6 + i) * 14} cy={y - u * 280} r={(16 + u * 62) * size} fill={col} opacity={(1 - u) * 0.8} />;
  })}</g>
);

// ---------- scene 7: steam -> electricity ----------
export const Scene7: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const keys = [{t: 0, x: -80, y: 10, z: 1.14}, {t: 3.0, x: 30, y: 0, z: 1.07}, {t: 6.0, x: 140, y: -170, z: 1.0}];
  const L = sp(t, 3.1, 5.4); const lit = 0.3 + 0.7 * L;
  const fac = [{x: 30, w: 190, h: 270, c: true}, {x: 260, w: 160, h: 330, c: true}, {x: 760, w: 210, h: 300, c: true}, {x: 1010, w: 170, h: 260, c: false}];
  const far = genCity(121, -300, 1500, {minH: 140, maxH: 300, minW: 60, maxW: 100, color: '#0b1c4c', roofs: ['flat', 'slant', 'gable'], dens: 0.6, chim: 0.35});
  const trainX = lerp(-1100, 1500, prog(t, 0.0, 3.8));
  const lampX = [90, 330, 570, 810, 1050];
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}><Sky t={t} stars={180} seed={51} y0={-600} horizonGold={0.15 + 0.5 * L} /></Layer>
      <Layer par={0.3}>
        <g>{far.map((b, i) => <Building key={i} b={b} t={t} lit={lit} y={1300} />)}</g>
        {far.filter((b) => b.chim).map((b, i) => <Smoke key={i} x={b.x + b.w * 0.62 + 13} y={1300 - b.h - 160} t={t} seed={i} size={0.8} col="#16275a" />)}
      </Layer>
      <Layer par={0.6}>
        {/* factories */}
        {fac.map((b, i) => <Building key={i} b={{x: b.x, w: b.w, h: b.h, roof: 'slant', seed: i + 7, color: '#10245e', dens: 0.7, chim: b.c, brick: true}} t={t} lit={lit} y={1335} />)}
        {fac.filter((b) => b.c).map((b, i) => <Smoke key={i} x={b.x + b.w * 0.62 + 13} y={1335 - b.h - 168} t={t} seed={i + 4} size={1.1} col="#18295f" dx={120} />)}
        {/* viaduct */}
        <g>
          <rect x={-300} y={1225} width={W + 900} height={22} fill="#0a1846" />
          {Array.from({length: 14}).map((_, i) => <path key={i} d={`M ${-300 + i * 150} 1335 L ${-300 + i * 150} 1280 A 55 55 0 0 1 ${-300 + i * 150 + 110} 1280 L ${-300 + i * 150 + 110} 1335 Z`} fill="#0a1846" />)}
          <rect x={-300} y={1247} width={W + 900} height={90} fill="#0c1c52" />
          {Array.from({length: 14}).map((_, i) => <path key={i} d={`M ${-290 + i * 150 + 14} 1335 L ${-290 + i * 150 + 14} 1288 A 42 42 0 0 1 ${-290 + i * 150 + 98} 1288 L ${-290 + i * 150 + 98} 1335 Z`} fill="#070f2c" />)}
          {/* train */}
          <g transform={`translate(${trainX} 1225)`}>
            {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${-i * 205 - 210} 0)`}>
              <rect x={0} y={-86} width={190} height={78} rx={8} fill="#0b1a4a" /><rect x={0} y={-92} width={190} height={10} fill="#07102f" />
              {[0, 1, 2, 3].map((k) => <g key={k}><rect x={14 + k * 44} y={-70} width={30} height={34} rx={4} fill="#ffd27a" /><rect x={10 + k * 44} y={-76} width={38} height={46} rx={6} fill="#ffb347" opacity={0.22} /></g>)}
              {[28, 150].map((wx) => <circle key={wx} cx={wx} cy={-4} r={13} fill="#050b24" />)}
            </g>)}
            <g>
              <rect x={-20} y={-78} width={150} height={70} rx={10} fill="#0a1744" /><rect x={96} y={-120} width={40} height={50} fill="#0a1744" />
              <rect x={-30} y={-132} width={36} height={36} rx={3} fill="#07102f" /><rect x={30} y={-104} width={70} height={30} rx={14} fill="#0e1f56" />
              <Glow x={142} y={-52} r={120} o={0.95} k="glowW" /><circle cx={133} cy={-52} r={9} fill="#fff6d8" />
              {[10, 52, 94].map((wx) => <circle key={wx} cx={wx} cy={-4} r={16} fill="#050b24" stroke="#1d3a86" strokeWidth={3} />)}
              <Smoke x={-12} y={-140} t={t * 2} seed={2} n={8} size={0.9} col="#6f86c0" dx={-160} />
            </g>
          </g>
        </g>
      </Layer>
      <Layer par={1}>
        <Ground />
        <ellipse cx={540} cy={GY + 30} rx={900} ry={160} fill="url(#glow)" opacity={0.35 * L} />
        {lampX.map((x, i) => { const e = sp(t, 3.0 + (x / 1080) * 1.8, 3.4 + (x / 1080) * 1.8);
          return <g key={i}><Lamp x={x} y={GY + 50} h={210} t={t} kind="gas" flick on={1 - e} />{e > 0 && <Lamp x={x} y={GY + 50} h={210} t={t} kind="electric" on={e * (1 + (e < 1 ? 0.5 : 0))} />}</g>; })}
        {[0, 1, 2, 3, 4].map((i) => {
          const x = ((-150 + i * 330 + t * (i % 2 ? -42 : 38) + 3000) % 1500) - 200;
          return <Person key={i} x={x} y={GY + 90 + (i % 3) * 44} s={1.12} dir={i % 2 ? -1 : 1} pose="walk" t={t} phase={i * 1.1} speed={5.5} body={['#3a4a7a', '#5a4a3a', '#2f5f6a', '#6a3a4a', '#4a5a3a'][i]} skin={OUTFITS[i].skin} outfit="coat" hairStyle={i % 2 ? 'tophat' : 'cap'} light={1} />;
        })}
      </Layer>
    </Cam>
  );
};

// ---------- scene 8a: modern skyline ----------
const cars = Array.from({length: 12}).map((_, i) => ({lane: i % 3, dir: i % 2 ? -1 : 1, off: i * 211, v: 150 + (i % 4) * 40}));
export const Scene8a: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const keys = [{t: 0, x: 0, y: 90, z: 1.0}, {t: 3.6, x: 40, y: -200, z: 1.12}];
  const roofs: any[] = ['flat', 'ant', 'slant', 'step', 'flat'];
  const far = genCity(201, -300, 1500, {minH: 260, maxH: 620, minW: 70, maxW: 120, color: '#0a1a48', roofs, dens: 0.7, gap: 3});
  const mid = genCity(202, -300, 1500, {minH: 360, maxH: 820, minW: 90, maxW: 150, color: '#0d2054', roofs, dens: 0.72, gap: 5});
  const near = [{x: -120, w: 300, h: 1000}, {x: 640, w: 260, h: 900}, {x: 930, w: 320, h: 1150}].map((b, i) => ({...b, roof: 'flat' as const, seed: 300 + i, color: '#112665', dens: 0.7, cols: Math.floor(b.w / 52)}));
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}><Sky t={t} stars={160} seed={61} y0={-600} horizonGold={0.5} /></Layer>
      <Layer par={0.3}><g>{far.map((b, i) => <Building key={i} b={b} t={t} y={1340} />)}</g></Layer>
      <Layer par={0.55}><g>{mid.map((b, i) => <Building key={i} b={b} t={t} y={1370} />)}</g></Layer>
      <Layer par={0.85}><g>{near.map((b, i) => <Building key={i} b={b as any} t={t} y={1420} />)}</g></Layer>
      <Layer par={1}>
        <rect x={-400} y={1400} width={W + 800} height={900} fill="#050b24" />
        <ellipse cx={540} cy={1440} rx={900} ry={120} fill="url(#glow)" opacity={0.35} />
        {/* road + cars */}
        <rect x={-400} y={1470} width={W + 800} height={300} fill="#070e2c" />
        {cars.map((c, i) => {
          const x = ((c.off + t * c.v * c.dir) % 1600 + 1600) % 1600 - 260; const y = 1500 + c.lane * 56;
          return <g key={i} transform={`translate(${x} ${y})`}>
            <rect x={-60 * c.dir} y={-4} width={150} height={9} rx={4} fill={c.dir > 0 ? '#fff0c4' : '#ff9a4a'} opacity={0.0} />
            <rect x={-46} y={-20} width={92} height={22} rx={10} fill="#0a1640" /><rect x={-26} y={-32} width={52} height={16} rx={7} fill="#0a1640" />
            <ellipse cx={c.dir * 46} cy={-8} rx={80} ry={14} fill="url(#glow)" opacity={0.8} />
            <circle cx={c.dir * 44} cy={-9} r={4} fill="#fff6d8" /><circle cx={-c.dir * 44} cy={-9} r={4} fill="#ff7a3a" />
            <ellipse cx={-c.dir * 60} cy={-8} rx={34} ry={7} fill="#ff5a2a" opacity={0.35} />
          </g>;
        })}
        {[60, 340, 620, 900].map((x, i) => <Lamp key={i} x={x} y={1790} h={420} t={t} kind="electric" s={1.05} />)}
        {Array.from({length: 7}).map((_, i) => {
          const x = ((-100 + i * 220 + t * (i % 2 ? -52 : 46) + 3000) % 1500) - 200;
          return <Person key={i} x={x} y={1800 + (i % 3) * 8} s={1.35} dir={i % 2 ? -1 : 1} pose={i === 3 ? 'phone' : 'walk'} t={t} phase={i * 1.9} speed={6} body={OUTFITS[i % 8].body} skin={OUTFITS[i % 8].skin} hair={OUTFITS[i % 8].hair} outfit={i % 3 === 0 ? 'dress' : 'modern'} hairStyle={['short', 'long', 'bun', 'cap'][i % 4] as any} light={0} />;
        })}
      </Layer>
    </Cam>
  );
};

// ---------- scene 8b: every window is a story ----------
const Room: React.FC<{k: number; t: number; x: number; y: number; w: number; h: number}> = ({k, t, x, y, w, h}) => {
  const id = `win${k}`; const fy = y + h - 10; const cx = x + w / 2;
  let inner: React.ReactNode = null;
  const lampG = (gx: number) => <Glow x={gx} y={y + 60} r={110} o={0.6} k="glowW" />;
  switch (k % 6) {
    case 0: inner = <g><rect x={x + 10} y={fy - 70} width={w - 20} height={14} fill="#7a4a2a" /><Person x={cx - 30} y={fy} s={0.74} dir={1} pose="work" t={t} body="#c0504a" outfit="dress" hairStyle="bun" light={0} /><circle cx={cx + 36} cy={fy - 84} r={13} fill="#2a1a10" /><Glow x={cx + 36} y={fy - 100} r={50} o={0.7} /></g>; break;
    case 1: inner = <g>{lampG(x + w - 40)}<rect x={x + 20} y={fy - 40} width={110} height={40} rx={10} fill="#8a3a4a" /><Person x={x + 80} y={fy - 14} s={0.7} dir={1} pose="sit" t={t} body="#5a7ab8" outfit="modern" hairStyle="short" light={0} /><rect x={x + w - 44} y={fy - 110} width={6} height={110} fill="#2a1a10" /></g>; break;
    case 2: inner = <g><Person x={cx - 48} y={fy} s={0.76} dir={1} pose="dance" t={t} body="#e0a43a" outfit="dress" hairStyle="long" light={0} /><Person x={cx + 48} y={fy} s={0.76} dir={-1} pose="dance" t={t} phase={1.3} body="#4f9a9a" outfit="modern" hairStyle="short" light={0} />{[0, 1, 2].map((i) => <circle key={i} cx={x + 30 + i * 90} cy={y + 24 + Math.sin(t * 3 + i) * 5} r={5} fill="#fff0c4" />)}</g>; break;
    case 3: inner = <g><rect x={x + 30} y={fy - 70} width={w - 60} height={12} fill="#5a3a22" /><rect x={x + 60} y={fy - 108} width={64} height={38} rx={3} fill="#9ad0ff" /><Glow x={x + 92} y={fy - 90} r={90} o={0.5} k="glowB" /><Person x={x + 150} y={fy} s={0.74} dir={-1} pose="phone" t={t} body="#4a4a8a" outfit="modern" hairStyle="cap" light={0} /></g>; break;
    case 4: inner = <g><rect x={x + 20} y={fy - 44} width={w - 40} height={44} rx={12} fill="#3a6a6a" /><Person x={cx - 40} y={fy - 16} s={0.68} dir={1} pose="sit" t={t} body="#c9a24a" outfit="modern" hairStyle="long" light={0} /><Person x={cx + 40} y={fy - 16} s={0.68} dir={-1} pose="sit" t={t} phase={2} body="#8a4a6a" outfit="modern" hairStyle="short" light={0} /></g>; break;
    default: inner = <g><Person x={cx} y={fy} s={0.5} dir={1} pose="cheer" t={t} body="#e0603a" outfit="tunic" hairStyle="short" light={0} /><path d={`M ${cx + 30} ${fy - 110} l 30 -26 l 30 26 l -30 26 z`} fill="#ff9a4a" transform={`rotate(${Math.sin(t * 3) * 10} ${cx + 60} ${fy - 110})`} /></g>;
  }
  return (
    <g>
      <Glow x={cx} y={y + h / 2} r={w * 0.95} o={0.5} />
      <clipPath id={id}><rect x={x} y={y} width={w} height={h} rx={8} /></clipPath>
      <rect x={x} y={y} width={w} height={h} rx={8} fill="#ffc86a" />
      <g clipPath={`url(#${id})`}><rect x={x} y={y} width={w} height={h} fill="#ff9a3a" opacity={0.4} />{inner}</g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill="none" stroke="#08133a" strokeWidth={9} />
      <line x1={cx} y1={y} x2={cx} y2={y + h} stroke="#08133a" strokeWidth={5} opacity={0.6} />
    </g>
  );
};
export const Scene8b: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const keys = [{t: 0, x: 0, y: 620, z: 1.0}, {t: 3.5, x: 0, y: -380, z: 1.06}];
  const cols = [70, 410, 750]; const rows = 8;
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}><Sky t={t} stars={120} seed={71} y0={-800} horizonGold={0.3} /></Layer>
      <Layer par={0.35}>
        {genCity(401, -300, 1500, {minH: 500, maxH: 1300, minW: 80, maxW: 130, color: '#0a1a48', roofs: ['flat', 'ant'], dens: 0.7}).map((b, i) => <Building key={i} b={b} t={t} y={1700} />)}
      </Layer>
      <Layer par={1}>
        <rect x={-100} y={-900} width={W + 200} height={3400} fill="#0d2058" />
        <rect x={-100} y={-900} width={W + 200} height={3400} fill="#0a1740" opacity={0.35} />
        {Array.from({length: rows}).map((_, r) => cols.map((cx, c) => <Room key={`${r}-${c}`} k={r * 3 + c + (r % 2)} t={t} x={cx} y={-350 + (rows - 1 - r) * 370 + 400} w={260} h={290} />))}
        {Array.from({length: rows + 1}).map((_, r) => <rect key={r} x={-100} y={-350 + r * 370 + 345} width={W + 200} height={14} fill="#07102f" opacity={0.8} />)}
      </Layer>
    </Cam>
  );
};

// ---------- scene 9: rooftop, rocket ----------
const RS: [number, number][] = [[220, 330], [360, 250], [520, 300], [700, 210], [850, 290], [610, 430], [420, 450]];
const RE: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6]];
export const Scene9: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const keys = [{t: 0, x: -10, y: 40, z: 1.3}, {t: 3.2, x: 0, y: 10, z: 1.06}, {t: 5.6, x: 0, y: 0, z: 1.0}, {t: 9.2, x: 0, y: -860, z: 1.0}, {t: 12.5, x: 0, y: -930, z: 1.0}];
  const far = genCity(501, -300, 1500, {minH: 60, maxH: 220, minW: 50, maxW: 90, color: '#0a1a48', roofs: ['flat', 'ant', 'slant'], dens: 0.78, gap: 3});
  const mid = genCity(502, -300, 1500, {minH: 90, maxH: 320, minW: 70, maxW: 120, color: '#0d2054', roofs: ['flat', 'step', 'slant'], dens: 0.8, gap: 4});
  const u = clamp((t - 5.6) / 5.0); const ry = 1190 - 2800 * Math.pow(u, 2.1); const rx = 830 + Math.sin(u * 4) * 8 * u;
  const trail = Array.from({length: 30}).map((_, k) => { const uu = clamp(u - k * 0.009); const y = 1190 - 2800 * Math.pow(uu, 2.1); return {y, x: 830, k}; });
  const g1 = sp(t, 1.2, 3.0), g2 = sp(t, 1.8, 3.6);
  const lead = {x: 430};
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}>
        <Sky t={t} stars={520} seed={81} band y0={-500} horizonGold={0.4} />
        <Constellation pts={RS} edges={RE} p={sp(t, 3.7, 6.2)} t={t} />
        <g opacity={sp(t, 9, 11)}><Constellation pts={[[300, 420], [540, 360], [780, 430], [420, 640], [660, 650]]} edges={[[0, 1], [1, 2], [0, 3], [2, 4], [3, 4]]} p={sp(t, 9.2, 11.8)} t={t} /></g>
      </Layer>
      <Layer par={0.3}><g>{far.map((b, i) => <Building key={i} b={b} t={t} y={1250} />)}</g></Layer>
      <Layer par={0.45}>
        {/* rocket */}
        <g opacity={u > 0 ? 1 : 0}>
          {trail.map((q) => <circle key={q.k} cx={q.x + Math.sin(q.k * 1.7 + t * 6) * 6} cy={q.y + 70 + q.k * 4} r={10 + q.k * 3.2} fill={q.k < 6 ? '#ffd27a' : '#6f86c0'} opacity={Math.max(0, 0.7 - q.k * 0.024) * (u > 0.02 ? 1 : 0)} />)}
          <Glow x={rx} y={ry + 70} r={320} o={u > 0 ? 0.9 : 0} k="glowW" />
          <g transform={`translate(${rx} ${ry}) scale(0.9)`}>
            <path d={`M ${-20} 50 Q 0 ${200 + Math.sin(t * 40) * 30} 20 50 Z`} fill="#ff9a2a" /><path d={`M ${-11} 50 Q 0 ${150 + Math.sin(t * 33) * 22} 11 50 Z`} fill="#fff3cf" />
            <path d="M -26 40 L -58 78 L -26 70 Z M 26 40 L 58 78 L 26 70 Z" fill="#c9a24a" />
            <path d="M 0 -150 C 34 -104 34 -20 26 42 L -26 42 C -34 -20 -34 -104 0 -150 Z" fill="#eef2ff" />
            <path d="M 0 -150 C 14 -130 22 -112 26 -96 L -26 -96 C -22 -112 -14 -130 0 -150 Z" fill="#ffc95a" />
            <circle cx={0} cy={-52} r={13} fill="#1a3a86" /><circle cx={0} cy={-52} r={13} fill="none" stroke="#ffc95a" strokeWidth={3} />
          </g>
        </g>
      </Layer>
      <Layer par={0.55}>
        <g>{mid.map((b, i) => <Building key={i} b={b} t={t} y={1335} />)}</g>
      </Layer>
      <Layer par={1}>
        <rect x={-400} y={1330} width={W + 800} height={1200} fill="#050c28" />
        <ellipse cx={540} cy={1340} rx={900} ry={90} fill="url(#glow)" opacity={0.55} />
        {/* rooftop */}
        <rect x={-400} y={1418} width={W + 800} height={1200} fill="#0d1d54" />
        <rect x={-400} y={1418} width={W + 800} height={8} fill="#2a4aa0" opacity={0.7} />
        <rect x={-400} y={1380} width={W + 800} height={40} fill="#0a1744" />
        {Array.from({length: 24}).map((_, i) => <rect key={i} x={-380 + i * 70} y={1290} width={5} height={92} fill="#091540" />)}
        <rect x={-400} y={1290} width={W + 800} height={6} fill="#091540" /><rect x={-400} y={1330} width={W + 800} height={5} fill="#091540" />
        <rect x={880} y={1300} width={180} height={118} fill="#0a1744" /><rect x={896} y={1316} width={148} height={10} fill="#16306f" />
        <Lamp x={110} y={1418} h={230} t={t} kind="electric" />
        {/* people gather and look up */}
        <Person x={lead.x} y={1432} s={1.28} dir={1} pose={t > 3.6 ? 'point' : 'stand'} back t={t} body="#c9a24a" outfit="coat" hairStyle="short" light={1} />
        <Person x={lerp(1250, 560, g1)} y={1440} s={1.2} dir={-1} pose={g1 < 1 ? 'walk' : 'stand'} back t={t} speed={5} body="#3f5aa8" outfit="modern" hairStyle="long" skin="#d7a177" light={1} />
        <Person x={lerp(-200, 300, g2)} y={1446} s={1.1} dir={1} pose={g2 < 1 ? 'walk' : 'stand'} back t={t} speed={5} phase={1} body="#9b4a6a" outfit="dress" hairStyle="bun" skin="#a9714c" light={1} />
        <Person x={lerp(1300, 690, sp(t, 2.2, 4))} y={1450} s={0.8} dir={-1} pose={t < 4 ? 'walk' : 'cheer'} back t={t} speed={6} body="#e0803a" outfit="tunic" hairStyle="short" light={1} />
      </Layer>
    </Cam>
  );
};
