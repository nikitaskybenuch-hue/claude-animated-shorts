import React from 'react';
import {Layer, GY, W, lerp, clamp, rngOf, sp} from '../theme';
import {Ridge, Ground, Fire, Glow, Lamp, Building, genCity} from '../World';
import {Person, OUTFITS} from '../Person2';
import {M, EV, useT, Cam, NightSky, Fog, Motes, Rays, Grass, e3, ei3, eio, pr, RomeMap, YearChip, ROME, P, Column, Arch} from './kit2';

type SP = {from: number};
const MapMask: React.FC<{id: string; children: React.ReactNode}> = ({id, children}) => (
  <g>
    <defs><linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" /><stop offset="0.14" stopColor="#fff" /><stop offset="0.9" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
      <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-300} y={500} width={1680} height={740}><rect x={-300} y={520} width={1680} height={700} fill={`url(#${id}g)`} /></mask></defs>
    <g mask={`url(#${id}m)`}>{children}</g>
  </g>
);
const Lab: React.FC<{lon: number; lat: number; txt: string; a: number}> = ({lon, lat, txt, a}) => { const [x, y] = P(lon, lat); return <g opacity={a}><text x={x} y={y} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={38} letterSpacing={6} fill="#fff1c4" stroke="#050b26" strokeWidth={9} paintOrder="stroke">{txt}</text></g>; };

// ================= 117 AD: THE EMPIRE AT ITS HEIGHT =================
const ROADS: [number, number][] = [[-1.5, 51.2], [-4.5, 40.2], [31, 30.6], [36.5, 35.3], [24, 45.2], [10.5, 33.2], [27, 38.5]];
export const Height: React.FC<SP> = ({from}) => {
  const t = useT(from); const t0 = M.height; const [rx, ry] = ROME;
  const keys = [{t: -1, x: rx - 540, y: ry - 960, z: 1.9}, {t: EV.y117 - t0 + 1.9, x: 0, y: -70, z: 1.0}, {t: 8, x: 0, y: -70, z: 1.06}];
  const s = e3(pr(t, EV.y117 - 0.1, EV.britain + 1.6)); const roads = e3(pr(t, EV.y117 + 0.9, EV.egypt + 0.8));
  const flare = pr(t, EV.continents2 - 0.1, EV.continents2 + 1.4);
  const ring = (lon: number, lat: number, at: number) => { const u = (t - at) / 1.3; if (u < 0 || u > 1) return null; const [x, y] = P(lon, lat); return <g><circle cx={x} cy={y} r={14 + u * 120} fill="none" stroke="#fff1c4" strokeWidth={5} opacity={(1 - u) * 0.9} /><Glow x={x} y={y} r={90 * (1 - u * 0.4)} k="glowW" o={0.9 * (1 - u)} /></g>; };
  const labA = e3(pr(t, EV.continents2 - 1.3, EV.continents2 - 0.8));
  return (
    <Cam keys={keys} t={t - t0}>
      <Layer par={0.1}><NightSky t={t} hg={0.15} seed={201} stars={300} /></Layer>
      <Layer par={1}>
        <MapMask id="ht"><RomeMap id="ht" t={t} s117={s} dot={1} /></MapMask>
        {ROADS.map(([lo, la], i) => { const [x, y] = P(lo, la); const mx = (rx + x) / 2, my = (ry + y) / 2 - 70 - (i % 3) * 18; const k = clamp(roads * 1.4 - i * 0.08);
          if (k <= 0) return null; const u = (t * 0.35 + i * 0.21) % 1; const px = (1 - u) * (1 - u) * rx + 2 * (1 - u) * u * mx + u * u * x, py = (1 - u) * (1 - u) * ry + 2 * (1 - u) * u * my + u * u * y;
          return <g key={i} opacity={k}><path d={`M ${rx} ${ry} Q ${mx} ${my} ${x} ${y}`} fill="none" stroke="#fff1c4" strokeWidth={3.4} strokeDasharray="10 9" opacity={0.85} pathLength={1} /><Glow x={px} y={py} r={34} k="glowW" o={0.9} /></g>; })}
        {ring(-1.5, 51.2, EV.britain)}{ring(31, 30.6, EV.egypt)}
        <Lab lon={10} lat={47.5} txt="EUROPE" a={labA} /><Lab lon={13} lat={31.2} txt="AFRICA" a={labA} /><Lab lon={36} lat={39.2} txt="ASIA" a={labA} />
        {flare > 0 && flare < 1 && <circle cx={rx} cy={ry} r={60 + flare * 1500} fill="none" stroke="#fff1c4" strokeWidth={12} opacity={0.9 * (1 - flare)} />}
        <Motes t={t} n={22} seed={35} y0={560} y1={1220} rise={10} op={0.8} />
      </Layer>
      <rect x={-300} y={-1000} width={1800} height={4000} fill="#fff3d0" opacity={flare > 0 ? 0.22 * Math.exp(-flare * 7) : 0} />
      <YearChip t={t} at={EV.y117} text="117 AD" y={470} />
    </Cam>
  );
};

// ================= RUINS (legacy + ending) =================
const MC = genCity(701, -200, 1450, {minH: 120, maxH: 420, minW: 60, maxW: 110, color: '#0a1a48', roofs: ['flat', 'ant', 'slant', 'step'], dens: 0.7, gap: 3});
const RuinsBase: React.FC<{t: number; city: number; cityLit?: number}> = ({t, city, cityLit = 1}) => (
  <g>
    <Layer par={0.3}><g opacity={city}>{MC.map((b, i) => <Building key={i} b={b} t={t} lit={cityLit} y={1320} />)}</g></Layer>
    <Layer par={0.6}>
      <Fog t={t} y={1340} op={0.4} seed={11} />
      {[{x: 120, h: 300, b: 0.0}, {x: 210, h: 320, b: 0.0}, {x: 300, h: 300, b: 0.55}, {x: 790, h: 310, b: 0.0}, {x: 880, h: 330, b: 0.0}, {x: 970, h: 300, b: 0.7}].map((c, i) => <Column key={i} x={c.x} y={1350} h={c.h} w={36} broken={c.b} />)}
      <rect x={90} y={1030} width={230} height={26} fill="#16306f" /><rect x={760} y={1018} width={240} height={26} fill="#16306f" />
      <Arch x={540} y={1350} w={250} h={230} t={t} glow={0.55} />
    </Layer>
  </g>
);
export const Legacy: React.FC<SP> = ({from}) => {
  const t = useT(from); const t0 = M.legacy; const lt = t - t0;
  const keys = [{t: -1, x: 20, y: 30, z: 1.12}, {t: 9.8, x: -20, y: 0, z: 1.03}];
  const mapA = 1 - e3(pr(t, EV.fell - 0.1, EV.fell + 1.5));
  const word = (txt: string, x: number, y: number, at: number, fs: number, col = '#ffe6a3') => { const a = e3(pr(t, at, at + 0.45)) * (1 - e3(pr(t, EV.law - 0.4, EV.law + 0.2))); if (a <= 0.01) return null;
    return <g opacity={a} transform={`translate(0 ${(1 - a) * 18})`}><Glow x={x} y={y - fs * 0.35} r={fs * 2.0} o={0.55} k="glowW" /><text x={x} y={y} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={fs} letterSpacing={4} fill={col} stroke="#050b26" strokeWidth={fs * 0.16} paintOrder="stroke">{txt}</text></g>; };
  const lawA = e3(pr(t, EV.law, EV.law + 0.5)) * (1 - e3(pr(t, EV.calendar - 0.5, EV.calendar + 0.1)));
  const calA = e3(pr(t, EV.calendar, EV.calendar + 0.5)); const pul = 0.5 + 0.5 * Math.sin(t * 5);
  return (
    <Cam keys={keys} t={t - t0}>
      <Layer par={0.1}><NightSky t={t} hg={0.12} moon={{x: 200, y: 330, r: 46}} seed={211} /></Layer>
      <RuinsBase t={t} city={e3(pr(t, EV.fell + 0.6, EV.fell + 2.2))} />
      {/* the golden empire dims: "Rome fell" */}
      <Layer par={1}><g opacity={mapA}><MapMask id="lg"><RomeMap id="lg" t={t} s117={1} dot={0} /></MapMask><rect x={-100} y={540} width={1300} height={700} fill="#02050f" opacity={0.6 * e3(pr(t, EV.fell - 0.1, EV.fell + 1.0))} /></g></Layer>
      <Layer par={1}>
        <Ground y={1400} /><rect x={-400} y={1400} width={W + 900} height={200} fill="#0a1844" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={140 + i * 220} y={1432 + (i % 2) * 6} width={90} height={14} rx={4} fill="#14296b" transform={`rotate(${(i % 2 ? 4 : -3)} ${185 + i * 220} 1440)`} />)}
        <Person x={430} y={1470} s={1.22} dir={1} pose="stand" t={t} alive light={1} body="#3f5aa8" outfit="modern" hairStyle="short" skin="#d7a177" headTilt={-0.3} look={-0.4} mouth={lt > 5 ? 'smile' : undefined} armsOv={[[0.5, 0.3], [0.15, 0.2]]} />
        <Person x={540} y={1472} s={0.88} dir={1} pose="stand" t={t} phase={1} alive light={1} body="#c9a24a" outfit="modern" hairStyle="bun" skin="#e8b88c" headTilt={-0.35} look={-0.5} mouth="o" armsOv={[[2.4, 0.1], [0.15, 0.2]]} />
        {/* from Latin to the languages of today */}
        {word('AMICUS', 540, 780, EV.latin, 104)}
        {word('AMICO', 215, 930, EV.italian, 70)}{word('AMI', 540, 930, EV.french, 70)}{word('AMIGO', 865, 930, EV.spanish, 70)}
        {[215, 540, 865].map((x, i) => { const at = [EV.italian, EV.french, EV.spanish][i]; const a = e3(pr(t, at, at + 0.45)) * (1 - e3(pr(t, EV.law - 0.4, EV.law + 0.2))); return a > 0.01 ? <line key={i} x1={540} y1={812} x2={x} y2={885} stroke="#ffd98a" strokeWidth={3} opacity={0.6 * a} /> : null; })}
        {/* the scales of the law */}
        <g opacity={lawA} transform={`translate(540 ${820 + (1 - lawA) * 20})`}>
          <Glow x={0} y={-30} r={300} o={0.5} k="glowW" /><line x1={0} y1={-170} x2={0} y2={90} stroke="#e8c76a" strokeWidth={9} strokeLinecap="round" /><rect x={-62} y={84} width={124} height={16} rx={6} fill="#e8c76a" />
          <g transform={`rotate(${Math.sin(t * 1.8) * 3.5} 0 -150)`}><line x1={-170} y1={-150} x2={170} y2={-150} stroke="#e8c76a" strokeWidth={9} strokeLinecap="round" />
            {[-170, 170].map((x) => <g key={x}><path d={`M ${x} -150 L ${x - 44} -50 M ${x} -150 L ${x + 44} -50`} stroke="#e8c76a" strokeWidth={4} fill="none" /><path d={`M ${x - 56} -50 Q ${x} 4 ${x + 56} -50 Z`} fill="#ffd27a" /></g>)}</g>
          <circle cx={0} cy={-176} r={12} fill="#fff1c4" />
        </g>
        {/* a calendar page that begins with Caesar */}
        <g opacity={calA} transform={`translate(540 ${800 + (1 - calA) * 20})`}>
          <Glow x={0} y={0} r={320} o={0.5} k="glowW" />
          <rect x={-150} y={-150} width={300} height={290} rx={22} fill="#0f2262" stroke="#ffd98a" strokeWidth={5} /><rect x={-150} y={-150} width={300} height={66} rx={22} fill="#e8c76a" /><rect x={-150} y={-110} width={300} height={26} fill="#e8c76a" />
          <text x={0} y={-100} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={46} letterSpacing={6} fill="#0b1640">JULY</text>
          {Array.from({length: 35}).map((_, i) => <rect key={i} x={-124 + (i % 7) * 36} y={-64 + Math.floor(i / 7) * 36} width={26} height={26} rx={5} fill={i === 15 ? '#fff1c4' : '#1e3a8a'} opacity={i === 15 ? 0.7 + 0.3 * pul : 0.9} />)}
          <g transform="translate(0 -180)">{[-70, -42, -14, 14, 42, 70].map((a, i) => <ellipse key={i} cx={Math.sin((a * Math.PI) / 180) * 56} cy={-Math.cos((a * Math.PI) / 180) * 14 + 14} rx={13} ry={5.5} fill="#e8c76a" transform={`rotate(${a} ${Math.sin((a * Math.PI) / 180) * 56} ${-Math.cos((a * Math.PI) / 180) * 14 + 14})`} />)}</g>
        </g>
        <Motes t={t} n={18} seed={37} y0={900} y1={1450} rise={10} op={0.7} />
      </Layer>
      <Layer par={1.3}><Grass t={t} y={1970} seed={12} n={18} h={140} /></Layer>
    </Cam>
  );
};

// ================= THE ECHO =================
export const Ending: React.FC<SP> = ({from}) => {
  const t = useT(from); const t0 = M.ending;
  const keys = [{t: -1, x: 30, y: 60, z: 1.28}, {t: 6.8, x: 0, y: -40, z: 1.0}];
  const glow = e3(pr(t, EV.ended, EV.echo + 1.0));
  const echo = (t - EV.echo);
  return (
    <Cam keys={keys} t={t - t0}>
      <Layer par={0.1}><NightSky t={t} hg={0.2 + 0.4 * glow} moon={{x: 860, y: 340, r: 48}} seed={221} /></Layer>
      <RuinsBase t={t} city={1} cityLit={0.8 + 0.2 * glow} />
      <Layer par={1}>
        <Ground y={1400} /><rect x={-400} y={1400} width={W + 900} height={200} fill="#0a1844" />
        <Glow x={540} y={1250} r={520 + 120 * glow} o={0.4 + 0.3 * glow} />
        {/* the echo: golden rings spread from the arch, again and again */}
        {echo > -0.2 && [0, 1, 2, 3, 4].map((i) => { const u = (echo - i * 0.5) / 1.9; if (u < 0 || u > 1) return null; return <ellipse key={i} cx={540} cy={1250} rx={40 + u * 1000} ry={30 + u * 700} fill="none" stroke="#fff1c4" strokeWidth={7 * (1 - u) + 1.5} opacity={(1 - u) * 0.85} />; })}
        <Person x={lerp(-60, 400, e3(pr(t, t0 - 0.5, t0 + 3.8)))} y={1478} s={1.3} dir={1} pose={t < t0 + 3.8 ? 'walk' : 'stand'} t={t} speed={3.6} alive light={1} body="#3f5aa8" outfit="modern" hairStyle="short" skin="#d7a177" headTilt={t > t0 + 3.8 ? -0.25 : 0} look={0.4} mouth="smile" />
        <Person x={lerp(-170, 510, e3(pr(t, t0 - 0.5, t0 + 3.8)))} y={1482} s={0.92} dir={1} pose={t < t0 + 3.8 ? 'walk' : 'stand'} t={t} speed={4} phase={1.4} alive light={1} body="#c9a24a" outfit="modern" hairStyle="bun" skin="#e8b88c" headTilt={t > t0 + 3.8 ? -0.4 : 0} look={0.5} mouth="o" armsOv={t > t0 + 3.8 ? [[2.3, 0.1], [0.2, 0.2]] : undefined} />
        <Motes t={t} n={24} seed={39} y0={800} y1={1450} rise={14} op={0.8} />
      </Layer>
      <Layer par={1.3}><Grass t={t} y={1970} seed={13} n={18} h={140} /><Motes t={t} n={8} seed={43} big y0={800} y1={1900} rise={8} /></Layer>
    </Cam>
  );
};
