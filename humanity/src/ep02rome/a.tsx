import React from 'react';
import {Layer, GY, W, lerp, clamp, rngOf, sp} from '../theme';
import {Ridge, Ground, Fire, Glow, Lamp, Building, genCity} from '../World';
import {Person, OUTFITS} from '../Person2';
import {M, EV, useT, Cam, NightSky, Fog, Motes, Rays, Hut, Grass, e3, ei3, eio, pr, RomeMap, MapPanel, YearChip, ROME, P, Temple, Column, Arcade, Fasces, Eagle, Legionary} from './kit2';

type SP = {from: number};
const Torch: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
  <g><Glow x={x} y={y - 14 * s} r={90 * s} o={0.8} /><line x1={x} y1={y + 18 * s} x2={x} y2={y - 8 * s} stroke="#3a2412" strokeWidth={5 * s} strokeLinecap="round" />
    <path d={`M ${x - 7 * s} ${y - 8 * s} Q ${x + Math.sin(t * 14 + x) * 4 * s} ${y - 28 * s} ${x} ${y - 38 * s} Q ${x + 9 * s} ${y - 20 * s} ${x + 7 * s} ${y - 8 * s} Z`} fill="#ffc95a" /></g>
);

// ================= HOOK: a small dot, then an empire =================
export const Hook: React.FC<SP> = ({from}) => {
  const t = useT(from); const [rx, ry] = ROME;
  const s117 = Math.max(1 - e3(pr(t, 0.25, 1.5)), e3(pr(t, EV.stretch - 0.2, EV.continents + 0.5)) * (1 - e3(pr(t, EV.how + 0.1, EV.how + 1.3))));
  const keys = [{t: 0, x: 0, y: -70, z: 1.0}, {t: 1.7, x: rx - 540, y: ry - 960, z: 2.3}, {t: EV.stretch - 0.3, x: rx - 540, y: ry - 960, z: 2.0}, {t: EV.continents + 0.7, x: 0, y: -70, z: 1.0}, {t: EV.how, x: 0, y: -70, z: 1.04}, {t: EV.happenEnd + 0.3, x: rx - 540, y: ry - 960, z: 2.8}];
  const lab = (lon: number, lat: number, txt: string, at: number) => { const [x, y] = P(lon, lat); const a = e3(pr(t, at, at + 0.5)) * (1 - e3(pr(t, EV.how, EV.how + 0.6)));
    return <g opacity={a}><text x={x} y={y} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={38} letterSpacing={6} fill="#fff1c4" stroke="#050b26" strokeWidth={9} paintOrder="stroke">{txt}</text></g>; };
  return (
    <Cam keys={keys} t={t - (0)}>
      <Layer par={0.1}><NightSky t={t} hg={0.15} seed={5} stars={300} /></Layer>
      <Layer par={1}>
        <defs><linearGradient id="hkMg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" /><stop offset="0.14" stopColor="#fff" /><stop offset="0.9" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient><mask id="hkMask" maskUnits="userSpaceOnUse" x={-300} y={500} width={1680} height={740}><rect x={-300} y={520} width={1680} height={700} fill="url(#hkMg)" /></mask></defs>
        <g mask="url(#hkMask)"><RomeMap id="hk" t={t} s117={s117} dot={1} rings={e3(pr(t, 1.2, 2.8)) * (1 - e3(pr(t, 3.0, 3.9)))} /></g>
        {lab(10, 47.5, 'EUROPE', EV.three - 0.2)}{lab(13, 31.2, 'AFRICA', EV.three + 0.15)}{lab(36, 39.2, 'ASIA', EV.three + 0.5)}
        <Motes t={t} n={22} seed={2} y0={560} y1={1220} rise={10} op={0.8} />
      </Layer>
    </Cam>
  );
};

// ================= 753 BC: the hills on the Tiber =================
export const Tradition: React.FC<SP> = ({from}) => {
  const t = useT(from); const lt = t - M.trad;
  const keys = [{t: -1, x: -90, y: 60, z: 1.2}, {t: 4.0, x: 70, y: 10, z: 1.04}];
  const hutsFar = [140, 260, 420, 600, 760, 930, 1080];
  const hutsMid = [{x: 180, s: 0.62}, {x: 360, s: 0.7}, {x: 560, s: 0.64}, {x: 760, s: 0.74}, {x: 960, s: 0.66}, {x: 1130, s: 0.7}];
  const sheep = Array.from({length: 5}).map((_, i) => ({x: 120 + i * 62 + lt * 14, y: 1432 + (i % 2) * 14}));
  return (
    <Cam keys={keys} t={t - (M.trad)}>
      <Layer par={0.1}><NightSky t={t} moon={{x: 800, y: 330, r: 56}} hg={0.18} seed={9} /></Layer>
      <Layer par={0.3}><Ridge seed={12} base={1240} amp={190} color="#0a1946" />{hutsFar.map((x, i) => <Hut key={i} x={x} y={1232 - (i % 3) * 16} s={0.28} kind={i % 2 ? 'round' : 'house'} t={t} u={pr(t, M.trad + 0.1 + i * 0.14, M.trad + 0.9 + i * 0.14)} />)}</Layer>
      <Layer par={0.55}><Ridge seed={14} base={1325} amp={110} color="#0c1f58" rough={0.8} />{hutsMid.map((h, i) => <Hut key={i} x={h.x} y={1318 - (i % 2) * 10} s={h.s} kind={i % 2 ? 'house' : 'round'} t={t} u={pr(t, M.trad + 0.4 + i * 0.2, M.trad + 1.3 + i * 0.2)} />)}<Fog t={t} y={1330} op={0.35} seed={3} /></Layer>
      <Layer par={0.85}>
        <rect x={-400} y={1348} width={W + 900} height={90} fill="url(#riverG)" />
        {Array.from({length: 36}).map((_, i) => <rect key={i} x={10 + i * 32 + Math.sin(t * 1.4 + i) * 6} y={1356 + ((i * 47) % 70)} width={3 + (i % 5) * 3} height={3} rx={1.5} fill="#ffd98a" opacity={0.2 + 0.35 * Math.sin(t * 2 + i * 1.7) ** 2} />)}
      </Layer>
      <Layer par={1}>
        <Ground y={1438} />
        <Fire x={600} y={1470} s={0.95} t={t} />
        {[{x: 470, d: 1, o: 1, b: '#a98a4a'}, {x: 740, d: -1, o: 2, b: '#6a8ab8'}, {x: 380, d: 1, o: 3, b: '#8a5a3c'}].map((p, i) => <Person key={i} x={p.x} y={1470 + i * 6} s={1.05} dir={p.d as 1 | -1} pose="stand" sitK={i === 2 ? 1 : 0} t={t} phase={i * 1.6} alive light={1} body={p.b} outfit="tunic" hairStyle={['short', 'long', 'bun'][i] as any} skin={OUTFITS[p.o].skin} look={0.5} armsOv={i !== 1 ? [[1.1, 0.5], [0.9, 0.6]] : undefined} />)}
        {sheep.map((s, i) => <g key={i} transform={`translate(${s.x % 1500} ${s.y})`}><ellipse cx={0} cy={-18} rx={26} ry={17} fill="#d8e0f4" opacity={0.85} /><circle cx={26} cy={-24} r={9} fill="#2a3560" />{[-12, 10].map((lx) => <rect key={lx} x={lx} y={-8} width={4} height={10 + Math.sin(t * 5 + i + lx) * 1.5} fill="#2a3560" />)}</g>)}
        <Person x={lerp(-80, 260, e3(pr(t, M.trad - 0.5, M.trad + 3.4)))} y={1462} s={1.12} dir={1} pose="walk" t={t} speed={4} alive light={1} body="#7a5a3a" outfit="tunic" hairStyle="short" skin="#c68a5e" look={0.4} />
        <Motes t={t} n={16} seed={4} y0={1000} y1={1450} rise={22} op={0.8} x0={400} x1={800} />
      </Layer>
      <Layer par={1.3}><Grass t={t} y={1970} seed={7} n={18} h={150} /></Layer>
      <YearChip t={t} at={EV.y753} text="753 BC" />
    </Cam>
  );
};

// ================= 509 BC: the kings fall, the Republic begins =================
const crown = (x: number, y: number, s: number) => <g transform={`translate(${x} ${y - 190 * s}) scale(${s})`}><path d="M -18 0 L -18 -16 L -9 -7 L 0 -22 L 9 -7 L 18 -16 L 18 0 Z" fill="#f0cf74" stroke="#b9953f" strokeWidth={2} /></g>;
export const Republic: React.FC<SP> = ({from}) => {
  const t = useT(from); const lt = t - M.repub;
  const phB = sp(t, EV.consuls - 0.9, EV.consuls - 0.1);
  const keys = [{t: -1, x: 60, y: 40, z: 1.18}, {t: EV.consuls - 0.3 - M.repub, x: -40, y: 20, z: 1.06}, {t: EV.consuls + 0.4 - M.repub, x: 0, y: 30, z: 1.1}, {t: M.legions - M.repub, x: 0, y: -10, z: 1.2}];
  const pulse = pr(t, EV.republic - 0.1, EV.republic + 1.2);
  const mob = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <Cam keys={keys} t={t - (M.repub)}>
      <Layer par={0.1}><NightSky t={t} moon={{x: 220, y: 330, r: 50}} hg={0.22} seed={31} /></Layer>
      <Layer par={0.3}><Ridge seed={22} base={1245} amp={190} color="#0a1946" /></Layer>
      <Layer par={0.55}><Ridge seed={24} base={1330} amp={90} color="#0c1f58" rough={0.8} /><Fog t={t} y={1335} op={0.3} seed={6} /></Layer>
      {/* phase A: the king is driven out */}
      <g opacity={1 - phB}>
        <Layer par={0.7}><Temple x={860} y={1340} w={300} h={210} n={4} t={t} glow={0.7} /></Layer>
        <Layer par={1}>
          <Ground y={1400} />
          {[0, 1, 2].map((i) => { const x = lerp(430 + i * 90, -140 - i * 110, e3(pr(t, M.repub + 0.3 + i * 0.12, EV.consuls - 0.2))); return <Person key={i} x={x} y={1445 + i * 8} s={i === 0 ? 1.18 : 1.02} dir={-1} pose="walk" t={t} speed={4.4} phase={i} alive light={1} body={i === 0 ? '#6a3a5a' : '#6a5a3a'} outfit={i === 0 ? 'robe' : 'tunic'} hairStyle={i === 0 ? 'long' : 'short'} look={-0.9} mouth="flat" />; })}
          {crown(lerp(430, -140, e3(pr(t, M.repub + 0.3, EV.consuls - 0.2))), 1445, 1.18)}
          {mob.map((i) => { const x = lerp(1250 + i * 70, 560 + i * 62, e3(pr(t, M.repub - 0.4 + i * 0.05, M.repub + 2.2))); const wk = x > 560 + i * 62 + 4 && t < M.repub + 2.3;
            return <g key={i}><Person x={x} y={1452 + (i % 3) * 18} s={1.04} dir={-1} pose={wk ? 'walk' : 'stand'} t={t} speed={5} phase={i * 1.1} alive light={1} body={OUTFITS[i % 8].body} skin={OUTFITS[(i + 2) % 8].skin} outfit="tunic" hairStyle={['short', 'bun', 'long'][i % 3] as any} armsOv={[[2.45, 0.2], [0.2, 0.3]]} mouth="open" look={-0.5} />
              <Torch x={x - 46 * 1.04} y={1452 + (i % 3) * 18 - 200 * 1.04} t={t} s={0.9} /></g>; })}
        </Layer>
      </g>
      {/* phase B: consuls and the Senate */}
      <g opacity={phB}>
        <Layer par={0.7}><Temple x={540} y={1340} w={420} h={260} n={6} t={t} glow={0.75 + 0.5 * pulse} /></Layer>
        <Layer par={1}>
          <Ground y={1400} />
          {[-1, 1].map((d) => <g key={d}><Person x={540 + d * 170} y={1470} s={1.28} dir={(-d) as 1 | -1} pose="stand" t={t} phase={d} alive light={1} body="#e4dcc6" outfit="toga" hairStyle="short" skin={d > 0 ? '#c68a5e' : '#e8b88c'} armsOv={[[0.6 + 0.05 * Math.sin(t * 2), 0.3], [0.15, 0.2]]} look={0.2} mouth="flat" /><Fasces x={540 + d * 170 + (-d) * 40} y={1470} s={1.5} /></g>)}
          {[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = (i / 6) * Math.PI; const x = 540 + Math.cos(a) * -400; const y = 1448 + Math.sin(a) * 38 + (i % 2) * 10;
            return <Person key={i} x={x} y={y} s={0.98} dir={x < 540 ? 1 : -1} pose={t > EV.republic && i % 2 ? 'cheer' : 'stand'} t={t} phase={i * 1.3} alive light={1} body="#e4dcc6" outfit="toga" hairStyle={['short', 'long', 'bun'][i % 3] as any} skin={OUTFITS[(i + 1) % 8].skin} look={0.3} />; })}
          {[210, 870].map((x, i) => <Lamp key={i} x={x} y={1450} h={170} t={t} kind="torch" flick />)}
          <circle cx={540} cy={1180} r={40 + pulse * 700} fill="none" stroke="#fff1c4" strokeWidth={8} opacity={Math.max(0, 0.85 - pulse * 0.95)} />
          <Motes t={t} n={18} seed={11} y0={900} y1={1450} rise={18} op={0.8} />
        </Layer>
      </g>
      <Layer par={1.3}><Grass t={t} y={1970} seed={8} n={18} h={140} /></Layer>
      <YearChip t={t} at={EV.y509} text="509 BC" />
    </Cam>
  );
};

// ================= 264 BC: the legions march =================
export const Legions: React.FC<SP> = ({from}) => {
  const t = useT(from); const lt = t - M.legions;
  const keys = [{t: -1, x: 0, y: 30, z: 1.12}, {t: 5.5, x: 0, y: 0, z: 1.02}];
  const drift = (par: number) => -lt * 70 * par;
  const rows = [0, 1, 2];
  const panel = e3(pr(t, M.legions + 0.2, M.legions + 1.0));
  const s264 = e3(pr(t, EV.y264 - 0.2, EV.y264 + 2.2));
  return (
    <Cam keys={keys} t={t - (M.legions)}>
      <Layer par={0.1}><NightSky t={t} hg={0.2} seed={41} /></Layer>
      <Layer par={0.3}><g transform={`translate(${drift(0.3)} 0)`}><Ridge seed={32} base={1255} amp={190} color="#0a1946" x0={-900} x1={W + 900} />{[100, 380, 700, 1010].map((x, i) => <Fire key={i} x={x + 40} y={1262 - (i % 2) * 14} s={0.28} t={t} glow={0.5} />)}</g></Layer>
      <Layer par={0.55}><g transform={`translate(${drift(0.55)} 0)`}><Ridge seed={34} base={1335} amp={90} color="#0c1f58" rough={0.8} x0={-900} x1={W + 900} /></g><Fog t={t} y={1338} op={0.3} seed={7} /></Layer>
      <Layer par={1}>
        <Ground y={1396} />
        {/* the road */}
        <rect x={-400} y={1396} width={W + 900} height={170} fill="#0d1d54" />
        {Array.from({length: 14}).map((_, i) => <rect key={i} x={((i * 150 + drift(1)) % 1700 + 1700) % 1700 - 300} y={1470} width={80} height={5} rx={2} fill="#ffd98a" opacity={0.28} />)}
        {rows.map((r) => Array.from({length: 7}).map((_, c) => { const x = 130 + c * 128 - r * 22; const y = 1420 + r * 34;
          return <Legionary key={`${r}-${c}`} x={x} y={y} s={0.78 + r * 0.04} dir={1} t={t} phase={c * 0.9 + r * 1.7} speed={4.6} ground={70} light={1} />; }))}
        <Eagle x={620} y={1448} s={1.15} t={t} />
        <Motes t={t} n={18} seed={13} y0={900} y1={1450} rise={12} op={0.7} />
      </Layer>
      <MapPanel id="it" x={110} y={300} w={860} h={420} lon={12.8} lat={41.6} zoom={2.5} t={t} s264={s264} op={panel} />
      <YearChip t={t} at={EV.y264} text="264 BC" y={820} />
    </Cam>
  );
};
