import React from 'react';
import {Layer, GY, W, lerp, clamp, rngOf, sp} from '../theme';
import {Ridge, Ground, Fire, Glow, Lamp, Building, genCity} from '../World';
import {Person, OUTFITS} from '../Person2';
import {M, EV, useT, Cam, NightSky, Fog, Motes, Rays, Grass, e3, ei3, eio, pr, RomeMap, MapPanel, YearChip, ROME, P, Temple, Column, Fasces, Eagle, Legionary, Elephant, Alps} from './kit2';

type SP = {from: number};
const Snow: React.FC<{t: number; n?: number; y0?: number; y1?: number; op?: number}> = ({t, n = 70, y0 = 300, y1 = 1500, op = 0.8}) => {
  const r = rngOf(99);
  return <g opacity={op}>{Array.from({length: n}).map((_, i) => { const bx = r() * 1200 - 60, sp0 = 30 + r() * 50, ph = r() * 9, sz = 1.4 + r() * 2.6; const y = y0 + ((r() * (y1 - y0) + t * sp0) % (y1 - y0)); return <circle key={i} cx={bx + Math.sin(t * 0.9 + ph) * 26} cy={y} r={sz} fill="#e6efff" opacity={0.55 + 0.4 * Math.sin(t + ph)} />; })}</g>;
};
const Carthaginian: React.FC<{x: number; y: number; s?: number; dir?: 1 | -1; t: number; phase?: number; walk?: boolean; light?: 1 | -1 | 0}> = ({x, y, s = 1, dir = 1, t, phase = 0, walk = true, light = 0}) => (
  <g><Person x={x} y={y} s={s} dir={dir} pose={walk ? 'walk' : 'stand'} t={t} phase={phase} speed={4.2} alive light={light} body="#1f5a6a" skin="#b87b52" outfit="armor" hairStyle="helmet" />
    <circle cx={x - dir * 8 * s} cy={y - 92 * s} r={24 * s} fill="#123a48" stroke="#e8c76a" strokeWidth={3 * s} /><circle cx={x - dir * 8 * s} cy={y - 92 * s} r={7 * s} fill="#e8c76a" /></g>
);
const Spark: React.FC<{t: number; x: number; y: number; n?: number; seed?: number; spread?: number}> = ({t, x, y, n = 14, seed = 1, spread = 60}) => {
  const r = rngOf(seed); return <g>{Array.from({length: n}).map((_, i) => { const u = (t * (0.3 + r() * 0.4) + r()) % 1; return <circle key={i} cx={x + (r() - 0.5) * spread + Math.sin(u * 8 + i) * 18 * u} cy={y - u * (260 + r() * 160)} r={2.4 * (1 - u) + 0.6} fill="#ffd27a" opacity={(1 - u) * 0.95} />; })}</g>;
};

// ================= HANNIBAL OVER THE ALPS =================
export const Hannibal: React.FC<SP> = ({from}) => {
  const t = useT(from); const lt = t - M.carthage;
  const keys = [{t: -1, x: -60, y: 40, z: 1.14}, {t: 4.0, x: 140, y: 0, z: 1.04}];
  const route = e3(pr(t, EV.hannibal - 0.5, EV.crushed - 0.1));
  const ex = (i: number) => lerp(150 - i * 370, 700 - i * 330, e3(pr(t, M.carthage - 0.6, EV.crushed + 0.2)));
  return (
    <Cam keys={keys} t={t - (M.carthage)}>
      <Layer par={0.1}><NightSky t={t} moon={{x: 800, y: 380, r: 60}} hg={0.1} seed={51} /></Layer>
      <Layer par={0.3}><Alps y={1210} seed={61} col="#0a1946" amp={380} /></Layer>
      <Layer par={0.55}><Alps y={1310} seed={63} col="#0c1f58" amp={300} snow={0.7} /><Fog t={t} y={1330} op={0.45} seed={2} /></Layer>
      <Layer par={0.85}><Alps y={1400} seed={65} col="#0e2562" amp={190} snow={0.4} /></Layer>
      <Layer par={1}>
        <Ground y={1440} />
        {[0, 1, 2].map((i) => <Elephant key={i} x={ex(i)} y={1480 + i * 8} s={1.12 - i * 0.04} t={t} phase={i * 1.7} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => { const x = lerp(20 - i * 120, 520 - i * 90 + (i % 2) * 40, e3(pr(t, M.carthage - 0.5, EV.crushed + 0.1))); return <g key={i}><Carthaginian x={x} y={1470 + (i % 3) * 14} s={0.92} dir={1} t={t} phase={i * 1.3} light={1} /><circle cx={x + 18} cy={1470 + (i % 3) * 14 - 170} r={0} /></g>; })}
        {/* Hannibal on the ridge, pointing the way */}
        <path d="M 760 1480 L 790 1380 L 900 1360 L 940 1480 Z" fill="#0b1a4c" />
        <Person x={850} y={1366} s={1.25} dir={1} pose="point" t={t} alive light={1} body="#1f5a6a" skin="#b87b52" outfit="armor" hairStyle="helmet" mouth="flat" look={0.7} />
        <Lamp x={700} y={1480} h={150} t={t} kind="torch" flick /><Lamp x={980} y={1480} h={150} t={t} kind="torch" flick />
        <Snow t={t} />
      </Layer>
      <MapPanel id="hb" x={110} y={300} w={860} h={400} lon={6.5} lat={42.3} zoom={2.35} t={t} route={route} dot={0} op={e3(pr(t, M.carthage + 0.2, M.carthage + 0.9))} />
    </Cam>
  );
};

// ================= ONE DAY: THE ROMAN ARMY IS CRUSHED =================
export const Battle: React.FC<SP> = ({from}) => {
  const t = useT(from); const lt = t - (EV.crushed - 0.2); const dur = EV.refused - 0.15 - (EV.crushed - 0.2);
  const u = clamp((t - (EV.crushed - 0.2)) / dur); const clash = e3(pr(t, EV.crushed - 0.1, EV.crushed + 1.6));
  const keys = [{t: -1, x: 0, y: 60, z: 1.22}, {t: dur, x: 0, y: 20, z: 1.06}];
  const r = rngOf(7);
  const romans = Array.from({length: 14}).map((_, i) => ({x: 120 + (i % 5) * 62 + Math.floor(i / 5) * -20, y: 1425 + Math.floor(i / 5) * 30, die: 0.55 + r() * 0.5}));
  const carth = Array.from({length: 18}).map((_, i) => ({x: 980 - (i % 6) * 58 + Math.floor(i / 6) * 26, y: 1425 + Math.floor(i / 6) * 28}));
  const sun = {x: lerp(60, 1020, u), y: 1080 - Math.sin(u * Math.PI) * 560};
  return (
    <Cam keys={keys} t={t - (EV.crushed - 0.2)}>
      <Layer par={0.1}>
        <NightSky t={t} hg={0.15 + 0.4 * (1 - u)} seed={71} veil={0.55 * (1 - sp(u, 0.35, 0.9))} />
        <g opacity={1 - sp(u, 0.7, 1.0)}><Glow x={sun.x} y={sun.y} r={260} o={0.9} k="glowW" /><circle cx={sun.x} cy={sun.y} r={42} fill="#fff1c4" /></g>
      </Layer>
      <Layer par={0.3}><Ridge seed={81} base={1265} amp={170} color="#0a1946" /></Layer>
      <Layer par={0.6}><Ridge seed={83} base={1340} amp={80} color="#0c1f58" rough={0.8} /><Fog t={t} y={1345} op={0.35} seed={3} /></Layer>
      <Layer par={1}>
        <Ground y={1396} /><rect x={-400} y={1396} width={W + 900} height={170} fill="#0d1d54" />
        {romans.map((q, i) => { const adv = lerp(0, 150, clash); const dead = clamp((clash - q.die) * 3.2); if (dead >= 1) return null;
          return <g key={i} opacity={1 - dead}><Legionary x={q.x + adv} y={q.y} s={0.74} dir={1} t={t} phase={i} walk={clash > 0.02 && clash < 0.5} light={1} /></g>; })}
        {carth.map((q, i) => { const adv = lerp(0, 190, clash) + (i % 6 > 3 ? lerp(0, 110, clash) : 0); return <Carthaginian key={i} x={q.x - adv} y={q.y} s={0.78} dir={-1} t={t} phase={i * 0.8} walk={clash > 0.02 && clash < 0.6} light={1} />; })}
        <Elephant x={1060 - lerp(0, 160, clash)} y={1400} s={0.72} dir={-1} t={t} phase={2} />
        {/* dust of the fighting; the army disappears into it */}
        {Array.from({length: 16}).map((_, i) => { const q = rngOf(i * 11 + 3); const cx = 360 + q() * 420 + Math.sin(t * 2 + i) * 12; const k = clamp(clash * 1.6 - q() * 0.5); return <circle key={i} cx={cx} cy={1400 - q() * 90} r={34 + 42 * k} fill="#6a6a7a" opacity={0.15 * k * (1 - 0.3 * q())} />; })}
        <Glow x={560} y={1390} r={190 * clash} o={0.16 * clash} />
        <Motes t={t} n={26} seed={15} y0={1000} y1={1450} rise={20} op={clash} x0={200} x1={900} />
      </Layer>
    </Cam>
  );
};

// ================= ROME REFUSES, AND RAISES NEW ARMIES =================
export const Refuse: React.FC<SP> = ({from}) => {
  const t = useT(from); const t0 = EV.refused - 0.15; const lt = t - t0;
  const keys = [{t: -1, x: 0, y: 30, z: 1.1}, {t: 2.5, x: 0, y: 10, z: 1.0}];
  const rows = (EV.y146 - 0.2 - t0);
  const muster = e3(pr(t, EV.refused + 0.9, EV.refused + 2.3));
  return (
    <Cam keys={keys} t={t - (EV.refused - 0.15)}>
      <Layer par={0.1}><NightSky t={t} hg={0.12} seed={91} /></Layer>
      <Layer par={0.6}>
        <rect x={-300} y={1000} width={1700} height={420} fill="#0a1844" />
        {[-380, -240, -100, 40, 180, 320, 460, 600, 740, 880, 1020, 1160].map((x, i) => <Column key={i} x={x + 40} y={1400} h={330} w={42} />)}
        <rect x={-300} y={1040} width={1700} height={30} fill="#14296b" />
        {[150, 540, 930].map((x, i) => <Glow key={i} x={x} y={1200} r={180} o={0.5} />)}
        {[150, 540, 930].map((x, i) => <Lamp key={i} x={x} y={1400} h={210} t={t} kind="torch" flick />)}
      </Layer>
      <Layer par={1}>
        <Ground y={1396} /><rect x={-400} y={1396} width={W + 900} height={170} fill="#0d1d54" />
        {/* senators in two tiers */}
        {Array.from({length: 9}).map((_, i) => <Person key={i} x={90 + i * 112} y={1430 + (i % 2) * 6} s={0.98} dir={i < 4 ? 1 : -1} pose="stand" t={t} phase={i * 1.3} alive light={1} body="#e4dcc6" outfit="toga" hairStyle={['short', 'long', 'bun'][i % 3] as any} skin={OUTFITS[(i + 1) % 8].skin} look={i < 4 ? 0.6 : -0.6} mouth={lt > 0.5 ? 'flat' : undefined} />)}
        {/* the envoy asks; the consul answers with a stopping hand */}
        <Person x={220} y={1470} s={1.2} dir={1} pose="stand" t={t} alive light={1} body="#1f5a6a" outfit="robe" hairStyle="long" skin="#b87b52" armsOv={[[1.6, 0.4], [0.2, 0.3]]} look={0.8} mouth="open" />
        <Person x={620} y={1470} s={1.3} dir={-1} pose="stand" t={t} alive light={1} body="#e4dcc6" outfit="toga" hairStyle="short" skin="#c68a5e" armsOv={[[2.1 + 0.05 * Math.sin(t * 4), 0.15], [0.2, 0.2]]} headTilt={0} mouth="flat" look={-0.8} />
        <Fasces x={700} y={1470} s={1.5} />
        {/* new legions rise */}
        {Array.from({length: 16}).map((_, i) => { const row = Math.floor(i / 8), c = i % 8; const k = clamp(muster * 1.6 - (c / 8) * 0.6); if (k <= 0) return null;
          return <g key={i} opacity={k}><Legionary x={90 + c * 128 + row * 40} y={1520 + row * 10} s={0.86} dir={1} t={t} phase={i * 0.7} walk={false} light={1} /></g>; })}
        <Eagle x={540} y={1530} s={1.1} t={t} />
        <Motes t={t} n={16} seed={17} y0={950} y1={1450} rise={16} op={0.8} />
        <circle cx={540} cy={1250} r={30 + muster * 760} fill="none" stroke="#fff1c4" strokeWidth={7} opacity={Math.max(0, 0.8 - muster * 0.9) * (muster > 0 ? 1 : 0)} />
      </Layer>
    </Cam>
  );
};

// ================= 146 BC: CARTHAGE BURNS =================
const CB = genCity(301, -200, 1450, {minH: 100, maxH: 240, minW: 70, maxW: 120, color: '#0b1c4c', roofs: ['dome', 'flat', 'flat', 'slant'], dens: 0.5});
export const Carthage: React.FC<SP> = ({from}) => {
  const t = useT(from); const t0 = EV.y146 - 0.2; const lt = t - t0;
  const keys = [{t: -1, x: -50, y: 50, z: 1.16}, {t: 3.4, x: 60, y: 10, z: 1.04}];
  const spread = (x: number) => e3(pr(t, EV.y146 + 0.2 + (x + 200) / 1650 * 1.6, EV.y146 + 1.6 + (x + 200) / 1650 * 1.6));
  const gl = e3(pr(t, EV.y146, EV.destroyed));
  return (
    <Cam keys={keys} t={t - (EV.y146 - 0.2)}>
      <Layer par={0.1}><NightSky t={t} hg={0.25 + 0.55 * gl} seed={101} veil={0.3 * gl} /></Layer>
      <Layer par={0.3}>{CB.map((b, i) => <Building key={i} b={b} t={t} lit={1 - 0.8 * spread(b.x)} y={1300} />)}</Layer>
      <Layer par={0.6}>
        {CB.map((b, i) => ({...b, x: b.x + 60, h: b.h * 1.25, color: '#0e2258'})).map((b, i) => <Building key={i} b={b as any} t={t} lit={1 - 0.8 * spread(b.x)} y={1345} />)}
        {CB.map((b, i) => { const k = spread(b.x); return k > 0.02 ? <g key={i}><Glow x={b.x + b.w / 2 + 60} y={1345 - b.h * 1.25} r={340 * k} o={0.8 * k} /><g opacity={0.5 * k}>{[0, 1, 2, 3].map((j) => { const u = (t * 0.3 + j / 4 + i * 0.17) % 1; return <circle key={j} cx={b.x + b.w / 2 + 60 + u * 70 + Math.sin(u * 6 + j) * 16} cy={1345 - b.h * 1.25 - u * 380} r={22 + u * 64} fill="#14265c" opacity={(1 - u) * 0.7} />; })}</g><Fire x={b.x + b.w / 2 + 60} y={1345 - b.h * 1.25 + 4} s={1.25 * k + 0.1} t={t} glow={0.5} /></g> : null; })}
        <Fog t={t} y={1340} op={0.4} seed={9} />
      </Layer>
      <Layer par={1}>
        <rect x={-400} y={1390} width={W + 900} height={200} fill="url(#riverG)" />
        {Array.from({length: 40}).map((_, i) => <rect key={i} x={10 + i * 30 + Math.sin(t * 1.5 + i) * 6} y={1396 + ((i * 47) % 120)} width={4 + (i % 5) * 4} height={3} rx={1.5} fill="#ffb347" opacity={(0.2 + 0.4 * Math.sin(t * 2.2 + i * 1.7) ** 2) * gl} />)}
        <Spark t={t} x={300} y={1380} n={14} seed={3} spread={400} /><Spark t={t} x={760} y={1380} n={14} seed={5} spread={400} />
      </Layer>
      <Layer par={1.2}>{[0, 1].map((i) => <ellipse key={i} cx={260 + i * 560} cy={900} rx={160} ry={380} fill="#050c24" opacity={0.28 * gl} />)}</Layer>
      <MapPanel id="cb" x={110} y={300} w={860} h={400} lon={17} lat={39} zoom={1.45} t={t} s264={1} s146={e3(pr(t, EV.y146 + 0.1, EV.destroyed + 0.6))} op={e3(pr(t, EV.y146 - 0.2, EV.y146 + 0.4))} />
      <YearChip t={t} at={EV.y146} text="146 BC" y={790} dur={2.6} />
    </Cam>
  );
};

// ================= CAESAR CONQUERS GAUL =================
export const Gaul: React.FC<SP> = ({from}) => {
  const t = useT(from); const t0 = M.caesar; const lt = t - t0;
  const keys = [{t: -1, x: 0, y: 50, z: 1.18}, {t: 2.4, x: 0, y: 20, z: 1.06}];
  const s44 = e3(pr(t, M.caesar + 0.1, EV.gaul + 0.6));
  return (
    <Cam keys={keys} t={t - (M.caesar)}>
      <Layer par={0.1}><NightSky t={t} hg={0.18} moon={{x: 880, y: 360, r: 46}} seed={111} /></Layer>
      <Layer par={0.3}><Ridge seed={121} base={1250} amp={200} color="#0a1946" /></Layer>
      <Layer par={0.6}><Ridge seed={123} base={1338} amp={95} color="#0c1f58" rough={0.8} />
        {[110, 330, 800, 980].map((x, i) => <g key={i}><path d={`M ${x - 46} 1330 L ${x} 1262 L ${x + 46} 1330 Z`} fill="#10265f" /><Glow x={x} y={1318} r={90} o={0.55} /><Fire x={x + 70} y={1334} s={0.34} t={t} glow={0.4} /></g>)}
        <Fog t={t} y={1340} op={0.35} seed={4} /></Layer>
      <Layer par={1}>
        <Ground y={1400} />
        <path d="M 330 1470 L 470 1330 L 640 1320 L 760 1470 Z" fill="#0b1a4c" />
        <Person x={560} y={1326} s={1.3} dir={1} pose="point" t={t} alive light={1} body="#e4dcc6" outfit="toga" hairStyle="laurel" skin="#e0a97c" mouth="flat" look={0.7} />
        <Eagle x={430} y={1470} s={1.0} t={t} />
        {[0, 1, 2, 3, 4].map((i) => <Legionary key={i} x={120 + i * 190} y={1480 + (i % 2) * 14} s={0.9} dir={i < 3 ? 1 : -1} t={t} phase={i * 1.2} walk={false} light={1} />)}
        <Motes t={t} n={18} seed={21} y0={1000} y1={1450} rise={14} op={0.7} />
      </Layer>
      <MapPanel id="gl" x={110} y={300} w={860} h={420} lon={5} lat={44.5} zoom={1.9} t={t} s264={1} s146={1} s44={s44} op={e3(pr(t, M.caesar - 0.1, M.caesar + 0.5))} />
    </Cam>
  );
};
