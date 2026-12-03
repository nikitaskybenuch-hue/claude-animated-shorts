// Episode 8 scenes, part B: data cards, mysteries, grid, planet, and the rest.
import React from 'react';
import {Glow, Fire, Building, genCity} from '../World';
import {Person, OUTFITS} from '../Person2';
import {C, Wt} from './timeline';
import {clamp, lerp, ease, easeOut, pr, rnd, GY, FONT, Lbl, Big, SkyGrad, StarField, Moon, GroundBand, Hills, Flame, Candle, OilLamp, Lantern, StreetLamp, Bulb, Torch, Dark, Rays, MilkyWay, flick} from './kit';
import {SP, loc, prog, Head} from './scenesA';

const O = (i: number) => OUTFITS[i % OUTFITS.length];
const PK = 1.2;
const P: React.FC<any> = (p) => <Person alive {...O(p.o ?? 0)} {...p} s={(p.s ?? 1) * PK} />;
const Bg: React.FC<{t: number; id: string; vis?: number; glow?: number}> = ({t, id, vis = 0.7, glow = 0}) => <g><SkyGrad id={id} glow={glow} /><StarField t={t} n={200} vis={vis} /></g>;

// small icons of the light ladder (shared with the composition)
export const LightIcon: React.FC<{i: number; x: number; y: number; s?: number; t: number; on?: number}> = ({i, x, y, s = 1, t, on = 1}) => {
  const col = on > 0.5 ? C.goldHot : '#4a5fa8';
  let g: React.ReactNode;
  switch (i) {
    case 0: g = <path d="M 0 30 C -26 10 -18 -14 0 -34 C 4 -16 22 -8 18 12 C 16 24 8 30 0 30 Z" fill={col} />; break;
    case 1: g = <path d="M -34 10 Q -34 -14 0 -14 Q 26 -14 30 -4 L 46 -6 Q 50 2 44 6 L 28 8 Q 16 20 -8 18 Q -34 16 -34 10 Z" fill={col} />; break;
    case 2: g = <g><rect x={-10} y={-14} width={20} height={46} rx={3} fill={col} /><path d="M 0 -18 C -8 -26 -4 -36 0 -42 C 4 -36 8 -26 0 -18 Z" fill={col} /></g>; break;
    case 3: g = <g><rect x={-14} y={-24} width={28} height={40} fill="none" stroke={col} strokeWidth={5} /><path d="M -18 -24 L 0 -36 L 18 -24 Z" fill={col} /><circle cx={0} cy={-4} r={6} fill={col} /></g>; break;
    case 4: g = <g><rect x={-3} y={-10} width={6} height={44} fill={col} /><path d="M -14 -36 L 14 -36 L 9 -10 L -9 -10 Z" fill="none" stroke={col} strokeWidth={5} /><circle cx={0} cy={-22} r={5} fill={col} /></g>; break;
    case 5: g = <g><path d="M -10 20 Q -28 -4 -24 -18 Q -18 -40 0 -40 Q 18 -40 24 -18 Q 28 -4 10 20 Z" fill="none" stroke={col} strokeWidth={5} /><rect x={-10} y={22} width={20} height={12} fill={col} /></g>; break;
    case 6: g = <g><path d="M -20 34 L 0 -36 L 20 34 M -14 10 L 14 10 M -24 -16 L 24 -16" stroke={col} strokeWidth={5} fill="none" /></g>; break;
    case 7: g = <g><rect x={-22} y={-8} width={44} height={20} rx={4} fill={col} /><path d="M -14 -8 L -14 -20 M 0 -8 L 0 -24 M 14 -8 L 14 -20" stroke={col} strokeWidth={5} /></g>; break;
    case 8: g = <g><circle r={30} fill="none" stroke={col} strokeWidth={5} /><circle cx={-8} cy={-6} r={4} fill={col} /><circle cx={10} cy={4} r={4} fill={col} /><circle cx={0} cy={14} r={3} fill={col} /></g>; break;
    default: g = <path d="M 0 -34 L 8 -10 L 34 -10 L 13 6 L 21 32 L 0 16 L -21 32 L -13 6 L -34 -10 L -8 -10 Z" fill={col} />;
  }
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{on > 0.5 && <Glow x={0} y={0} r={60} o={0.5 * on} />}{g}</g>;
};

// ===================== STAT =====================
export const StatScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const lt = loc(t, b);
  return <g><Bg t={t} id={'s' + b.id} vis={0.5} /><Rays x={960} y={480} t={t} k={easeOut(pr(lt, 0, 1))} />
    <Lbl y={290} size={48} k={easeOut(pr(lt, 0.15, 0.8))} fill="#c9d4ff">{p.label}</Lbl>
    <Big y={560} k={easeOut(pr(lt, 0.35, 1.1))} size={220}>{p.big}</Big>
    {p.sub && <Lbl y={680} size={32} sp={3} k={easeOut(pr(lt, 0.9, 1.6))} fill={C.gold}>{p.sub}</Lbl>}
  </g>;
};

// ===================== COMPARE =====================
export const CompareScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const lt = loc(t, b); const bars = p.bars as [string, string, number, string][];
  return <g><Bg t={t} id={'c' + b.id} vis={0.4} />
    <Lbl y={170} size={52} k={easeOut(pr(lt, 0.1, 0.7))}>{p.label}</Lbl>
    {bars.map(([name, , v, disp], i) => { const y = 330 + i * (bars.length > 2 ? 150 : 210); const k = ease(pr(lt, 0.6 + i * 0.8, 1.8 + i * 0.8)); const w = 1000 * (p.log ? Math.max(0.02, v) : v) * k; const inside = w > 640;
      return <g key={i}><text x={520} y={y + 62} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={name.length > 9 ? 38 : 46} fill={C.white} stroke={C.navy0} strokeWidth={6} paintOrder="stroke" opacity={easeOut(pr(lt, 0.4 + i * 0.8, 0.9 + i * 0.8))}>{name}</text>
        <rect x={560} y={y} width={1000} height={90} rx={14} fill="#12245a" opacity={0.7} /><rect x={560} y={y} width={Math.max(0, w)} height={90} rx={14} fill={i === bars.length - 1 ? C.gold : '#ffab3d'} /><Glow x={560 + w} y={y + 45} r={120 * k} o={0.5} />
        <text x={inside ? 560 + w - 24 : 580 + Math.max(w, 10) + 20} y={y + 58} textAnchor={inside ? 'end' : 'start'} fontFamily={FONT} fontWeight={800} fontSize={30} letterSpacing={2} fill={inside ? C.navy0 : C.goldHot} stroke={inside ? 'none' : C.navy0} strokeWidth={5} paintOrder="stroke" opacity={k}>{disp}</text></g>; })}
  </g>;
};

// ===================== COST (hours of work for light) =====================
export const CostScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const lt = loc(t, b); const u = prog(t, b); const today = p.big === 'SECONDS';
  const n = today ? 1 : Math.round(lerp(0, 40, ease(pr(u, 0.15, 0.75))));
  return <g><Bg t={t} id={'k' + b.id} vis={0.5} />
    <Lbl y={160} size={50} k={easeOut(pr(lt, 0.1, 0.7))}>{p.label}</Lbl>
    <g transform="translate(470 560)"><OilLamp kind="clay" x={0} y={60} s={1.4} t={t} /><Glow x={60} y={-20} r={300} o={0.3} /></g>
    {p.big !== '?' && <g transform="translate(900 300)">{Array.from({length: 40}).map((_, i) => { const on = i < n; const x = (i % 10) * 82, y = Math.floor(i / 10) * 92;
      return <g key={i} transform={`translate(${x} ${y})`} opacity={on ? 1 : 0.18}><circle cx={30} cy={30} r={30} fill={on ? '#ffab3d' : '#1a2a66'} /><line x1={30} y1={30} x2={30} y2={10} stroke="#0a1233" strokeWidth={5} /><line x1={30} y1={30} x2={44} y2={36} stroke="#0a1233" strokeWidth={5} /></g>; })}
      <text x={390} y={420} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={C.goldHot} stroke={C.navy0} strokeWidth={6} paintOrder="stroke">{today ? 'A FEW SECONDS' : p.big}</text></g>}
    {p.big === '?' && <Big y={620} k={easeOut(pr(lt, 0.5, 1.2))} size={300}>?</Big>}
    {p.sub && <Lbl y={830} size={30} sp={3} fill="#c9d4ff" k={easeOut(pr(lt, 1, 1.6))}>{p.sub}</Lbl>}
  </g>;
};

// ===================== QUESTION (mystery cards) =====================
const MIcon: React.FC<{n: number; x: number; y: number; s?: number; col?: string}> = ({n, x, y, s = 1, col = C.goldHot}) => <g transform={`translate(${x} ${y}) scale(${s})`}>
  {n === 1 ? <path d="M 20 -40 A 44 44 0 1 0 20 40 A 34 34 0 1 1 20 -40 Z" fill={col} /> : n === 2 ? <g><path d="M -14 28 Q -40 -4 -34 -24 Q -26 -54 0 -54 Q 26 -54 34 -24 Q 40 -4 14 28 Z" fill="none" stroke={col} strokeWidth={8} /><rect x={-14} y={32} width={28} height={16} fill={col} /></g>
    : <path d="M 0 -46 L 11 -14 L 46 -14 L 18 8 L 29 42 L 0 21 L -29 42 L -18 8 L -46 -14 L -11 -14 Z" fill={col} />}</g>;
export const QuestionScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const lt = loc(t, b); const solved = !!p.solved; const k = easeOut(pr(lt, 0.1, 0.7)); const stamp = solved ? ease(pr(lt, 0.9, 1.3)) : 0;
  const pulse = 1 + 0.04 * Math.sin(t * 4);
  return <g><Bg t={t} id={'q' + b.id} vis={0.45} />
    {[0, 1, 2].map((i) => { const w = (t * 0.25 + i / 3) % 1; return <circle key={i} cx={960} cy={420} r={160 + w * 500} fill="none" stroke={C.gold} strokeWidth={3} opacity={(1 - w) * 0.25} />; })}
    <Lbl y={175} size={34} sp={14} k={k} fill={C.gold}>{solved ? `MYSTERY ${p.n} OF 3 · ANSWER` : `MYSTERY ${p.n} OF 3`}</Lbl>
    <g transform={`translate(960 420) scale(${k * pulse}) translate(-960 -420)`}><circle cx={960} cy={420} r={130} fill="#0b1b55" stroke={C.gold} strokeWidth={6} /><MIcon n={p.n} x={960} y={420} s={1.6} /><Glow x={960} y={420} r={360} o={0.3} /></g>
    {!solved && <text x={960 + 190} y={330} fontFamily={FONT} fontWeight={900} fontSize={150} fill={C.goldHot} opacity={k * (0.7 + 0.3 * Math.sin(t * 5))}>?</text>}
    <Lbl y={680} size={58} sp={2} k={easeOut(pr(lt, 0.35, 1))} fill={C.white}>{p.text}</Lbl>
    {p.sub && <Lbl y={750} size={30} sp={3} k={easeOut(pr(lt, 1, 1.6))} fill="#c9d4ff">{p.sub}</Lbl>}
    {solved && <g opacity={stamp} transform={`translate(1360 330) rotate(-12) scale(${lerp(1.6, 1, stamp)})`}><rect x={-150} y={-50} width={300} height={100} rx={16} fill="none" stroke={C.gold} strokeWidth={8} /><text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} letterSpacing={6} fill={C.gold}>SOLVED</text></g>}
  </g>;
};

// ===================== TITLE =====================
export const TitleScene: React.FC<SP> = ({t, b}) => {
  const lt = loc(t, b); const u = prog(t, b); const k = easeOut(pr(lt, 0.3, 1.2));
  return <g><SkyGrad id={'ti' + b.id} /><StarField t={t} n={320} band={0.6} />
    <Hills y={GY + 20} seed={31} amp={50} col="#050b26" />
    {Array.from({length: 40}).map((_, i) => { const on = ease(pr(u, 0.1 + i * 0.015, 0.2 + i * 0.015)); return <circle key={i} cx={60 + i * 46} cy={GY + 40 + (i % 4) * 10} r={4} fill={C.goldHot} opacity={on} />; })}
    <Fire x={960} y={GY + 60} s={0.5} t={t} />
    <text x={960} y={430} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={116} letterSpacing={2} fill={C.goldHot} stroke={C.navy0} strokeWidth={10} paintOrder="stroke" opacity={k}>HOW HUMANS</text>
    <text x={960} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={116} letterSpacing={2} fill={C.white} stroke={C.navy0} strokeWidth={10} paintOrder="stroke" opacity={easeOut(pr(lt, 0.8, 1.7))}>CONQUERED THE NIGHT</text>
    <Lbl y={650} size={32} sp={12} fill={C.gold} k={easeOut(pr(lt, 1.6, 2.4))}>A HUMANITY FILM</Lbl>
  </g>;
};

// ===================== TIMELINE =====================
export const TimelineScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const lt = loc(t, b); const items = p.items as [number, string][]; const n = items.length;
  const icon = (lab: string) => /FIRE/.test(lab) ? 0 : /STONE|CLAY|ROMAN|BABYLON/.test(lab) ? 1 : /CANDLE/.test(lab) ? 2 : /GAS/.test(lab) ? 4 : /BULB/.test(lab) ? 5 : /LED/.test(lab) ? 7 : 3;
  const fmt = (y: number) => y <= -10000 ? `${Math.round(-y / 1000).toLocaleString('en-US')},000 YRS AGO` : y < 0 ? `${-y} BC` : `AD ${y}`;
  return <g><Bg t={t} id={'tl' + b.id} vis={0.5} /><Lbl y={170} size={52} k={easeOut(pr(lt, 0.1, 0.7))}>{p.label}</Lbl>
    <line x1={200} y1={560} x2={200 + 1520 * ease(pr(lt, 0.3, 1.8))} y2={560} stroke={C.gold} strokeWidth={6} />
    {items.map(([y, lab], i) => { const x = 200 + (1520 / (n - 1)) * i; const k = easeOut(pr(lt, 0.5 + i * (Math.max(1.2, (b.b - b.a - 2) / n)), 1.1 + i * (Math.max(1.2, (b.b - b.a - 2) / n))));
      return <g key={i} opacity={k}><circle cx={x} cy={560} r={14} fill={C.goldHot} /><LightIcon i={icon(lab)} x={x} y={440} s={1.4} t={t} on={k} />
        <text x={x} y={640} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.white} stroke={C.navy0} strokeWidth={5} paintOrder="stroke">{lab}</text>
        <text x={x} y={690} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing={2} fill="#c9d4ff">{fmt(y)}</text></g>; })}
  </g>;
};

// ===================== SEA (whalers) =====================
export const SeaScene: React.FC<SP> = ({t, b}) => {
  const u = prog(t, b);
  return <g><SkyGrad id={'se' + b.id} /><StarField t={t} n={240} y1={560} /><Moon x={1500} y={190} r={40} />
    <rect x={-200} y={600} width={2320} height={700} fill="#071a52" />
    {Array.from({length: 7}).map((_, i) => <path key={i} d={Array.from({length: 26}).map((_, j) => `${j ? 'L' : 'M'} ${-100 + j * 90} ${620 + i * 60 + Math.sin(t * 1.4 + j * 0.8 + i) * (8 + i * 2)}`).join(' ')} stroke="#1d3a86" strokeWidth={4} fill="none" opacity={0.7} />)}
    <g transform={`translate(${lerp(500, 900, u)} ${650 + Math.sin(t * 1.3) * 8}) rotate(${Math.sin(t * 1.1) * 3})`}>
      <path d="M -230 0 L 230 0 L 190 70 L -200 70 Z" fill="#2a1a10" stroke={C.gold} strokeWidth={4} /><rect x={-6} y={-330} width={12} height={330} fill="#2a1a10" /><rect x={-140} y={-300} width={12} height={300} fill="#2a1a10" transform="translate(80 0)" />
      <path d="M 10 -310 Q 130 -200 10 -60 Z" fill="#d9d2bd" /><path d="M -10 -280 Q -150 -180 -10 -60 Z" fill="#c9c2ad" /><Lantern x={200} y={-60} t={t} s={0.7} /></g>
    <g transform={`translate(1450 ${700 + Math.sin(t * 0.9) * 10})`} opacity={0.9}><path d="M 0 0 Q 30 -80 0 -120 Q 50 -100 60 -150 Q 70 -100 120 -120 Q 90 -80 120 0 Z" fill="#050b26" /></g>
    <Head t={t} b={b} /></g>;
};

// ===================== STATION (gasworks / Pearl Street / dark city) =====================
export const StationScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const u = prog(t, b); const lt = loc(t, b); const cue = Wt(b.id, p.cue, 0.35);
  const city = React.useMemo(() => genCity(77, 900, 2000, {minH: 220, maxH: 380, minW: 120, maxW: 200, color: '#13275c', roofs: ['flat', 'gable'], dens: 0.6, chim: 0.3}), []);
  const wave = p.mode === 'dark' ? 0 : p.wires ? ease(pr(t, cue, cue + 4)) : p.mode === 'gasworks' ? ease(pr(u, 0.25, 0.9)) : 0.15;
  return <g><SkyGrad id={'sn' + b.id} /><StarField t={t} n={220} y1={480} />
    {city.map((q, i) => { const on = clamp((wave * 1.3 - (q.x - 900) / 1100) * 3); return <Building key={i} b={q} t={t} lit={p.mode === 'dark' ? 0.02 : on} y={GY} />; })}
    {p.mode === 'gasworks' ? <g>{[200, 520].map((x, i) => <g key={i}><rect x={x} y={GY - 260 + i * 30} width={260} height={260 - i * 30} rx={10} fill="#1a2f6e" stroke="#2f55b5" strokeWidth={4} />{[0, 1, 2].map((j) => <line key={j} x1={x} y1={GY - 200 + j * 70} x2={x + 260} y2={GY - 200 + j * 70} stroke="#2f55b5" strokeWidth={3} />)}</g>)}
      {[1000, 1300, 1600].map((x, i) => <StreetLamp key={i} x={x} t={t} kind="gas" on={ease(pr(u, 0.3 + i * 0.15, 0.4 + i * 0.15))} h={260} seed={i} />)}
      <path d={`M 780 ${GY + 30} L 1800 ${GY + 30}`} stroke="#8a90a8" strokeWidth={10} strokeDasharray="30 10" /></g>
      : <g><rect x={120} y={GY - 360} width={560} height={360} fill="#1a2f6e" /><rect x={160} y={GY - 520} width={50} height={170} fill="#12245a" /><rect x={260} y={GY - 560} width={50} height={210} fill="#12245a" />
        {Array.from({length: 6}).map((_, i) => <rect key={i} x={160 + i * 84} y={GY - 300} width={56} height={120} fill={p.mode === 'dark' ? '#0a1536' : '#ffd27a'} opacity={0.85} />)}
        <text x={400} y={GY - 380} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={36} fill={C.gold}>{p.mode === 'dark' ? '' : 'PEARL ST.'}</text>
        {p.mode !== 'dark' && Array.from({length: 8}).map((_, i) => { const w = (t * 0.6 + i / 8) % 1; return <circle key={i} cx={260 + Math.sin(i) * 20} cy={GY - 560 - w * 260} r={26 + w * 50} fill="#6a7fc8" opacity={(1 - w) * 0.2} />; })}
        {p.wires && <path d={`M 680 ${GY - 200} Q 900 ${GY - 140} ${lerp(680, 1900, ease(pr(t, cue - 1, cue + 3)))} ${GY - 200}`} stroke={C.gold} strokeWidth={5} fill="none" strokeDasharray="20 10" />}
        {p.mode === 'dark' && <Big y={420} k={easeOut(pr(lt, 1, 1.8))} size={200}>?</Big>}</g>}
    <GroundBand /><P x={lerp(700, 860, u)} y={GY + 50} s={0.85} t={t} pose={p.mode === 'dark' ? 'stand' : 'point'} dir={1} o={0} outfit="coat" hairStyle="tophat" light={1} />
    <Dark k={0.3} x={900} y={GY - 300} r={1200} id={'sd' + b.id} />
    <Head t={t} b={b} /></g>;
};

// ===================== VS (War of the Currents) =====================
export const VsScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const lt = loc(t, b); const fight = p.fight ? 1 : 0;
  const bolt = (x0: number, dir: number) => `M ${x0} 520 ` + Array.from({length: 8}).map((_, i) => `L ${x0 + dir * (i + 1) * 40} ${520 + (i % 2 ? -1 : 1) * (20 + 12 * Math.sin(t * 30 + i))}`).join(' ');
  return <g><Bg t={t} id={'vs' + b.id} vis={0.4} /><rect x={-200} y={-200} width={1160} height={1480} fill="#ff9a3d" opacity={0.05} /><rect x={960} y={-200} width={1160} height={1480} fill="#6fa0ff" opacity={0.06} />
    <Lbl x={480} y={300} size={130} sp={4} k={easeOut(pr(lt, 0.2, 0.8))}>DC</Lbl><Lbl x={1440} y={300} size={130} sp={4} k={easeOut(pr(lt, 0.6, 1.2))} fill={C.white}>AC</Lbl>
    <Lbl x={480} y={370} size={30} sp={3} fill="#c9d4ff" k={easeOut(pr(lt, 0.4, 1))}>EDISON</Lbl><Lbl x={1440} y={370} size={30} sp={3} fill="#c9d4ff" k={easeOut(pr(lt, 0.8, 1.4))}>WESTINGHOUSE · TESLA</Lbl>
    <P x={420} y={GY} s={1.1} t={t} pose={fight ? 'point' : 'talk'} dir={1} o={0} outfit="coat" light={1} /><P x={1500} y={GY} s={1.1} t={t} pose={fight ? 'point' : 'talk'} dir={-1} o={6} outfit="coat" hairStyle="short" light={-1} /><P x={1660} y={GY + 10} s={1.0} t={t} pose="stand" dir={-1} o={3} outfit="coat" light={-1} />
    {fight > 0 && <g><path d={bolt(600, 1)} stroke={C.gold} strokeWidth={8} fill="none" /><path d={bolt(1320, -1)} stroke="#cfe0ff" strokeWidth={8} fill="none" /><Glow x={960} y={520} r={260 + 60 * Math.sin(t * 20)} k="glowW" o={0.8} /></g>}
    {!fight && <g><path d={`M 600 560 L ${600 + 220 * ease(pr(lt, 1, 3))} 560`} stroke={C.gold} strokeWidth={10} /><path d={`M 1320 560 L ${1320 - 700 * ease(pr(lt, 2, 5))} 560`} stroke="#cfe0ff" strokeWidth={10} strokeDasharray="30 14" /><Lbl x={700} y={620} size={24} sp={2} fill={C.gold} k={easeOut(pr(lt, 2, 2.6))}>SHORT DISTANCE</Lbl><Lbl x={1100} y={520} size={24} sp={2} fill="#cfe0ff" k={easeOut(pr(lt, 4, 4.6))}>FAR</Lbl></g>}
    <rect x={-200} y={GY} width={2320} height={400} fill="#060c26" />
  </g>;
};

// ===================== FAIR (Chicago 1893) =====================
export const FairScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const lt = loc(t, b); const on = p.on ? 1 : ease(pr(lt, (b.b - b.a) - 2.5, (b.b - b.a) - 0.5)) * 0.4;
  const blds = [[160, 300, 180, 'dome'], [420, 260, 220, 'flat'], [700, 380, 260, 'dome'], [1020, 300, 240, 'flat'], [1320, 360, 220, 'dome'], [1600, 280, 240, 'flat']] as const;
  const wave = (x: number) => p.on ? clamp((lt * 1.3 - Math.abs(x - 960) / 600) * 2) : on;
  return <g><SkyGrad id={'fa' + b.id} glow={p.on ? 0.15 : 0} /><StarField t={t} n={220} y1={460} vis={p.on ? 0.6 : 1} />
    {p.on && [400, 1500].map((x, i) => <path key={i} d={`M ${x} 680 L ${x + Math.sin(t * 0.7 + i) * 400 - 40} -100 L ${x + Math.sin(t * 0.7 + i) * 400 + 40} -100 Z`} fill="#fff3cf" opacity={0.08} />)}
    {blds.map(([x, w, h, roof], i) => { const k = wave(x + w / 2); const y = 700;
      return <g key={i}><rect x={x} y={y - h} width={w} height={h} fill="#26408a" />{roof === 'dome' && <path d={`M ${x + 20} ${y - h} A ${w / 2 - 20} ${w * 0.35} 0 0 1 ${x + w - 20} ${y - h} Z`} fill="#2f4c9a" />}
        {Array.from({length: Math.floor(w / 40)}).map((_, j) => <rect key={j} x={x + 14 + j * 40} y={y - h + 30} width={12} height={h - 50} fill="#1d3474" />)}
        <path d={`M ${x} ${y - h} L ${x + w} ${y - h} M ${x} ${y} L ${x} ${y - h} M ${x + w} ${y} L ${x + w} ${y - h}`} stroke={C.goldHot} strokeWidth={5} strokeDasharray="2 12" strokeLinecap="round" opacity={k} />
        {roof === 'dome' && <path d={`M ${x + 20} ${y - h} A ${w / 2 - 20} ${w * 0.35} 0 0 1 ${x + w - 20} ${y - h}`} stroke={C.goldHot} strokeWidth={5} strokeDasharray="2 12" strokeLinecap="round" fill="none" opacity={k} />}
        <Glow x={x + w / 2} y={y - h / 2} r={w * 1.2 * k} o={0.4} /></g>; })}
    <rect x={-200} y={700} width={2320} height={160} fill="#0a1e5a" /><g transform="translate(0 1400) scale(1 -1)" opacity={0.25}>{blds.map(([x, w, h], i) => <rect key={i} x={x} y={700} width={w} height={h * 0.5} fill={C.gold} opacity={wave(x + w / 2)} />)}</g>
    <GroundBand />{Array.from({length: 9}).map((_, i) => <P key={i} x={200 + i * 190} y={GY + 60 + (i % 2) * 14} s={0.7} t={t} pose={p.on && Math.sin(t + i) > 0.3 ? 'cheer' : 'stand'} dir={(i % 2 ? -1 : 1) as 1 | -1} o={i} outfit={i % 3 ? 'coat' : 'dress'} hairStyle={i % 3 ? 'tophat' : 'bun'} back light={0} />)}
    <Head t={t} b={b} /></g>;
};

// ===================== MAP (network growth / world lights) =====================
const CITIES: [number, number, number][] = [[-74, 40.7, 1], [-87.6, 41.9, .8], [-118, 34, .9], [-122.4, 37.8, .6], [-95.4, 29.8, .6], [-80.2, 25.8, .5], [-77, 38.9, .6], [-71, 42.3, .5], [-112, 33.4, .4], [-104.9, 39.7, .4], [-122.3, 47.6, .5], [-79.4, 43.7, .6], [-73.6, 45.5, .5], [-99.1, 19.4, .9], [-46.6, -23.5, 1], [-43.2, -22.9, .7], [-58.4, -34.6, .7], [-77, -12, .5], [-74, 4.7, .5], [-0.1, 51.5, 1], [2.35, 48.85, .9], [13.4, 52.5, .7], [12.5, 41.9, .6], [-3.7, 40.4, .7], [4.9, 52.4, .6], [37.6, 55.7, .9], [30.3, 59.9, .5], [28.9, 41, .8], [31.2, 30, .9], [3.4, 6.5, .7], [36.8, -1.3, .4], [28, -26.2, .6], [18.4, -33.9, .4], [51.4, 35.7, .7], [46.7, 24.7, .5], [55.3, 25.3, .5], [72.9, 19.1, 1], [77.2, 28.6, 1], [88.4, 22.6, .8], [80.3, 13.1, .6], [90.4, 23.8, .7], [100.5, 13.8, .7], [106.8, -6.2, .9], [103.8, 1.35, .5], [121, 14.6, .7], [116.4, 39.9, 1], [121.5, 31.2, 1], [113.3, 23.1, .9], [114.2, 22.3, .7], [104, 30.6, .6], [126.98, 37.57, .9], [139.7, 35.7, 1], [135.5, 34.7, .8], [151.2, -33.9, .5], [145, -37.8, .5], [174.8, -36.8, .3], [-123.1, 49.3, .4], [-90.2, 38.6, .4], [-84.4, 33.7, .5], [-83, 42.3, .5]];
const proj = (lon: number, lat: number, z = 1, cx = 0, cy = 20): [number, number] => [960 + (lon - cx) * 4.6 * z, 470 - (lat - cy) * 5.2 * z];
const landBlobs: [number, number, number, number][] = [[-100, 45, 34, 18], [-60, -15, 16, 26], [15, 50, 22, 12], [20, 5, 20, 26], [90, 45, 48, 18], [80, 20, 14, 10], [135, -25, 18, 11], [-40, 72, 12, 8]];
export const MapScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const u = prog(t, b); const usa = p.mode === 'usa'; const z = usa ? 3.2 : 1; const cx = usa ? -92 : 10, cy = usa ? 38 : 20;
  const cities = usa ? CITIES.filter(([lon, lat]) => lon < -60 && lon > -130 && lat > 24 && lat < 50) : CITIES;
  return <g><rect x={-200} y={-200} width={2320} height={1480} fill="#030820" /><StarField t={t} n={120} vis={0.35} />
    {landBlobs.map(([lon, lat, rw, rh], i) => { const [x, y] = proj(lon, lat, z, cx, cy); return <ellipse key={i} cx={x} cy={y} rx={rw * 4.6 * z} ry={rh * 5.2 * z} fill="#0c1d52" opacity={0.8} />; })}
    {usa && cities.map(([lon, lat], i) => cities.slice(i + 1, i + 3).map(([l2, a2], j) => { const [x1, y1] = proj(lon, lat, z, cx, cy), [x2, y2] = proj(l2, a2, z, cx, cy); const k = ease(pr(u, 0.1 + i * 0.03, 0.3 + i * 0.03)); return <line key={i + '-' + j} x1={x1} y1={y1} x2={lerp(x1, x2, k)} y2={lerp(y1, y2, k)} stroke={C.gold} strokeWidth={2} opacity={0.5} />; }))}
    {cities.map(([lon, lat, w], i) => { const [x, y] = proj(lon, lat, z, cx, cy); const k = usa ? ease(pr(u, 0.05 + i * 0.03, 0.15 + i * 0.03)) : ease(pr(u, rnd(i, 3) * 0.6, rnd(i, 3) * 0.6 + 0.2));
      return <g key={i} opacity={k}><Glow x={x} y={y} r={(usa ? 60 : 40) * w} o={0.8} />{Array.from({length: 5}).map((_, j) => <circle key={j} cx={x + (rnd(i, j + 9) - 0.5) * 30 * w} cy={y + (rnd(i, j + 19) - 0.5) * 22 * w} r={2 + w * 2} fill="#ffe6a3" />)}</g>; })}
    {!usa && (() => { const [x1, y1] = proj(126.98, 37.57); const [x0, y0] = proj(125.75, 39.02); const k = ease(pr(u, 0.55, 0.7)); return <g opacity={k}><circle cx={x0} cy={y0} r={46} fill="none" stroke="#c9d4ff" strokeWidth={3} strokeDasharray="8 6" /><text x={x0 - 60} y={y0 - 60} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#c9d4ff">A DARK BORDER</text></g>; })()}
    <Head t={t} b={b} /></g>;
};

// ===================== EARTH =====================
export const EarthScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const u = prog(t, b); const r = 620; const cx = 960, cy = p.mode === 'rise' ? lerp(1500, 1250, ease(u)) : 1180;
  return <g><rect x={-200} y={-200} width={2320} height={1480} fill="#01030b" /><StarField t={t} n={300} y1={1000} />
    <circle cx={cx} cy={cy} r={r + 26} fill="#3a63d6" opacity={0.25} /><circle cx={cx} cy={cy} r={r} fill="#061238" />
    <clipPath id={`ea${b.id}`}><circle cx={cx} cy={cy} r={r} /></clipPath>
    <g clipPath={`url(#ea${b.id})`}>{landBlobs.map(([lon, lat, rw, rh], i) => { const x = cx + ((lon + t * 2 + 400) % 360 - 180) * 5; const y = cy - lat * 8 - 200; return <ellipse key={i} cx={x} cy={y} rx={rw * 6} ry={rh * 6} fill="#0c1d52" />; })}
      {CITIES.map(([lon, lat, w], i) => { const x = cx + ((lon + t * 2 + 400) % 360 - 180) * 5; const y = cy - lat * 8 - 200; return <g key={i}><Glow x={x} y={y} r={44 * w} o={0.7} /><circle cx={x} cy={y} r={3 + 3 * w} fill="#ffe6a3" /></g>; })}
      {p.mode === 'rise' && <rect x={cx + r * 0.2} y={cy - r} width={r} height={2 * r} fill="#6fa0ff" opacity={0.08} />}</g>
    {p.mode === 'rise' && <Glow x={cx + r * 0.95} y={cy - r * 0.6} r={260} k="glowW" o={0.6} />}
    <g transform={`translate(${lerp(300, 1600, u)} ${300 + Math.sin(u * 3) * 30}) scale(0.9)`}><rect x={-80} y={-6} width={160} height={12} fill="#9fb0e0" /><rect x={-70} y={-40} width={30} height={80} fill="#3a63d6" opacity={0.8} /><rect x={40} y={-40} width={30} height={80} fill="#3a63d6" opacity={0.8} /><rect x={-14} y={-14} width={28} height={28} fill="#cfe0ff" /></g>
    <Head t={t} b={b} /></g>;
};

// ===================== FARM =====================
export const FarmScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const u = prog(t, b); const cue = Wt(b.id, p.cue, 0.75); const lit = p.mode === 'wire' ? ease(pr(t, cue, cue + 0.6)) : 0;
  const poles = p.mode === 'wire' ? ease(pr(u, 0.05, 0.6)) : 0;
  return <g><SkyGrad id={'fm' + b.id} /><StarField t={t} n={280} y1={560} /><ellipse cx={1750} cy={GY} rx={420} ry={90} fill="url(#glow)" opacity={0.5} />
    {genCity(5, 1580, 1920, {minH: 60, maxH: 130, minW: 30, maxW: 60, color: '#0e1d52', roofs: ['flat'], dens: 0.8}).map((q, i) => <Building key={i} b={q} t={t} lit={1} y={GY - 40} wwin={6} />)}
    <Hills y={GY - 20} seed={4} amp={30} col="#081236" /><GroundBand col="#0a1434" />
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M ${100 + i * 60} ${GY + 20} L ${-200 + i * 90} ${GY + 220}`} stroke="#0e1d4a" strokeWidth={4} />)}
    <g><rect x={700} y={GY - 260} width={420} height={260} fill="#16306e" /><path d={`M 680 ${GY - 260} L 910 ${GY - 420} L 1140 ${GY - 260} Z`} fill="#0e1d52" />
      {[[760, GY - 200], [960, GY - 200]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width={100} height={90} fill={lit > 0.5 ? '#fff0c4' : '#ffb347'} opacity={lerp(0.45, 1, lit)} /><Glow x={x + 50} y={y + 45} r={lerp(90, 260, lit)} o={lerp(0.3, 0.8, lit)} k={lit > 0.5 ? 'glowW' : 'glow'} /></g>)}
      <rect x={880} y={GY - 120} width={70} height={120} fill="#0a1440" /></g>
    <rect x={1240} y={GY - 220} width={200} height={220} fill="#13275c" /><path d={`M 1230 ${GY - 220} L 1340 ${GY - 300} L 1450 ${GY - 220} Z`} fill="#0e1d52" />
    {p.mode === 'wire' && [100, 330, 560].map((x, i) => { const k = clamp(poles * 3 - i); return <g key={i} opacity={k}><rect x={x} y={GY - 300} width={12} height={300} fill="#3a2414" /><rect x={x - 40} y={GY - 290} width={92} height={10} fill="#3a2414" /></g>; })}
    {p.mode === 'wire' && <path d={`M 106 ${GY - 290} Q 220 ${GY - 250} 336 ${GY - 290} Q 450 ${GY - 250} 566 ${GY - 290} Q 640 ${GY - 260} 700 ${GY - 240}`} stroke="#1a1a2a" strokeWidth={4} fill="none" opacity={poles} />}
    <P x={600} y={GY + 40} s={0.9} t={t} pose={lit > 0.5 ? 'cheer' : 'stand'} dir={1} o={4} outfit="dress" hairStyle="bun" light={1} /><P x={1200} y={GY + 40} s={0.95} t={t} pose={p.mode === 'kerosene' ? 'work' : lit > 0.5 ? 'cheer' : 'stand'} dir={-1} o={7} outfit="tunic" hairStyle="hat" light={-1} />
    {p.mode !== 'wire' && <Lantern x={1140} y={GY - 140} t={t} s={0.8} />}
    <Dark k={0.3 * (1 - lit)} x={910} y={GY - 160} r={800} id={'fd' + b.id} />
    <Head t={t} b={b} /></g>;
};

// ===================== FIREHOUSE (Centennial Light) =====================
export const FirehouseScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const u = prog(t, b); const zoom = p.counter ? 1.4 : 1;
  const hrs = Math.round(lerp(1000000, 1000000 + 4200, u));
  return <g><SkyGrad id={'fh' + b.id} /><StarField t={t} n={200} y1={420} />
    <g transform={`translate(960 520) scale(${zoom}) translate(-960 -520)`}>
      <rect x={460} y={200} width={1000} height={GY - 200} fill="#1a2f6e" /><rect x={430} y={180} width={1060} height={40} fill="#12245a" />
      <text x={960} y={260} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={40} letterSpacing={6} fill={C.gold}>FIRE STATION 6</text>
      <rect x={560} y={320} width={800} height={GY - 320} fill="#050b26" /><line x1={960} y1={320} x2={960} y2={440} stroke="#0a1233" strokeWidth={4} /><Bulb x={960} y={600} s={0.9} t={t} on={1} dim={0.5 + 0.04 * Math.sin(t * 2)} />
      <rect x={620} y={GY - 140} width={300} height={130} rx={20} fill="#6a1a1a" opacity={0.7} /><circle cx={680} cy={GY - 10} r={30} fill="#0a0a1a" /><circle cx={860} cy={GY - 10} r={30} fill="#0a0a1a" />
    </g>
    <GroundBand />
    {p.counter && <g><rect x={1300} y={720} width={520} height={110} rx={16} fill="#050b26" stroke={C.gold} strokeWidth={4} /><text x={1560} y={796} textAnchor="middle" fontFamily="Courier New, monospace" fontWeight={900} fontSize={56} fill={C.goldHot}>{hrs.toLocaleString('en-US')} H</text></g>}
    <P x={360} y={GY + 40} s={0.9} t={t} pose="point" dir={1} o={5} outfit="coat" hairStyle="helmet" body="#8a2a2a" light={1} />
    <Head t={t} b={b} /></g>;
};

// ===================== SURGERY (Lviv, 1853) =====================
export const SurgeryScene: React.FC<SP> = ({t, b}) => <g>
  <rect x={-200} y={-200} width={2320} height={1480} fill="#0b1640" /><rect x={-200} y={GY - 40} width={2320} height={600} fill="#070d2a" />
  {[480, 1440].map((x, i) => <g key={i} transform={`translate(${x} 420)`}><rect x={-30} y={60} width={60} height={14} fill="#b58a3a" /><ellipse cx={0} cy={40} rx={40} ry={26} fill="#c9a24a" opacity={0.6} /><path d="M -16 14 Q -24 -30 -12 -70 L 12 -70 Q 24 -30 16 14 Z" fill="#fff" opacity={0.18} stroke="#cfe0ff" strokeWidth={3} /><Flame x={0} y={-6} t={t} s={1.2} seed={i} /></g>)}
  <rect x={660} y={GY - 200} width={600} height={40} rx={8} fill="#5a3418" /><rect x={700} y={GY - 160} width={20} height={160} fill="#3a2010" /><rect x={1200} y={GY - 160} width={20} height={160} fill="#3a2010" /><path d="M 680 680 Q 960 600 1240 680 L 1240 700 L 680 700 Z" transform={`translate(0 ${GY - 900})`} fill="#e8e4d8" />
  <P x={760} y={GY + 30} s={1} t={t} pose="work" dir={1} o={5} outfit="coat" body="#d9d2c0" light={1} /><P x={1180} y={GY + 30} s={1} t={t} pose="work" dir={-1} o={0} outfit="coat" body="#d9d2c0" light={-1} /><P x={1380} y={GY + 40} s={0.9} t={t} pose="stand" dir={-1} o={2} outfit="coat" hairStyle="short" light={-1} />
  <Dark k={0.45} x={960} y={420} r={1100} id={'sg' + b.id} /><Head t={t} b={b} /></g>;

// ===================== THEATER (Savoy) =====================
export const TheaterScene: React.FC<SP> = ({t, b}) => {
  const lit = b.sc.lit ? 1 : ease(pr(prog(t, b), 0.3, 0.6));
  return <g><rect x={-200} y={-200} width={2320} height={1480} fill="#0b1640" />
    <rect x={360} y={160} width={1200} height={560} fill="#14246a" /><path d="M 360 160 L 560 160 Q 520 440 560 720 L 360 720 Z" fill="#8a2a3a" /><path d="M 1560 160 L 1360 160 Q 1400 440 1360 720 L 1560 720 Z" fill="#8a2a3a" /><rect x={360} y={140} width={1200} height={50} fill="#6a1a2a" />
    {[-1, 0, 1].map((i) => <P key={i} x={960 + i * 220} y={700} s={0.8} t={t} pose={i ? 'talk' : 'dance'} dir={(i > 0 ? -1 : 1) as 1 | -1} o={i + 4} outfit={i ? 'coat' : 'dress'} hairStyle={i ? 'tophat' : 'bun'} light={0} />)}
    {Array.from({length: 7}).map((_, i) => <g key={i}><Bulb x={420 + i * 180} y={110} s={0.32} t={t} on={lit} /></g>)}
    {Array.from({length: 3}).map((_, r) => Array.from({length: 14}).map((_, i) => <circle key={r + '-' + i} cx={140 + i * 130 + (r % 2) * 60} cy={820 + r * 60} r={34} fill="#050b26" />))}
    <Glow x={960} y={400} r={900 * lit} k="glowW" o={0.35 * lit} />
    <Dark k={0.6 * (1 - lit)} x={960} y={400} r={700} id={'th' + b.id} /><Head t={t} b={b} /></g>;
};

// ===================== BLACKOUT (2003) =====================
export const BlackoutScene: React.FC<SP> = ({t, b}) => {
  const p = b.sc; const lt = loc(t, b);
  const city = React.useMemo(() => genCity(2003, -80, 2000, {minH: 240, maxH: 620, minW: 90, maxW: 190, color: '#0e2258', roofs: ['flat', 'ant', 'step'], dens: 0.7}), []);
  const off = p.dir === 'off' ? ease(pr(lt, 1.6, 4.5)) : 1;
  return <g><SkyGrad id={'bo' + b.id} glow={0.35 * (1 - off)} /><StarField t={t} n={300} vis={lerp(0.3, 1, off)} />
    {city.map((q, i) => <Building key={i} b={q} t={t} lit={clamp(1 - (off * 2.2 - (q.x + 80) / 2080 * 1.2))} y={GY} />)}
    <GroundBand col="#040920" />
    {p.dir === 'dark' && <g><path d={`M -200 ${GY + 10} L 2120 ${GY + 10}`} stroke="#1a2a66" strokeWidth={14} />{Array.from({length: 10}).map((_, i) => { const x = ((lt * 60 + i * 230) % 2300) - 200; return <P key={i} x={x} y={GY + 6} s={0.55} t={t} pose="walk" dir={1} o={i} outfit={i % 2 ? 'modern' : 'dress'} light={0} body="#0c1640" skin="#0c1640" hair="#0c1640" rim={0.3} />; })}</g>}
    <Head t={t} b={b} /></g>;
};

// ===================== CONSTELLATIONS =====================
export const ConstScene: React.FC<SP> = ({t, b}) => {
  const u = prog(t, b);
  const groups = [[[300, 200], [380, 260], [470, 240], [540, 300], [520, 380], [420, 400]], [[1300, 160], [1380, 230], [1460, 210], [1520, 290], [1600, 320]], [[860, 300], [930, 360], [1000, 340], [960, 440], [880, 460]]];
  return <g><SkyGrad id={'co' + b.id} /><StarField t={t} n={300} band={0.6} />
    {groups.map((g, gi) => { const k = ease(pr(u, 0.1 + gi * 0.2, 0.35 + gi * 0.2)); return <g key={gi}>{g.slice(1).map((pt, i) => <line key={i} x1={g[i][0]} y1={g[i][1]} x2={lerp(g[i][0], pt[0], k)} y2={lerp(g[i][1], pt[1], k)} stroke={C.gold} strokeWidth={3} opacity={0.7} />)}{g.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6} fill="#fff" />)}</g>; })}
    <Hills y={GY - 10} seed={8} amp={40} col="#081236" /><GroundBand />
    <P x={760} y={GY + 40} s={0.95} t={t} pose="point" dir={1} o={1} outfit="robe" hairStyle="hood" light={0} headTilt={-0.3} /><P x={900} y={GY + 46} s={0.75} t={t} pose="stand" dir={-1} o={4} outfit="tunic" light={0} headTilt={-0.3} />
    {[[1260, 'sow'], [1440, 'sow']].map(([x, ps], i) => <P key={i} x={x} y={GY + 40} s={0.8} t={t} pose={ps} dir={1} o={i + 6} outfit="tunic" hairStyle="hat" light={0} />)}
    <Head t={t} b={b} /></g>;
};

// ===================== PARK (Natural Bridges) =====================
export const ParkScene: React.FC<SP> = ({t, b}) => <g><SkyGrad id={'pk' + b.id} /><StarField t={t} n={380} band={1} />
  <path d={`M -200 ${GY + 400} L -200 ${GY - 120} L 300 ${GY - 160} L 520 ${GY - 100} L 520 ${GY + 400} Z`} fill="#140f2a" />
  <path d={`M 560 ${GY + 400} L 560 ${GY - 260} Q 960 ${GY - 360} 1360 ${GY - 260} L 1360 ${GY + 400} L 1220 ${GY + 400} L 1220 ${GY - 120} Q 960 ${GY - 230} 700 ${GY - 120} L 700 ${GY + 400} Z`} fill="#1a1230" />
  <path d={`M 1400 ${GY + 400} L 1400 ${GY - 140} L 1800 ${GY - 180} L 2120 ${GY - 120} L 2120 ${GY + 400} Z`} fill="#140f2a" /><GroundBand col="#0c0a1c" />
  <g transform={`translate(1560 ${GY + 30})`}><rect x={-4} y={-110} width={8} height={110} fill="#5a3418" /><rect x={-110} y={-190} width={220} height={90} rx={8} fill="#3a2414" stroke={C.gold} strokeWidth={3} /><text x={0} y={-152} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} letterSpacing={2} fill={C.goldHot}>DARK SKY</text><text x={0} y={-122} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} letterSpacing={2} fill={C.goldHot}>PARK</text></g>
  <P x={900} y={GY + 40} s={0.85} t={t} pose="point" dir={1} o={3} outfit="modern" back light={0} headTilt={-0.3} /><P x={1010} y={GY + 46} s={0.7} t={t} pose="stand" dir={1} o={5} outfit="modern" back light={0} headTilt={-0.3} />
  <Head t={t} b={b} /></g>;

// ===================== LIGHTHOUSE (Pharos) =====================
export const LighthouseScene: React.FC<SP> = ({t, b}) => {
  const fire = b.sc.fire ? 1 : 0; const u = prog(t, b);
  return <g><SkyGrad id={'lh' + b.id} /><StarField t={t} n={260} y1={600} />
    <rect x={-200} y={720} width={2320} height={600} fill="#071a52" />{Array.from({length: 5}).map((_, i) => <path key={i} d={Array.from({length: 26}).map((_, j) => `${j ? 'L' : 'M'} ${-100 + j * 90} ${740 + i * 60 + Math.sin(t * 1.4 + j * 0.8 + i) * (6 + i * 2)}`).join(' ')} stroke="#1d3a86" strokeWidth={4} fill="none" opacity={0.7} />)}
    <path d="M 1100 760 Q 1300 680 1700 700 Q 1900 720 2120 760 L 2120 800 L 1100 800 Z" fill="#0e1d52" />
    <g transform="translate(1450 0)"><rect x={-130} y={560} width={260} height={150} fill="#c9c2ad" /><rect x={-90} y={320} width={180} height={240} fill="#d9d2bd" /><rect x={-60} y={170} width={120} height={150} fill="#e8e2d0" /><path d="M -50 170 L 0 120 L 50 170 Z" fill="#c9c2ad" />
      {fire > 0 && <g><Glow x={0} y={150} r={460 * flick(t)} o={0.9} /><Flame x={0} y={168} t={t} s={2.4} />{[-1, 1].map((d) => <path key={d} d={`M 0 150 L ${d * 1400} ${60 + Math.sin(t * 0.5) * 60} L ${d * 1400} ${260 + Math.sin(t * 0.5) * 60} Z`} fill="#ffe6a3" opacity={0.06} />)}</g>}</g>
    <g transform={`translate(${lerp(200, 700, u)} ${780 + Math.sin(t * 1.3) * 6}) scale(0.6)`}><path d="M -200 0 L 200 0 L 170 60 L -170 60 Z" fill="#2a1a10" stroke={C.gold} strokeWidth={4} /><rect x={-6} y={-260} width={12} height={260} fill="#2a1a10" /><path d="M 10 -240 Q 130 -150 10 -40 Z" fill="#d9d2bd" /></g>
    <Head t={t} b={b} /></g>;
};

// ===================== FACTORY =====================
export const FactoryScene: React.FC<SP> = ({t, b}) => {
  const u = prog(t, b);
  return <g><SkyGrad id={'fc' + b.id} /><StarField t={t} n={200} y1={420} vis={0.7} />
    {[300, 520, 1500].map((x, i) => <g key={i}><rect x={x} y={GY - 560 + i * 40} width={60} height={300} fill="#12245a" />{Array.from({length: 6}).map((_, j) => { const w = (t * 0.4 + j / 6 + i * 0.3) % 1; return <circle key={j} cx={x + 30 + Math.sin(w * 5 + j) * 30} cy={GY - 560 + i * 40 - w * 280} r={30 + w * 60} fill="#4a5a8a" opacity={(1 - w) * 0.3} />; })}</g>)}
    <rect x={200} y={GY - 300} width={1500} height={300} fill="#1a2f6e" />{Array.from({length: 4}).map((_, i) => <path key={i} d={`M ${200 + i * 375} ${GY - 300} L ${380 + i * 375} ${GY - 380} L ${575 + i * 375} ${GY - 300} Z`} fill="#12245a" />)}
    {Array.from({length: 14}).map((_, i) => <g key={i}><rect x={240 + i * 104} y={GY - 250} width={64} height={130} fill="#ffd27a" opacity={0.85} /><Glow x={272 + i * 104} y={GY - 185} r={110} o={0.35} /></g>)}
    <rect x={880} y={GY - 120} width={140} height={120} fill="#ffd27a" opacity={0.6} />
    <GroundBand />{Array.from({length: 6}).map((_, i) => { const x = lerp(-100 - i * 160, 950, pr(u, i * 0.05, 0.75 + i * 0.04)); return <P key={i} x={x} y={GY + 40 + (i % 2) * 12} s={0.75} t={t} pose={x > 940 ? 'stand' : 'walk'} dir={1} o={i} outfit={i % 3 ? 'coat' : 'dress'} hairStyle={i % 2 ? 'cap' : 'bun'} light={1} />; })}
    <g transform="translate(1780 300)"><circle r={70} fill="#0c1a4e" stroke={C.gold} strokeWidth={5} /><line x1={0} y1={0} x2={Math.sin(5 * Math.PI / 6) * 36} y2={-Math.cos(5 * Math.PI / 6) * 36} stroke={C.goldHot} strokeWidth={7} strokeLinecap="round" /><line x1={0} y1={0} x2={0} y2={-56} stroke="#fff" strokeWidth={4} /><text x={0} y={110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.goldHot}>5 AM</text></g>
    <Head t={t} b={b} /></g>;
};

// ===================== RECAP =====================
export const RecapScene: React.FC<SP> = ({t, b}) => {
  const lt = loc(t, b); const u = prog(t, b); const items = b.sc.items as string[]; const ic = [0, 1, 2, 4, 3];
  const ahead = ease(pr(u, 0.55, 0.7));
  return <g><Bg t={t} id={'rc' + b.id} vis={0.4} /><Lbl y={170} size={52} k={easeOut(pr(lt, 0.1, 0.6)) * (1 - ahead)}>{b.sc.label}</Lbl><Lbl y={170} size={52} k={ahead}>STILL AHEAD</Lbl>
    <g opacity={1 - ahead}>{items.map((s, i) => { const k = easeOut(pr(lt, 0.5 + i * 0.6, 1 + i * 0.6)); const x = 360 + i * 300; return <g key={i} opacity={k}><circle cx={x} cy={480} r={100} fill="#0b1b55" stroke={C.gold} strokeWidth={4} /><LightIcon i={ic[i]} x={x} y={480} s={1.8} t={t} on={1} /><text x={x} y={650} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.white} stroke={C.navy0} strokeWidth={5} paintOrder="stroke">{s}</text></g>; })}
      <Lbl y={760} size={40} sp={6} k={easeOut(pr(u, 0.3, 0.4))} fill={C.gold}>ALL OF THEM: A FLAME</Lbl></g>
    <g opacity={ahead}>{[2, 3].map((n, i) => <g key={n} transform={`translate(${700 + i * 520} 500)`}><circle r={130} fill="#0b1b55" stroke={C.gold} strokeWidth={5} /><QuestionMini n={n} /><text x={0} y={210} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.white} stroke={C.navy0} strokeWidth={5} paintOrder="stroke">{n === 2 ? 'THE BULB THAT NEVER DIES' : 'WHAT WE LOST'}</text></g>)}</g>
  </g>;
};
const QuestionMini: React.FC<{n: number}> = ({n}) => n === 2 ? <g><path d="M -14 28 Q -40 -4 -34 -24 Q -26 -54 0 -54 Q 26 -54 34 -24 Q 40 -4 14 28 Z" fill="none" stroke={C.goldHot} strokeWidth={8} transform="scale(1.5)" /></g> : <path d="M 0 -46 L 11 -14 L 46 -14 L 18 8 L 29 42 L 0 21 L -29 42 L -18 8 L -46 -14 L -11 -14 Z" fill={C.goldHot} transform="scale(1.5)" />;

// ===================== NIAGARA =====================
export const NiagaraScene: React.FC<SP> = ({t, b}) => {
  const u = prog(t, b); const wire = ease(pr(u, 0.15, 0.6)); const city = ease(pr(u, 0.55, 0.75));
  return <g><SkyGrad id={'ni' + b.id} /><StarField t={t} n={240} y1={420} /><Moon x={300} y={170} r={36} />
    <rect x={-200} y={420} width={760} height={120} fill="#0e2258" /><rect x={-200} y={540} width={760} height={340} fill="#0a1e5a" />
    {Array.from({length: 22}).map((_, i) => <line key={i} x1={-180 + i * 34} y1={540 + ((t * 300 + i * 40) % 60)} x2={-180 + i * 34} y2={880} stroke="#cfe0ff" strokeWidth={6} strokeDasharray="40 30" strokeDashoffset={-t * 300} opacity={0.35} />)}
    <ellipse cx={180} cy={880} rx={460} ry={50} fill="#cfe0ff" opacity={0.18} />
    <rect x={600} y={GY - 200} width={260} height={200} fill="#1a2f6e" />{[0, 1, 2].map((i) => <rect key={i} x={630 + i * 76} y={GY - 160} width={46} height={80} fill="#ffd27a" opacity={0.8} />)}
    {[1000, 1250, 1500].map((x, i) => <g key={i} opacity={clamp(wire * 3 - i)}><path d={`M ${x - 40} ${GY} L ${x} ${GY - 300} L ${x + 40} ${GY} M ${x - 50} ${GY - 260} L ${x + 50} ${GY - 260}`} stroke="#3a4a7a" strokeWidth={8} fill="none" /></g>)}
    <path d={`M 860 ${GY - 180} Q 930 ${GY - 230} 1000 ${GY - 260} Q 1125 ${GY - 220} 1250 ${GY - 260} Q 1375 ${GY - 220} 1500 ${GY - 260} Q 1600 ${GY - 230} 1700 ${GY - 200}`} stroke={C.gold} strokeWidth={4} fill="none" strokeDasharray="1600" strokeDashoffset={1600 * (1 - wire)} />
    {genCity(1896, 1640, 2000, {minH: 140, maxH: 300, minW: 60, maxW: 110, color: '#13275c', roofs: ['flat', 'gable'], dens: 0.7}).map((q, i) => <Building key={i} b={q} t={t} lit={city} y={GY} />)}
    <GroundBand /><Lbl x={1800} y={GY - 340} size={28} sp={3} fill="#c9d4ff" k={city}>BUFFALO</Lbl><Lbl x={300} y={380} size={28} sp={3} fill="#c9d4ff" k={1}>NIAGARA FALLS</Lbl>
    <Head t={t} b={b} /></g>;
};

// ===================== TURTLES =====================
export const TurtleScene: React.FC<SP> = ({t, b}) => {
  const u = prog(t, b);
  return <g><SkyGrad id={'tu' + b.id} glow={0.2} /><StarField t={t} n={200} y1={420} vis={0.6} /><Moon x={260} y={180} r={34} />
    <rect x={-200} y={480} width={900} height={800} fill="#0a2a6e" />{Array.from({length: 5}).map((_, i) => <path key={i} d={`M ${-200 + i * 10} ${520 + i * 80} Q ${300} ${500 + i * 80 + Math.sin(t + i) * 10} ${640 + i * 30} ${560 + i * 80}`} stroke="#cfe0ff" strokeWidth={4} fill="none" opacity={0.25} />)}
    <path d="M 640 1300 L 640 480 Q 760 600 720 1300 Z" fill="#2a2a4a" /><rect x={700} y={480} width={1500} height={820} fill="#2a2440" />
    {genCity(33, 1380, 2000, {minH: 260, maxH: 460, minW: 140, maxW: 220, color: '#13275c', roofs: ['flat'], dens: 0.8}).map((q, i) => <Building key={i} b={q} t={t} lit={1} y={560} />)}
    <StreetLamp x={1320} y={600} t={t} kind="led" h={220} />
    {Array.from({length: 14}).map((_, i) => { const wrong = i % 4 !== 0; const sx = 820 + rnd(i, 1) * 160, sy = 720 + rnd(i, 2) * 260; const k = ease(pr(u, rnd(i, 3) * 0.2, 0.9)); const x = wrong ? sx + k * 420 : sx - k * 300, y = sy + Math.sin(i) * 20 * k;
      return <g key={i} transform={`translate(${x} ${y}) scale(${wrong ? 1 : -1} 1)`}><ellipse cx={0} cy={0} rx={18} ry={12} fill="#3a5a4a" /><circle cx={18} cy={-2} r={7} fill="#4a6a5a" /><path d={`M -6 -10 l -10 -8 M -6 10 l -10 8 M 8 -10 l 6 -${8 + 4 * Math.sin(t * 8 + i)} M 8 10 l 6 ${8 + 4 * Math.sin(t * 8 + i)}`} stroke="#4a6a5a" strokeWidth={4} /></g>; })}
    <Head t={t} b={b} /></g>;
};

// ===================== BIRDS =====================
export const BirdsScene: React.FC<SP> = ({t, b}) => {
  const u = prog(t, b); const off = ease(pr(u, 0.6, 0.75));
  const city = React.useMemo(() => genCity(77, 300, 1700, {minH: 380, maxH: 700, minW: 140, maxW: 220, color: '#10255c', roofs: ['flat', 'ant'], dens: 0.85}), []);
  return <g><SkyGrad id={'bi' + b.id} glow={0.3 * (1 - off)} /><StarField t={t} n={240} vis={lerp(0.4, 1, off)} />
    {city.map((q, i) => <Building key={i} b={q} t={t} lit={lerp(1, 0.12, off)} y={GY} />)}<GroundBand />
    {Array.from({length: 26}).map((_, i) => { const a = t * (0.6 + rnd(i, 1) * 0.4) + i; const circ = 1 - off; const cx = lerp(960, 960 + (t * 120 + i * 80) % 2400 - 1200, off), cy = lerp(360, 240 + rnd(i, 4) * 120, off);
      const x = cx + Math.cos(a) * (160 + rnd(i, 2) * 220) * circ, y = cy + Math.sin(a) * (80 + rnd(i, 3) * 100) * circ; const f = Math.sin(t * 9 + i) * 10;
      return <path key={i} d={`M ${x - 16} ${y + f * 0.4} Q ${x - 8} ${y - 6} ${x} ${y} Q ${x + 8} ${y - 6} ${x + 16} ${y + f * 0.4}`} stroke="#cfe0ff" strokeWidth={3} fill="none" />; })}
    <Head t={t} b={b} /></g>;
};
