// Episode 8 scenes, part A: sky, fire, cave, exhibit, street, bed, lab, room, house.
import React from 'react';
import {Glow, Fire, Building, genCity, Bld} from '../World';
import {Person, OUTFITS} from '../Person2';
import {Beat, C, Wt} from './timeline';
import {clamp, lerp, ease, easeOut, pr, rnd, GY, Lbl, SkyGrad, StarField, Moon, GroundBand, Hills, Grass, Acacia, Flame, Candle, OilLamp, Lantern, StreetLamp, Bulb, Torch, Sparks, Dark, Rays, Pedestal, Sleeper, Zz, WallClock, Fog, flick} from './kit';

export type SP = {t: number; b: Beat};
export const loc = (t: number, b: Beat) => t - b.a;
export const prog = (t: number, b: Beat) => clamp((t - b.a) / Math.max(0.1, b.b - b.a));
/** scene header: label + optional sub */
export const Head: React.FC<SP & {y?: number}> = ({t, b, y = 150}) => {
  const lt = loc(t, b); const k = easeOut(pr(lt, 0.25, 0.9));
  return <g>{b.sc.label ? <Lbl y={y} size={56} k={k}>{b.sc.label}</Lbl> : null}{b.sc.sub ? <Lbl y={y + 58} size={30} sp={3} fill="#c9d4ff" k={easeOut(pr(lt, 0.7, 1.3))}>{b.sc.sub}</Lbl> : null}</g>;
};
const O = (i: number) => OUTFITS[i % OUTFITS.length];
export const PK = 1.2;
const P: React.FC<any> = (p) => <Person alive {...O(p.o ?? 0)} {...p} s={(p.s ?? 1) * PK} />;

// ===================== SKY =====================
export const SkyScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const u = prog(t, b); const lt = loc(t, b);
  const glow = p.to !== undefined ? lerp(p.glow ?? 0, p.to, ease(pr(u, 0.15, 0.85))) : (p.glow ?? 0);
  const vis = clamp(1 - glow * 1.05);
  const fin = p.final ? ease(pr(u, 0.55, 0.9)) : 0;
  return <g>
    <SkyGrad glow={glow} id={'skg' + b.id} />
    <g transform={`translate(0 ${-fin * 40})`}><StarField t={t} n={p.count ? 300 : 340} vis={vis} band={p.milky ? 1 : 0} seed={p.count ? 21 : 8} /></g>
    {p.savanna ? <g><Hills y={GY - 40} seed={3} amp={70} col="#081236" />{[260, 1500, 1760].map((x, i) => <Acacia key={i} x={x} y={GY - 10} s={1.1 - i * 0.15} />)}<GroundBand /><Grass y={GY + 6} t={t} />
      {p.eyes && [[420, 820], [1260, 830], [1640, 812]].map(([x, y], i) => { const bl = Math.sin(t * 0.7 + i * 2) > 0.92 ? 0.1 : 1; const on = ease(pr(lt, 1 + i * 1.3, 1.6 + i * 1.3)); return <g key={i} opacity={on}><ellipse cx={x} cy={y} rx={7} ry={5 * bl} fill="#ffe08a" /><ellipse cx={x + 24} cy={y} rx={7} ry={5 * bl} fill="#ffe08a" /></g>; })}</g>
      : p.city ? <g>{genCity(41, -60, 1980, {minH: 160, maxH: 420, minW: 90, maxW: 190, color: '#081438', roofs: ['flat', 'ant', 'step'], dens: 0}).map((q, i) => <Building key={i} b={q} t={t} lit={0} y={GY} />)}<GroundBand col="#040920" /></g>
      : <g><Hills y={GY - 20} seed={9} amp={50} col="#081236" /><GroundBand /></g>}
    {p.fire && <Fire x={1180} y={GY + 10} s={0.55} t={t} />}
    {p.person && <P x={p.fire ? 960 : 900} y={GY + 14} s={0.95} t={t} pose="stand" back o={3} look={-1} headTilt={-0.25} light={p.fire ? 1 : 0} />}
    {p.person && p.fire && <P x={1360} y={GY + 14} s={0.7} t={t} pose="stand" back o={6} headTilt={-0.25} light={-1} />}
    {p.count && <g><Lbl y={560} size={150} sp={0} k={1} fill={C.white}>{String(Math.round(lerp(250, 100, ease(pr(u, 0.2, 0.85)))))}</Lbl><Lbl y={630} size={34} sp={4} fill="#c9d4ff" k={1}>VISIBLE STARS</Lbl></g>}
    {p.final && <g opacity={fin}><Lbl y={520} size={120} sp={10} k={fin}>LOOK UP</Lbl></g>}
    <Head t={t} b={b} />
  </g>;
};

// ===================== FIRE =====================
export const FireScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const n = p.people ?? 5; const lt = loc(t, b); const u = prog(t, b); const fx = 960, fy = GY - 20;
  const spots = Array.from({length: n}).map((_, i) => { const a = Math.PI * (0.08 + 0.84 * (i / Math.max(1, n - 1))); return {x: fx - Math.cos(a) * (400 + (i % 2) * 110), y: GY + 40 - Math.sin(a) * 30 + (i % 2) * 22, i}; });
  const sun = p.clock ? ease(pr(lt, 0, 3.2)) : 1;
  return <g>
    <SkyGrad id={'fsk' + b.id} glow={p.clock ? (1 - sun) * 0.9 : 0} />
    <StarField t={t} n={240} vis={p.clock ? sun : 1} y1={600} />
    {p.clock && <g opacity={1 - sun}><circle cx={1600} cy={lerp(560, 900, sun)} r={70} fill="#ffb347" /><Glow x={1600} y={lerp(560, 900, sun)} r={360} o={0.6} /></g>}
    {p.shadows ? <g><path d="M -100 860 L -100 260 Q 300 180 700 230 Q 1100 160 1500 240 Q 1800 200 2020 260 L 2020 860 Z" fill="#1a2350" />
      <path d="M -100 860 L -100 260 Q 300 180 700 230 Q 1100 160 1500 240 Q 1800 200 2020 260 L 2020 860 Z" fill="url(#glow)" opacity={0.25 * flick(t)} />
      <g transform={`translate(${960 + Math.sin(t * 0.6) * 160} 440) scale(${1.6 + 0.1 * Math.sin(t * 3)})`} opacity={0.75}><path d="M -90 0 Q -60 -40 0 -40 Q 60 -40 80 -10 L 120 -60 L 110 -90 L 135 -64 L 150 -96 L 150 -50 L 100 10 Q 90 60 60 70 L 60 120 L 48 120 L 44 76 L -40 76 L -46 120 L -58 120 L -60 70 Q -100 50 -90 0 Z" fill="#050817" /></g></g>
      : <Hills y={GY - 30} seed={5} amp={60} col="#081236" />}
    <GroundBand y={GY} col="#070d2a" />
    <ellipse cx={fx} cy={GY + 40} rx={700} ry={110} fill="url(#glow)" opacity={0.35} />
    {spots.map((s) => {
      const arrive = p.act === 'arrive'; const st = 0.4 + s.i * 0.45; const k = arrive ? ease(pr(lt, st, st + 3.2)) : 1;
      const fromX = s.x < fx ? -120 : 2040; const x = lerp(fromX, s.x, k); const dir = (x < fx ? 1 : -1) as 1 | -1;
      const talker = (p.act === 'story' || p.act === 'listen') && s.i === Math.floor(n / 2);
      const pose = arrive && k < 1 ? 'walk' : talker ? (p.act === 'story' ? 'talk' : 'point') : p.act === 'cook' && s.i === 1 ? 'work' : 'sit';
      const yy = talker ? GY + 60 : s.y;
      return <g key={s.i}><P x={talker ? fx + 40 : x} y={yy} s={0.9} t={t} pose={pose} dir={talker ? -1 : dir} o={s.i + 1} outfit="fur" hairStyle={s.i % 3 === 0 ? 'long' : 'short'} light={dir === 1 ? 1 : -1} phase={s.i} mouth={talker ? 'open' : undefined} look={talker ? 0 : dir * 0.2} />
        {p.act === 'cook' && s.i === 1 && <g><line x1={x + 50} y1={yy - 70} x2={fx - 10} y2={fy - 90} stroke="#5a3418" strokeWidth={6} /><ellipse cx={fx - 20} cy={fy - 92} rx={30} ry={16} fill="#8a4a2a" /></g>}</g>;
    })}
    <Fire x={fx} y={GY + 40} s={1.05} t={t} />
    <Dark k={(p.dark ?? 0.35) * (p.clock ? sun : 1)} x={fx} y={GY - 60} r={760} id={'fd' + b.id} />
    <Head t={t} b={b} />
  </g>;
};

// ===================== CAVE =====================
const animal = (kind: number) => kind === 0
  ? 'M -120 0 Q -110 -50 -40 -56 Q 40 -60 90 -50 L 130 -90 L 150 -84 L 128 -40 Q 120 0 100 10 L 96 70 L 84 70 L 80 20 L -60 20 L -70 70 L -82 70 L -84 16 Q -124 10 -120 0 Z'
  : kind === 1 ? 'M -140 0 Q -150 -70 -40 -80 Q 60 -84 110 -60 L 150 -80 L 140 -50 Q 150 -20 120 0 L 116 70 L 102 70 L 96 20 L -70 24 L -84 70 L -98 70 L -100 20 Q -140 20 -140 0 Z'
  : 'M -90 0 Q -80 -40 -20 -44 Q 40 -46 70 -30 L 90 -80 L 76 -110 L 96 -86 L 110 -118 L 108 -74 L 90 -20 L 86 60 L 76 60 L 72 14 L -50 14 L -56 60 L -66 60 L -70 12 Q -92 8 -90 0 Z';
export const CaveScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const lt = loc(t, b); const u = prog(t, b);
  if (p.mode === 'wonderwerk' || p.mode === 'enter') {
    const walk = p.mode === 'enter' ? ease(pr(u, 0.05, 0.9)) : 0;
    return <g><SkyGrad id={'cs' + b.id} /><StarField t={t} n={220} y1={520} />
      <Hills y={GY - 10} seed={12} amp={40} col="#081236" />
      <path d="M -100 1100 L -100 120 Q 300 40 700 90 Q 1100 30 1500 100 Q 1800 60 2020 120 L 2020 1100 Z" fill="#141c44" />
      <path d="M 560 1100 L 560 600 Q 600 330 960 300 Q 1320 330 1360 600 L 1360 1100 Z" fill="#03061a" />
      <GroundBand y={GY + 40} col="#0b1236" />
      {p.mode === 'wonderwerk' ? <g>
        <ellipse cx={960} cy={GY + 30} rx={220} ry={34} fill="#1b1a2a" /><ellipse cx={960} cy={GY + 28} rx={160} ry={22} fill="#3a3448" />
        {Array.from({length: 9}).map((_, i) => <rect key={i} x={860 + i * 24} y={GY + 16 + (i % 3) * 6} width={18} height={5} rx={2} fill="#d9d2bd" opacity={0.85} transform={`rotate(${(i * 37) % 60 - 30} ${868 + i * 24} ${GY + 18})`} />)}
        <Glow x={960} y={GY + 20} r={260} o={0.35 + 0.1 * Math.sin(t * 2)} />
        <P x={1180} y={GY + 60} s={0.85} t={t} pose="work" dir={-1} o={5} outfit="modern" hairStyle="hat" light={-1} />
        <Lantern x={1300} y={GY - 20} t={t} s={0.9} /></g>
        : <g><Fire x={300} y={GY + 60} s={0.6} t={t} /><P x={lerp(420, 960, walk)} y={GY + 60} s={lerp(0.9, 0.6, walk)} t={t} pose="walk" dir={1} o={2} outfit="fur" light={1} /><Torch x={lerp(420, 960, walk) + 34 * PK * lerp(0.9, 0.6, walk)} y={GY + 60 - 150 * PK * lerp(0.9, 0.6, walk)} s={lerp(0.9, 0.6, walk)} t={t} rot={10} /></g>}
      <Head t={t} b={b} /></g>;
  }
  // Lascaux interior
  const lx = p.lamp || p.paint < 1 ? lerp(300, 1650, (Math.sin(lt * 0.25 - 1.2) + 1) / 2) : 960;
  const reveal = p.paint >= 1 ? 1 : ease(pr(u, 0.1, 0.9));
  const herd = [[340, 430, 0, 1.1], [700, 360, 1, 1.4], [1080, 420, 0, 1.2], [1420, 360, 2, 1.1], [1700, 450, 1, 0.9], [520, 600, 2, 0.8], [1250, 610, 0, 0.9]];
  return <g>
    <rect x={-200} y={-200} width={2320} height={1480} fill="#120f22" />
    <path d="M -200 -200 L 2120 -200 L 2120 140 Q 1600 60 960 90 Q 300 60 -200 160 Z" fill="#07060f" />
    <path d="M -200 1300 L -200 760 Q 400 700 960 740 Q 1500 700 2120 780 L 2120 1300 Z" fill="#0a0814" />
    {herd.map(([x, y, k, s], i) => { const d = Math.abs(x - lx); const vis = clamp(Math.max(reveal * 0.85, 1 - d / 520)) * (p.paint >= 1 ? 1 : reveal + (1 - reveal) * clamp(1 - d / 380));
      return <g key={i} transform={`translate(${x} ${y + Math.sin(t * 0.8 + i) * 2}) scale(${s * (i % 2 ? -1 : 1)} ${s})`} opacity={vis}><path d={animal(k)} fill={i % 3 === 0 ? '#3a1c10' : '#a8542a'} stroke="#5a2a14" strokeWidth={3} />{k === 1 && <path d="M -110 -60 Q -150 -110 -120 -120 M 110 -60 Q 160 -110 128 -122" stroke="#3a1c10" strokeWidth={8} fill="none" />}</g>; })}
    {Array.from({length: 14}).map((_, i) => <circle key={i} cx={200 + i * 120} cy={720 + (i % 3) * 14} r={4} fill="#a8542a" opacity={0.4 * reveal} />)}
    <Glow x={lx} y={560} r={620} o={0.45 * flick(t)} />
    {(p.lamp || p.paint < 1) && <g><P x={lx - 70} y={GY + 140} s={0.85} t={t} pose="stand" dir={1} o={1} outfit="fur" back light={1} /><OilLamp kind="stone" x={lx - 30} y={GY - 40} s={0.4} t={t} /></g>}
    <Dark k={0.55} x={lx} y={560} r={900} id={'cd' + b.id} />
    <Head t={t} b={b} />
  </g>;
};

// ===================== EXHIBIT =====================
export const ExhibitScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const lt = loc(t, b); const on = (p.lit ?? 0) * ease(pr(lt, 0.4, 1.2)); const k = easeOut(pr(lt, 0, 0.8));
  const ox = 960, oy = 690; const spin = Math.sin(t * 0.6) * 3;
  let obj: React.ReactNode = null;
  switch (p.obj) {
    case 'stone': obj = <OilLamp kind="stone" x={ox - 40} y={oy} s={1.7} t={t} on={on} />; break;
    case 'clay': obj = <OilLamp kind="clay" x={ox - 30} y={oy} s={1.9} t={t} on={on} />; break;
    case 'roman': obj = <OilLamp kind="roman" x={ox - 30} y={oy} s={1.7} t={t} on={on} stamp={p.stamp} />; break;
    case 'candle': obj = <Candle x={ox} y={oy} s={2.2} t={t} on={on} col="#e8dcb8" />; break;
    case 'beeswax': obj = <g>{Array.from({length: 12}).map((_, i) => { const hx = ox - 400 + (i % 4) * 56 + (Math.floor(i / 4) % 2) * 28, hy = oy - 140 + Math.floor(i / 4) * 48; return <polygon key={i} points={Array.from({length: 6}).map((_, j) => `${hx + 30 * Math.cos(j * Math.PI / 3)},${hy + 30 * Math.sin(j * Math.PI / 3)}`).join(' ')} fill="#3a2a0a" stroke="#c99a2a" strokeWidth={3} opacity={0.7} />; })}
      <Candle x={ox - 60} y={oy} s={2.0} t={t} on={on} col="#f2c14e" seed={1} /><Candle x={ox + 70} y={oy} s={1.6} t={t} on={on} col="#e8b13c" seed={3} h={70} /></g>; break;
    case 'whale': obj = <g><path d="M 380 420 Q 600 300 900 380 Q 1100 430 1250 360 L 1330 300 L 1320 380 L 1400 420 L 1300 430 Q 1100 520 800 500 Q 520 490 380 420 Z" fill="#0d1d52" opacity={0.6} />
      <g transform={`translate(${ox} ${oy})`}><rect x={-60} y={-20} width={120} height={20} rx={6} fill="#b58a3a" /><rect x={-14} y={-90} width={28} height={70} fill="#b58a3a" /><ellipse cx={0} cy={-150} rx={70} ry={64} fill="#cfe0ff" opacity={0.35} stroke="#9fb0e0" strokeWidth={3} /><ellipse cx={0} cy={-132} rx={56} ry={36} fill="#c9a24a" opacity={0.6} /><rect x={-10} y={-226} width={20} height={14} fill="#b58a3a" /><Flame x={0} y={-226} t={t} on={on} s={1.4} /></g></g>; break;
    case 'snuffer': obj = <g><rect x={560} y={280} width={800} height={480} fill="#14246a" /><rect x={760} y={420} width={170} height={340} fill="#0a1440" stroke="#2f55b5" strokeWidth={4} />{Array.from({length: 6}).map((_, i) => <rect key={i} x={1000 + (i % 3) * 110} y={330 + Math.floor(i / 3) * 140} width={70} height={100} fill="#0a1440" stroke="#2f55b5" strokeWidth={3} />)}
      <path d="M 950 520 L 1010 520 L 1000 600 L 960 600 Z" fill="#2a2f45" stroke={C.gold} strokeWidth={3} /><path d="M 980 600 Q 980 640 1000 650" stroke="#2a2f45" strokeWidth={6} fill="none" /><Glow x={980} y={560} r={120} o={0.3} /></g>; break;
    case 'kerosene': obj = <g transform={`translate(${ox} ${oy})`}><ellipse cx={0} cy={-10} rx={90} ry={22} fill="#7a5a2a" /><path d="M -80 -10 Q -90 -110 0 -118 Q 90 -110 80 -10 Z" fill="#cfe0ff" opacity={0.3} stroke="#9fb0e0" strokeWidth={3} /><path d="M -70 -20 Q -78 -80 0 -86 Q 78 -80 70 -20 Z" fill="#c9a24a" opacity={0.5} /><rect x={-34} y={-150} width={68} height={32} fill="#b58a3a" />
      <path d="M -30 -150 Q -46 -220 -26 -300 L 26 -300 Q 46 -220 30 -150 Z" fill="#fff" opacity={0.18} stroke="#cfe0ff" strokeWidth={3} /><Flame x={0} y={-176} t={t} on={on} s={1.6} /></g>; break;
    case 'carbonbulb': obj = <Bulb x={ox} y={oy - 20} s={1.7} t={t} on={1} dim={0.35 + 0.05 * Math.sin(t * 3)} />; break;
    case 'fluor': obj = <g><rect x={560} y={500} width={800} height={34} rx={17} fill="#f4f7ff" opacity={0.4 + 0.6 * on} /><rect x={540} y={496} width={30} height={42} rx={6} fill="#8a90a8" /><rect x={1350} y={496} width={30} height={42} rx={6} fill="#8a90a8" /><Glow x={960} y={517} r={500 * on} k="glowW" o={0.7 * on} /></g>; break;
    case 'rush': obj = <g transform={`translate(${ox} ${oy})`}><rect x={-80} y={-20} width={160} height={30} rx={6} fill="#5a3418" /><rect x={-8} y={-230} width={16} height={210} fill="#2a2f45" /><path d="M 8 -230 L 60 -250 L 56 -238 L 10 -220 Z" fill="#2a2f45" /><line x1={40} y1={-244} x2={200} y2={-300} stroke="#d9d2bd" strokeWidth={6} /><Flame x={200} y={-300} t={t} on={on} s={0.9} /></g>; break;
  }
  return <g><SkyGrad id={'ex' + b.id} /><StarField t={t} n={160} vis={0.6} />
    <Rays x={960} y={560} t={t} k={k} /><Glow x={960} y={560} r={700} o={0.25 * k} />
    {p.obj !== 'snuffer' && p.obj !== 'fluor' && <Pedestal x={960} y={oy + 4} w={p.obj === 'beeswax' ? 460 : 380} />}
    <g opacity={k} transform={`translate(0 ${(1 - k) * 40}) rotate(${spin * 0.2} 960 600)`}>{obj}</g>
    <Head t={t} b={b} />
  </g>;
};

// ===================== STREET =====================
type Era = 'roman' | 'medieval' | 'london' | 'paris' | 'gas' | 'wabash' | 'neon' | 'modern';
const ERA: Record<Era, {minH: number; maxH: number; minW: number; maxW: number; color: string; roofs: Bld['roof'][]; chim?: number; dens: number}> = {
  roman: {minH: 150, maxH: 260, minW: 150, maxW: 260, color: '#1a3270', roofs: ['flat', 'gable'], dens: 0.35},
  medieval: {minH: 200, maxH: 330, minW: 110, maxW: 180, color: '#14285f', roofs: ['gable', 'gable', 'cone'], dens: 0.4},
  london: {minH: 260, maxH: 380, minW: 130, maxW: 210, color: '#13275c', roofs: ['flat', 'gable'], chim: 0.4, dens: 0.5},
  paris: {minH: 300, maxH: 430, minW: 150, maxW: 230, color: '#152c66', roofs: ['slant', 'dome', 'flat'], dens: 0.5},
  gas: {minH: 260, maxH: 400, minW: 140, maxW: 220, color: '#13275c', roofs: ['flat', 'gable'], chim: 0.5, dens: 0.55},
  wabash: {minH: 150, maxH: 230, minW: 140, maxW: 220, color: '#152a62', roofs: ['flat', 'gable'], dens: 0.4},
  neon: {minH: 260, maxH: 420, minW: 150, maxW: 240, color: '#122a64', roofs: ['flat', 'step'], dens: 0.6},
  modern: {minH: 320, maxH: 620, minW: 120, maxW: 220, color: '#10255c', roofs: ['flat', 'ant', 'step'], dens: 0.6},
};
const dress = (era: string, i: number) => era === 'roman' ? {outfit: 'toga', hairStyle: i % 2 ? 'laurel' : 'short'} : era === 'medieval' ? {outfit: i % 2 ? 'robe' : 'tunic', hairStyle: i % 2 ? 'hood' : 'short'}
  : era === 'modern' || era === 'neon' ? {outfit: i % 3 === 0 ? 'dress' : 'modern', hairStyle: i % 2 ? 'long' : 'short'} : {outfit: i % 3 === 2 ? 'dress' : 'coat', hairStyle: i % 3 === 0 ? 'tophat' : i % 3 === 1 ? 'hat' : 'bun'};
export const StreetScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const era = (p.era ?? 'london') as Era; const lt = loc(t, b); const u = prog(t, b); const L = p.light ?? 'none'; const ev = p.event ?? 'walk';
  const cue = Wt(b.id, p.cue, 0.3); const sw = ev === 'switchon' ? ease(pr(t, cue - 0.1, cue + 0.25)) : 1;
  const city = React.useMemo(() => genCity(era.length * 7 + 3, -80, 2000, {...ERA[era], gap: 6}), [era]);
  let lit = L === 'none' ? 0.18 : L === 'moon' ? 0.12 : L === 'lantern' ? 0.38 : L === 'lamps' ? 0.55 : L === 'gas' ? 0.6 : L === 'arc' ? 0.5 : 0.85;
  if (ev === 'curfew' || ev === 'cover') lit = lerp(0.5, 0.04, ease(pr(u, 0.2, 0.9)));
  if (ev === 'empty') lit *= 0.5;
  if (ev === 'switchon' && era === 'modern') lit = lerp(0.3, 0.9, sw);
  const lampKind = L === 'gas' ? 'gas' : L === 'arc' ? 'arc' : L === 'led' ? 'led' : L === 'shielded' ? 'shielded' : null;
  const lampX = era === 'wabash' ? [] : [230, 720, 1210, 1700];
  const lighter = ev === 'lamplighter' ? lerp(-80, 2000, pr(u, 0.02, 0.98)) : 0;
  const dark = L === 'none' ? 0.45 : L === 'moon' ? 0.35 : L === 'lantern' ? 0.2 : 0.05;
  const walkers = ev === 'empty' || ev === 'curfew' ? 0 : ev === 'crowd' ? 0 : 3;
  const fog = p.fog ? 1 : 0;
  return <g>
    <SkyGrad id={'st' + b.id} glow={L === 'led' || L === 'neon' ? 0.25 : era === 'wabash' && sw > 0.5 ? 0.15 : 0} />
    <StarField t={t} n={220} vis={L === 'led' || L === 'neon' ? 0.35 : 1} y1={520} />
    {(L === 'moon' || era === 'medieval') && <Moon x={1600} y={200} r={40} />}
    {city.map((q, i) => <Building key={i} b={q} t={t} lit={lit} y={GY} />)}
    {era === 'wabash' && <g><rect x={760} y={GY - 340} width={400} height={340} fill="#1a3270" /><path d="M 820 520 A 140 120 0 0 1 1100 520 Z" fill="#1d3a86" /><rect x={940} y={360} width={40} height={60} fill="#1d3a86" />{[0, 1, 2, 3].map((i) => <rect key={i} x={800 + i * 90} y={GY - 280} width={50} height={90} fill={sw > 0.5 ? '#ffd27a' : '#0a1536'} opacity={0.8} />)}
      {[[850, 520], [1070, 520], [900, 470], [1020, 470]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={12} fill={sw > 0 ? '#fff' : '#14205a'} /><Glow x={x} y={y} r={420 * sw} k="glowW" o={0.8 * sw} /></g>)}</g>}
    {L === 'lantern' && <g>{[0, 1, 2, 3, 4, 5].map((i) => { const x = 160 + i * 320; const on = ev === 'hang' ? ease(pr(t, cue + i * 0.35, cue + i * 0.35 + 0.5)) : 1;
      return <g key={i}><path d={`M ${x - 160} ${GY - 360} Q ${x} ${GY - 320} ${x + 160} ${GY - 360}`} stroke="#0a1233" strokeWidth={3} fill="none" /><g transform={`translate(0 ${(1 - on) * -60})`} opacity={clamp(on * 2)}><Lantern x={x} y={GY - 340} t={t} on={on} s={1.1} seed={i} /></g></g>; })}</g>}
    {lampKind && lampX.map((x, i) => { const on = ev === 'lamplighter' ? (lighter > x + 10 ? ease(clamp((lighter - x - 10) / 60)) : 0) : sw; return <StreetLamp key={i} x={x} t={t} on={on} kind={lampKind as any} seed={i} />; })}
    {L === 'neon' && [['OPEN', 330, '#ff6a5a'], ['CAFE', 960, '#ffe6a3'], ['HOTEL', 1560, '#ff8ab0']].map(([txt, x, col], i) => { const on = ease(pr(t, cue + i * 0.3, cue + i * 0.3 + 0.2)) * (0.9 + 0.1 * Math.sin(t * 30 + i));
      return <g key={i} opacity={0.25 + 0.75 * on}><Glow x={x as number} y={GY - 300} r={260 * on} o={0.6} /><text x={x as number} y={GY - 280} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={74} fill="none" stroke={col as string} strokeWidth={6}>{txt}</text></g>; })}
    {L === 'lamps' && [260, 760, 1300, 1720].map((x, i) => <OilLamp key={i} kind="roman" x={x} y={GY - 120} s={0.35} t={t} />)}
    <GroundBand col={era === 'roman' ? '#0b1638' : '#070d2a'} />
    {/* people */}
    {Array.from({length: walkers}).map((_, i) => { const dir = (i % 2 ? -1 : 1) as 1 | -1; const v = 70 + i * 12; const x0 = dir === 1 ? -100 - i * 260 : 2020 + i * 200; const x = x0 + dir * v * lt;
      return <P key={i} x={x} y={GY + 40 + i * 14} s={0.85 - i * 0.05} t={t} pose="walk" dir={dir} o={i + 2} {...dress(era, i)} light={dir} />; })}
    {ev === 'crowd' && Array.from({length: 7}).map((_, i) => <P key={i} x={300 + i * 210 + (i % 2) * 40} y={GY + 50 + (i % 3) * 14} s={0.82} t={t} pose={Math.sin(t * 0.8 + i * 1.3) > 0.7 ? 'cheer' : 'stand'} dir={(i % 2 ? -1 : 1) as 1 | -1} o={i} {...dress(era, i)} headTilt={-0.2} light={1} />)}
    {ev === 'watchman' && (() => { const x = lerp(-80, 2000, pr(u, 0, 1)); return <g><P x={x} y={GY + 46} s={0.9} t={t} pose="walk" dir={1} o={5} outfit="coat" hairStyle="hat" light={1} /><Lantern x={x + 46} y={GY - 120} t={t} s={0.8} /><line x1={x - 30} y1={GY - 170} x2={x - 20} y2={GY + 40} stroke="#5a3418" strokeWidth={6} /></g>; })()}
    {(ev === 'linkboy' || ev === 'linkboy2') && (() => { const x = lerp(-60, 1500, pr(u, 0, 1)); const torch = ev === 'linkboy2' ? 1 - ease(pr(u, 0.55, 0.62)) : 1;
      return <g><P x={x + 120} y={GY + 40} s={0.66} t={t} pose="walk" dir={1} o={1} outfit="tunic" hairStyle="short" light={1} /><Torch x={x + 160} y={GY - 110} t={t} on={torch} s={0.9} rot={12} /><P x={x} y={GY + 44} s={0.9} t={t} pose="walk" dir={1} o={0} outfit="coat" hairStyle="tophat" light={1} />
        {ev === 'linkboy2' && <g opacity={ease(pr(u, 0.62, 0.8)) * 0.9}>{[1640, 1760].map((x2, i) => <P key={i} x={x2} y={GY + 40} s={0.88} t={t} pose="stand" dir={-1} o={7} outfit="coat" hairStyle="hat" body="#0b1230" skin="#0b1230" hair="#0b1230" rim={0} />)}</g>}
        <Dark k={ev === 'linkboy2' ? lerp(0.5, 0.85, ease(pr(u, 0.55, 0.65))) : 0.45} x={x + 160} y={GY - 110} r={torch > 0.1 ? 520 : 200} id={'lb' + b.id} /></g>; })()}
    {ev === 'lamplighter' && <g><P x={lighter - 20} y={GY + 44} s={0.9} t={t} pose="walk" dir={1} o={4} outfit="coat" hairStyle="cap" light={1} /><line x1={lighter + 10} y1={GY - 110} x2={lighter + 90} y2={GY - 330} stroke="#3a2414" strokeWidth={6} /><Flame x={lighter + 92} y={GY - 332} t={t} s={0.5} /></g>}
    {ev === 'curfew' && <g><rect x={1460} y={GY - 520} width={160} height={520} fill="#12245a" /><path d="M 1450 340 L 1540 240 L 1630 340 Z" fill="#0e1d4a" /><g transform={`rotate(${Math.sin(t * 3) * 22} 1540 360)`}><path d="M 1505 360 Q 1505 410 1490 430 L 1590 430 Q 1575 410 1575 360 Q 1540 330 1505 360 Z" fill={C.gold} /><circle cx={1540} cy={438} r={10} fill={C.gold} /></g>
      {[0, 1, 2].map((i) => { const w = (t * 0.8 + i / 3) % 1; return <circle key={i} cx={1540} cy={400} r={60 + w * 260} fill="none" stroke={C.goldHot} strokeWidth={3} opacity={(1 - w) * 0.5} />; })}</g>}
    {ev === 'cover' && <g><Fire x={960} y={GY + 50} s={0.4 * (1 - ease(pr(u, 0.3, 0.8)))} t={t} /><path d={`M 900 ${GY + 52} Q 960 ${GY + 52 - 60 * ease(pr(u, 0.3, 0.8))} 1020 ${GY + 52}`} fill="#3a3448" /><P x={1080} y={GY + 50} s={0.85} t={t} pose="work" dir={-1} o={3} outfit="robe" light={-1} /></g>}
    {ev === 'hang' && <P x={lerp(200, 1700, u)} y={GY + 44} s={0.85} t={t} pose="walk" dir={1} o={6} outfit="coat" hairStyle="hat" light={1} />}
    <Fog t={t} k={fog} y={GY - 80} />
    <Dark k={dark} x={960} y={GY - 200} r={1100} id={'sd' + b.id} />
    {ev === 'switchon' && sw > 0 && sw < 1 && <rect x={-200} y={-200} width={2320} height={1480} fill="#fff3cf" opacity={Math.sin(sw * Math.PI) * 0.35} />}
    <Head t={t} b={b} />
  </g>;
};

// ===================== BED =====================
export const BedScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const u = prog(t, b); const lt = loc(t, b);
  const ph = p.phase;
  const up1 = ph === 'wake' ? ease(pr(u, 0.25, 0.6)) : ph === 'awake' ? 1 : ph === 'second' ? 1 - ease(pr(u, 0.15, 0.5)) : ph === 'screen' ? 0.55 : 0;
  const up2 = ph === 'awake' ? 1 : ph === 'second' ? 1 - ease(pr(u, 0.05, 0.4)) : ph === 'wake' ? ease(pr(u, 0.55, 0.85)) * 0.6 : 0;
  const candle = ph === 'awake' ? 1 : ph === 'wake' ? ease(pr(u, 0.7, 0.9)) : ph === 'second' ? 1 - ease(pr(u, 0.3, 0.6)) : 0;
  const moonX = ph === 'sleep' ? 380 : ph === 'second' ? 470 : 430;
  const hrs = ph === 'sleep' ? lerp(21, 23.5, u) : ph === 'wake' ? lerp(0.2, 1, u) : ph === 'awake' ? lerp(1, 1.8, u) : ph === 'second' ? lerp(2, 4, u) : 23;
  return <g>
    <rect x={-200} y={-200} width={2320} height={1480} fill="#0b1748" />
    <rect x={260} y={200} width={360} height={340} fill="#050b28" stroke="#2a4aa0" strokeWidth={10} /><g clipPath={`url(#win${b.id})`}><clipPath id={`win${b.id}`}><rect x={265} y={205} width={350} height={330} /></clipPath><StarField t={t} n={60} y1={600} seed={4} /><Moon x={moonX} y={300} r={34} /></g>
    <line x1={440} y1={200} x2={440} y2={540} stroke="#2a4aa0" strokeWidth={8} /><line x1={260} y1={370} x2={620} y2={370} stroke="#2a4aa0" strokeWidth={8} />
    <rect x={-200} y={GY - 40} width={2320} height={600} fill="#081030" />
    <rect x={640} y={GY - 230} width={40} height={240} fill="#4a2a18" /><rect x={1440} y={GY - 160} width={40} height={170} fill="#4a2a18" /><rect x={660} y={GY - 120} width={800} height={70} rx={10} fill="#5a3418" /><rect x={680} y={GY - 160} width={760} height={50} rx={14} fill="#d9d2bd" />
    <Sleeper x={960} y={GY - 140} t={t} up={up1} seed={0} dir={1} {...{skin: '#e8b88c', hair: '#3a2418'}} />
    <Sleeper x={1160} y={GY - 150} t={t} up={up2} seed={2} dir={-1} {...{skin: '#c68a5e', hair: '#14142b'}} />
    <rect x={1520} y={GY - 130} width={160} height={130} fill="#3a2414" /><Candle x={1600} y={GY - 130} s={0.8} t={t} on={candle} />
    {ph === 'screen' && <g><rect x={850} y={GY - 300} width={50} height={86} rx={8} fill="#cfe0ff" /><Glow x={875} y={GY - 260} r={240} k="glowB" o={1} /><g transform="translate(1250 300)"><text x={0} y={0} fontFamily="Inter" fontWeight={800} fontSize={30} letterSpacing={3} fill="#c9d4ff">MELATONIN</text><rect x={0} y={16} width={300} height={22} rx={11} fill="#1a2a66" /><rect x={0} y={16} width={300 * lerp(1, 0.35, ease(pr(u, 0.2, 0.8)))} height={22} rx={11} fill={C.gold} /></g></g>}
    {(p.clock || ph !== 'screen') && <WallClock x={1700} y={300} hrs={hrs} />}
    <Zz x={900} y={GY - 230} t={t} k={ph === 'sleep' ? 1 : ph === 'second' ? ease(pr(u, 0.5, 0.7)) : 0} />
    <Dark k={0.25 + 0.4 * (1 - candle) * (ph === 'screen' ? 0.3 : 1)} x={1600} y={GY - 250} r={900} id={'bd' + b.id} />
    <Head t={t} b={b} />
  </g>;
};

// ===================== LAB =====================
export const LabScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const u = prog(t, b); const lt = loc(t, b);
  const on = ease(pr(u, 0.3, 0.42));
  const who = p.who === 'swan' ? {o: 6, hairStyle: 'short', outfit: 'coat'} : p.who === 'edison' ? {o: 0, hairStyle: 'short', outfit: 'coat'} : {o: 3, hairStyle: 'short', outfit: 'coat'};
  let dev: React.ReactNode = null; let glowX = 1180, glowY = 520, glowR = 300, glowK = 0.3;
  if (p.dev === 'gas') { const g = ease(pr(u, 0.35, 0.5)); dev = <g><Fire x={1000} y={GY - 120} s={0.25} t={t} /><ellipse cx={1000} cy={GY - 190} rx={70} ry={60} fill="#cfe0ff" opacity={0.3} stroke="#9fb0e0" strokeWidth={3} /><ellipse cx={1000} cy={GY - 170} rx={56} ry={30} fill="#1a1a2a" /><path d="M 1060 230 Q 1100 200 1200 200 L 1380 200 L 1380 300" transform={`translate(0 ${GY - 450})`} stroke="#8a90a8" strokeWidth={10} fill="none" /><rect x={1370} y={GY - 160} width={20} height={14} fill="#8a90a8" /><Flame x={1380} y={GY - 162} t={t} on={g} s={1.6} /></g>; glowX = 1380; glowY = GY - 220; glowK = 0.5 * g; }
  if (p.dev === 'kerosene') { dev = <g><path d="M 960 400 L 1000 400 L 1000 470 Q 1080 520 1060 600 Q 1040 660 980 660 Q 920 660 900 600 Q 880 520 960 470 Z" transform={`translate(0 ${GY - 760})`} fill="#cfe0ff" opacity={0.3} stroke="#9fb0e0" strokeWidth={3} /><rect x={905} y={GY - 200} width={150} height={50} fill="#3a2410" opacity={0.7} /><g transform={`translate(1300 ${GY - 120})`}><ellipse cx={0} cy={0} rx={70} ry={18} fill="#7a5a2a" /><path d="M -60 0 Q -66 -80 0 -86 Q 66 -80 60 0 Z" fill="#c9a24a" opacity={0.5} /><path d="M -22 -110 Q -32 -170 -18 -230 L 18 -230 Q 32 -170 22 -110 Z" fill="#fff" opacity={0.18} stroke="#cfe0ff" strokeWidth={3} /><Flame x={0} y={-130} t={t} on={on} s={1.2} /></g></g>; glowX = 1300; glowY = GY - 260; glowK = 0.6 * on; }
  if (p.dev === 'battery') { dev = <g>{Array.from({length: 24}).map((_, i) => <g key={i} transform={`translate(${880 + (i % 8) * 70} ${GY - 120 - Math.floor(i / 8) * 80})`}><rect x={-24} y={-60} width={48} height={60} rx={6} fill="#2a3a7a" stroke="#6a7fc8" strokeWidth={3} /><rect x={-14} y={-74} width={8} height={16} fill="#b58a3a" /><rect x={6} y={-74} width={8} height={16} fill="#8a90a8" /></g>)}<path d={`M 860 ${GY - 330} Q 1100 ${GY - 420} 1420 ${GY - 330}`} stroke="#b58a3a" strokeWidth={5} fill="none" /></g>; glowK = 0.15; }
  if (p.dev === 'arc') { const flash = 0.75 + 0.25 * Math.sin(t * 40) * Math.sin(t * 13); dev = <g><rect x={900} y={GY - 300} width={240} height={22} rx={10} fill="#2a2a2a" /><rect x={1180} y={GY - 300} width={240} height={22} rx={10} fill="#2a2a2a" /><rect x={880} y={GY - 300} width={20} height={190} fill="#4a4f6a" /><rect x={1420} y={GY - 300} width={20} height={190} fill="#4a4f6a" />
    {p.spark && on > 0 && <g><path d={`M 1140 ${GY - 289} Q 1160 ${GY - 300 - 20 * Math.sin(t * 30)} 1180 ${GY - 289}`} stroke="#fff" strokeWidth={8} fill="none" /><Glow x={1160} y={GY - 290} r={900 * flash * on} k="glowW" o={1} /></g>}</g>; glowX = 1160; glowY = GY - 290; glowK = 0; }
  if (p.dev === 'bulb') { const bon = p.on ? on : p.many ? 0 : 0.15 * ease(pr(u, 0.4, 0.5)) * (u < 0.8 ? 1 : 0); dev = <g><rect x={1170} y={GY - 120} width={20} height={0} /><Bulb x={1180} y={GY - 130} s={1.3} t={t} on={p.on ? on * (0.92 + 0.08 * Math.sin(t * 5)) : bon} />
    {p.many && [0, 1, 2, 3, 4].map((i) => { const a = 0.15 + i * 0.15, d = a + 0.1; const o = ease(pr(u, a, a + 0.03)) * (1 - ease(pr(u, d, d + 0.03))); return <Bulb key={i} x={900 + i * 130 + (i > 1 ? 160 : 0)} y={GY - 330} s={0.55} t={t} on={o} />; })}
    {p.counter && <g><text x={1500} y={GY - 300} fontFamily="Inter" fontWeight={900} fontSize={88} fill={C.goldHot} stroke={C.navy0} strokeWidth={6} paintOrder="stroke">{(Math.min(13.5, Math.max(0, (u - 0.35) / 0.55 * 13.5))).toFixed(1)}</text><text x={1500} y={GY - 250} fontFamily="Inter" fontWeight={800} fontSize={30} letterSpacing={4} fill="#c9d4ff">HOURS</text></g>}</g>; glowK = 0; }
  if (p.dev === 'led') { const bl = p.blue ? ease(pr(u, 0.4, 0.6)) : 0; const white = p.blue ? ease(pr(u, 0.7, 0.9)) : 0; dev = <g transform={`translate(1180 ${GY - 240})`}><rect x={-160} y={-60} width={320} height={120} rx={14} fill="#1a2350" stroke="#6a7fc8" strokeWidth={3} />
    {[['#ff5a4a', 1], ['#5aff8a', 1], ['#5a8aff', bl]].map(([c, o], i) => <g key={i} opacity={0.3 + 0.7 * (o as number)}><circle cx={-90 + i * 90} cy={0} r={34} fill={c as string} /><circle cx={-90 + i * 90} cy={0} r={70} fill={c as string} opacity={0.25 * (o as number)} /></g>)}
    {white > 0 && <g><Glow x={0} y={-160} r={420 * white} k="glowW" o={white} /><circle cx={0} cy={-160} r={50 * white} fill="#fffaf0" /></g>}</g>; glowK = 0; }
  return <g>
    <rect x={-200} y={-200} width={2320} height={1480} fill="#0b1748" />
    {Array.from({length: 6}).map((_, i) => <rect key={i} x={140 + i * 300} y={240} width={180} height={18} fill="#1a2a66" />)}
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={160 + i * 140} y={200 - (i % 3) * 20} width={30} height={40 + (i % 3) * 20} rx={6} fill="#24357a" opacity={0.8} />)}
    <rect x={-200} y={GY - 40} width={2320} height={600} fill="#081030" />
    <rect x={760} y={GY - 120} width={900} height={30} rx={6} fill="#5a3418" /><rect x={800} y={GY - 90} width={24} height={150} fill="#3a2010" /><rect x={1600} y={GY - 90} width={24} height={150} fill="#3a2010" />
    {glowK > 0 && <Glow x={glowX} y={glowY} r={glowR * 2} o={glowK} />}
    {dev}
    <P x={560} y={GY + 30} s={1.0} t={t} pose={p.dev === 'arc' && on > 0 ? 'point' : 'work'} dir={1} {...who} light={1} mouth={on > 0.5 && p.dev === 'bulb' ? 'smile' : undefined} />
    {p.who === 'edison' && !p.many && <P x={320} y={GY + 40} s={0.9} t={t} pose="stand" dir={1} o={5} outfit="coat" hairStyle="cap" light={1} />}
    <Dark k={p.dev === 'arc' && on > 0 ? 0 : 0.35} x={1180} y={GY - 250} r={900} id={'ld' + b.id} />
    <Head t={t} b={b} />
  </g>;
};

// ===================== ROOM =====================
export const RoomScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const u = prog(t, b); const m = p.mode;
  if (m === 'compare') {
    const k = ease(pr(u, 0.1, 0.4));
    return <g><rect x={-200} y={-200} width={1160} height={1480} fill="#0a1238" /><rect x={960} y={-200} width={1160} height={1480} fill="#1a3274" />
      <rect x={-200} y={GY - 40} width={1160} height={600} fill="#060c28" /><rect x={960} y={GY - 40} width={1160} height={600} fill="#10215a" />
      <Candle x={480} y={GY - 160} s={1} t={t} /><rect x={380} y={GY - 160} width={200} height={20} fill="#3a2414" /><P x={300} y={GY + 30} s={0.9} t={t} pose="sit" dir={1} o={1} outfit="coat" light={1} />
      <Dark k={0.7} x={480} y={GY - 220} r={420} id={'rc1' + b.id} />
      {[1150, 1440, 1730].map((x, i) => <g key={i} opacity={k}><Bulb x={x} y={260} s={0.6} t={t} on={1} /><line x1={x} y1={-200} x2={x} y2={110} stroke="#0a1233" strokeWidth={4} /></g>)}
      <rect x={1240} y={GY - 160} width={320} height={110} rx={10} fill="#2a4aa0" /><P x={1650} y={GY + 30} s={0.9} t={t} pose="phone" dir={-1} o={3} outfit="modern" light={-1} />
      <line x1={960} y1={-200} x2={960} y2={1300} stroke={C.gold} strokeWidth={6} />
      <Lbl x={480} y={250} size={90} sp={2}>1800</Lbl><Lbl x={1440} y={250 + 120} size={90} sp={2} k={k}>2000</Lbl><Head t={t} b={b} /></g>;
  }
  const fireOn = m === 'poor' || m === 'chandler' || m === 'secret';
  const lightX = m === 'rush' ? 1100 : 520;
  return <g>
    <rect x={-200} y={-200} width={2320} height={1480} fill="#0b1640" />
    <rect x={-200} y={GY - 40} width={2320} height={600} fill="#070d2a" />
    {fireOn && <g><rect x={300} y={GY - 360} width={440} height={360} fill="#1a2350" /><rect x={360} y={GY - 260} width={320} height={260} fill="#050817" /><Fire x={520} y={GY - 10} s={0.55} t={t} /></g>}
    <rect x={1500} y={260} width={260} height={260} fill="#050b28" stroke="#2a4aa0" strokeWidth={8} /><g clipPath={`url(#rw${b.id})`}><clipPath id={`rw${b.id}`}><rect x={1504} y={264} width={252} height={252} /></clipPath><StarField t={t} n={40} y1={600} seed={12} />
      {m === 'secret' && <P x={lerp(1420, 1860, u)} y={560} s={0.9} t={t} pose="walk" dir={1} o={7} outfit="coat" hairStyle="hat" body="#0b1230" skin="#0b1230" hair="#0b1230" rim={0} />}</g>
    {m === 'poor' && <g><P x={800} y={GY + 30} s={0.95} t={t} pose="work" dir={-1} o={4} outfit="dress" hairStyle="bun" light={-1} /><P x={1000} y={GY + 30} s={0.7} t={t} pose="sit" dir={-1} o={6} outfit="tunic" light={-1} /><P x={1220} y={GY + 30} s={0.95} t={t} pose="talk" dir={-1} o={1} outfit="tunic" hairStyle="cap" light={-1} />
      <g transform={`translate(860 ${GY - 60}) rotate(${t * 200})`}><circle r={26} fill="none" stroke="#b58a3a" strokeWidth={5} /><line x1={-26} y1={0} x2={26} y2={0} stroke="#b58a3a" strokeWidth={4} /></g></g>}
    {m === 'chandler' && <g><rect x={460} y={GY - 120} width={120} height={80} rx={10} fill="#2a2f45" /><g transform={`translate(0 ${-60 + 50 * Math.abs(Math.sin(t * 1.2))})`}><rect x={380} y={GY - 360} width={280} height={10} fill="#5a3418" />{Array.from({length: 7}).map((_, i) => <rect key={i} x={396 + i * 38} y={GY - 350} width={14} height={140} rx={6} fill="#e8dcb8" />)}</g>
      <P x={800} y={GY + 30} s={0.95} t={t} pose="work" dir={-1} o={5} outfit="tunic" hairStyle="cap" light={-1} />{Array.from({length: 6}).map((_, i) => { const w = (t * 0.3 + i / 6) % 1; return <circle key={i} cx={520 + Math.sin(w * 6 + i) * 30} cy={GY - 140 - w * 300} r={20 + w * 40} fill="#6a6f8a" opacity={(1 - w) * 0.25} />; })}</g>}
    {m === 'secret' && <g><rect x={470} y={GY - 110} width={100} height={70} rx={10} fill="#2a2f45" /><P x={760} y={GY + 30} s={0.9} t={t} pose="work" dir={-1} o={2} outfit="dress" hairStyle="bun" light={-1} look={Math.sin(t) > 0 ? 1 : 0} /></g>}
    {m === 'rush' && <g><rect x={900} y={GY - 160} width={420} height={24} rx={6} fill="#5a3418" /><g transform={`translate(1100 ${GY - 160}) scale(0.6)`}><rect x={-60} y={-20} width={120} height={24} rx={6} fill="#5a3418" /><rect x={-8} y={-230} width={16} height={210} fill="#2a2f45" /><line x1={8} y1={-234} x2={140} y2={-280} stroke="#d9d2bd" strokeWidth={6} /><Flame x={140} y={-280} t={t} s={0.9} /></g><P x={1320} y={GY + 30} s={0.95} t={t} pose="sit" dir={-1} o={1} outfit="tunic" light={-1} /><rect x={1180} y={GY - 210} width={60} height={44} fill="#e8dcb8" transform={`rotate(-20 1210 ${GY - 190})`} /></g>}
    <Dark k={0.55} x={m === 'rush' ? 1184 : lightX} y={m === 'rush' ? GY - 330 : GY - 120} r={m === 'rush' ? 520 : 900} id={'rd' + b.id} />
    <Head t={t} b={b} />
  </g>;
};

// ===================== HOUSE (Murdoch) =====================
export const HouseScene: React.FC<SP> = ({t, b}) => {
  const u = prog(t, b); const cue = Wt(b.id, b.sc.cue, 0.55);
  return <g><SkyGrad id={'hs' + b.id} /><StarField t={t} n={240} y1={500} /><Moon x={300} y={180} r={36} /><Hills y={GY - 20} seed={21} amp={40} col="#081236" /><GroundBand />
    <rect x={760} y={GY - 330} width={520} height={330} fill="#16306e" /><path d="M 740 530 L 1020 360 L 1300 530 Z" transform={`translate(0 ${GY - 860})`} fill="#0e1d52" /><rect x={1180} y={GY - 470} width={40} height={90} fill="#16306e" />
    {[[820, GY - 280], [960, GY - 280], [1100, GY - 280], [820, GY - 150], [1100, GY - 150]].map(([x, y], i) => { const on = ease(pr(t, cue + i * 0.35, cue + i * 0.35 + 0.3)); return <g key={i}><rect x={x} y={y} width={90} height={90} fill={on > 0 ? '#ffd27a' : '#0a1536'} opacity={0.3 + 0.7 * on} /><Glow x={x + 45} y={y + 45} r={150 * on} o={0.6} /></g>; })}
    <rect x={960} y={GY - 140} width={80} height={140} fill="#0a1440" />
    <rect x={300} y={GY - 160} width={240} height={160} fill="#12245a" /><Fire x={420} y={GY - 10} s={0.25} t={t} /><path d={`M 540 ${GY - 80} L 700 ${GY - 80} L 700 ${GY - 200} L 760 ${GY - 200}`} stroke="#8a90a8" strokeWidth={10} fill="none" />
    <P x={620} y={GY + 40} s={0.9} t={t} pose={u > 0.5 ? 'cheer' : 'point'} dir={1} o={3} outfit="coat" hairStyle="short" light={1} />
    <Head t={t} b={b} /></g>;
};
