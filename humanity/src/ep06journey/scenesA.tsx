// Hook + chapters 1-4.
import React from 'react';
import {Glow, Fire, Ridge} from '../World';
import {Person, OUTFITS} from '../Person2';
import {beat, W, C} from './timeline';
import {Label, WorldMap, Route, Pin, makeProj, Waves, Bird, Cloud, Island, Raft, Canoe, Canine, Cow, Sheep, WheatStalk, Pillar, Mechanism, Dish, Terminal, Cabinet, Phone, Hand, TimelineBar, BigNum, House, Acacia, Gear, clamp, lerp, ease, easeOut, pr} from './art';
import {PLACES} from './geo';

export type P = {t: number};
const A = (id: string) => beat(id).a;
const Bn = (id: string) => beat(id).b;
const loc = (t: number, id: string) => t - A(id);
const Ground: React.FC<{y?: number; col?: string}> = ({y = 1180, col = '#060c22'}) => <rect x={-700} y={y} width={2500} height={1200} fill={col} />;
const Grass: React.FC<{y: number; t: number; n?: number}> = ({y, t, n = 40}) => <g>{Array.from({length: n}).map((_, i) => { const x = -40 + i * (1160 / n), h = 30 + (i * 37) % 40; return <path key={i} d={`M ${x} ${y} q ${4 + Math.sin(t * 1.5 + i) * 6} ${-h / 2} ${2 + Math.sin(t * 1.5 + i) * 10} ${-h}`} stroke="#0a1640" strokeWidth={6} fill="none" />; })}</g>;

// ===================== HOOK =====================
export const H1: React.FC<P> = ({t}) => {
  const sw = W('h1', 'computer'); const k2 = ease(pr(t, sw - 0.35, sw + 0.25));
  return <g>
    <g opacity={1 - k2}><Ground y={1120} /><Glow x={540} y={1000} r={620} o={0.45} />
      {[{x: 250, a: 'fox'}, {x: 540, a: 'boar'}, {x: 830, a: 'vulture'}].map((q, i) => <Pillar key={i} x={q.x} y={1120 + (i % 2) * 20} s={1.15 - (i % 2) * 0.15} animal={q.a} k={ease(pr(t, 0.4 + i * 0.35, 1.2 + i * 0.35))} />)}
      <Fire x={540} y={1150} s={0.9} t={t} /><Label y={330} size={60} k={easeOut(pr(t, 0.3, 0.9))}>BUILT BY HUNTER-GATHERERS</Label></g>
    {k2 > 0 && <g opacity={k2}><Mechanism x={540} y={760} s={1.05} t={t} /><Label y={300} size={64} k={k2}>~2,000 YEARS OLD</Label></g>}
  </g>;
};
export const H2: React.FC<P> = ({t}) => {
  const sw = W('h2', 'mold'); const k2 = ease(pr(t, sw - 0.35, sw + 0.25)); const dark = ease(pr(t, W('h2', 'plague') - 0.1, W('h2', 'Europe') + 0.4));
  return <g>
    <g opacity={1 - k2}><Ground y={1150} />{[0, 1, 2, 3, 4, 5].map((i) => <House key={i} x={110 + i * 175} y={1150 - (i % 2) * 10} w={140 + (i % 3) * 20} h={150 + (i % 2) * 50} t={t} seed={i} lit={i % 2 === 0 ? 1 - clamp(dark * 1.4 - i * 0.12) : 1 - clamp(dark * 1.1 - i * 0.08) * 0.5} />)}
      <Label y={330} size={60} k={easeOut(pr(t, A('h2') + 0.3, A('h2') + 0.9))}>UP TO HALF OF EUROPE</Label></g>
    {k2 > 0 && <g opacity={k2}><Dish x={540} y={780} r={330} t={t} mold={ease(pr(t, sw, sw + 1.2))} kill={ease(pr(t, sw + 0.6, sw + 2.2))} /><Label y={300} size={64} k={k2}>A MOLD THAT SAVED MILLIONS</Label></g>}
  </g>;
};
export const H3: React.FC<P> = ({t}) => {
  const cr = W('h3', 'crashed'); const lo = pr(t, A('h3') + 0.4, cr); const glitch = pr(t, cr, cr + 1.2);
  const txt = lo < 0.4 ? 'L' : 'LO';
  return <g><Ground y={1180} col="#050a20" />
    <Cabinet x={220} y={1180} s={1} t={t} on={1 - glitch} /><Cabinet x={860} y={1180} s={1} t={t} on={1 - glitch} />
    <path d="M 310 900 Q 540 760 770 900" fill="none" stroke={C.goldHot} strokeWidth={5} strokeDasharray="14 12" opacity={1 - glitch * 0.7} />
    <Terminal x={540} y={720} s={1.1} t={t} text={glitch > 0 ? 'LO' : txt} static_={glitch > 0 && glitch < 1 ? 1 - glitch * 0.5 : 0} />
    <Label y={330} size={64} k={easeOut(glitch * 2)} fill={C.white}>SYSTEM CRASHED</Label>
  </g>;
};
const ICONS = ['WALK', 'DOG', 'TEMPLE', 'OCEAN', 'GEARS', 'ZERO', 'PLAGUE', 'SHIP', 'MOLD', 'BREAD', 'MOON', 'LO'];
const Icon: React.FC<{i: number; t: number}> = ({i, t}) => {
  switch (i) {
    case 0: return <g><Person x={-20} y={50} s={0.42} dir={1} pose="walk" t={t} phase={0} ground={60} body="#7a4a2a" outfit="fur" hairStyle="long" skin="#a8704a" /><Person x={30} y={50} s={0.36} dir={1} pose="walk" t={t} phase={1.5} ground={60} body="#5a3a24" outfit="fur" hairStyle="short" skin="#8d5a3c" /></g>;
    case 1: return <Canine x={0} y={46} s={0.6} t={t} pose="trot" col="#8a6a4a" />;
    case 2: return <Pillar x={0} y={70} s={0.32} animal="fox" />;
    case 3: return <Canoe x={0} y={40} s={0.28} t={t} />;
    case 4: return <Gear x={0} y={0} r={60} teeth={18} rot={t * 40} />;
    case 5: return <text x={0} y={42} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={130} fill={C.goldHot}>0</text>;
    case 6: return <House x={0} y={60} w={90} h={90} lit={0.15} t={t} />;
    case 7: return <g transform="translate(0 30) scale(0.3)"><path d="M -190 -40 L 200 -40 L 170 30 L -160 30 Z" fill="#3a2414" stroke={C.gold} strokeWidth={8} /><path d="M -80 -340 L 80 -340 L 80 -60 L -80 -60 Z" fill="#e8dcb8" /></g>;
    case 8: return <Dish x={0} y={0} r={62} t={t} mold={1} kill={1} />;
    case 9: return <g>{[-30, 0, 30].map((x, j) => <WheatStalk key={j} x={x} y={60} h={110} t={t} ph={j} />)}</g>;
    case 10: return <g><circle r={56} fill="#d9d2bd" /><circle cx={-16} cy={-12} r={12} fill="#b9b19b" /><circle cx={18} cy={16} r={9} fill="#b9b19b" /></g>;
    default: return <text x={0} y={30} textAnchor="middle" fontFamily="Courier New, monospace" fontWeight={900} fontSize={90} fill="#ffd27a">LO</text>;
  }
};
export const H4: React.FC<P> = ({t}) => {
  const a = A('h4'), b = Bn('h4');
  return <g><Label y={250} size={66} k={easeOut(pr(t, a + 0.2, a + 0.9))}>12 MOMENTS</Label><Label y={325} size={40} k={easeOut(pr(t, a + 0.5, a + 1.2))} fill={C.gold}>THAT MADE HUMANITY</Label>
    {ICONS.map((_, i) => { const col = i % 3, row = Math.floor(i / 3); const x = 240 + col * 300, y = 470 + row * 215; const k = easeOut(pr(t, a + 0.4 + i * ((b - a - 2) / 12), a + 0.9 + i * ((b - a - 2) / 12)));
      return <g key={i} opacity={k} transform={`translate(${x} ${y + (1 - k) * 30})`}><rect x={-125} y={-95} width={250} height={190} rx={24} fill="#0b1a4c" stroke={C.gold} strokeWidth={3} /><Glow x={0} y={0} r={150} o={0.2} /><Icon i={i} t={t} /><text x={-108} y={-62} fontFamily="Inter, sans-serif" fontWeight={900} fontSize={26} fill={C.gold}>{String(i + 1).padStart(2, '0')}</text></g>; })}
  </g>;
};
export const H5: React.FC<P> = ({t}) => {
  const a = A('h5'); const k = easeOut(pr(t, a, a + 1.2)); const fin = easeOut(pr(t, W('h5', 'Twelve') - 0.2, W('h5', 'Twelve') + 0.6));
  return <g><Glow x={540} y={760} r={700} o={0.25} />
    <g opacity={1 - fin * 0.85}><Phone x={540} y={760} s={0.95} glow={k}><EarthMini t={t} /><text x={0} y={190} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={34} letterSpacing={6} fill={C.goldHot}>HUMANITY</text></Phone></g>
    <Label y={300} size={60} k={fin}>12 MOMENTS · 1 SPECIES</Label><BigNum y={860} k={fin} size={150}>LET'S BEGIN</BigNum>
  </g>;
};
const EarthMini: React.FC<{t: number}> = ({t}) => <g><circle cx={0} cy={-40} r={110} fill="#1c4aa8" stroke={C.goldHot} strokeWidth={4} /><path d={`M ${-60 + Math.sin(t * 0.3) * 10} -90 q 50 -30 90 10 q -10 60 -60 50 q -40 -10 -30 -60 Z`} fill="#2f6a4a" /><path d="M 20 0 q 40 -10 60 20 q -20 40 -50 20 Z" fill="#2f6a4a" /></g>;

// ===================== 1. THE LONG WALK =====================
const pAfrica = makeProj(25, 2, 9.5, 540, 760);
export const C1a: React.FC<P> = ({t}) => {
  const a = A('c1a'), lt = t - a; const m = easeOut(pr(lt, 0, 1.6));
  return <g><g opacity={m}><WorldMap p={pAfrica} hi={['africa']} hiK={easeOut(pr(t, W('c1a', 'Africa') - 0.2, W('c1a', 'Africa') + 0.8))} /></g>
    <g opacity={easeOut(pr(t, W('c1a', 'tens') - 0.3, W('c1a', 'tens') + 0.6))}><Ground y={1210} /><Acacia x={160} y={1210} s={1.1} /><Acacia x={930} y={1215} s={0.8} />
      {[0, 1, 2, 3].map((i) => <Person key={i} x={330 + i * 95 + lt * 22} y={1214 + (i % 2) * 6} s={0.62} dir={1} pose="walk" t={t} phase={i} alive light={1} body={OUTFITS[i].body} skin="#8d5a3c" hair="#14142b" outfit="fur" hairStyle={i % 2 ? 'long' : 'short'} />)}</g>
    <Label y={300} size={56} k={easeOut(pr(t, W('c1a', 'tens') - 0.2, W('c1a', 'tens') + 0.5))}>OUR SPECIES' FIRST HOME</Label></g>;
};
const pOld = makeProj(85, 10, 4.6, 520, 720);
const OUT = [PLACES.eAfrica, PLACES.arabia, PLACES.india, PLACES.seAsia, PLACES.sunda, PLACES.sahul] as [number, number][];
export const C1b: React.FC<P> = ({t}) => {
  const a = A('c1b'), b = Bn('c1b'); const k = ease(pr(t, W('c1b', 'Asia') - 0.6, b - 0.3)) * 0.8;
  return <g><WorldMap p={pOld} hi={['africa', 'eurasia']} hiK={0.4} /><Route pts={OUT.slice(0, 5)} p={pOld} k={k} /><Pin x={pOld(...PLACES.eAfrica)[0]} y={pOld(...PLACES.eAfrica)[1]} t={t} k={easeOut(pr(t, a, a + 0.6))} />
    <Label y={300} size={52} k={easeOut(pr(t, W('c1b', 'Asia') - 0.2, W('c1b', 'Asia') + 0.5))}>ONE GENERATION AT A TIME</Label></g>;
};
const pSahul = makeProj(122, -8, 9, 540, 760);
export const C1c: React.FC<P> = ({t}) => {
  const a = A('c1c'); const k = ease(pr(t, a, W('c1c', 'Australia') + 0.3)); const au = easeOut(pr(t, W('c1c', 'Australia') - 0.2, W('c1c', 'Australia') + 0.8));
  return <g><WorldMap p={pSahul} hi={['australia', 'newguinea']} hiK={au} /><Route pts={[PLACES.seAsia, PLACES.sunda, [125, -10], PLACES.sahul]} p={pSahul} k={k} arc={0.12} />
    <BigNum y={520} k={easeOut(pr(t, W('c1c', '50,000') - 0.2, W('c1c', '50,000') + 0.5))} size={130}>50,000+</BigNum><Label y={600} size={44} k={easeOut(pr(t, W('c1c', '50,000'), W('c1c', '50,000') + 0.7))} fill={C.white}>YEARS AGO, AT LEAST</Label></g>;
};
export const C1d: React.FC<P> = ({t}) => {
  const a = A('c1d'), lt = t - a;
  return <g><Glow x={540} y={1000} r={700} o={0.18} /><Raft x={540 + Math.sin(lt * 0.2) * 40} y={1000} s={1.25} t={t} /><Waves y={1030} t={t} n={5} />
    {[0, 1].map((i) => <Label key={i} y={330 + i * 90} size={60} k={easeOut(pr(t, W('c1d', i ? 'compass' : 'maps') - 0.2, W('c1d', i ? 'compass' : 'maps') + 0.4))} fill={i ? C.gold : C.goldHot}>{i ? 'NO COMPASS' : 'NO MAPS'}</Label>)}
    <Label y={520} size={44} k={easeOut(pr(t, W('c1d', 'open') - 0.2, W('c1d', 'open') + 0.5)) * (1 - easeOut(pr(t, W('c1d', 'maps') - 0.4, W('c1d', 'maps'))))} fill={C.white}>OPEN SEA, EVEN WITH ICE-AGE SEA LEVELS</Label></g>;
};
export const C1i: React.FC<P> = ({t}) => {
  const a = A('c1i'), b = Bn('c1i'); const push = ease(pr(t, W('c1i', 'pushed') - 0.4, b));
  return <g><Waves y={1060} t={t} n={4} gap={50} /><rect x={-700} y={1110} width={2500} height={800} fill="#1a2a50" /><path d="M -700 1110 Q 300 1080 1800 1120" fill="none" stroke={C.goldHot} strokeWidth={3} opacity={0.35} />
    <Fire x={160} y={1180} s={0.8} t={t} /><Glow x={160} y={1150} r={360} o={0.4} />
    <Person x={460} y={1210} s={1.05} dir={1} pose="stand" back t={t} alive light={-1} body="#6a3a24" skin="#8d5a3c" outfit="fur" hairStyle="long" />
    <Raft x={lerp(640, 1000, push)} y={lerp(1090, 1040, push)} s={lerp(0.8, 0.45, push)} t={t} people={2} />
    <Label y={320} size={52} k={easeOut(pr(t, W('c1i', 'sky') - 0.3, W('c1i', 'sky') + 0.6))}>WATER, ALL THE WAY TO THE SKY</Label></g>;
};
export const C1e: React.FC<P> = ({t}) => {
  const a = A('c1e'), b = Bn('c1e'); const eyes = easeOut(pr(t, W('c1e', 'friend') - 0.6, W('c1e', 'friend') + 0.4)); const dawn = easeOut(pr(t, a, a + 3));
  return <g><Glow x={540} y={1060} r={900} o={0.35 * dawn} /><Waves y={1060} t={t} n={4} op={1 - eyes * 0.7} /><Raft x={540 + (t - a) * 18} y={1040} s={0.35} t={t} />
    <g opacity={eyes}><rect x={-700} y={0} width={2500} height={2000} fill="#02050f" opacity={0.75} /><Glow x={470} y={760} r={70} k="glowW" o={0.9} /><Glow x={610} y={760} r={70} k="glowW" o={0.9} /><ellipse cx={470} cy={760} rx={16} ry={10} fill={C.goldHot} /><ellipse cx={610} cy={760} rx={16} ry={10} fill={C.goldHot} /></g>
    <Label y={320} size={52} k={easeOut(pr(t, W('c1e', 'horizons') - 0.3, W('c1e', 'horizons') + 0.6)) * (1 - eyes)}>BEFORE FARMING. BEFORE WRITING.</Label></g>;
};

// ===================== 2. THE FIRST FRIEND =====================
export const C2a: React.FC<P> = ({t}) => {
  const a = A('c2a'); const lt = t - a; const near = easeOut(pr(t, W('c2a', 'yet') - 0.3, Bn('c2a')));
  return <g><circle cx={1000} cy={470} r={80} fill="#fff1c9" /><Glow x={1000} y={470} r={320} k="glowW" o={0.4} />
    <Ridge x0={-700} x1={1800} seed={7} base={1020} amp={140} color="#0a1946" /><Ground y={1150} />
    <Canine x={330} y={1010} s={1.4} t={t} pose="howl" col="#2a3a6a" /><Canine x={590} y={1040} s={1.0} t={t} pose="stand" col="#24345e" dir={-1} /><Canine x={760} y={1060} s={0.9} t={t} pose="sit" col="#24345e" />
    <g opacity={near}><Fire x={900} y={1170} s={0.7} t={t} /><Person x={970} y={1172} s={0.8} dir={-1} pose="sit" t={t} alive light={1} body="#7a4a2a" skin="#a8704a" outfit="fur" hairStyle="short" /></g>
    {['WOLVES.', 'WILD.', 'DANGEROUS.'].map((s, i) => <Label key={i} y={260 + i * 70} size={50} k={easeOut(pr(t, a + 0.2 + i * 0.7, a + 0.8 + i * 0.7)) * (1 - near)} fill={i === 2 ? C.gold : C.goldHot}>{s}</Label>)}</g>;
};
export const C2b: React.FC<P> = ({t}) => {
  const a = A('c2b'), lt = t - a; const dig = easeOut(pr(t, W('c2b', 'bones') - 0.3, W('c2b', 'bones') + 0.8)); const walk = easeOut(pr(t, W('c2b', 'dogs') - 0.6, W('c2b', 'dogs') + 0.4));
  return <g><Ground y={1060} col="#0a1238" />{[0, 1, 2].map((i) => <rect key={i} x={-700} y={1060 + i * 90} width={2500} height={4} fill="#1d3a8a" opacity={0.6} />)}
    <g opacity={dig * (1 - walk)}><Glow x={540} y={1160} r={300} o={0.5} /><path d="M 420 1170 q 60 -30 120 0 q 60 30 120 0" stroke={C.goldHot} strokeWidth={10} fill="none" strokeLinecap="round" /><circle cx={420} cy={1170} r={16} fill={C.goldHot} /><circle cx={660} cy={1170} r={16} fill={C.goldHot} /></g>
    <g opacity={walk}><Person x={200 + lt * 40} y={1060} s={1.05} dir={1} pose="walk" t={t} alive light={1} body="#7a4a2a" skin="#a8704a" outfit="fur" hairStyle="long" /><Canine x={330 + lt * 40} y={1062} s={0.8} t={t} pose="trot" col="#8a6a4a" /></g>
    <BigNum y={520} k={easeOut(pr(t, W('c2b', '15,000') - 0.2, W('c2b', '15,000') + 0.5))} size={140}>15,000+</BigNum><Label y={600} size={42} k={easeOut(pr(t, W('c2b', '15,000'), W('c2b', '15,000') + 0.6))} fill={C.white}>YEARS: DOGS ALREADY LIVED WITH US</Label></g>;
};
export const C2i: React.FC<P> = ({t}) => {
  const a = A('c2i'), b = Bn('c2i'); const eyes = easeOut(pr(t, W('c2i', 'eyes') - 0.3, W('c2i', 'eyes') + 0.5)); const step = easeOut(pr(t, W('c2i', 'Waiting') - 0.2, b));
  return <g><Ground y={1150} /><Glow x={480} y={1080} r={520} o={0.55} /><Fire x={480} y={1150} s={1.1} t={t} />
    {[0, 1, 2].map((i) => <Person key={i} x={300 + i * 120} y={1152} s={0.95} dir={i === 2 ? -1 : 1} pose="sit" t={t} phase={i} alive light={1} body={OUTFITS[i + 1].body} skin={OUTFITS[i + 1].skin} hair={OUTFITS[i + 1].hair} outfit="fur" hairStyle={i === 1 ? 'bun' : 'short'} look={0.6} mouth={step > 0.5 ? 'o' : undefined} />)}
    <g opacity={eyes}><Canine x={lerp(960, 820, step)} y={1150} s={0.95} dir={-1} t={t} pose={step > 0.05 && step < 0.95 ? 'trot' : 'stand'} col="#1a2448" eyes={1} /></g></g>;
};
export const C2c: React.FC<P> = ({t}) => {
  const a = A('c2c'); const items = [{w: 'cows', C: Cow}, {w: 'sheep', C: Sheep}];
  return <g><TimelineBar y={980} k={easeOut(pr(t, a, a + 1.2))} items={[{p: 0.08, label: 'DOG', sub: 'FIRST', hot: true, k: easeOut(pr(t, W('c2c', 'only') - 0.3, W('c2c', 'only') + 0.4))}, {p: 0.5, label: 'FARMING', sub: 'LATER', k: easeOut(pr(t, W('c2c', 'wheat') - 0.3, W('c2c', 'wheat') + 0.4))}]} />
    <Canine x={180} y={820} s={0.9} t={t} pose="sit" col="#8a6a4a" />
    {items.map((it, i) => { const k = easeOut(pr(t, W('c2c', it.w) - 0.2, W('c2c', it.w) + 0.4)); return <it.C key={i} x={560 + i * 220} y={840} s={0.9} op={k * 0.75} />; })}
    {[0, 1, 2, 3].map((j) => <WheatStalk key={j} x={900 + j * 26} y={860} h={130} t={t} k={easeOut(pr(t, W('c2c', 'wheat') - 0.2, W('c2c', 'wheat') + 0.6))} ph={j} />)}
    <Label y={330} size={52} k={easeOut(pr(t, W('c2c', 'only') - 0.2, W('c2c', 'only') + 0.5))}>THE ONLY ANIMAL TAMED BEFORE FARMING</Label></g>;
};
export const C2d: React.FC<P> = ({t}) => {
  const g = W('c2d', 'guarded'), s = W('c2d', 'today'); const k1 = easeOut(pr(t, g - 0.3, g + 0.3)), k2 = easeOut(pr(t, s - 0.3, s + 0.4)); const lt = t - A('c2d');
  return <g>
    <g opacity={1 - k1}><Ground y={1150} /><Person x={140 + lt * 70} y={1150} s={1} dir={1} pose="walk" t={t} alive light={1} body="#7a4a2a" skin="#a8704a" outfit="fur" hairStyle="short" /><Canine x={300 + lt * 70} y={1152} s={0.85} t={t} pose="trot" col="#8a6a4a" /></g>
    <g opacity={k1 * (1 - k2)}><Ground y={1150} /><Fire x={600} y={1150} s={0.9} t={t} /><Glow x={600} y={1090} r={420} o={0.45} /><Person x={720} y={1152} s={0.95} dir={-1} pose="sit" t={t} alive light={1} body="#6a3a24" skin="#8d5a3c" outfit="fur" hairStyle="long" /><Canine x={400} y={1150} s={0.95} t={t} pose="sit" col="#8a6a4a" /></g>
    <g opacity={k2}><rect x={140} y={360} width={800} height={760} rx={30} fill="#0b1a4c" stroke={C.gold} strokeWidth={4} /><Glow x={540} y={700} r={500} o={0.3} /><rect x={240} y={880} width={600} height={120} rx={20} fill="#2a3f8a" /><rect x={220} y={820} width={60} height={200} rx={10} fill="#1d2f6a" /><Canine x={700} y={880} s={0.8} t={t} pose="sleep" col="#8a6a4a" /><rect x={300} y={430} width={220} height={260} rx={10} fill="#16307c" stroke={C.gold} strokeWidth={3} /><circle cx={410} cy={520} r={40} fill="#fff1c9" /></g>
  </g>;
};
export const C2e: React.FC<P> = ({t}) => {
  const a = A('c2e'); const g = easeOut(pr(t, W('c2e', 'shocked') - 0.3, W('c2e', 'shocked') + 1));
  return <g><Ridge x0={-700} x1={1800} seed={22} base={1060} amp={220} color="#0a1946" /><Ground y={1150} /><Glow x={540} y={980} r={500 * g + 40} o={0.6 * g} />
    {[0, 1, 2].map((i) => <rect key={i} x={480 + i * 40} y={960 - i * 6} width={14} height={70 + i * 10} fill={C.goldHot} opacity={g * 0.8} />)}
    <Label y={320} size={60} k={easeOut(pr(t, W('c2e', 'upside') - 0.2, W('c2e', 'upside') + 0.5))}>STORY OF CIVILIZATION: UPSIDE DOWN</Label></g>;
};

// ===================== 3. THE TEMPLE BEFORE CITIES =====================
const animals = ['fox', 'snake', 'boar', 'vulture'];
export const C3a: React.FC<P> = ({t}) => {
  const a = A('c3a'); const pl = easeOut(pr(t, W('c3a', 'pillars') - 0.3, W('c3a', 'pillars') + 0.8));
  return <g><Ridge x0={-700} x1={1800} seed={22} base={1060} amp={140} color="#0a1946" /><Ground y={1140} /><ellipse cx={540} cy={1160} rx={520} ry={90} fill="#0e1a48" stroke="#2f55b5" strokeWidth={3} />
    {animals.map((an, i) => { const k = easeOut(pr(t, W('c3a', an === 'fox' ? 'foxes' : an === 'snake' ? 'snakes' : an === 'boar' ? 'boars' : 'vultures') - 0.2, W('c3a', an === 'fox' ? 'foxes' : an === 'snake' ? 'snakes' : an === 'boar' ? 'boars' : 'vultures') + 0.4));
      return <Pillar key={i} x={170 + i * 245} y={1150 + (i % 2) * 24} s={(0.95 - (i % 2) * 0.12) * pl} animal={an} k={k} lit={0.6} />; })}
    <Glow x={540} y={980} r={600} o={0.3} /><Label y={300} size={56} k={easeOut(pr(t, a + 0.3, a + 1))}>GÖBEKLI TEPE · TURKEY</Label></g>;
};
export const C3b: React.FC<P> = ({t}) => {
  const a = A('c3b'), k = easeOut(pr(t, a, a + 1.4));
  return <g><BigNum y={500} k={easeOut(pr(t, W('c3b', '11,500') - 0.2, W('c3b', '11,500') + 0.5))} size={150}>11,500</BigNum><Label y={580} size={44} k={easeOut(pr(t, W('c3b', '11,500'), W('c3b', '11,500') + 0.6))} fill={C.white}>YEARS OLD (ABOUT)</Label>
    <TimelineBar y={950} k={k} items={[{p: 0.02, label: 'GÖBEKLI TEPE', hot: true, k}, {p: 0.56, label: 'WRITING', k: easeOut(pr(t, W('c3b', 'writing') - 0.2, W('c3b', 'writing') + 0.4))}, {p: 0.58, label: 'STONEHENGE', sub: '~6,000 YRS LATER', k: easeOut(pr(t, W('c3b', 'Stonehenge') - 0.2, W('c3b', 'Stonehenge') + 0.4))}, {p: 1, label: 'TODAY', k}]} /></g>;
};
export const C3c: React.FC<P> = ({t}) => {
  const lt = t - A('c3c');
  return <g><Ground y={1150} /><Pillar x={820} y={1150} s={1} animal="fox" k={1} /><Fire x={300} y={1150} s={0.8} t={t} />
    {[0, 1, 2].map((i) => <Person key={i} x={120 + i * 110 + Math.min(lt, 6) * 30} y={1152} s={0.95} dir={1} pose="walk" t={t} phase={i} alive light={1} body={OUTFITS[i + 3].body} skin={OUTFITS[i + 3].skin} hair={OUTFITS[i + 3].hair} outfit="fur" hairStyle={i % 2 ? 'long' : 'short'} />)}
    <Canine x={500 + Math.min(lt, 6) * 30} y={1150} s={0.7} t={t} pose="trot" col="#8a6a4a" />
    <Label y={320} size={56} k={easeOut(pr(t, W('c3c', 'hunting') - 0.2, W('c3c', 'hunting') + 0.5))}>HUNTERS AND GATHERERS</Label></g>;
};
export const C3i: React.FC<P> = ({t}) => {
  const lt = t - A('c3i'); const pull = ease(clamp(lt / 10)); const tug = Math.max(0, Math.sin(t * 2.4)) * 0.12;
  const bx = 600 - pull * 90;
  return <g><Ground y={1150} /><Glow x={760} y={1060} r={460} o={0.3} />
    {[0, 1, 2].map((i) => <rect key={i} x={bx + 30 + i * 110} y={1122} width={26} height={26} rx={13} fill="#5a3a20" />)}
    <rect x={bx} y={1040} width={380} height={86} rx={8} fill="#7a6a52" stroke="#3a2e1e" strokeWidth={3} /><path d={`M ${bx} 1040 L ${bx + 380} 1040`} stroke={C.gold} strokeWidth={4} opacity={0.6} />
    <line x1={bx} y1={1080} x2={120} y2={1070} stroke="#c9a24a" strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => <Person key={i} x={500 - i * 105 - pull * 60} y={1152} s={0.92} dir={1} pose="stand" t={t} phase={i} alive light={1} leanOv={-0.22 - tug} armsOv={[[1.55, 0.15], [1.45, 0.15]]} body={OUTFITS[i].body} skin={OUTFITS[i].skin} hair={OUTFITS[i].hair} outfit="fur" hairStyle="short" />)}
    {['NO METAL TOOLS', 'NO WHEELS', 'NO DRAFT ANIMALS'].map((s, i) => <Label key={i} y={260 + i * 70} size={48} k={easeOut(pr(t, W('c3i', ['metal', 'wheels', 'draft'][i]) - 0.2, W('c3i', ['metal', 'wheels', 'draft'][i]) + 0.4))} fill={i === 2 ? C.gold : C.goldHot}>{s}</Label>)}</g>;
};
export const C3d: React.FC<P> = ({t}) => {
  const flip = easeOut(pr(t, W('c3d', 'other') - 0.4, W('c3d', 'other') + 0.6)); const kA = easeOut(pr(t, W('c3d', 'farming') - 0.2, W('c3d', 'temples') + 0.4));
  const row = (labels: string[], y: number, k: number) => <g>{labels.map((s, i) => <g key={i} opacity={clamp(k * 3 - i)}><rect x={60 + i * 330} y={y - 60} width={290} height={100} rx={20} fill="#0b1a4c" stroke={C.gold} strokeWidth={3} /><text x={205 + i * 330} y={y + 4} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={34} fill={C.goldHot}>{s}</text>{i < 2 && <path d={`M ${355 + i * 330} ${y - 10} l 30 0 l -10 -12 m 10 12 l -10 12`} stroke={C.goldHot} strokeWidth={5} fill="none" />}</g>)}</g>;
  return <g><Label y={330} size={48} k={kA} fill={C.white}>THE OLD STORY</Label>{row(['FARMING', 'VILLAGES', 'TEMPLES'], 520, kA)}
    <g opacity={flip}><Label y={760} size={48} k={flip} fill={C.white}>HERE, MAYBE</Label>{row(['GATHERING', 'BUILDING', 'FARMING?'], 950, flip)}</g></g>;
};
export const C3e: React.FC<P> = ({t}) => {
  const a = A('c3e'); const cut = easeOut(pr(t, W('c3e', 'underground') - 0.6, W('c3e', 'underground') + 0.4));
  return <g><Ground y={880} col="#0a1238" /><path d="M -700 880 Q 540 700 1780 880 Z" fill="#0e1a48" />
    <g opacity={0.3 + 0.7 * cut}>{[0, 1, 2, 3, 4, 5, 6].map((i) => <Pillar key={i} x={80 + i * 150} y={1240 + (i % 3) * 40} s={0.55} lit={0.15} />)}</g>
    <rect x={430} y={820} width={220} height={150} fill="#1a2a6a" stroke={C.goldHot} strokeWidth={3} /><Pillar x={540} y={960} s={0.35} animal="fox" k={1} /><Glow x={540} y={900} r={260} o={0.5} />
    <Label y={320} size={56} k={easeOut(pr(t, W('c3e', 'small') - 0.2, W('c3e', 'small') + 0.5))}>MOSTLY STILL BURIED</Label><Label y={400} size={44} k={easeOut(pr(t, W('c3e', 'Waiting') - 0.2, W('c3e', 'Waiting') + 0.6))} fill={C.gold}>WAITING</Label></g>;
};

// ===================== 4. THE OCEAN WANDERERS =====================
const pPac = makeProj(-170, -5, 5.2, 540, 760);
export const C4a: React.FC<P> = ({t}) => {
  const a = A('c4a'); const sea = easeOut(pr(t, W('c4a', 'Pacific') - 0.3, W('c4a', 'Pacific') + 0.8));
  return <g><rect x={-700} y={300} width={2500} height={900} fill={C.sea} opacity={0.5 * sea} /><WorldMap p={pPac} isles t={t} /><Glow x={540} y={760} r={700} k="glowB" o={0.5 * sea} />
    <BigNum y={560} k={easeOut(pr(t, W('c4a', 'third') - 0.3, W('c4a', 'third') + 0.5))} size={150}>≈ 1/3</BigNum><Label y={640} size={44} k={easeOut(pr(t, W('c4a', 'third'), W('c4a', 'third') + 0.6))} fill={C.white}>OF THE PLANET'S SURFACE</Label></g>;
};
export const C4b: React.FC<P> = ({t}) => {
  const lt = t - A('c4b');
  return <g>{[0, 1, 2].map((i) => <circle key={i} cx={200 + i * 300} cy={300 + (i % 2) * 80} r={3} fill="#fff" />)}<Canoe x={420 + lt * 22} y={1000} s={1.1} t={t} /><Waves y={1020} t={t} n={5} />
    <Island x={1000} y={1020} w={200} t={t} /><Label y={320} size={52} k={easeOut(pr(t, W('c4b', 'Polynesian') - 0.2, W('c4b', 'Polynesian') + 0.5))}>DOUBLE-HULLED CANOES</Label></g>;
};
export const C4c: React.FC<P> = ({t}) => {
  const st = easeOut(pr(t, W('c4c', 'stars') - 0.3, W('c4c', 'stars') + 0.5)), sw = easeOut(pr(t, W('c4c', 'swells') - 0.3, W('c4c', 'swells') + 0.5)), bd = easeOut(pr(t, W('c4c', 'birds') - 0.3, W('c4c', 'birds') + 0.5)), cl = easeOut(pr(t, W('c4c', 'clouds') - 0.3, W('c4c', 'clouds') + 0.6));
  const SC: [number, number][] = [[260, 300], [360, 250], [450, 320], [520, 260], [610, 300]];
  return <g><g opacity={st}>{SC.map(([x, y], i) => <g key={i}><Glow x={x} y={y} r={40} k="glowW" o={0.9} /><circle cx={x} cy={y} r={6} fill="#fff6d8" /></g>)}<path d={'M ' + SC.map((q) => q.join(' ')).join(' L ')} stroke={C.goldHot} strokeWidth={2} fill="none" opacity={0.6} /></g>
    <Cloud x={880} y={760} s={1.1} gold={cl * 0.6} op={cl} /><g opacity={cl}><Island x={880} y={1010} w={180} t={t} lit={cl} /></g>
    {[0, 1, 2].map((i) => <g key={i} opacity={bd}><Bird x={700 + i * 60 + (t % 20) * 6} y={620 - i * 30} s={0.9} t={t} ph={i} /></g>)}
    <Canoe x={330} y={1010} s={0.95} t={t} /><Waves y={1030} t={t} n={5} amp={14 + 10 * sw} />
    <Person x={290} y={928} s={0.75} dir={1} pose="point" t={t} alive light={1} body="#6a3a24" skin="#a8704a" outfit="tunic" hairStyle="bun" headTilt={-0.25} /></g>;
};
export const C4i: React.FC<P> = ({t}) => {
  const lt = t - A('c4i');
  return <g><circle cx={1020} cy={420} r={60} fill="#fff1c9" /><Glow x={1020} y={420} r={240} k="glowW" o={0.35} /><Canoe x={520 + Math.sin(lt * 0.3) * 30} y={1010} s={1.35} t={t} cargo /><Waves y={1030} t={t} n={5} />
    <Label y={320} size={52} k={easeOut(pr(t, W('c4i', 'canoe') - 0.2, W('c4i', 'canoe') + 0.6))}>PLANTS · ANIMALS · CHILDREN</Label><Label y={400} size={42} k={easeOut(pr(t, W('c4i', 'believe') - 0.3, W('c4i', 'believe') + 0.6))} fill={C.gold}>TOWARD AN ISLAND NOBODY HAS SEEN</Label></g>;
};
const pPacW = makeProj(-175, -18, 6.2, 540, 740);
const SPREAD: [number, number][][] = [[[178, -18], [-172, -13.8], [-149.5, -17.6]], [[-149.5, -17.6], [-157, 21]], [[-149.5, -17.6], [-109.4, -27.1]], [[-149.5, -17.6], [-159.8, -21.2], [174.8, -38]]];
export const C4d: React.FC<P> = ({t}) => {
  const a = A('c4d'); const nz = easeOut(pr(t, W('c4d', 'New') - 0.3, W('c4d', 'New') + 0.6));
  return <g><WorldMap p={pPacW} isles t={t} hi={['nzNorth', 'nzSouth']} hiK={nz} />
    {SPREAD.map((r, i) => <Route key={i} pts={r} p={pPacW} k={ease(pr(t, a + i * 0.6, a + 2.2 + i * 1.1 + (i === 3 ? W('c4d', 'New') - a - 3.4 : 0)))} width={5} />)}
    <Pin x={pPacW(174.8, -41)[0]} y={pPacW(174.8, -41)[1]} t={t} k={nz} label="NEW ZEALAND" dy={70} />
    <BigNum y={500} k={easeOut(pr(t, W('c4d', '1250') - 0.2, W('c4d', '1250') + 0.5))} size={120}>1250–1300</BigNum><Label y={580} size={42} k={easeOut(pr(t, W('c4d', 'last') - 0.2, W('c4d', 'last') + 0.5))} fill={C.white}>THE LAST LARGE LANDMASS SETTLED</Label></g>;
};
export const C4e: React.FC<P> = ({t}) => {
  const a = A('c4e'); const sub = easeOut(pr(t, W('c4e', 'shipwreck') - 0.6, W('c4e', 'shipwreck') + 0.4)); const k = easeOut(pr(t, a, a + 1.2));
  return <g>
    <g opacity={1 - sub}><TimelineBar y={900} k={k} items={[{p: 0.1, label: 'ROME FALLS', sub: '476 AD', k: easeOut(pr(t, W('c4e', 'Rome') - 0.3, W('c4e', 'Rome') + 0.4))}, {p: 0.85, label: 'NEW ZEALAND', sub: '1250–1300', hot: true, k}]} /><Label y={320} size={52} k={k}>CENTURIES LATER</Label></g>
    <g opacity={sub}><rect x={-700} y={0} width={2500} height={2000} fill="#031033" opacity={0.85} />{Array.from({length: 18}).map((_, i) => { const u = ((t * 0.15 + i / 18) % 1); return <circle key={i} cx={100 + (i * 157) % 900} cy={1200 - u * 900} r={4 + (i % 3) * 3} fill="#9fc4ff" opacity={(1 - u) * 0.5} />; })}
      <path d="M 200 1150 L 300 1020 L 820 1060 L 880 1150 Z" fill="#1a1408" stroke="#3a2a14" strokeWidth={4} /><rect x={560} y={1080} width={70} height={50} fill="#8a6a2a" stroke={C.goldHot} strokeWidth={3} /><Glow x={595} y={1100} r={160} o={0.7 * sub} /><Label y={320} size={52} k={sub}>A SECRET UNDER THE SEA</Label></g></g>;
};

export const SCENES_A: Record<string, React.FC<P>> = {h1: H1, h2: H2, h3: H3, h4: H4, h5: H5, c1a: C1a, c1b: C1b, c1c: C1c, c1d: C1d, c1i: C1i, c1e: C1e, c2a: C2a, c2b: C2b, c2i: C2i, c2c: C2c, c2d: C2d, c2e: C2e,
  c3a: C3a, c3b: C3b, c3c: C3c, c3i: C3i, c3d: C3d, c3e: C3e, c4a: C4a, c4b: C4b, c4c: C4c, c4i: C4i, c4d: C4d, c4e: C4e};
