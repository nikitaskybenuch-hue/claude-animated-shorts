import React from 'react';
import {Layer, GY, W, lerp, clamp, rngOf} from '../theme';
import {Ridge, Ground, Fire, Glow, Lamp, Building} from '../World';
import {Person, OUTFITS} from '../Person2';
import {M, EV, useT, Cam, NightSky, Hut, MFAR, MMID, MNEAR, Grass, Fog, Motes, Rays, e3, ei3, eio, pr} from './kit';
import {sp} from '../theme';

type SP = {from: number};
const SkylineSink: React.FC<{items: any[]; y: number; t: number; lo: number; delay: number; seedOff?: number}> = ({items, y, t, lo, delay}) => (
  <g>{items.map((b, i) => {
    const sx = (b.x + 300) / 1800;
    const lit = 1 - sp(t, lo + sx * 1.0 + delay, lo + sx * 1.0 + delay + 1.5);
    const sink = ei3(pr(t, lo + 0.7 + sx * 0.35 + delay, lo + 2.2 + sx * 0.35 + delay)) * 1100;
    if (sink >= 1090) return null;
    return <g key={i} transform={`translate(0 ${sink})`}><Building b={b} t={t} lit={lit} y={y} /></g>;
  })}</g>
);
const CARS = Array.from({length: 11}).map((_, i) => ({lane: i % 3, dir: i % 2 ? -1 : 1, off: i * 233, v: 130 + (i % 4) * 40}));

// ================= HOOK + FIRE =================
const BAND = [
  {x1: 330, y: 1400, x0: -170, s: 1.1, o: 1, hair: 'long', ta: 0.0, d: 3.6, body: '#8a5a3c', role: 'elder'},
  {x1: 425, y: 1420, x0: -330, s: 1.02, o: 2, hair: 'short', ta: 0.5, d: 3.7, body: '#6a4a35', role: 'adult'},
  {x1: 720, y: 1405, x0: 1280, s: 1.05, o: 3, hair: 'bun', ta: 0.2, d: 3.5, body: '#7d6a4a', role: 'adult'},
  {x1: 810, y: 1425, x0: 1400, s: 1.0, o: 4, hair: 'short', ta: 0.7, d: 3.4, body: '#58422f', role: 'adult'},
  {x1: 505, y: 1445, x0: -480, s: 0.98, o: 5, hair: 'hood', ta: 1.0, d: 3.2, body: '#8a5a3c', role: 'adult'},
  {x1: 610, y: 1450, x0: 1520, s: 0.62, o: 6, hair: 'short', ta: 1.2, d: 3.0, body: '#a07a4a', role: 'child'},
];
export const Open: React.FC<SP> = ({from}) => {
  const t = useT(from); const lo = EV.lightsOut; const f0 = EV.spark;
  const keys = [{t: 0, x: 0, y: 70, z: 1.0}, {t: lo, x: 0, y: 40, z: 1.11}, {t: lo + 3, x: 0, y: 80, z: 1.03}, {t: M.farm + 0.8, x: 0, y: 95, z: 1.3}];
  const hg = lerp(0.62, 0.1, sp(t, lo, lo + 2)); const veil = 0.55 * (1 - sp(t, lo + 0.5, lo + 3));
  const street = 1 - sp(t, lo, lo + 1.2);
  const fireS = 0.1 + 1.05 * e3(pr(t, f0, f0 + 2.4));
  const dark = e3(pr(t, f0 + 1.5, f0 + 6));
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}><NightSky t={t} moon={{x: 820, y: 360, r: 58}} hg={hg} veil={veil} seed={11} /></Layer>
      <Layer par={0.3}><Ridge seed={4} base={1250} amp={230} color="#0a1946" /></Layer>
      <Layer par={0.3}>{t < lo + 5 && <SkylineSink items={MFAR} y={1340} t={t} lo={lo} delay={0} />}</Layer>
      <Layer par={0.55}><Ridge seed={9} base={1335} amp={100} color="#0c1f58" rough={0.8} /></Layer>
      <Layer par={0.55}>{t < lo + 5 && <SkylineSink items={MMID} y={1370} t={t} lo={lo} delay={0.15} />}</Layer>
      <Layer par={0.85}>{t < lo + 5 && <SkylineSink items={MNEAR} y={1420} t={t} lo={lo} delay={0.3} />}</Layer>
      <Layer par={0.6}><Fog t={t} y={1330} op={0.45 * (1 - sp(t, lo + 1, lo + 3)) + 0.25} seed={2} /></Layer>
      <Layer par={1}>
        <Ground />
        {/* the modern street disappears with the lights */}
        {street > 0.01 && (
          <g opacity={street}>
            <rect x={-400} y={1400} width={W + 800} height={900} fill="#050b24" /><rect x={-400} y={1470} width={W + 800} height={300} fill="#070e2c" />
            {CARS.map((c, i) => { const x = ((c.off + t * c.v * c.dir) % 1600 + 1600) % 1600 - 260; const y = 1500 + c.lane * 56;
              return <g key={i} transform={`translate(${x} ${y})`}><rect x={-46} y={-20} width={92} height={22} rx={10} fill="#0a1640" /><rect x={-26} y={-32} width={52} height={16} rx={7} fill="#0a1640" />
                <ellipse cx={c.dir * 46} cy={-8} rx={80} ry={14} fill="url(#glow)" opacity={0.8} /><circle cx={c.dir * 44} cy={-9} r={4} fill="#fff6d8" /><circle cx={-c.dir * 44} cy={-9} r={4} fill="#ff7a3a" /></g>; })}
            {[60, 340, 620, 900].map((x, i) => <Lamp key={i} x={x} y={1500} h={330} t={t} kind="electric" />)}
            {Array.from({length: 5}).map((_, i) => { const x = ((60 + i * 260 + t * (i % 2 ? -34 : 30) + 3000) % 1500) - 200;
              return <Person key={i} x={x} y={1440 + (i % 2) * 24} s={0.95} dir={i % 2 ? -1 : 1} pose="walk" t={t} phase={i * 1.7} speed={5} alive body={OUTFITS[i % 8].body} skin={OUTFITS[i % 8].skin} outfit="modern" hairStyle={['short', 'long', 'bun'][i % 3] as any} />; })}
          </g>)}
        {/* firelit grass world */}
        {t > f0 - 0.2 && <Fire x={540} y={1352} s={fireS} t={t} glow={e3(pr(t, f0, f0 + 1.6))} />}
        {t > f0 && BAND.map((b, i) => {
          const ta = EV.bandIn + b.ta, tb = ta + b.d; const k = sp(t, ta, tb); const x = lerp(b.x0, b.x1, k);
          const dir = (b.x1 > 540 ? -1 : 1) as 1 | -1; const moving = t > ta && t < tb - 0.05; const sitK = b.role === 'elder' ? 0 : e3(pr(t, tb, tb + 1.0));
          const warming = t > tb + 0.6; const elderPoint = b.role === 'elder' && t > EV.darkWord - 0.3;
          const lookUp = t > EV.darkWord - 0.1;
          if (t < ta - 0.1) return null;
          return <Person key={i} x={x} y={b.y} s={b.s} dir={dir} t={t} phase={b.o * 1.9} speed={4.6} alive light={1}
            pose={moving ? 'walk' : elderPoint ? 'point' : 'stand'} sitK={sitK} body={b.body} outfit="fur" hairStyle={b.hair as any} skin={OUTFITS[b.o].skin}
            armsOv={!moving && warming && !elderPoint ? [[1.15 + 0.05 * Math.sin(t * 2 + i), 0.5], [0.95, 0.6]] : undefined}
            headTilt={lookUp && (b.role === 'child' || b.role === 'adult' && i === 3) ? -0.42 : 0} look={lookUp ? -0.6 : 0.6}
            mouth={b.role === 'child' && lookUp ? 'o' : undefined} />;
        })}
        {/* the dark closes in around the fire */}
        <rect x={540 - lerp(2400, 1250, dark)} y={1330 - lerp(2400, 1250, dark)} width={lerp(4800, 2500, dark)} height={lerp(4800, 2500, dark)} fill="url(#darkG)" opacity={0.9 * dark} />
        <Motes t={t} n={22} seed={3} y0={900} y1={1400} rise={26} op={e3(pr(t, f0 + 0.5, f0 + 3))} x0={300} x1={780} />
      </Layer>
      <Layer par={1.35}><Grass t={t} y={1930} seed={5} n={22} h={170} /><Motes t={t} n={10} seed={8} big y0={800} y1={1900} rise={10} /></Layer>
    </Cam>
  );
};

// ================= FARMING =================
const HUTS = [{x: 700, y: 1338, s: 0.95, k: 'round'}, {x: 880, y: 1346, s: 1.05, k: 'house'}, {x: 1050, y: 1336, s: 0.9, k: 'round'}, {x: 1210, y: 1344, s: 1.05, k: 'house'}, {x: 1370, y: 1334, s: 0.9, k: 'round'}];
export const Farm: React.FC<SP> = ({from}) => {
  const t = useT(from); const lt = t - M.farm;
  const keys = [{t: -1, x: -150, y: 70, z: 1.34}, {t: 3.2, x: -40, y: 30, z: 1.16}, {t: 5.4, x: 130, y: 0, z: 1.03}];
  const seedAt = EV.seed, sproutAt = EV.sprout;
  const rows = 6; const cols = 15;
  const farmer = {x: 330, y: 1415};
  const moonT = pr(t, M.farm - 0.5, M.city);
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}><NightSky t={t} angle={lt * 2.6} moon={{x: lerp(140, 900, moonT), y: 420 - Math.sin(moonT * Math.PI) * 130, r: 60}} hg={0.1 + 0.25 * sp(t, EV.villages, EV.villages + 1.4)} seed={17} band /></Layer>
      <Layer par={0.3}><Ridge seed={21} base={1255} amp={210} color="#0a1946" x1={W + 900} /></Layer>
      <Layer par={0.5}>
        {/* the far horizon starts to hold lights */}
        {HUTS.map((h, i) => <Hut key={i} x={h.x + 400} y={1292} s={h.s * 0.5} kind={h.k} t={t} u={pr(t, EV.villages + 0.6 + i * 0.2, EV.villages + 1.5 + i * 0.2)} />)}
      </Layer>
      <Layer par={0.8}><Ridge seed={7} base={1338} amp={55} color="#0c1f58" x1={W + 900} /><Fog t={t} y={1340} op={0.3} seed={4} /></Layer>
      <Layer par={1}>
        <Ground />
        <rect x={-400} y={GY + 18} width={W + 1400} height={700} fill="#0a1a46" />
        {Array.from({length: rows}).map((_, i) => <path key={i} d={`M -300 ${GY + 74 + i * 64} L ${W + 900} ${GY + 74 + i * 64}`} stroke="#1c3a86" strokeWidth={5 + i * 1.6} opacity={0.8} />)}
        {Array.from({length: rows}).map((_, r) => Array.from({length: cols}).map((_, c) => {
          const x = -150 + c * 92 + r * 18; const y = GY + 70 + r * 64; const dist = Math.hypot(x - 540, (y - 1425) * 2) / 900;
          const g = e3(pr(t, sproutAt + 0.25 + dist * 1.6, sproutAt + 1.3 + dist * 1.6)); const h = (24 + r * 8) * g;
          return h > 1 ? <g key={`${r}-${c}`}><line x1={x} y1={y} x2={x} y2={y - h} stroke="#c8e07a" strokeWidth={3 + r * 0.5} strokeLinecap="round" /><circle cx={x} cy={y - h} r={4 + r * 0.8} fill="#ffe08a" /><circle cx={x} cy={y - h} r={13 + r * 2} fill="#ffd27a" opacity={0.16} /></g> : null;
        }))}
        {/* hero sprout */}
        {(() => { const g = e3(pr(t, seedAt + 0.9, sproutAt + 0.9)); const h = 8 + 62 * g; if (t < seedAt + 0.8) return null;
          return <g><Glow x={540} y={1415 - h} r={46 + 60 * g} o={0.9 * Math.min(1, g * 3)} k="glowW" /><path d={`M 540 1428 Q ${540 + 6 * Math.sin(t * 3)} ${1428 - h * 0.55} 540 ${1428 - h}`} stroke="#d4eb8c" strokeWidth={6} fill="none" strokeLinecap="round" />
            {g > 0.4 && <ellipse cx={528} cy={1428 - h * 0.7} rx={13} ry={6} fill="#c8e07a" transform={`rotate(-30 528 ${1428 - h * 0.7})`} />}{g > 0.55 && <ellipse cx={553} cy={1428 - h * 0.5} rx={13} ry={6} fill="#c8e07a" transform={`rotate(30 553 ${1428 - h * 0.5})`} />}</g>; })()}
        {Array.from({length: 7}).map((_, i) => { const t0 = seedAt - 0.7 + i * 0.16; const u = (t - t0) / 0.75; if (u < 0 || u > 1) return null;
          return <circle key={i} cx={lerp(405, 520 + (i - 3) * 14, u)} cy={lerp(1325, 1430, u) - Math.sin(u * Math.PI) * 80} r={4.5} fill="#ffe08a" />; })}
        {HUTS.map((h, i) => <Hut key={i} x={h.x} y={h.y} s={h.s} kind={h.k} t={t} u={pr(t, EV.villages + i * 0.2, EV.villages + 0.95 + i * 0.2)} />)}
        {[560, 780, 980, 1170].map((x, i) => <Lamp key={i} x={x} y={GY + 14} h={150} t={t} kind="torch" flick on={sp(t, EV.villages + i * 0.25, EV.villages + 0.8 + i * 0.25)} />)}
        <Person x={farmer.x} y={farmer.y} s={1.32} dir={1} pose={t < seedAt + 0.6 ? 'sow' : 'stand'} t={t} speed={5} alive light={1} body="#b0803d" outfit="tunic" hairStyle="hat" skin="#c68a5e"
          mouth={t > sproutAt ? 'smile' : 'flat'} look={t > seedAt + 0.6 ? 0.8 : 0.3} headTilt={t > seedAt + 0.6 ? 0.2 : 0}
          armsOv={t >= seedAt + 0.6 ? (t > sproutAt + 0.3 ? [[2.5, 0.2], [0.2, 0.3]] : [[0.5, 0.6], [0.4, 0.5]]) : undefined} />
        <Person x={lerp(-60, 245, e3(pr(t, M.farm - 0.8, M.farm + 1.8)))} y={1445} s={0.85} dir={1} pose={t < M.farm + 1.8 ? 'walk' : t > sproutAt + 0.4 && t < sproutAt + 2.0 ? 'cheer' : 'stand'} t={t} speed={5} phase={2} alive light={1} body="#4b6cb4" outfit="tunic" hairStyle="bun" skin="#e8b88c" mouth={t > sproutAt ? 'open' : undefined} look={0.8} />
        <Motes t={t} n={16} seed={6} y0={1000} y1={1450} rise={14} op={0.8} />
      </Layer>
      <Layer par={1.3}><Grass t={t} y={1940} seed={9} n={20} h={150} /></Layer>
    </Cam>
  );
};
