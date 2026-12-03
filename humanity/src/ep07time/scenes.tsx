// Episode 7 scenes: one visual idea carried through the whole Short - the CLOCK. Every era is framed by a dial, a circle or a count.
import React from 'react';
import {Glow, Building, genCity} from '../World';
import {Person, OUTFITS} from '../Person2';
import {Strollers} from '../shared/Strollers';
import {beat, W, C} from './timeline';
import {Label, BigNum, clamp, lerp, ease, easeOut, pr, FONT} from '../ep06journey/art';

export type P = {t: number};
const A = (id: string) => beat(id).a;
const Bn = (id: string) => beat(id).b;
const k_ = (t: number, id: string, w: string, d = 0.45, pre = 0.15) => easeOut(pr(t, W(id, w) - pre, W(id, w) - pre + d));
const Ground: React.FC<{y?: number; col?: string}> = ({y = 1180, col = '#060c22'}) => <rect x={-300} y={y} width={1700} height={1200} fill={col} />;
const CITY = genCity(707, -200, 1300, {minH: 220, maxH: 560, minW: 80, maxW: 140, color: '#0d2054', roofs: ['gable', 'tower', 'spire', 'dome', 'crenel'], dens: 0.7, gap: 6});

/** Analog dial. hands in hours (h), minutes (m), seconds (s); marks = number of numerals (12 or 10). */
export const Dial: React.FC<{x: number; y: number; r: number; h?: number; m?: number; s?: number; marks?: number; glow?: number; numerals?: boolean; minuteHand?: boolean; face?: string}> = ({x, y, r, h = 10, m = 10, s = 0, marks = 12, glow = 1, numerals = true, minuteHand = true, face = '#0b1a4c'}) => (
  <g transform={`translate(${x} ${y})`}>
    <Glow x={0} y={0} r={r * 1.9} o={0.35 * glow} /><circle r={r} fill={face} stroke={C.goldHot} strokeWidth={r * 0.035} /><circle r={r * 0.9} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.4} />
    {Array.from({length: marks === 12 ? 60 : 100}).map((_, i) => { const n = marks === 12 ? 60 : 100; const a = (i / n) * Math.PI * 2; const big = marks === 12 ? i % 5 === 0 : i % 10 === 0;
      return <line key={i} x1={Math.sin(a) * r * (big ? 0.8 : 0.86)} y1={-Math.cos(a) * r * (big ? 0.8 : 0.86)} x2={Math.sin(a) * r * 0.9} y2={-Math.cos(a) * r * 0.9} stroke={big ? C.goldHot : C.gold} strokeWidth={big ? r * 0.018 : r * 0.006} opacity={big ? 1 : 0.6} />; })}
    {numerals && Array.from({length: marks}).map((_, i) => { const a = ((i + 1) / marks) * Math.PI * 2; return <text key={i} x={Math.sin(a) * r * 0.66} y={-Math.cos(a) * r * 0.66 + r * 0.06} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 0.15} fill={C.goldHot}>{i + 1}</text>; })}
    <line x1={0} y1={0} x2={Math.sin((h / marks) * Math.PI * 2) * r * 0.45} y2={-Math.cos((h / marks) * Math.PI * 2) * r * 0.45} stroke={C.white} strokeWidth={r * 0.05} strokeLinecap="round" />
    {minuteHand && <line x1={0} y1={0} x2={Math.sin((m / 60) * Math.PI * 2) * r * 0.7} y2={-Math.cos((m / 60) * Math.PI * 2) * r * 0.7} stroke={C.white} strokeWidth={r * 0.03} strokeLinecap="round" />}
    <line x1={0} y1={r * 0.12} x2={Math.sin((s / 60) * Math.PI * 2) * r * 0.82} y2={-Math.cos((s / 60) * Math.PI * 2) * r * 0.82} stroke={C.gold} strokeWidth={r * 0.012} strokeLinecap="round" transform={`rotate(0)`} />
    <circle r={r * 0.04} fill={C.gold} />
  </g>
);
const tickS = (t: number) => Math.floor(t) + easeOut((t % 1) / 0.12);   // a real "tick" per second

// ---- hook ----
export const B1: React.FC<P> = ({t}) => {
  const labs = [['Sixty', '60 SECONDS', 0], ['Sixty', '60 MINUTES', 1], ['twenty-four', '24 HOURS', 0]] as const;
  return <g><Dial x={540} y={720} r={360} h={10 + t / 60} m={10 + t / 6} s={tickS(t) * 1} />
    {labs.map(([w, txt, n], i) => <Label key={i} y={1160 + i * 0} size={64} k={easeOut(pr(t, W('b1', w, n) - 0.1, W('b1', w, n) + 0.25)) * (i < 2 ? 1 - easeOut(pr(t, W('b1', labs[i + 1][0], labs[i + 1][2]) - 0.1, W('b1', labs[i + 1][0], labs[i + 1][2]) + 0.1)) : 1)}>{txt}</Label>)}</g>;
};
export const B2: React.FC<P> = ({t}) => {
  const w = k_(t, 'b2', 'Why?'), ten = k_(t, 'b2', 'ten?'), hun = k_(t, 'b2', 'hundred?');
  return <g><g opacity={0.35}><Dial x={540} y={720} r={360} s={tickS(t)} /></g>
    <BigNum y={600} k={w} size={260}>WHY?</BigNum>
    <g opacity={ten}><circle cx={300} cy={930} r={120} fill="#0b1a4c" stroke={C.gold} strokeWidth={5} /><text x={300} y={965} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={C.goldHot}>10</text></g>
    <g opacity={hun}><circle cx={780} cy={930} r={140} fill="#0b1a4c" stroke={C.gold} strokeWidth={5} /><text x={780} y={968} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={100} fill={C.goldHot}>100</text></g></g>;
};
export const B3: React.FC<P> = ({t}) => {
  const old = k_(t, 'b3', 'four'), y93 = k_(t, 'b3', '1793,'), stay = k_(t, 'b3', 'end', 0.5, 0.3);
  return <g><BigNum y={560} k={old * (1 - y93)} size={200}>4,000 YEARS</BigNum>
    <g opacity={y93}><BigNum y={620} k={y93} size={240}>1793</BigNum><Label y={720} size={46} k={y93} fill={C.white}>ONE COUNTRY TRIED TO CHANGE IT</Label></g>
    <g opacity={stay} transform={`translate(540 980) scale(${1 + 0.04 * Math.sin(t * 6)})`}><rect x={-300} y={-50} width={600} height={100} rx={50} fill={C.gold} /><text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} letterSpacing={3} fill="#050a1e">STAY TO THE END</text></g></g>;
};

// ---- Mesopotamia ----
const Wedge: React.FC<{x: number; y: number; s?: number; rot?: number; k?: number}> = ({x, y, s = 1, rot = 0, k = 1}) => <g opacity={k} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M -14 -16 L 14 -16 L 0 30 Z" fill="#3a2410" /><path d="M -14 -16 L 14 -16" stroke="#1e1208" strokeWidth={4} /></g>;
const Tablet: React.FC<{x: number; y: number; s?: number; n?: number}> = ({x, y, s = 1, n = 30}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-220} y={-160} width={440} height={320} rx={50} fill="#b7834c" stroke="#7a5228" strokeWidth={6} /><rect x={-200} y={-140} width={400} height={280} rx={40} fill="#c79358" opacity={0.5} />
    {Array.from({length: n}).map((_, i) => <Wedge key={i} x={-170 + (i % 10) * 37} y={-100 + Math.floor(i / 10) * 80} s={0.8} rot={i % 3 === 2 ? 90 : 0} />)}</g>
);
export const B4: React.FC<P> = ({t}) => {
  const lt = t - A('b4'); const tab = k_(t, 'b4', 'sixties.', 0.6); const ast = k_(t, 'b4', 'astronomy.', 0.6);
  return <g><Ground y={1150} col="#0a1238" />
    <path d="M 640 1150 L 660 1060 L 1000 1060 L 1020 1150 Z M 700 1060 L 720 980 L 940 980 L 960 1060 Z M 760 980 L 775 910 L 885 910 L 900 980 Z" fill="#13276a" stroke="#2f55b5" strokeWidth={3} /><rect x={810} y={880} width={40} height={30} fill={C.gold} opacity={0.8} /><Glow x={830} y={900} r={160} o={0.5} />
    <Person x={300} y={1152} s={1.15} dir={1} pose="sit" t={t} alive light={1} body="#7a4a2a" skin="#b98258" hair="#14142b" outfit="robe" hairStyle="long" look={0.4} armsOv={[[1.25, 0.6], [1.0, 0.5]]} />
    <g opacity={tab}><Tablet x={540} y={690} s={0.95 + 0.05 * tab} n={Math.floor(clamp(lt / 4) * 30)} /></g>
    <g opacity={ast}>{Array.from({length: 7}).map((_, i) => { const x = 180 + i * 120, y = 330 + Math.sin(i * 1.7) * 60; return <g key={i}><Glow x={x} y={y} r={40} k="glowW" o={0.9} /><circle cx={x} cy={y} r={7} fill="#fff6d8" /></g>; })}</g>
    <Label y={300} size={52} k={easeOut(pr(t, A('b4') + 0.2, A('b4') + 0.8)) * (1 - ast)}>MESOPOTAMIA</Label><Label y={460} size={40} k={ast} fill={C.gold}>BABYLONIAN ASTRONOMY: BASE 60</Label></g>;
};
const DIVS = ['two,', 'three,', 'four,', 'five,', 'six,', 'ten,', 'twelve,', 'fifteen,', 'twenty', 'thirty.'];
const NUMS = [2, 3, 4, 5, 6, 10, 12, 15, 20, 30];
export const B5: React.FC<P> = ({t}) => {
  const c = k_(t, 'b5', 'sixty?', 0.5);
  return <g><BigNum y={830} k={c} size={300}>60</BigNum><circle cx={540} cy={740} r={190} fill="none" stroke={C.goldHot} strokeWidth={6} opacity={c} />
    {NUMS.map((n, i) => { const k = k_(t, 'b5', DIVS[i], 0.35, 0.05); const a = (i / NUMS.length) * Math.PI * 2 - Math.PI / 2; const x = 540 + Math.cos(a) * 380, y = 740 + Math.sin(a) * 380;
      return <g key={i} opacity={k}><line x1={540 + Math.cos(a) * 195} y1={740 + Math.sin(a) * 195} x2={x - Math.cos(a) * 70} y2={y - Math.sin(a) * 70} stroke={C.gold} strokeWidth={4} /><circle cx={x} cy={y} r={66} fill="#0b1a4c" stroke={C.goldHot} strokeWidth={4} /><text x={x} y={y + 18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={C.goldHot}>{`÷${n}`}</text><Glow x={x} y={y} r={110} o={0.3} /></g>; })}
    <Label y={300} size={50} k={k_(t, 'b5', 'Nobody')} fill={C.white}>NOBODY KNOWS FOR SURE</Label></g>;
};

// ---- the counting hand (one theory) ----
const Hand: React.FC<{x: number; y: number; s?: number; mirror?: boolean; lit?: number; folded?: number; thumbAt?: number}> = ({x, y, s = 1, mirror = false, lit = 0, folded = 0, thumbAt = -1}) => {
  const fx = [-90, -30, 30, 90];
  return <g transform={`translate(${x} ${y}) scale(${(mirror ? -1 : 1) * s} ${s})`}>
    <rect x={-130} y={-40} width={260} height={260} rx={70} fill="#c98a5e" />
    {fx.map((ox, f) => { const down = f < folded; return <g key={f}>{[0, 1, 2].map((seg) => { const idx = f * 3 + (2 - seg); const on = idx < lit;
      return <rect key={seg} x={ox - 26} y={down ? -10 + seg * 18 : -60 - seg * 70 - 60} width={52} height={down ? 16 : 66} rx={22} fill={on ? C.goldHot : '#d99a6c'} stroke="#a8683e" strokeWidth={3} />; })}</g>; })}
    <rect x={128} y={20} width={56} height={150} rx={26} fill="#c98a5e" transform={`rotate(${folded >= 5 ? -60 : -25} 150 150)`} />
    {thumbAt >= 0 && <circle cx={fx[Math.floor(thumbAt / 3)]} cy={-60 - (2 - (thumbAt % 3)) * 70 - 27} r={20} fill="none" stroke={C.white} strokeWidth={5} />}
  </g>;
};
export const B6: React.FC<P> = ({t}) => {
  const s0 = W('b6', 'thumb'), s1 = W('b6', 'Do'); const lit = Math.floor(clamp((t - s0) / (s1 - s0)) * 12.99);
  const f0 = W('b6', 'Do'), f1 = W('b6', 'Twelve'); const folded = Math.floor(clamp((t - f0) / (f1 - f0)) * 5.99); const res = k_(t, 'b6', 'Sixty.', 0.5);
  return <g><Hand x={330} y={900} s={0.9} lit={t > s1 ? 12 : lit} thumbAt={t > s0 && t < s1 ? lit : -1} /><Hand x={770} y={900} s={0.9} mirror folded={folded} />
    <Label y={300} size={52} k={k_(t, 'b6', 'theory')}>ONE THEORY</Label>
    <Label x={330} y={1180} size={44} k={k_(t, 'b6', 'twelve')} fill={C.white}>12 SEGMENTS</Label><Label x={770} y={1180} size={44} k={k_(t, 'b6', 'five')} fill={C.white}>× 5 FINGERS</Label>
    <BigNum y={470} k={res} size={150}>12 × 5 = 60</BigNum></g>;
};

// ---- Egypt ----
export const B7: React.FC<P> = ({t}) => {
  const st = pr(t, W('b7', 'stars') - 0.3, W('b7', 'day') - 0.2); const day = k_(t, 'b7', 'day', 0.9); const n = Math.floor(st * 12.99);
  return <g><rect x={-300} y={-200} width={1700} height={1500} fill="#c98a4a" opacity={day * 0.18} />
    <path d="M -300 1080 Q 200 1000 540 1060 Q 860 1110 1400 1030 L 1400 1400 L -300 1400 Z" fill="#14246a" /><path d="M -300 1150 Q 400 1100 1400 1160 L 1400 1500 L -300 1500 Z" fill="#0b1640" />
    {Array.from({length: 12}).map((_, i) => { const on = i < n; const x = 90 + i * 82, y = 1000 - (on ? 220 + Math.sin(i) * 40 : 0); return on ? <g key={i} opacity={1 - day}><Glow x={x} y={y} r={46} k="glowW" o={0.9} /><circle cx={x} cy={y} r={8} fill="#fff6d8" /><text x={x} y={y - 26} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill={C.gold}>{i + 1}</text></g> : null; })}
    <g opacity={day}><circle cx={850} cy={360} r={80} fill="#ffd27a" /><Glow x={850} y={360} r={300} k="glowW" o={0.6} /><rect x={480} y={760} width={50} height={300} fill="#8a6a3a" /><path d={`M 505 1060 L ${505 - 360 * Math.cos(t * 0.3)} 1080 L 505 1080 Z`} fill="#02050f" opacity={0.5} />
      {Array.from({length: 12}).map((_, i) => <line key={i} x1={505} y1={1070} x2={505 - Math.cos((i / 11) * Math.PI) * 330} y2={1070 + Math.sin((i / 11) * Math.PI) * 60} stroke={C.gold} strokeWidth={3} opacity={0.5} />)}</g>
    <Person x={200} y={1100} s={1} dir={1} pose="point" t={t} alive light={1} body="#e8e0c9" skin="#a8704a" hair="#0e0e16" outfit="tunic" hairStyle="short" headTilt={-0.25} />
    <Label y={300} size={52} k={(1 - day) * k_(t, 'b7', 'Egypt,')}>EGYPT · 12 NIGHT HOURS</Label><Label y={300} size={52} k={day}>12 DAY HOURS · SHADOWS</Label></g>;
};
export const B8: React.FC<P> = ({t}) => {
  const d = k_(t, 'b8', 'day.'), n = k_(t, 'b8', 'night.'), tf = k_(t, 'b8', 'twenty-four', 0.6), uneq = easeOut(pr(t, W('b8', 'equal.') - 0.3, W('b8', 'winter') + 0.6));
  const sh = lerp(0.5, 0.64, uneq * (0.5 + 0.5 * Math.sin((t - W('b8', 'equal.')) * 1.2 - Math.PI / 2)));   // daytime share of the 24 hours (summer: longer day hours)
  const R = 330, r0 = 120, p = (a: number, r: number) => `${(540 + Math.cos(a) * r).toFixed(1)} ${(760 + Math.sin(a) * r).toFixed(1)}`;
  return <g><Glow x={540} y={760} r={600} o={0.3} />
    {Array.from({length: 24}).map((_, i) => { const day = i < 12; const share = day ? sh : 1 - sh; const span = (share * 2 * Math.PI) / 12;
      const a0 = (day ? 1.5 * Math.PI - share * Math.PI : 0.5 * Math.PI - share * Math.PI) + (i % 12) * span, a1 = a0 + span;
      return <path key={i} opacity={day ? d : n} d={`M ${p(a0, r0)} L ${p(a0, R)} A ${R} ${R} 0 0 1 ${p(a1, R)} L ${p(a1, r0)} A ${r0} ${r0} 0 0 0 ${p(a0, r0)} Z`} fill={day ? '#d9a84a' : '#1d3a8a'} stroke="#02050f" strokeWidth={4} />; })}
    <BigNum y={800} k={tf} size={110}>24</BigNum>
    <Label y={300} size={52} k={d * (1 - tf)}>12 + 12</Label><Label y={300} size={46} k={tf * (1 - uneq)} fill={C.white}>OUR 24 HOURS</Label><Label y={300} size={46} k={uneq}>HOURS STRETCHED WITH THE SEASONS</Label>
    <Label y={1170} size={40} k={d} fill={C.gold}>DAY</Label></g>;
};

// ---- Greece ----
export const B9: React.FC<P> = ({t}) => {
  const z1 = ease(pr(t, W('b9', 'degree') - 0.2, W('b9', 'parts,') + 0.3)), z2 = ease(pr(t, W('b9', 'again.') - 1.0, W('b9', 'again.') + 0.4));
  const ticks = (n: number, r: number, k: number) => Array.from({length: n}).map((_, i) => { const a = (i / n) * Math.PI * 2; return <line key={i} x1={540 + Math.sin(a) * r * 0.92} y1={760 - Math.cos(a) * r * 0.92} x2={540 + Math.sin(a) * r} y2={760 - Math.cos(a) * r} stroke={C.goldHot} strokeWidth={i % 5 ? 2 : 4} opacity={k} />; });
  return <g><Ground y={1180} />
    <g opacity={1 - z1}><circle cx={540} cy={760} r={330} fill="#0b1a4c" stroke={C.goldHot} strokeWidth={6} />{ticks(72, 330, 1)}<path d={`M 540 760 L ${540 + Math.sin(t * 0.4) * 330} ${760 - Math.cos(t * 0.4) * 330}`} stroke={C.white} strokeWidth={5} /></g>
    <g opacity={z1 * (1 - z2)}><rect x={150} y={660} width={780} height={200} rx={20} fill="#0b1a4c" stroke={C.goldHot} strokeWidth={5} />{Array.from({length: 61}).map((_, i) => <line key={i} x1={180 + i * 12} y1={i % 10 ? 760 : 700} x2={180 + i * 12} y2={820} stroke={C.goldHot} strokeWidth={i % 10 ? 2 : 4} />)}<Label y={630} size={42} k={z1} fill={C.white}>1 DEGREE = 60 PARTS</Label></g>
    <g opacity={z2}><rect x={150} y={660} width={780} height={200} rx={20} fill="#0b1a4c" stroke={C.gold} strokeWidth={5} />{Array.from({length: 61}).map((_, i) => <line key={i} x1={180 + i * 12} y1={i % 10 ? 760 : 700} x2={180 + i * 12} y2={820} stroke={C.gold} strokeWidth={i % 10 ? 2 : 4} />)}<Label y={630} size={42} k={z2} fill={C.white}>1 PART = 60 SMALLER PARTS</Label></g>
    <Person x={170} y={1182} s={1.1} dir={1} pose="point" t={t} alive light={1} body="#e8e0c9" skin="#e0a97c" hair="#5a3b22" outfit="toga" hairStyle="short" headTilt={-0.15} />
    <Label y={300} size={52} k={k_(t, 'b9', 'Ptolemy')}>PTOLEMY · 2ND CENTURY</Label><Label y={300} size={52} k={k_(t, 'b9', 'Greek') * (1 - k_(t, 'b9', 'Ptolemy'))}>GREEK ASTRONOMY</Label></g>;
};
export const B10: React.FC<P> = ({t}) => {
  const m = k_(t, 'b10', 'minute.', 0.5), s = k_(t, 'b10', 'second.', 0.5), w = k_(t, 'b10', 'words', 0.5);
  const line = (y: number, latin: string, hot: string, eng: string, k: number, k0: number) => <g opacity={k0}><rect x={90} y={y - 90} width={900} height={170} rx={24} fill="#e8dcb8" opacity={0.95} /><text x={540} y={y - 10} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={50} fill="#3a2410">{latin} <tspan fill="#a8641a" fontWeight={900}>{hot}</tspan></text>
    <text x={540} y={y + 60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill="#1a2a6a" opacity={k}>{`→ ${eng}`}</text></g>;
  return <g>{line(620, 'PARS MINUTA', 'PRIMA', 'MINUTE', m, easeOut(pr(t, A('b10'), A('b10') + 0.6)))}{line(900, 'PARS MINUTA', 'SECUNDA', 'SECOND', s, easeOut(pr(t, W('b10', 'second') - 0.6, W('b10', 'second'))))}
    <Label y={330} size={48} k={easeOut(pr(t, A('b10'), A('b10') + 0.6)) * (1 - w)}>LATIN: "SMALL PARTS"</Label><Label y={330} size={48} k={w} fill={C.gold}>THAT'S WHERE THE WORDS COME FROM</Label></g>;
};

// ---- medieval clock: no minute hand ----
export const B11: React.FC<P> = ({t}) => {
  const k = k_(t, 'b11', 'minute', 0.5);
  return <g><Ground y={1150} />{CITY.map((b, i) => <Building key={i} b={b} t={t} y={1150} lit={0.7} />)}
    <rect x={430} y={420} width={220} height={730} fill="#13276a" stroke="#2f55b5" strokeWidth={4} /><path d="M 410 430 L 540 300 L 670 430 Z" fill="#0e1d52" stroke="#2f55b5" strokeWidth={4} />
    <Dial x={540} y={560} r={92} h={(t * 0.3) % 12} minuteHand={false} s={0} numerals={false} />
    {k > 0 && <g opacity={k}><circle cx={540} cy={560} r={130} fill="none" stroke={C.goldHot} strokeWidth={5} strokeDasharray="10 10" /><Label x={540} y={760} size={36} k={k} fill={C.white}>NO MINUTE HAND</Label></g>}
    <Strollers t={t} y={1150} n={2} s={0.85} seed={7} styles={[{outfit: 'robe', hair: 'hood'}, {outfit: 'tunic', hair: 'short'}]} />
    <Label y={250} size={48} k={k_(t, 'b11', 'centuries,')}>FOR CENTURIES…</Label></g>;
};

// ---- France 1793 ----
export const B12: React.FC<P> = ({t}) => {
  const y = k_(t, 'b12', '1793.'), dc = k_(t, 'b12', 'clock.', 0.6); const lt = t - A('b12');
  const tags = [['Ten', '10 HOURS'], ['hundred', '100 MINUTES'], ['hundred', '100 SECONDS']] as const;
  return <g><Ground y={1180} />
    <g opacity={dc}><Dial x={540} y={690} r={300} marks={10} h={(lt * 0.4) % 10} m={(lt * 8) % 60} s={(lt * 40) % 60} /></g>
    <BigNum y={430} k={y * (1 - dc)} size={240}>1793</BigNum><Label y={530} size={46} k={k_(t, 'b12', 'tens.') * (1 - dc)}>FRANCE: EVERYTHING IN TENS</Label>
    {tags.map(([w, txt], i) => { const on = (j: number) => t >= W('b12', tags[j][0], j === 2 ? 1 : 0) - 0.1; const k = easeOut(pr(t, W('b12', w, i === 2 ? 1 : 0) - 0.1, W('b12', w, i === 2 ? 1 : 0) + 0.3)) * (i < 2 && on(i + 1) ? 0 : 1); return <BigNum key={i} y={330} k={k} size={110}>{txt}</BigNum>; })}
    {[0, 1, 2, 3, 4].map((i) => <Person key={i} x={130 + i * 200} y={1182 + (i % 2) * 10} s={0.95} dir={i < 2 ? 1 : -1} pose="stand" t={t} phase={i} alive light={1} headTilt={-0.2} mouth={dc > 0.5 ? 'o' : undefined} body={OUTFITS[i + 2].body} skin={OUTFITS[i + 2].skin} hair={OUTFITS[i + 2].hair} outfit="coat" hairStyle={i % 2 ? 'tophat' : 'hat'} />)}</g>;
};
export const B13: React.FC<P> = ({t}) => {
  const fail = k_(t, 'b13', 'never', 0.6), back = k_(t, 'b13', 'sixty', 0.7), won = k_(t, 'b13', 'won.', 0.4);
  return <g><g opacity={1 - back} transform={`translate(540 700) rotate(${fail * 8}) translate(-540 -700)`}><Dial x={540} y={700} r={300} marks={10} h={3} m={20} s={0} glow={1 - fail} /><path d="M 380 520 L 520 680 L 470 760 L 640 900" stroke="#02050f" strokeWidth={14} fill="none" opacity={fail} /></g>
    <g opacity={back}><Dial x={540} y={700} r={320} s={tickS(t)} /></g>
    <BigNum y={330} k={easeOut(pr(t, W('b13', '1795,') - 0.2, W('b13', '1795,') + 0.4)) * (1 - won)} size={110}>APRIL 1795</BigNum><BigNum y={360} k={won} size={140}>60 WON</BigNum>
    <Label y={1140} size={42} k={easeOut(pr(t, W('b13', 'two') - 0.2, W('b13', 'two') + 0.4))} fill={C.white}>DECIMAL TIME: LESS THAN 2 YEARS</Label></g>;
};

// ---- ending, loops into the hook ----
export const B14: React.FC<P> = ({t}) => {
  const st = k_(t, 'b14', 'Babylon.', 0.8), again = k_(t, 'b14', 'again.', 0.5), b = Bn('b14'); const msg = k_(t, 'b14', 'message,', 0.6);
  return <g><g opacity={st}>{Array.from({length: 24}).map((_, i) => { const a = (i / 24) * Math.PI * 2; const r = 380 + (i % 3) * 30; const x = 540 + Math.cos(a) * r, y = 720 + Math.sin(a) * r; return <g key={i}><Glow x={x} y={y} r={34} k="glowW" o={0.8} /><circle cx={x} cy={y} r={5} fill="#fff6d8" /></g>; })}</g>
    <Dial x={540} y={720} r={lerp(250, 360, again)} h={10 + t / 60} m={10 + t / 6} s={tickS(t)} />
    <Label y={300} size={46} k={msg * (1 - again)}>A 4,000-YEAR-OLD MESSAGE</Label><Label y={1160} size={60} k={again}>LOOK AT YOUR CLOCK AGAIN</Label>
    <g opacity={easeOut(pr(t, b - 2.6, b - 1.8))} transform={`translate(540 250) scale(${1 + 0.04 * Math.sin(t * 5)})`}><rect x={-170} y={-36} width={340} height={72} rx={36} fill={C.gold} /><text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} letterSpacing={5} fill="#050a1e">FOLLOW ▸</text></g></g>;
};

export const SCENES: Record<string, React.FC<P>> = {b1: B1, b2: B2, b3: B3, b4: B4, b5: B5, b6: B6, b7: B7, b8: B8, b9: B9, b10: B10, b11: B11, b12: B12, b13: B13, b14: B14};
