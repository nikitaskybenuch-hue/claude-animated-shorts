import React from 'react';
import {Layer, GY, W, lerp, clamp, rngOf, sp} from '../theme';
import {Ridge, Ground, Fire, Glow, Lamp, Building, genCity} from '../World';
import {Person, OUTFITS} from '../Person2';
import {M, EV, useT, Cam, NightSky, Fog, Motes, Rays, Grass, e3, ei3, eio, pr, YearChip, Temple, Column, Fasces, Eagle, Legionary, Arch} from './kit2';

type SP = {from: number};
const Torch: React.FC<{x: number; y: number; t: number; s?: number; on?: number}> = ({x, y, t, s = 1, on = 1}) => on <= 0.02 ? <g><line x1={x} y1={y + 18 * s} x2={x} y2={y - 8 * s} stroke="#2a1a12" strokeWidth={5 * s} strokeLinecap="round" /></g> : (
  <g opacity={on}><Glow x={x} y={y - 14 * s} r={96 * s} o={0.85} /><line x1={x} y1={y + 18 * s} x2={x} y2={y - 8 * s} stroke="#3a2412" strokeWidth={5 * s} strokeLinecap="round" />
    <path d={`M ${x - 7 * s} ${y - 8 * s} Q ${x + Math.sin(t * 14 + x) * 4 * s} ${y - 28 * s} ${x} ${y - 40 * s} Q ${x + 9 * s} ${y - 20 * s} ${x + 7 * s} ${y - 8 * s} Z`} fill="#ffc95a" /></g>
);
const Ripples: React.FC<{x: number; y: number; t: number; seed?: number}> = ({x, y, t, seed = 0}) => <g>{[0, 1].map((i) => { const u = (t * 1.3 + i * 0.5 + seed) % 1; return <ellipse key={i} cx={x} cy={y} rx={14 + u * 46} ry={4 + u * 11} fill="none" stroke="#fff1c4" strokeWidth={2} opacity={(1 - u) * 0.55} />; })}</g>;

// ================= 49 BC: THE RUBICON =================
export const Rubicon: React.FC<SP> = ({from}) => {
  const t = useT(from); const t0 = EV.y49 - 0.3; const cr = EV.crossed;
  const L = (x: number) => x - t0; const keys = [{t: -1, x: -170, y: 40, z: 1.16}, {t: L(cr - 0.4), x: -190, y: 30, z: 1.3}, {t: L(cr + 2.8), x: 90, y: 10, z: 1.1}, {t: L(EV.civil), x: 160, y: 0, z: 1.06}];
  const walkP = (i: number) => e3(pr(t, cr + i * 0.1, cr + 2.9 + i * 0.1));
  const romeGlow = e3(pr(t, EV.rubicon, EV.defying + 1.0));
  const soldiers = Array.from({length: 12}).map((_, i) => ({i, row: i % 3, col: Math.floor(i / 3)}));
  return (
    <Cam keys={keys} t={t - (EV.y49 - 0.3)}>
      <Layer par={0.1}><NightSky t={t} moon={{x: 220, y: 340, r: 48}} hg={0.12 + 0.25 * romeGlow} seed={131} /></Layer>
      <Layer par={0.3}><Ridge seed={141} base={1235} amp={170} color="#0a1946" /><Glow x={930} y={1240} r={300 * romeGlow + 40} o={0.7 * romeGlow} />
        {[870, 930, 990].map((x, i) => <rect key={i} x={x} y={1226 - i * 8} width={22} height={30} fill="#ffc95a" opacity={romeGlow} />)}</Layer>
      <Layer par={0.6}><Ridge seed={143} base={1330} amp={80} color="#0c1f58" rough={0.8} /><Fog t={t} y={1345} op={0.4} seed={5} /></Layer>
      <Layer par={1}>
        <Ground y={1400} />
        {/* the far bank (Italy) */}
        <rect x={-400} y={1400} width={W + 900} height={60} fill="#0d1d54" />
        {/* Caesar and the legion */}
        {soldiers.map((q) => { const x0 = 90 + q.col * 78 - q.row * 24, y = 1520 + q.row * 24; const x = x0 + (1 - 0) * 620 * walkP(q.i + 1); const wet = x > 500;
          return <g key={q.i}><Legionary x={x} y={y - (wet ? 8 : 0)} s={0.92} dir={1} t={t} phase={q.i * 1.1} walk={walkP(q.i + 1) > 0 && walkP(q.i + 1) < 1} light={1} />{wet && walkP(q.i + 1) < 1 && <Ripples x={x} y={y + 2} t={t} seed={q.i * 0.17} />}{q.i % 2 === 0 && <Torch x={x - 20} y={y - 190 * 0.92} t={t} s={0.55} on={0.55} />}</g>; })}
        <Person x={330 + 560 * walkP(0)} y={1490 - (walkP(0) > 0.1 ? 10 : 0)} s={1.28} dir={1} pose={t < cr ? 'stand' : 'walk'} t={t} speed={4} alive light={1} body="#e4dcc6" outfit="toga" hairStyle="laurel" skin="#e0a97c" mouth="flat" look={0.8} headTilt={t < cr - 0.6 ? 0.12 : 0} armsOv={t < cr ? [[0.35, 0.3], [0.2, 0.25]] : undefined} />
        {walkP(0) > 0.02 && walkP(0) < 1 && <Ripples x={330 + 560 * walkP(0)} y={1492} t={t} seed={0.3} />}
        {/* river drawn over their legs: they wade */}
        <rect x={-400} y={1456} width={W + 900} height={190} fill="url(#riverG)" opacity={0.93} />
        <rect x={-400} y={1452} width={W + 900} height={6} fill="#9fc4ff" opacity={0.55} />
        {Array.from({length: 18}).map((_, i) => <rect key={`m${i}`} x={170 + Math.sin(t * 2 + i) * 16 - (i % 4) * 6} y={1470 + i * 9} width={26 + (i % 5) * 9} height={4} rx={2} fill="#fff1c4" opacity={0.5 - i * 0.02} />)}
        {Array.from({length: 54}).map((_, i) => <rect key={i} x={((i * 29 + t * 22) % 1300) - 100} y={1466 + ((i * 41) % 150)} width={4 + (i % 5) * 4} height={3} rx={1.5} fill="#ffd98a" opacity={0.2 + 0.4 * Math.sin(t * 2.2 + i * 1.7) ** 2} />)}
        {soldiers.filter((q) => q.i % 2 === 0).map((q) => { const x = 90 + q.col * 78 - q.row * 24 + 620 * walkP(q.i + 1); return <g key={q.i}>{[0, 1, 2].map((j) => <rect key={j} x={x - 8 + Math.sin(t * 3 + j + q.i) * 4} y={1500 + q.row * 24 + j * 12} width={16 - j * 3} height={3} rx={1.5} fill="#ffc95a" opacity={0.5 - j * 0.12} />)}</g>; })}
        <Motes t={t} n={14} seed={25} y0={1000} y1={1450} rise={12} op={0.6} />
      </Layer>
      <YearChip t={t} at={EV.y49} text="49 BC" />
    </Cam>
  );
};

// ================= CIVIL WAR, THEN DICTATOR FOR LIFE =================
export const Civil: React.FC<SP> = ({from}) => {
  const t = useT(from); const t0 = EV.civil - 0.1; const tb = sp(t, EV.dictator - 0.3, EV.dictator + 0.35);
  const keys = [{t: -1, x: 0, y: 60, z: 1.22}, {t: EV.dictator - t0, x: 0, y: 30, z: 1.1}, {t: EV.until - t0, x: 0, y: -10, z: 1.24}];
  const clash = e3(pr(t, t0 - 0.3, EV.dictator - 0.45));
  const pulse = e3(pr(t, EV.life - 0.4, EV.until));
  return (
    <Cam keys={keys} t={t - (EV.civil - 0.1)}>
      <Layer par={0.1}><NightSky t={t} hg={0.3 + 0.35 * pulse} seed={151} /></Layer>
      <Layer par={0.3}><Ridge seed={161} base={1245} amp={170} color="#0a1946" />{[200, 520, 860].map((x, i) => <Fire key={i} x={x} y={1252} s={0.5 * (1 - tb) + 0.05} t={t} glow={0.6 * (1 - tb)} />)}</Layer>
      <g opacity={1 - tb}>
        <Layer par={0.6}><Ridge seed={163} base={1335} amp={80} color="#0c1f58" rough={0.8} /></Layer>
        <Layer par={1}>
          <Ground y={1400} /><rect x={-400} y={1400} width={W + 900} height={170} fill="#0d1d54" />
          {Array.from({length: 12}).map((_, i) => { const row = i % 3, c = Math.floor(i / 3); const x = 160 + c * 64 - row * 18 + lerp(0, 230, clash); return <Legionary key={i} x={x} y={1450 + row * 26} s={0.84} dir={1} t={t} phase={i} walk={clash > 0.02 && clash < 0.9} light={1} />; })}
          {Array.from({length: 12}).map((_, i) => { const row = i % 3, c = Math.floor(i / 3); const x = 920 - c * 64 + row * 18 - lerp(0, 230, clash); return <Legionary key={i} x={x} y={1450 + row * 26} s={0.84} dir={-1} t={t} phase={i + 3} walk={clash > 0.02 && clash < 0.9} light={1} body="#2a4a6a" shieldCol="#1c3550" />; })}
          <Glow x={540} y={1370} r={420 * clash} o={0.5 * clash} />
          {Array.from({length: 10}).map((_, i) => { const q = rngOf(i * 7 + 1); return <circle key={i} cx={420 + q() * 240} cy={1380 - q() * 80} r={30 + 50 * clash} fill="#9a8a5a" opacity={0.16 * clash} />; })}
          <Motes t={t} n={24} seed={27} y0={1000} y1={1450} rise={26} op={0.9} x0={300} x1={800} />
        </Layer>
      </g>
      <g opacity={tb}>
        <Layer par={0.6}><Temple x={540} y={1345} w={460} h={280} n={6} t={t} glow={0.8 + 0.9 * pulse} /></Layer>
        <Layer par={1}>
          <Ground y={1400} /><rect x={-400} y={1400} width={W + 900} height={170} fill="#0d1d54" />
          <rect x={400} y={1440} width={280} height={34} fill="#16306f" /><rect x={430} y={1408} width={220} height={34} fill="#1a3482" />
          <Person x={540} y={1410} s={1.42} dir={1} pose="stand" t={t} alive light={1} body="#e4dcc6" outfit="toga" hairStyle="laurel" skin="#e0a97c" mouth="smile" look={0} headTilt={-0.1} armsOv={[[2.5 + 0.08 * Math.sin(t * 2), 0.1], [-2.5 - 0.08 * Math.sin(t * 2 + 1), 0.1]]} />
          
          {Array.from({length: 12}).map((_, i) => { const x = 60 + i * 86; if (x > 380 && x < 700) return null; return <Person key={i} x={x} y={1500 + (i % 3) * 14} s={0.98} dir={x < 540 ? 1 : -1} pose={t > EV.dictator ? 'cheer' : 'stand'} t={t} phase={i * 1.1} alive light={1} body={OUTFITS[i % 8].body} skin={OUTFITS[(i + 2) % 8].skin} outfit="tunic" hairStyle={['short', 'long', 'bun'][i % 3] as any} mouth="open" look={-0.2} />; })}
          <Motes t={t} n={30} seed={29} y0={800} y1={1450} rise={30} op={0.5 + 0.5 * pulse} />
          <circle cx={540} cy={1230} r={60 + pulse * 760} fill="none" stroke="#fff1c4" strokeWidth={8} opacity={Math.max(0, 0.8 - pulse * 0.9) * (pulse > 0 ? 1 : 0)} />
        </Layer>
      </g>
    </Cam>
  );
};

// ================= THE IDES OF MARCH =================
export const Ides: React.FC<SP> = ({from}) => {
  const t = useT(from); const t0 = EV.until - 0.2; const k = EV.killed;
  const L = 1 - e3(pr(t, k - 0.05, k + 0.45));      // lights die at the moment of the killing
  const keys = [{t: -1, x: 0, y: 40, z: 1.08}, {t: k - t0, x: 0, y: 30, z: 1.16}, {t: 9, x: 0, y: 10, z: 1.24}];
  const cx = lerp(160, 520, e3(pr(t, t0 + 0.1, k - 0.1)));
  const fallT = clamp((t - k) / 0.9); const wreath = {x: lerp(520, 560, fallT), y: lerp(1210, 1488, fallT * fallT)};
  const glowBack = 1 - e3(pr(t, k + 0.4, k + 1.4));
  return (
    <Cam keys={keys} t={t - (EV.until - 0.2)}>
      <Layer par={0.1}><NightSky t={t} hg={0.12 + 0.2 * L} seed={171} veil={0.5 * (1 - L)} /></Layer>
      <Layer par={0.55}><Temple x={540} y={1345} w={560} h={300} n={8} t={t} glow={0.9 * L + 0.05} /><Fog t={t} y={1345} op={0.45} seed={6} /></Layer>
      <Layer par={1}>
        <Ground y={1400} /><rect x={-400} y={1400} width={W + 900} height={170} fill="#0d1d54" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={250 + i * 14} y={1440 + i * 12} width={540 - i * 28} height={14} fill={i % 2 ? '#14296b' : '#1a3482'} />)}
        {[120, 960].map((x, i) => <Torch key={i} x={x} y={1470} t={t} s={1.3} on={L} />)}
        {[260, 820].map((x, i) => <Torch key={i} x={x} y={1440} t={t} s={1.1} on={L} />)}
        {/* senators wait in the shadows; they close in when the light dies */}
        {Array.from({length: 7}).map((_, i) => { const side = i < 4 ? -1 : 1; const bx = 540 + side * (170 + (i % 4) * 78); const x = lerp(lerp(bx, bx - side * 120, e3(pr(t, k - 0.2, k + 0.9))), bx + side * 40, e3(pr(t, k + 1.3, k + 2.4)));
          return <g key={i}><ellipse cx={x + side * -60} cy={1494} rx={90} ry={9} fill="#02050f" opacity={0.5} /><Person x={x} y={1492} s={1.1} dir={(-side) as 1 | -1} pose="stand" t={t} phase={i * 1.4} alive light={L > 0.4 ? 1 : 0} body="#e4dcc6" outfit="toga" hairStyle={['short', 'long', 'bun'][i % 3] as any} skin={OUTFITS[(i + 3) % 8].skin} look={-side * 0.4} mouth="flat" /></g>; })}
        {/* Caesar walks up to the Senate house, alone */}
        <g opacity={1 - e3(pr(t, k + 0.05, k + 0.55))}><Person x={cx} y={1492 - 24 * e3(pr(t, t0 + 0.5, k - 0.1))} s={1.36} dir={1} pose="walk" t={t} speed={3.4} alive light={L > 0.3 ? 1 : 0} body="#e4dcc6" outfit="toga" hairStyle="laurel" skin="#e0a97c" mouth="flat" look={0.6} /></g>
        {/* the laurel wreath falls to the steps and keeps glowing */}
        {t > k && <g><Glow x={wreath.x} y={wreath.y} r={230 + 50 * Math.sin(t * 3)} o={0.8 * (fallT > 0.9 ? 1 : fallT)} k="glowW" /><ellipse cx={wreath.x} cy={wreath.y} rx={46} ry={15} fill="none" stroke="#f0cf74" strokeWidth={10} transform={`rotate(${fallT * 220} ${wreath.x} ${wreath.y})`} /></g>}
        <rect x={-800} y={-1600} width={W + 1700} height={4600} fill="#02050f" opacity={0.32 * (1 - L)} />
        <Motes t={t} n={18} seed={31} y0={1000} y1={1500} rise={8} op={0.5} />
      </Layer>
    </Cam>
  );
};

// ================= 27 BC: OCTAVIAN BECOMES AUGUSTUS =================
const AC = genCity(401, -200, 1450, {minH: 90, maxH: 260, minW: 70, maxW: 120, color: '#0b1c4c', roofs: ['flat', 'gable', 'flat', 'dome'], dens: 0.6});
export const Augustus: React.FC<SP> = ({from}) => {
  const t = useT(from); const t0 = M.augustus; const aug = EV.augustus;
  const keys = [{t: -1, x: 0, y: 40, z: 1.14}, {t: aug - t0, x: 0, y: 20, z: 1.1}, {t: EV.emperor + 1.0 - t0, x: 0, y: -60, z: 1.0}];
  const dawn = e3(pr(t, EV.y27 - 0.2, EV.emperor + 0.6));
  const crown = t > aug; const burst = e3(pr(t, aug - 0.05, aug + 1.3));
  return (
    <Cam keys={keys} t={t - (M.augustus)}>
      <Layer par={0.1}><NightSky t={t} hg={0.1 + 0.55 * dawn} seed={181} moon={{x: 880, y: 360, r: 44}} /></Layer>
      <Layer par={0.3}>{AC.map((b, i) => <Building key={i} b={b} t={t} lit={dawn * Math.min(1, 0.2 + (i % 5) * 0.25)} y={1295} />)}</Layer>
      <Layer par={0.6}><Temple x={540} y={1348} w={520} h={290} n={8} t={t} glow={0.12 + 0.9 * dawn + 0.5 * burst} /><Fog t={t} y={1345} op={0.35} seed={7} /></Layer>
      <Layer par={1}>
        <Ground y={1400} /><rect x={-400} y={1400} width={W + 900} height={170} fill="#0d1d54" />
        {[0, 1, 2].map((i) => <rect key={i} x={330 + i * 16} y={1438 + i * 14} width={420 - i * 32} height={16} fill={i % 2 ? '#14296b' : '#1a3482'} />)}
        {[110, 300, 780, 970].map((x, i) => <Torch key={i} x={x} y={1470} t={t} s={1.2} on={e3(pr(t, EV.y27 + 0.3 + i * 0.45, EV.y27 + 0.9 + i * 0.45))} />)}
        {/* senators gather and bow */}
        {Array.from({length: 8}).map((_, i) => { const side = i < 4 ? -1 : 1; const x = 540 + side * (230 + (i % 4) * 82); const vis = e3(pr(t, EV.octavian - 0.6 + (i % 4) * 0.12, EV.octavian + 0.4));
          return <g key={i} opacity={vis}><Person x={x} y={1500 + (i % 2) * 8} s={1.02} dir={(-side) as 1 | -1} pose="stand" t={t} phase={i * 1.2} alive light={1} body="#e4dcc6" outfit="toga" hairStyle={['short', 'long', 'bun'][i % 3] as any} skin={OUTFITS[(i + 1) % 8].skin} headTilt={t > aug ? 0.18 : 0} look={-side * 0.3} mouth={t > aug ? 'smile' : 'flat'} /></g>; })}
        <g opacity={e3(pr(t, EV.octavian - 0.2, EV.octavian + 0.4))}><Person x={540} y={1452} s={1.4} dir={1} pose="stand" t={t} alive light={1} body="#e4dcc6" outfit="toga" hairStyle={crown ? 'laurel' : 'short'} skin="#e0a97c" mouth={crown ? 'smile' : 'flat'} look={0} headTilt={crown ? -0.12 : 0} armsOv={crown ? [[2.3 + 0.1 * Math.sin(t * 2), 0.1], [0.3, 0.2]] : [[0.4, 0.3], [0.2, 0.25]]} /></g>
        {burst > 0 && burst < 1 && <circle cx={540} cy={1240} r={50 + burst * 820} fill="none" stroke="#fff1c4" strokeWidth={9} opacity={0.85 * (1 - burst)} />}
        {crown && <g opacity={e3(pr(t, aug, aug + 0.6))}><Eagle x={60} y={1470} s={1.05} t={t} /><Eagle x={1020} y={1470} s={1.05} t={t} /></g>}
        <Motes t={t} n={26} seed={33} y0={800} y1={1450} rise={26} op={0.4 + 0.5 * dawn} />
      </Layer>
      <YearChip t={t} at={EV.y27} text="27 BC" />
    </Cam>
  );
};
