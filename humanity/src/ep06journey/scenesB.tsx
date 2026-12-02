// Chapters 5-8.
import React from 'react';
import {Glow, Fire, Ridge} from '../World';
import {Person, OUTFITS} from '../Person2';
import {beat, W, C} from './timeline';
import {Label, WorldMap, Route, Pin, makeProj, Waves, Ship, Mechanism, Dial, Gear, TimelineBar, BigNum, House, WheatStalk, Phone, clamp, lerp, ease, easeOut, pr} from './art';
import {PLACES} from './geo';

export type P = {t: number};
const A = (id: string) => beat(id).a;
const Bn = (id: string) => beat(id).b;
const Ground: React.FC<{y?: number; col?: string}> = ({y = 1180, col = '#060c22'}) => <rect x={-700} y={y} width={2500} height={1200} fill={col} />;
const rnd = (i: number, k = 0) => { const q = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return q - Math.floor(q); };
const Bubbles: React.FC<{t: number; n?: number}> = ({t, n = 18}) => <g>{Array.from({length: n}).map((_, i) => { const u = ((t * 0.15 + i / n) % 1); return <circle key={i} cx={100 + (i * 157) % 900} cy={1250 - u * 1000} r={4 + (i % 3) * 3} fill="#9fc4ff" opacity={(1 - u) * 0.5} />; })}</g>;
const Diver: React.FC<{x: number; y: number; t: number; s?: number; ph?: number}> = ({x, y, t, s = 1, ph = 0}) => { const k = Math.sin(t * 3 + ph) * 0.4;
  return <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-60} y={-14} width={110} height={28} rx={14} fill="#24345e" /><circle cx={66} cy={0} r={20} fill="#c8cee0" /><circle cx={70} cy={-2} r={10} fill="#1c4aa8" stroke={C.goldHot} strokeWidth={2} />
    <line x1={-60} y1={-6} x2={-110} y2={-6 + Math.sin(t * 6 + ph) * 18} stroke="#24345e" strokeWidth={12} strokeLinecap="round" /><line x1={-60} y1={6} x2={-110} y2={6 - Math.sin(t * 6 + ph) * 18} stroke="#24345e" strokeWidth={12} strokeLinecap="round" /><line x1={30} y1={10} x2={50 + k * 20} y2={44} stroke="#c8cee0" strokeWidth={9} strokeLinecap="round" /></g>; };

// ===================== 5. THE ANCIENT COMPUTER =====================
export const C5a: React.FC<P> = ({t}) => {
  const a = A('c5a'), lt = t - a; const up = ease(pr(t, W('c5a', 'pulled') - 0.3, Bn('c5a')));
  return <g><rect x={-700} y={0} width={2500} height={2000} fill="#031033" opacity={0.9} /><Bubbles t={t} /><path d="M 120 1240 L 230 1100 L 860 1140 L 950 1240 Z" fill="#1a1408" stroke="#3a2a14" strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={300 + i * 140} cy={1185} rx={40} ry={16} fill="#2a1c10" stroke="#5a4020" strokeWidth={2} />)}
    <g transform={`translate(${lerp(560, 600, up)} ${lerp(1150, 640, up)})`}><rect x={-46} y={-34} width={92} height={68} rx={12} fill="#3f5a3a" stroke="#8aa070" strokeWidth={3} /><Glow x={0} y={0} r={130} o={0.5} /></g>
    <Diver x={lerp(440, 480, up)} y={lerp(1050, 590, up)} t={t} s={1.2} /><Diver x={780 - lt * 8} y={900} t={t} s={0.9} ph={1.3} />
    <BigNum y={430} k={easeOut(pr(t, W('c5a', '1901') - 0.2, W('c5a', '1901') + 0.5))} size={150}>1901</BigNum><Label y={510} size={44} k={easeOut(pr(t, W('c5a', 'Antikythera') - 0.2, W('c5a', 'Antikythera') + 0.6))} fill={C.white}>ANTIKYTHERA, GREECE</Label></g>;
};
export const C5b: React.FC<P> = ({t}) => {
  const sc = W('c5b', 'X-ray'), gr = W('c5b', 'Gears'); const scan = pr(t, sc - 0.1, gr + 0.6); const rev = easeOut(pr(t, gr - 0.4, gr + 0.6));
  return <g><rect x={-700} y={0} width={2500} height={2000} fill="#030a24" opacity={0.6} />
    <g opacity={1 - rev * 0.9}><path d="M 300 980 Q 280 620 420 560 Q 600 500 760 600 Q 840 760 780 960 Q 600 1040 300 980 Z" fill="#3f5a3a" stroke="#6a8060" strokeWidth={4} /></g>
    <Mechanism x={540} y={780} s={0.82} t={t} reveal={rev} spin={0.3} />
    {scan > 0 && scan < 1 && <g><rect x={200} y={lerp(420, 1100, scan)} width={680} height={8} fill="#9fc4ff" /><rect x={200} y={lerp(420, 1100, scan) - 60} width={680} height={60} fill="#9fc4ff" opacity={0.15} /></g>}
    <Label y={300} size={56} k={easeOut(pr(t, W('c5b', 'decades') - 0.2, W('c5b', 'decades') + 0.5)) * (1 - rev)}>A MYSTERY FOR DECADES</Label><Label y={300} size={60} k={rev}>DOZENS OF BRONZE GEARS</Label></g>;
};
export const C5c: React.FC<P> = ({t}) => {
  const e = easeOut(pr(t, W('c5c', 'eclipses') - 0.4, W('c5c', 'eclipses') + 0.8));
  return <g><Dial x={540} y={780} r={330} t={t} speed={0.6} eclipse={e} /><BigNum y={330} k={easeOut(pr(t, A('c5c') + 0.1, A('c5c') + 0.8))} size={110}>~2,000 YEARS OLD</BigNum>
    <Label y={1240} size={44} k={easeOut(pr(t, W('c5c', 'computer') - 0.3, W('c5c', 'computer') + 0.5))}>OLDEST KNOWN ANALOG COMPUTER</Label></g>;
};
export const C5i: React.FC<P> = ({t}) => {
  const turn = t * 60; const e = easeOut(pr(t, W('c5i', 'eclipse') - 0.4, W('c5i', 'eclipse') + 0.8));
  return <g><rect x={240} y={420} width={600} height={720} rx={24} fill="#2a1c10" stroke={C.gold} strokeWidth={5} /><Dial x={540} y={720} r={250} t={t} speed={1.4} eclipse={e} />
    <g transform={`translate(840 780)`}><circle r={26} fill="#8a5a20" stroke={C.goldHot} strokeWidth={3} /><g transform={`rotate(${turn})`}><rect x={0} y={-8} width={90} height={16} rx={8} fill="#8a5a20" /><circle cx={90} cy={0} r={16} fill="#b8883a" /></g></g>
    <g transform={`translate(${840 + Math.cos((turn * Math.PI) / 180) * 90} ${780 + Math.sin((turn * Math.PI) / 180) * 90})`}><path d="M 0 0 q 40 10 90 60 q 20 30 60 30 l 0 120 l -130 0 q -40 -60 -40 -120 Z" fill="#c98a5e" /></g>
    <Label y={300} size={52} k={easeOut(pr(t, W('c5i', 'crank') - 0.2, W('c5i', 'crank') + 0.5))}>TURN THE CRANK…</Label></g>;
};
export const C5d: React.FC<P> = ({t}) => {
  const a = A('c5d'); const k = easeOut(pr(t, a, a + 1.4)); const q = easeOut(pr(t, W('c5d', 'Who') - 0.2, W('c5d', 'Who') + 0.5)); const lost = easeOut(pr(t, W('c5d', 'lost') - 0.4, W('c5d', 'lost') + 0.6));
  return <g><TimelineBar y={760} k={k} items={[{p: 0.05, label: 'THE DEVICE', sub: '~2,000 YRS AGO', hot: true, k}, {p: 0.8, label: 'GEARING LIKE IT', sub: '1,000+ YEARS LATER', k: easeOut(pr(t, W('c5d', 'thousand') - 0.2, W('c5d', 'thousand') + 0.5))}]} />
    <BigNum y={1120} k={q} size={110} fill={C.white}>BUILDER: UNKNOWN</BigNum>
    <g opacity={lost}>{Array.from({length: 26}).map((_, i) => { const u = ((t * 0.25 + i / 26) % 1); return <rect key={i} x={100 + (i * 137) % 880} y={420 - u * 200} width={30} height={40} rx={4} fill={C.goldHot} opacity={(1 - u) * 0.6} transform={`rotate(${i * 23} ${115 + (i * 137) % 880} ${440 - u * 200})`} />; })}</g>
    <Label y={300} size={52} k={lost}>HOW MUCH HAVE WE LOST?</Label></g>;
};
export const C5e: React.FC<P> = ({t}) => {
  const z = easeOut(pr(t, W('c5e', 'idea') - 0.3, W('c5e', 'idea') + 0.8));
  return <g><Ground y={1150} /><rect x={200} y={760} width={680} height={260} rx={10} fill="#8a6a3a" stroke={C.gold} strokeWidth={4} /><Glow x={540} y={890} r={420} o={0.4} />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={250} y1={810 + i * 50} x2={830} y2={810 + i * 50} stroke="#4a3418" strokeWidth={4} strokeDasharray="30 16" />)}
    <circle cx={540} cy={890} r={60 * z} fill="none" stroke={C.goldHot} strokeWidth={14} /><Glow x={540} y={890} r={240 * z} k="glowW" o={0.8 * z} />
    <Person x={210} y={1150} s={1} dir={1} pose="sit" t={t} alive light={1} body="#c9a13f" skin="#8d5a3c" hair="#0e0e16" outfit="robe" hairStyle="short" look={0.5} />
    <Label y={320} size={56} k={easeOut(pr(t, W('c5e', 'India') - 0.2, W('c5e', 'India') + 0.5))}>WRITTEN DOWN IN INDIA</Label></g>;
};

// ===================== 6. THE POWER OF NOTHING =====================
export const C6a: React.FC<P> = ({t}) => {
  const a = A('c6a'); const k = easeOut(pr(t, a, a + 1.4)); const r = 220 * k;
  return <g><Glow x={540} y={760} r={600 * k} k="glowW" o={0.4} /><ellipse cx={540} cy={760} rx={r * 0.72} ry={r} fill="none" stroke={C.goldHot} strokeWidth={46} />
    {Array.from({length: 24}).map((_, i) => { const ang = (i / 24) * Math.PI * 2 + t * 0.6; return <circle key={i} cx={540 + Math.cos(ang) * 330} cy={760 + Math.sin(ang) * 420} r={5} fill={C.goldHot} opacity={0.6 * k} />; })}
    <Label y={300} size={52} k={easeOut(pr(t, W('c6a', 'point') - 0.2, W('c6a', 'point') + 0.4))}>NOTHING… THAT'S THE POINT</Label></g>;
};
export const C6b: React.FC<P> = ({t}) => {
  const y = easeOut(pr(t, W('c6b', '628') - 0.3, W('c6b', '628') + 0.5));
  return <g><g opacity={1 - y}><rect x={300} y={560} width={480} height={360} rx={30} fill="#6a5238" stroke="#3a2a18" strokeWidth={4} />{[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => (c === 2 ? null : <path key={`${r}${c}`} d={`M ${360 + c * 80} ${630 + r * 100} l 18 30 l 18 -30 Z`} fill="#3a2a18" />)))}
      <rect x={510} y={600} width={60} height={280} fill="none" stroke={C.goldHot} strokeWidth={4} strokeDasharray="12 10" /><Label y={300} size={48} k={easeOut(pr(t, W('c6b', 'empty') - 0.3, W('c6b', 'empty') + 0.5))}>AN EMPTY PLACE IN A NUMBER</Label></g>
    <g opacity={y}><Ground y={1150} /><Fire x={760} y={1060} s={0.5} t={t} /><Glow x={700} y={1000} r={360} o={0.4} /><rect x={430} y={1086} width={240} height={64} rx={6} fill="#5a3a20" stroke={C.gold} strokeWidth={3} /><rect x={450} y={1070} width={200} height={20} rx={3} fill="#c9a86a" /><Person x={360} y={1150} s={1.1} dir={1} pose="sit" t={t} alive light={1} body="#c9a13f" skin="#8d5a3c" hair="#0e0e16" outfit="robe" hairStyle="short" look={0.5} armsOv={[[1.3, 0.6], [1.0, 0.5]]} />
      <BigNum y={480} k={y} size={160}>628</BigNum><Label y={560} size={44} k={easeOut(pr(t, W('c6b', 'Brahmagupta') - 0.2, W('c6b', 'Brahmagupta') + 0.5))} fill={C.white}>BRAHMAGUPTA, INDIA</Label></g></g>;
};
export const C6c: React.FC<P> = ({t}) => {
  const e1 = easeOut(pr(t, W('c6c', 'fortune') - 0.3, W('c6c', 'fortune') + 0.5)), e2 = easeOut(pr(t, W('c6c', 'times') - 0.3, W('c6c', 'times') + 0.5)), e3 = easeOut(pr(t, W('c6c', 'earliest') - 0.3, W('c6c', 'earliest') + 0.5));
  return <g><Label y={330} size={52} k={easeOut(pr(t, W('c6c', 'rules') - 0.2, W('c6c', 'rules') + 0.5))}>ZERO AS A NUMBER</Label>
    <BigNum y={620} k={e1} size={88}>FORTUNE − 0 = FORTUNE</BigNum><BigNum y={830} k={e2} size={110}>n × 0 = 0</BigNum>
    <Label y={1050} size={42} k={e3} fill={C.gold}>THE EARLIEST KNOWN TEXT TO DO THIS</Label></g>;
};
export const C6i: React.FC<P> = ({t}) => {
  const s1 = easeOut(pr(t, W('c6i', 'one') - 0.2, W('c6i', 'one') + 0.3)), s2 = easeOut(pr(t, W('c6i', 'Ten') - 0.3, W('c6i', 'Ten') + 0.3)), s3 = easeOut(pr(t, W('c6i', 'hundred') - 0.3, W('c6i', 'hundred') + 0.3)), m = easeOut(pr(t, W('c6i', 'multiplies') - 0.3, Bn('c6i')));
  const txt = s3 > 0.5 ? '100' : s2 > 0.5 ? '10' : '1'; const big = 1 + m * 4;
  return <g><BigNum y={860} k={s1} size={300}>{m > 0.3 ? '1,000,000' : txt}</BigNum><Glow x={540} y={760} r={300 * big} k="glowW" o={0.25} /><Label y={320} size={48} k={m}>THE EMPTY CIRCLE MULTIPLIES</Label></g>;
};
const pIslam = makeProj(40, 30, 9.5, 540, 760);
export const C6d: React.FC<P> = ({t}) => {
  const a = A('c6d'); const k = ease(pr(t, a + 0.3, Bn('c6d') - 0.4));
  return <g><WorldMap p={pIslam} hi={['eurasia', 'africa']} hiK={0.25} /><Route pts={[PLACES.ujjain, PLACES.baghdad, PLACES.cordoba]} p={pIslam} k={k} arc={0.1} />
    {[PLACES.ujjain, PLACES.baghdad, PLACES.cordoba].map((pl, i) => { const [x, y] = pIslam(...pl); return <Pin key={i} x={x} y={y} t={t} k={clamp(k * 3 - i)} label={['INDIA', 'BAGHDAD', 'EUROPE'][i]} />; })}
    <Label y={300} size={56} k={easeOut(pr(t, W('c6d', 'digits') - 0.2, W('c6d', 'digits') + 0.5))}>0 1 2 3 4 5 6 7 8 9</Label></g>;
};
export const C6e: React.FC<P> = ({t}) => {
  const d = easeOut(pr(t, W('c6e', 'darkest') - 0.6, W('c6e', 'darkest') + 0.6));
  return <g><g opacity={1 - d}><Phone x={540} y={760} s={1.05}>{Array.from({length: 10}).map((_, i) => <text key={i} x={-120} y={-230 + i * 48 + ((t * 60) % 48)} fontFamily="Courier New, monospace" fontWeight={700} fontSize={34} fill={C.gold} opacity={0.75}>{Array.from({length: 11}).map((_, j) => (Math.floor(t * 4 + i * 7 + j * 3) % 3 === 0 ? '1' : '0')).join('')}</text>)}</Phone>
      <Label y={300} size={52} k={easeOut(pr(t, W('c6e', 'code') - 0.2, W('c6e', 'code') + 0.5))}>NO ZERO, NO CODE</Label></g>
    <g opacity={d}><Ground y={1150} />{[0, 1, 2, 3, 4].map((i) => <House key={i} x={140 + i * 200} y={1150} w={150} h={160 + (i % 2) * 40} t={t} seed={i} lit={0.3} />)}<rect x={-700} y={0} width={2500} height={2000} fill="#02050f" opacity={0.35 * d} /></g></g>;
};

// ===================== 7. THE GREAT MORTALITY (dignified: lights, empty streets, no bodies) =====================
export const C7a: React.FC<P> = ({t}) => {
  const lt = t - A('c7a');
  return <g><Ground y={1060} col="#0a1238" /><Waves y={1040} t={t} n={3} amp={8} />{[0, 1, 2].map((i) => <House key={i} x={620 + i * 170} y={1000} w={150} h={170 + i * 30} t={t} seed={i} />)}<rect x={540} y={1000} width={560} height={30} fill="#1a2a5a" />
    <Ship x={lerp(-100, 330, ease(clamp(lt / 7)))} y={1010} s={0.7} t={t} rock={0.4} />
    <BigNum y={440} k={easeOut(pr(t, W('c7a', '1347') - 0.2, W('c7a', '1347') + 0.5))} size={150}>1347</BigNum><Label y={520} size={44} k={easeOut(pr(t, W('c7a', 'Black') - 0.3, W('c7a', 'Black') + 0.5))} fill={C.white}>THE BLACK DEATH</Label></g>;
};
const pEur = makeProj(12, 50, 15, 540, 760);
export const C7b: React.FC<P> = ({t}) => {
  const a = A('c7b'); const sp = ease(pr(t, a + 0.3, W('c7b', 'third') + 0.4));
  return <g><WorldMap p={pEur} hi={['eurasia', 'britain', 'ireland']} hiK={0.2} />
    <g opacity={0.8}>{Array.from({length: 90}).map((_, i) => { const lo = -8 + rnd(i, 1) * 40, la = 37 + rnd(i, 2) * 22; const [x, y] = pEur(lo, la); const thr = (la - 37) / 22; const on = clamp((sp - thr * 0.85) * 5); return <circle key={i} cx={x} cy={y} r={7} fill={on > 0.5 ? '#2a3a6a' : C.gold} opacity={0.85} />; })}</g>
    <BigNum y={440} k={easeOut(pr(t, W('c7b', 'third') - 0.2, W('c7b', 'third') + 0.5))} size={110}>1/3 – 1/2</BigNum><Label y={520} size={42} k={easeOut(pr(t, W('c7b', 'half') - 0.2, W('c7b', 'half') + 0.5))} fill={C.white}>OF EUROPE'S PEOPLE (ESTIMATE)</Label></g>;
};
export const C7i: React.FC<P> = ({t}) => {
  const k = easeOut(pr(t, W('c7i', 'third') - 0.4, W('c7i', 'third') + 0.8));
  return <g><Ground y={1150} />{[0, 1, 2, 3, 4, 5].map((i) => <House key={i} x={100 + i * 176} y={1150} w={150} h={170 + (i % 3) * 30} t={t} seed={i} lit={i % 3 === 1 ? 1 - k : 1} />)}
    <Label y={320} size={48} k={k} fill={C.white}>ONE IN THREE WINDOWS GOES DARK</Label></g>;
};
export const C7c: React.FC<P> = ({t}) => (
  <g><Ridge x0={-700} x1={1800} seed={12} base={1000} amp={100} color="#0a1946" /><Ground y={1150} col="#0a1238" />{Array.from({length: 30}).map((_, i) => <WheatStalk key={i} x={40 + i * 34} y={1170 + (i % 3) * 14} h={160 + (i % 4) * 20} t={t} ph={i} col="#8a7a3a" />)}
    {[0, 1].map((i) => <House key={i} x={300 + i * 480} y={1000} w={130} h={140} t={t} seed={i} lit={0} />)}
    <Label y={320} size={52} k={easeOut(pr(t, W('c7c', 'silent') - 0.2, W('c7c', 'silent') + 0.5))}>SILENCE</Label></g>
);
export const C7d: React.FC<P> = ({t}) => {
  const lt = t - A('c7d'); const dawn = easeOut(pr(t, A('c7d'), A('c7d') + 3)); const w = easeOut(pr(t, W('c7d', 'wages') - 0.3, W('c7d', 'wages') + 0.6));
  return <g><Glow x={540} y={1150} r={900} o={0.45 * dawn} /><Ground y={1150} col="#0a1238" />{Array.from({length: 26}).map((_, i) => <WheatStalk key={i} x={40 + i * 40} y={1170} h={150} t={t} ph={i} />)}
    {[0, 1, 2].map((i) => <Person key={i} x={160 + i * 140 + Math.min(lt, 8) * 25} y={1160} s={0.9} dir={1} pose={i === 1 ? 'sow' : 'walk'} t={t} phase={i} alive light={1} body={OUTFITS[i + 4].body} skin={OUTFITS[i + 4].skin} hair={OUTFITS[i + 4].hair} outfit="tunic" hairStyle={i === 2 ? 'hat' : 'short'} />)}
    <g opacity={w}>{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${720 + i * 60} ${640 - i * 60 - w * 20})`}><circle r={30} fill={C.gold} stroke={C.goldHot} strokeWidth={4} /><circle r={18} fill="none" stroke="#8a6a2a" strokeWidth={3} /></g>)}</g>
    <Label y={320} size={56} k={easeOut(pr(t, W('c7d', 'endured') - 0.2, W('c7d', 'endured') + 0.5))}>HUMANITY ENDURED</Label><Label y={400} size={44} k={w} fill={C.gold}>IN MANY PLACES, WAGES ROSE</Label></g>;
};
export const C7e: React.FC<P> = ({t}) => {
  const ks = ['Catastrophe', 'Grief', 'recovery'].map((w) => easeOut(pr(t, W('c7e', w) - 0.3, W('c7e', w) + 0.4))); const sail = easeOut(pr(t, W('c7e', 'unknown') - 0.8, W('c7e', 'unknown') + 0.4));
  return <g><g opacity={1 - sail}>{['CATASTROPHE', 'GRIEF', 'RECOVERY'].map((s, i) => { const ang = -Math.PI / 2 + i * (Math.PI * 2 / 3); const x = 540 + Math.cos(ang) * 280, y = 780 + Math.sin(ang) * 280;
      return <g key={i} opacity={ks[i]}><circle cx={x} cy={y} r={120} fill="#0b1a4c" stroke={i === 2 ? C.goldHot : C.gold} strokeWidth={4} /><text x={x} y={y + 12} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={34} fill={i === 2 ? C.goldHot : C.white}>{s}</text></g>; })}
    <circle cx={540} cy={780} r={280} fill="none" stroke={C.goldHot} strokeWidth={4} strokeDasharray="20 18" opacity={0.6} transform={`rotate(${t * 10} 540 780)`} /></g>
    <g opacity={sail}><Ship x={540} y={1000} s={1.1} t={t} /><Waves y={1030} t={t} n={4} /></g></g>;
};

// ===================== 8. AROUND THE WORLD =====================
export const C8a: React.FC<P> = ({t}) => {
  const lt = t - A('c8a'); const dawn = easeOut(pr(t, A('c8a'), A('c8a') + 3));
  return <g><Glow x={540} y={1100} r={900} o={0.35 * dawn} /><Waves y={1060} t={t} n={4} />
    {[0, 1, 2, 3, 4].map((i) => <Ship key={i} x={180 + i * 190 + lt * 14} y={1030 - (i % 2) * 40} s={0.38 + (i % 2) * 0.06} t={t + i} rock={0.6} />)}
    <BigNum y={430} k={easeOut(pr(t, W('c8a', '1519') - 0.2, W('c8a', '1519') + 0.5))} size={150}>1519</BigNum>
    <Label y={510} size={44} k={easeOut(pr(t, W('c8a', '270') - 0.3, W('c8a', '270') + 0.5))} fill={C.white}>5 SHIPS · ABOUT 270 MEN</Label><Label y={580} size={36} k={easeOut(pr(t, W('c8a', 'west') - 0.3, W('c8a', 'west') + 0.5))} fill={C.gold}>GOAL: THE SPICE ISLANDS, SAILING WEST</Label></g>;
};
export const C8b: React.FC<P> = ({t}) => {
  const storm = 1 - easeOut(pr(t, W('c8b', 'Hunger') - 0.3, W('c8b', 'Hunger') + 0.6)); const fl = storm > 0.2 && Math.sin(t * 2.3) > 0.97 ? 1 : 0;
  return <g><rect x={-700} y={0} width={2500} height={2000} fill="#ffe6a3" opacity={fl * 0.25} />{storm > 0 && <g opacity={storm}>{Array.from({length: 40}).map((_, i) => { const u = ((t * 1.4 + i / 40) % 1); const x = (i * 97) % 1200 - 60; return <line key={i} x1={x - u * 60} y1={u * 1300} x2={x - u * 60 - 18} y2={u * 1300 + 50} stroke="#8fa6e0" strokeWidth={3} opacity={0.5} />; })}</g>}
    <Ship x={540} y={1000} s={1} t={t} rock={1 + storm * 1.6} sails={1 - storm * 0.3} /><Waves y={1030} t={t} n={5} amp={14 + storm * 22} speed={40 + storm * 50} />
    {['STORMS', 'MUTINY', 'HUNGER'].map((s, i) => <Label key={i} y={260 + i * 70} size={52} k={easeOut(pr(t, W('c8b', ['Storms', 'Mutiny', 'Hunger'][i]) - 0.2, W('c8b', ['Storms', 'Mutiny', 'Hunger'][i]) + 0.4))} fill={i === 2 ? C.gold : C.goldHot}>{s}</Label>)}
    <Label y={520} size={40} k={easeOut(pr(t, W('c8b', 'leather') - 0.3, W('c8b', 'leather') + 0.5))} fill={C.white}>THEY ATE LEATHER AND SAWDUST</Label></g>;
};
export const C8i: React.FC<P> = ({t}) => {
  const lt = t - A('c8i'); const day = (lt * 0.5) % 1;
  return <g><circle cx={lerp(100, 980, day)} cy={500 - Math.sin(day * Math.PI) * 220} r={50} fill="#ffd27a" /><Glow x={lerp(100, 980, day)} y={500 - Math.sin(day * Math.PI) * 220} r={200} k="glowW" o={0.4} />
    <Ship x={540} y={1010} s={0.6} t={t} rock={0.5} /><Waves y={1030} t={t} n={4} amp={8} />
    <BigNum y={330} k={easeOut(pr(t, W('c8i', 'months') - 0.2, W('c8i', 'months') + 0.5))} size={110}>DAY {Math.floor(1 + lt * 6)}</BigNum><Label y={410} size={40} k={easeOut(pr(t, W('c8i', 'horizon') - 0.3, W('c8i', 'horizon') + 0.5))} fill={C.gold}>THE SAME EMPTY HORIZON</Label></g>;
};
const pPhil = makeProj(122, 10, 13, 540, 760);
export const C8c: React.FC<P> = ({t}) => {
  const k = easeOut(pr(t, W('c8c', 'Philippines') - 0.3, W('c8c', 'Philippines') + 0.6)); const on = easeOut(pr(t, W('c8c', 'voyage') - 0.3, Bn('c8c')));
  const [x, y] = pPhil(...PLACES.philippines);
  return <g><WorldMap p={pPhil} hi={['luzon', 'mindanao']} hiK={k} /><Pin x={x} y={y} t={t} k={k} label="1521" />
    <Route pts={[PLACES.philippines, PLACES.spiceIslands, [110, -8]]} p={pPhil} k={on} width={5} />
    <Label y={300} size={48} k={easeOut(pr(t, W('c8c', 'Magellan') - 0.2, W('c8c', 'Magellan') + 0.5))}>THE COMMANDER DIED HERE</Label><Label y={380} size={44} k={on} fill={C.gold}>THE VOYAGE WENT ON</Label></g>;
};
const pWorld = makeProj(-20, 5, 2.6, 540, 760);
const ROUTE: [number, number][] = [PLACES.seville, [-25, 15], [-40, -10], [-55, -40], PLACES.magellanStrait, [-90, -30], [-140, -10], [170, 12], PLACES.philippines, PLACES.spiceIslands, [100, -15], [60, -30], PLACES.capeGood, [5, 0], [-18, 20], PLACES.seville];
export const C8d: React.FC<P> = ({t}) => {
  const a = A('c8d'); const k = ease(pr(t, a, W('c8d', 'Victoria') + 0.5)); const c1 = easeOut(pr(t, W('c8d', 'one') - 0.2, W('c8d', 'one') + 0.6)); const c2 = easeOut(pr(t, W('c8d', '18') - 0.2, W('c8d', '18') + 0.6));
  return <g><WorldMap p={pWorld} /><Route pts={ROUTE} p={pWorld} k={k} arc={0.05} width={5} />
    <g transform="translate(0 0)"><BigNum y={420} k={easeOut(pr(t, W('c8d', '1522') - 0.2, W('c8d', '1522') + 0.5))} size={110}>1522</BigNum></g>
    <Label y={1100} size={56} k={c1}>{`SHIPS: 5 → 1`}</Label><Label y={1190} size={56} k={c2} fill={C.gold}>{`MEN: ~270 → 18`}</Label></g>;
};
export const C8e: React.FC<P> = ({t}) => {
  const z = easeOut(pr(t, W('c8e', 'small') - 0.8, W('c8e', 'small') + 0.4));
  return <g><g opacity={1 - z}><circle cx={540} cy={760} r={330} fill="#1c4aa8" stroke={C.goldHot} strokeWidth={5} /><ellipse cx={540} cy={760} rx={360} ry={110} fill="none" stroke={C.goldHot} strokeWidth={8} strokeDasharray="22 14" transform={`rotate(-18 540 760)`} /><Glow x={540} y={760} r={600} k="glowB" o={0.5} />
      <Label y={300} size={52} k={easeOut(pr(t, W('c8e', 'around') - 0.2, W('c8e', 'around') + 0.5))}>FIRST TIME AROUND THE EARTH</Label></g>
    <g opacity={z}>{Array.from({length: 30}).map((_, i) => <circle key={i} cx={200 + (i * 211) % 700} cy={500 + (i * 137) % 600} r={8 + (i % 3) * 4} fill="#ffb347" opacity={0.7 * z} />)}<Label y={300} size={52} k={z}>TOO SMALL TO SEE</Label></g></g>;
};

export const SCENES_B: Record<string, React.FC<P>> = {c5a: C5a, c5b: C5b, c5c: C5c, c5i: C5i, c5d: C5d, c5e: C5e, c6a: C6a, c6b: C6b, c6c: C6c, c6i: C6i, c6d: C6d, c6e: C6e,
  c7a: C7a, c7b: C7b, c7i: C7i, c7c: C7c, c7d: C7d, c7e: C7e, c8a: C8a, c8b: C8b, c8i: C8i, c8c: C8c, c8d: C8d, c8e: C8e};
