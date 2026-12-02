// Chapters 9-12 + finale.
import React from 'react';
import {Glow, Fire, Building, genCity} from '../World';
import {Person, OUTFITS} from '../Person2';
import {Strollers} from '../shared/Strollers';
import {beat, W, C} from './timeline';
import {Label, WorldMap, Route, Pin, makeProj, Dish, Flask, Factory, N2, WheatStalk, MoonHorizon, EarthDisc, ISS, Apollo, Cabinet, Terminal, Phone, Hand, LineChart, BigNum, House, Canine, Canoe, Pillar, Gear, Raft, clamp, lerp, ease, easeOut, pr} from './art';
import {PLACES} from './geo';

export type P = {t: number};
const A = (id: string) => beat(id).a;
const Bn = (id: string) => beat(id).b;
const Ground: React.FC<{y?: number; col?: string}> = ({y = 1180, col = '#060c22'}) => <rect x={-700} y={y} width={2500} height={1200} fill={col} />;
const CITY = genCity(606, -700, 1800, {minH: 260, maxH: 620, minW: 80, maxW: 140, color: '#0d2054', roofs: ['flat', 'gable', 'tower', 'dome'], dens: 0.72, gap: 6});
const Lab: React.FC<{t: number; win?: number}> = ({t, win = 0}) => <g><rect x={-700} y={-300} width={2500} height={1500} fill="#0b1a4c" /><rect x={-700} y={1000} width={2500} height={40} fill="#2a3f8a" /><rect x={-700} y={1040} width={2500} height={700} fill="#060c22" />
  <rect x={680} y={380} width={280} height={360} rx={8} fill="#16307c" stroke={C.gold} strokeWidth={4} /><line x1={820} y1={380} x2={820} y2={740} stroke={C.gold} strokeWidth={3} /><line x1={680} y1={560} x2={960} y2={560} stroke={C.gold} strokeWidth={3} /><Glow x={820} y={560} r={260} o={0.25} />
  {win > 0 && <path d={`M 680 380 Q ${640 - win * 40 + Math.sin(t * 2) * 10} 560 690 740 L 680 740 Z`} fill="#e8dcb8" opacity={0.6 * win} />}</g>;

// ===================== 9. THE MOLD THAT SAVED MILLIONS =====================
export const C9a: React.FC<P> = ({t}) => {
  const lt = t - A('c9a'); const enter = ease(pr(lt, 0, 4)); const look = easeOut(pr(t, W('c9a', 'odd') - 0.3, W('c9a', 'odd') + 0.4));
  return <g><Lab t={t} />{[0, 1, 2].map((i) => <ellipse key={i} cx={260 + i * 130} cy={990} rx={52} ry={14} fill="#9fb8ff" opacity={0.7} />)}<Flask x={130} y={950} s={0.6} t={t} />
    <Person x={lerp(-60, 560, enter)} y={1040} s={1.15} dir={1} pose={enter < 1 ? 'walk' : 'stand'} t={t} alive light={1} body="#e8e0c9" skin="#e8b88c" hair="#5a3b22" outfit="coat" hairStyle="short" headTilt={look * 0.35} look={look} mouth={look > 0.5 ? 'o' : undefined} />
    {enter < 0.9 && <rect x={lerp(-60, 560, enter) - 90} y={980} width={60} height={46} rx={6} fill="#5a3a24" stroke={C.gold} strokeWidth={2} />}
    <BigNum y={360} k={easeOut(pr(t, W('c9a', '1928') - 0.2, W('c9a', '1928') + 0.5))} size={130}>LONDON, 1928</BigNum></g>;
};
export const C9b: React.FC<P> = ({t}) => {
  const a = A('c9b'); const m = ease(pr(t, a, a + 2)); const k = ease(pr(t, W('c9b', 'dying') - 0.8, W('c9b', 'dying') + 1.5));
  return <g><Dish x={540} y={780} r={380} t={t} mold={m} kill={k} /><Label y={300} size={56} k={easeOut(pr(t, W('c9b', 'penicillin') - 0.2, W('c9b', 'penicillin') + 0.5))}>PENICILLIN</Label></g>;
};
export const C9i: React.FC<P> = ({t}) => (
  <g><Lab t={t} win={easeOut(pr(t, W('c9i', 'window') - 0.3, W('c9i', 'window') + 0.5))} />{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={180 + i * 120} cy={990 - (i % 2) * 20} rx={52} ry={14} fill="#9fb8ff" opacity={0.7} />)}<Flask x={560} y={950} s={0.7} t={t} col="#cfe6b0" />
    <Label y={300} size={52} k={easeOut(pr(t, W('c9i', 'accidents') - 0.3, W('c9i', 'accidents') + 0.5))}>HISTORY TURNS ON ACCIDENTS</Label></g>
);
export const C9c: React.FC<P> = ({t}) => {
  const ox = easeOut(pr(t, W('c9c', 'Oxford') - 0.3, W('c9c', 'Oxford') + 0.5)); const mass = easeOut(pr(t, W('c9c', 'mass-produced') - 0.6, W('c9c', 'mass-produced') + 0.4));
  return <g><g opacity={1 - mass}><Lab t={t} />{[0, 1, 2, 3, 4].map((i) => <Flask key={i} x={160 + i * 110} y={960} s={0.7} t={t + i} col={i % 2 ? '#ffc95a' : '#cfe6b0'} />)}<Person x={760} y={1040} s={1.05} dir={-1} pose="work" t={t} alive light={1} body="#e8e0c9" skin="#c68a5e" outfit="coat" hairStyle="short" /><Label y={300} size={52} k={ox * clamp(1 - mass * 2)}>A TEAM AT OXFORD</Label></g>
    <g opacity={mass}><Ground y={1150} /><Factory x={600} y={1150} s={1} t={t} smoke="#8a9fd0" /><Label y={300} size={52} k={clamp(mass * 2 - 1)}>MASS PRODUCTION BY THE 1940s</Label></g></g>;
};
export const C9d: React.FC<P> = ({t}) => {
  const lt = t - A('c9d'); const fam = easeOut(pr(t, W('c9d', 'family') - 0.5, W('c9d', 'family') + 0.5)); const mil = easeOut(pr(t, W('c9d', 'millions') - 0.3, W('c9d', 'millions') + 0.5));
  return <g><Ground y={1150} /><Glow x={540} y={1050} r={700} o={0.25 + 0.2 * fam} />
    {Array.from({length: 7}).map((_, i) => <Person key={i} x={150 + i * 130} y={1152 + (i % 2) * 10} s={i === 3 ? 0.7 : 0.95 - (i % 3) * 0.08} dir={i < 3 ? 1 : -1} pose={fam > 0.5 && i === 3 ? 'cheer' : 'stand'} t={t} phase={i} alive light={1} body={OUTFITS[i].body} skin={OUTFITS[i].skin} hair={OUTFITS[i].hair} outfit={i % 2 ? 'modern' : 'coat'} hairStyle={['short', 'bun', 'long', 'cap', 'short', 'hat', 'long'][i] as any} mouth="smile" look={i < 3 ? 0.4 : -0.4} />)}
    <Label y={300} size={52} k={easeOut(pr(t, W('c9d', 'infected') - 0.3, W('c9d', 'infected') + 0.5)) * (1 - mil)}>A CUT COULD KILL</Label><BigNum y={440} k={mil} size={110}>MILLIONS OF LIVES</BigNum></g>;
};
export const C9e: React.FC<P> = ({t}) => {
  const air = easeOut(pr(t, W('c9e', 'air') - 0.8, W('c9e', 'air') + 0.4)); const lt = t - A('c9e');
  return <g><Ground y={1150} /><Strollers t={t} y={1150} n={4} s={0.9} seed={12} x0={-650} x1={1750} />
    <g opacity={air}>{Array.from({length: 26}).map((_, i) => <N2 key={i} x={(i * 173 + lt * 30) % 1100 - 10} y={340 + (i * 89) % 520 + Math.sin(t + i) * 20} s={0.8} rot={t * 30 + i * 40} />)}</g>
    <Label y={300} size={52} k={easeOut(pr(t, W('c9e', 'mouths') - 0.3, W('c9e', 'mouths') + 0.5)) * (1 - air)}>MORE MOUTHS TO FEED</Label></g>;
};

// ===================== 10. BREAD FROM AIR =====================
export const C10a: React.FC<P> = ({t}) => {
  const lt = t - A('c10a'); const plants = easeOut(pr(t, W('c10a', 'Plants') - 0.3, W('c10a', 'Plants') + 0.5));
  return <g>{Array.from({length: 40}).map((_, i) => <N2 key={i} x={(i * 151 + lt * 24) % 1140 - 30} y={300 + (i * 97) % 640} s={0.85} rot={t * 25 + i * 37} col={i % 5 === 0 ? '#ffd27a' : '#9fb8ff'} />)}
    <BigNum y={560} k={easeOut(pr(t, W('c10a', '78') - 0.2, W('c10a', '78') + 0.5))} size={180}>78%</BigNum><Label y={640} size={44} k={easeOut(pr(t, W('c10a', '78'), W('c10a', '78') + 0.6))} fill={C.white}>OF THE AIR IS NITROGEN</Label>
    <g opacity={plants}><Ground y={1150} col="#0a1238" />{Array.from({length: 22}).map((_, i) => <WheatStalk key={i} x={60 + i * 45} y={1160} h={90} t={t} ph={i} k={0.55} />)}</g></g>;
};
export const C10b: React.FC<P> = ({t}) => {
  const lt = t - A('c10b'); const on = easeOut(pr(t, W('c10b', 'ammonia') - 0.6, W('c10b', 'ammonia') + 0.4));
  return <g><Ground y={1150} /><Factory x={560} y={1150} s={1.05} t={t} glow={0.4 + 0.6 * on} />
    {Array.from({length: 14}).map((_, i) => { const u = ((lt * 0.25 + i / 14) % 1); return <N2 key={i} x={lerp(80, 470, u)} y={lerp(340 + (i % 4) * 60, 920, u)} s={0.8} rot={t * 40 + i * 30} />; })}
    <Label y={300} size={52} k={easeOut(pr(t, W('c10b', 'Haber') - 0.3, W('c10b', 'Haber') + 0.5))}>HABER–BOSCH · EARLY 1900s</Label><Label y={380} size={42} k={on} fill={C.gold}>NITROGEN FROM THE AIR → AMMONIA</Label></g>;
};
export const C10i: React.FC<P> = ({t}) => {
  const lt = t - A('c10i');
  return <g><Glow x={540} y={900} r={500} o={0.35} /><path d="M 250 980 Q 250 820 420 800 L 660 800 Q 830 820 830 980 Z" fill="#c9884a" stroke={C.goldHot} strokeWidth={4} />{[0, 1, 2].map((i) => <path key={i} d={`M ${360 + i * 110} 830 q 20 30 0 60`} stroke="#8a5a2a" strokeWidth={8} fill="none" />)}
    <path d="M 300 1060 Q 540 1240 780 1060 Z" fill="#e8e0c9" stroke={C.goldHot} strokeWidth={4} /><ellipse cx={540} cy={1060} rx={240} ry={30} fill="#f4efe0" />
    {Array.from({length: 14}).map((_, i) => { const u = ((lt * 0.3 + i / 14) % 1); return <N2 key={i} x={lerp(150 + (i * 59) % 800, 540, u)} y={lerp(260, 900, u)} s={0.6} rot={t * 50 + i * 20} col="#ffd27a" />; })}
    <Label y={300} size={52} k={easeOut(pr(t, W('c10i', 'bread') - 0.2, W('c10i', 'bread') + 0.5))}>NITROGEN FROM THE SKY</Label></g>;
};
export const C10c: React.FC<P> = ({t}) => {
  const g = ease(pr(t, W('c10c', 'fertilizer') - 0.6, W('c10c', 'fertilizer') + 2));
  return <g><Glow x={540} y={1100} r={800} o={0.3 * g} /><Ground y={1160} col="#0a1238" />{Array.from({length: 30}).map((_, i) => <WheatStalk key={i} x={30 + i * 36} y={1170 + (i % 3) * 10} h={150 + (i % 4) * 25} t={t} ph={i} k={0.35 + 0.65 * g} />)}
    <BigNum y={500} k={easeOut(pr(t, W('c10c', '48') - 0.2, W('c10c', '48') + 0.5))} size={180}>~48%</BigNum><Label y={580} size={42} k={easeOut(pr(t, W('c10c', 'percent') - 0.2, W('c10c', 'percent') + 0.6))} fill={C.white}>OF HUMANITY FED (2008 ESTIMATE)</Label></g>;
};
export const C10d: React.FC<P> = ({t}) => {
  const ex = easeOut(pr(t, W('c10d', 'explosives') - 0.4, W('c10d', 'explosives') + 0.5)); const cuts = easeOut(pr(t, W('c10d', 'ingenuity') - 0.3, W('c10d', 'ingenuity') + 0.5));
  return <g><Ground y={1150} />{Array.from({length: 10}).map((_, i) => <Person key={i} x={80 + i * 100} y={1152} s={0.85} dir={i % 2 ? -1 : 1} pose="stand" t={t} phase={i} alive light={i % 2 ? 0 : 1} body={i % 2 ? '#24345e' : OUTFITS[i % 8].body} skin={OUTFITS[i % 8].skin} hair={OUTFITS[i % 8].hair} outfit="modern" hairStyle={['short', 'long', 'bun'][i % 3] as any} />)}
    {Array.from({length: 5}).map((_, i) => <Glow key={i} x={80 + i * 200} y={1050} r={110} o={0.45 * (1 - ex * 0.6)} />)}
    <Label y={300} size={52} k={easeOut(pr(t, W('c10d', 'two') - 0.3, W('c10d', 'two') + 0.5)) * (1 - ex)}>ROUGHLY 1 IN 2 OF US</Label>
    <g opacity={ex}><rect x={-700} y={0} width={2500} height={1150} fill="#02050f" opacity={0.5} />{[0, 1, 2].map((i) => { const u = ((t * 0.2 + i / 3) % 1); return <circle key={i} cx={300 + i * 240} cy={720 - u * 300} r={80 + u * 120} fill="#4a5a8a" opacity={(1 - u) * 0.4} />; })}<Label y={300} size={44} k={ex} fill={C.white}>ALSO USED FOR EXPLOSIVES IN WWI</Label></g>
    <Label y={400} size={48} k={cuts} fill={C.gold}>INGENUITY CUTS BOTH WAYS</Label></g>;
};
export const C10e: React.FC<P> = ({t}) => {
  const lt = t - A('c10e'); const up = ease(pr(lt, 0.4, Bn('c10e') - A('c10e')));
  return <g><g transform={`translate(0 ${up * 400})`}><Ground y={1150} />{CITY.slice(0, 18).map((b, i) => <Building key={i} b={b} t={t} y={1150} lit={1} />)}</g>
    <g transform={`translate(540 ${lerp(1000, 380, up)})`}><path d="M -18 0 L -18 -120 Q 0 -170 18 -120 L 18 0 Z" fill="#e8e0c9" /><path d="M -18 0 L -34 30 L -18 20 Z M 18 0 L 34 30 L 18 20 Z" fill="#c9a24a" /><Glow x={0} y={40} r={160} k="glowW" o={0.9} /><path d={`M -14 10 Q 0 ${120 + Math.sin(t * 30) * 20} 14 10 Z`} fill="#ffd27a" /></g>
    <Label y={300} size={52} k={easeOut(pr(t, W('c10e', 'sky') - 0.3, W('c10e', 'sky') + 0.4))}>LEAVING THE SKY</Label></g>;
};

// ===================== 11. THE VIEW FROM ABOVE =====================
export const C11a: React.FC<P> = ({t}) => {
  const lt = t - A('c11a'); const ang = lt * 0.12;
  return <g><circle cx={540} cy={1500} r={760} fill="#4a5070" /><circle cx={540} cy={1500} r={760} fill="none" stroke="#c8cee8" strokeWidth={5} />{[[300, 900, 50], [700, 980, 70], [520, 1100, 40]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.35} fill="#3a4060" />)}
    <Apollo x={540 + Math.sin(ang - 0.6) * 760} y={1500 - Math.cos(ang - 0.6) * 840} s={0.9} rot={(ang - 0.6) * 57} />
    <BigNum y={380} k={easeOut(pr(t, W('c11a', '1968') - 0.2, W('c11a', '1968') + 0.5))} size={120}>DEC 24, 1968</BigNum><Label y={460} size={44} k={easeOut(pr(t, W('c11a', 'Apollo') - 0.2, W('c11a', 'Apollo') + 0.5))} fill={C.white}>APOLLO 8 · FIRST CREW AROUND THE MOON</Label></g>;
};
export const C11b: React.FC<P> = ({t}) => {
  const rise = ease(pr(t, W('c11b', 'Earth') - 1.5, Bn('c11b')));
  return <g><EarthDisc x={560} y={lerp(1100, 700, rise)} r={170} t={t} /><MoonHorizon y={1050} t={t} />
    <Label y={300} size={52} k={easeOut(pr(t, W('c11b', 'rising') - 0.2, W('c11b', 'rising') + 0.5))}>THE EARTH, RISING</Label></g>;
};
export const C11c: React.FC<P> = ({t}) => {
  const sh = W('c11c', 'photograph'); const flash = clamp(1 - Math.abs(t - sh) / 0.25); const frame = easeOut(pr(t, sh - 0.4, sh)); const b = easeOut(pr(t, W('c11c', 'borders') - 0.3, W('c11c', 'borders') + 0.4));
  return <g><EarthDisc x={560} y={700} r={200} t={t} /><MoonHorizon y={1050} t={t} />
    <g opacity={frame * (1 - b * 0.6)}>{[[180, 340, 1, 1], [900, 340, -1, 1], [180, 1060, 1, -1], [900, 1060, -1, -1]].map(([x, y, sx, sy], i) => <path key={i} d={`M ${x} ${y + 70 * sy} L ${x} ${y} L ${x + 70 * sx} ${y}`} stroke={C.goldHot} strokeWidth={8} fill="none" />)}</g>
    <rect x={-700} y={0} width={2500} height={2000} fill="#fff6d8" opacity={flash * 0.7} />
    <Label y={300} size={60} k={easeOut(pr(t, W('c11c', 'Earthrise') - 0.2, W('c11c', 'Earthrise') + 0.5))}>EARTHRISE</Label><Label y={380} size={44} k={b} fill={C.gold}>NO BORDERS. ONE HOME.</Label></g>;
};
export const C11i: React.FC<P> = ({t}) => {
  const fade = easeOut(pr(t, W('c11i', 'disappear') - 0.6, W('c11i', 'disappear') + 0.6));
  return <g><EarthDisc x={540} y={720} r={300} t={t} borders={1 - fade} spin={0.4} /><rect x={-700} y={1040} width={2500} height={1000} fill="#0a1440" /><path d="M 120 1040 Q 540 960 960 1040" fill="none" stroke="#2f55b5" strokeWidth={8} />
    <Person x={540} y={1260} s={1.3} dir={1} pose="stand" back t={t} alive light={1} body="#e8e0c9" skin="#e8b88c" outfit="modern" hairStyle="short" headTilt={-0.15} />
    <Label y={300} size={52} k={easeOut(pr(t, W('c11i', 'overview') - 0.3, W('c11i', 'overview') + 0.5))}>THE OVERVIEW EFFECT</Label></g>;
};
export const C11d: React.FC<P> = ({t}) => {
  const lt = t - A('c11d'); const ang = lt * 0.25;
  return <g><EarthDisc x={540} y={1550} r={760} t={t} spin={0.3} /><ISS x={540 + Math.sin(ang - 0.9) * 960} y={1550 - Math.cos(ang - 0.9) * 960} s={0.9} rot={(ang - 0.9) * 57} />
    <BigNum y={380} k={easeOut(pr(t, W('c11d', '2000') - 0.2, W('c11d', '2000') + 0.5))} size={110}>SINCE NOV 2000</BigNum><Label y={460} size={44} k={easeOut(pr(t, W('c11d', '25') - 0.2, W('c11d', '25') + 0.5))} fill={C.white}>25+ YEARS, ALWAYS SOMEONE UP THERE</Label></g>;
};
export const C11e: React.FC<P> = ({t}) => {
  const link = ease(pr(t, W('c11e', 'computers') - 0.4, Bn('c11e')));
  return <g><Ground y={1150} />{CITY.map((b, i) => <Building key={i} b={b} t={t} y={1150} lit={0.6} />)}<rect x={-700} y={1150} width={2500} height={900} fill="#060c22" />
    <path d={`M 200 820 Q 540 ${620} ${lerp(200, 880, link)} ${lerp(820, 820, link)}`} fill="none" stroke={C.goldHot} strokeWidth={6} strokeDasharray="16 12" /><Pin x={200} y={820} t={t} k={1} /><Pin x={880} y={820} t={t} k={link} />
    <Label y={300} size={52} k={easeOut(pr(t, W('c11e', 'California') - 0.3, W('c11e', 'California') + 0.5))}>A QUIET NIGHT IN CALIFORNIA</Label></g>;
};

// ===================== 12. TWO LETTERS =====================
export const C12a: React.FC<P> = ({t}) => {
  const lt = t - A('c12a');
  return <g><rect x={-700} y={-300} width={2500} height={1500} fill="#0b1a4c" /><Ground y={1150} col="#060c22" /><Cabinet x={180} y={1150} s={1.05} t={t} /><Cabinet x={400} y={1150} s={1.05} t={t + 2} />
    <Terminal x={760} y={980} s={0.95} t={t} text={lt > 3 ? 'login' : ''} /><Person x={700} y={1160} s={1.1} dir={1} pose="sit" back t={t} alive light={1} body="#3f5aa8" skin="#e8b88c" outfit="modern" hairStyle="short" />
    <BigNum y={430} k={easeOut(pr(t, W('c12a', '1969') - 0.3, W('c12a', '1969') + 0.5))} size={110}>OCT 29, 1969</BigNum><Label y={510} size={42} k={easeOut(pr(t, W('c12a', 'UCLA') - 0.2, W('c12a', 'UCLA') + 0.5))} fill={C.white}>UCLA → STANFORD RESEARCH INSTITUTE</Label></g>;
};
export const C12b: React.FC<P> = ({t}) => {
  const l = W('c12b', 'L'), o = W('c12b', 'O'), g = W('c12b', 'G'), cr = W('c12b', 'crashes'); const st = pr(t, cr - 0.1, cr + 1.4);
  const txt = t < l ? '' : t < o ? 'L' : t < g ? 'LO' : 'LOG'; const ok = (w: number) => easeOut(pr(t, w + 0.5, w + 0.9));
  return <g><Terminal x={540} y={860} s={1.6} t={t} text={txt} static_={st > 0 && st < 1 ? 1 - st * 0.6 : st >= 1 ? 0.4 : 0} glow={st > 0 ? 0.6 : 1} />
    {[l, o].map((w, i) => <Label key={i} x={300 + i * 480} y={1120} size={40} k={ok(w) * (st > 0 ? 0.5 : 1)} fill={C.gold}>{`${i ? 'O' : 'L'} ✓ ARRIVED`}</Label>)}
    <BigNum y={420} k={easeOut(pr(t, cr - 0.1, cr + 0.4))} size={120} fill={C.white}>CRASH</BigNum></g>;
};
const pCal = makeProj(-120.3, 35.8, 50, 540, 760);
export const C12i: React.FC<P> = ({t}) => {
  const a = A('c12i'); const k = ease(pr(t, W('c12i', 'L') - 0.3, Bn('c12i') - 0.2)); const [x0, y0] = pCal(...PLACES.ucla), [x1, y1] = pCal(...PLACES.sri);
  return <g><WorldMap p={pCal} /><Pin x={x0} y={y0} t={t} k={1} label="UCLA" dy={70} /><Pin x={x1} y={y1} t={t} k={1} label="SRI" dy={-80} />
    <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={C.goldHot} strokeWidth={3} strokeDasharray="8 10" opacity={0.6} />
    {['L', 'O'].map((ch, i) => { const u = clamp(k * 1.4 - i * 0.4); return <text key={i} x={lerp(x0, x1, u)} y={lerp(y0, y1, u) - 30} textAnchor="middle" fontFamily="Courier New, monospace" fontWeight={900} fontSize={90} fill="#ffd27a" opacity={u > 0 ? 1 : 0}>{ch}</text>; })}
    <Label y={300} size={56} k={easeOut(pr(t, W('c12i', 'Two') - 0.2, W('c12i', 'Two') + 0.5))}>TWO LETTERS</Label></g>;
};
export const C12c: React.FC<P> = ({t}) => {
  const hr = easeOut(pr(t, W('c12c', 'hour') - 0.4, W('c12c', 'hour') + 0.5));
  return <g><BigNum y={860} k={easeOut(pr(t, A('c12c') + 0.2, A('c12c') + 0.8))} size={300}>{hr > 0.5 ? 'LOGIN' : 'LO'}</BigNum><Label y={300} size={48} k={easeOut(pr(t, W('c12c', 'internet') - 0.3, W('c12c', 'internet') + 0.5))}>THE INTERNET'S FIRST MESSAGE</Label>
    <Label y={1050} size={44} k={hr} fill={C.gold}>ABOUT AN HOUR LATER: IT WORKED</Label></g>;
};
const pW = makeProj(10, 15, 2.75, 540, 760);
const NODES: [number, number][] = Array.from({length: 70}).map((_, i) => { const q = (k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; const cont = [[-100, 40], [-60, -15], [10, 50], [20, 5], [80, 25], [115, 30], [135, -25]][i % 7]; return [cont[0] + (q(1) - 0.5) * 40, cont[1] + (q(2) - 0.5) * 24]; });
export const C12d: React.FC<P> = ({t}) => {
  const a = A('c12d'); const k = ease(pr(t, a, Bn('c12d') - 0.5));
  return <g><WorldMap p={pW} />{NODES.map(([lo, la], i) => { const on = clamp(k * 1.3 - i / 70); if (on <= 0) return null; const [x, y] = pW(lo, la); const [x2, y2] = pW(...NODES[(i * 7 + 3) % 70]); return <g key={i} opacity={on}><line x1={x} y1={y} x2={x2} y2={y2} stroke={C.goldHot} strokeWidth={1.5} opacity={0.35} /><circle cx={x} cy={y} r={6} fill={C.goldHot} /></g>; })}
    <BigNum y={380} k={easeOut(pr(t, W('c12d', '5.5') - 0.2, W('c12d', '5.5') + 0.5))} size={140}>≈5.5 BILLION</BigNum><Label y={460} size={42} k={easeOut(pr(t, W('c12d', 'three') - 0.3, W('c12d', 'three') + 0.5))} fill={C.white}>ONLINE · ABOUT 2 IN 3 HUMANS (2024)</Label></g>;
};
export const C12e: React.FC<P> = ({t}) => {
  const k = easeOut(pr(t, W('c12e', 'this') - 0.4, W('c12e', 'this') + 0.4));
  return <g><Glow x={540} y={760} r={700} o={0.3} /><Phone x={540} y={760} s={0.95}><text x={0} y={-60} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={42} letterSpacing={6} fill={C.goldHot} opacity={k}>HUMANITY</text>
    <rect x={-110} y={0} width={220 * clamp((t - A('c12e')) / (Bn('c12e') - A('c12e')))} height={10} rx={5} fill={C.gold} /><text x={0} y={120} textAnchor="middle" fontFamily="Courier New, monospace" fontWeight={900} fontSize={60} fill="#ffd27a" opacity={1 - k}>LO</text></Phone>
    <Label y={300} size={48} k={k}>INCLUDING THIS ONE</Label></g>;
};

// ===================== FINALE =====================
const Strip: React.FC<{t: number; items: React.ReactNode[]; a: number; b: number}> = ({t, items, a, b}) => <g>{items.map((it, i) => { const k = easeOut(pr(t, a + i * ((b - a) / items.length), a + 0.6 + i * ((b - a) / items.length))); const col = i % 2, row = Math.floor(i / 2);
  return <g key={i} opacity={k} transform={`translate(${290 + col * 500} ${480 + row * 330 + (1 - k) * 40})`}><rect x={-220} y={-140} width={440} height={280} rx={28} fill="#0b1a4c" stroke={C.gold} strokeWidth={3} /><Glow x={0} y={0} r={220} o={0.2} />{it}</g>; })}</g>;
export const F1: React.FC<P> = ({t}) => <Strip t={t} a={A('f1')} b={Bn('f1') - 1} items={[
  <g key={0}>{[0, 1, 2].map((i) => <Person key={i} x={-80 + i * 70} y={90} s={0.55} dir={1} pose="walk" t={t} phase={i} ground={50} body={OUTFITS[i].body} skin="#8d5a3c" outfit="fur" hairStyle="short" />)}</g>,
  <g key={1}><Raft x={0} y={60} s={0.6} t={t} /></g>, <g key={2}><Canine x={0} y={90} s={0.9} t={t} pose="sit" col="#8a6a4a" /></g>, <g key={3}><Pillar x={-70} y={130} s={0.42} animal="fox" /><Gear x={90} y={0} r={80} rot={t * 40} /></g>]} />;
export const F2: React.FC<P> = ({t}) => <Strip t={t} a={A('f2')} b={Bn('f2') - 1} items={[
  <g key={0}><House x={0} y={100} w={160} h={150} t={t} lit={0.4} /></g>, <g key={1}>{[-60, -20, 20, 60].map((x, j) => <WheatStalk key={j} x={x} y={120} h={190} t={t} ph={j} />)}</g>,
  <g key={2}><Dish x={0} y={0} r={110} t={t} mold={1} kill={1} /></g>, <g key={3}><text x={0} y={40} textAnchor="middle" fontFamily="Courier New, monospace" fontWeight={900} fontSize={120} fill="#ffd27a">LO</text></g>]} />;
export const F3: React.FC<P> = ({t}) => {
  const a = A('f3'); const k = ease(pr(t, W('f3', '1900') - 0.3, W('f3', '73') + 0.6));
  const pts: [number, number][] = Array.from({length: 24}).map((_, i) => [1900 + (123 * i) / 23, 32 + 41 * (i / 23)]);   // only the two sourced endpoints (32 in 1900, 73 in 2023); no invented intermediate values
  return <g><LineChart x={140} y={520} w={800} h={520} pts={pts} k={k} xr={[1900, 2023]} yr={[20, 80]} /><Label x={140} y={1110} size={36} anchor="start" k={1} fill={C.white}>1900</Label><Label x={940} y={1110} size={36} anchor="end" k={1} fill={C.white}>2023</Label>
    <BigNum y={420} k={easeOut(pr(t, W('f3', '73') - 0.2, W('f3', '73') + 0.5))} size={120}>32 → 73 YEARS</BigNum><Label y={250} size={40} k={easeOut(pr(t, a, a + 0.8))} fill={C.gold}>GLOBAL LIFE EXPECTANCY</Label></g>;
};
export const F4: React.FC<P> = ({t}) => {
  const q = easeOut(pr(t, W('f4', 'what') - 0.3, W('f4', 'if') + 0.4)); const cur = easeOut(pr(t, W('f4', 'Curiosity') - 0.3, W('f4', 'Curiosity') + 0.5));
  return <g><Ground y={1150} />{CITY.map((b, i) => <Building key={i} b={b} t={t} y={1150} lit={0.8 + 0.2 * cur} />)}<rect x={-700} y={1150} width={2500} height={900} fill="#060c22" />
    {Array.from({length: 8}).map((_, i) => <Person key={i} x={100 + i * 125} y={1240 + (i % 2) * 14} s={1} dir={1} pose="stand" back t={t} phase={i} alive light={1} headTilt={-0.25} body={OUTFITS[i].body} skin={OUTFITS[i].skin} hair={OUTFITS[i].hair} outfit={i % 3 ? 'modern' : 'coat'} hairStyle={['short', 'long', 'bun', 'cap'][i % 4] as any} />)}
    <BigNum y={460} k={q} size={150}>WHAT IF?</BigNum><Label y={560} size={52} k={cur} fill={C.gold}>CURIOSITY</Label></g>;
};
export const F5: React.FC<P> = ({t}) => {
  const a = A('f5'), b = Bn('f5'); const logo = easeOut(pr(t, W('f5', 'HUMANITY') - 0.6, W('f5', 'HUMANITY') + 0.4)); const dawn = easeOut(pr(t, a, a + 6)); const chip = 1 + 0.045 * Math.sin((t - a) * 5);
  return <g><Glow x={540} y={1150} r={1000} o={0.5 * dawn} /><circle cx={540} cy={1150 - dawn * 120} r={90} fill="#ffd27a" opacity={dawn} /><Ground y={1150} />{CITY.map((bb, i) => <Building key={i} b={bb} t={t} y={1150} lit={1} />)}<rect x={-700} y={1150} width={2500} height={900} fill="#060c22" />
    <Label y={330} size={52} k={easeOut(pr(t, W('f5', 'you') - 0.3, W('f5', 'you') + 0.4)) * (1 - logo)}>MAYBE YOU.</Label>
    {logo > 0 && <g opacity={logo}><text x={540} y={420} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={128} letterSpacing={16} fill={C.goldHot} style={{filter: 'drop-shadow(0 0 40px rgba(255,190,60,.9))'}}>HUMANITY</text>
      <g transform={`translate(540 540) scale(${chip})`}><rect x={-170} y={-36} width={340} height={72} rx={36} fill={C.gold} /><text x={0} y={14} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={34} letterSpacing={5} fill="#050a1e">FOLLOW ▸</text></g></g>}</g>;
};

export const SCENES_C: Record<string, React.FC<P>> = {c9a: C9a, c9b: C9b, c9i: C9i, c9c: C9c, c9d: C9d, c9e: C9e, c10a: C10a, c10b: C10b, c10i: C10i, c10c: C10c, c10d: C10d, c10e: C10e,
  c11a: C11a, c11b: C11b, c11c: C11c, c11i: C11i, c11d: C11d, c11e: C11e, c12a: C12a, c12b: C12b, c12i: C12i, c12c: C12c, c12d: C12d, c12e: C12e, f1: F1, f2: F2, f3: F3, f4: F4, f5: F5};
