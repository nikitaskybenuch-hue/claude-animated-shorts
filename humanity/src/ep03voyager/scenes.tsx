import React from 'react';
import {Glow} from '../World';
import {BEATS, C, wordAt} from './timeline';
import {Probe, Earth, Jupiter, Saturn, Star8, Signal, Clock24, RecordDisc, Badge, InstrumentWindow, Battery, ControlRoom, Txt, clamp, lerp, ease, easeOut} from './art';

type P = {t: number};
const beat = (id: string) => BEATS.find((b) => b.id === id)!;
const pr = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

// 0:00 HOOK - the signal dies on the word "silent"
export const Hook: React.FC<P> = ({t}) => {
  const silent = wordAt('hook', 'silent'); const k = ease(pr(t, silent - 0.05, silent + 0.35)); const power = 1 - 0.9 * k;
  return (
    <g>
      <Probe x={540} y={820} s={1.32} power={power} t={t} />
      {[0, 1, 2].map((i) => { const u = ((t * 0.9 + i / 3) % 1); return <path key={i} d={`M ${250 - u * 240} ${740 - u * 150} Q ${200 - u * 240} 830 ${250 - u * 240} ${920 + u * 150}`} fill="none" stroke={C.goldHot} strokeWidth={6} strokeLinecap="round" opacity={(1 - u) * 0.8 * (1 - k)} />; })}
      <rect x={140} y={250} width={800} height={150} rx={30} fill="#07123a" stroke={C.gold} strokeWidth={7} />
      <Txt x={186} y={318} size={36} anchor="start" spacing={8}>SIGNAL</Txt>
      <Signal x={620} y={338} w={560} amp={46} t={t} flat={k} col={k > 0.5 ? '#8fa6e0' : C.goldHot} />
      {k > 0.5 && Array.from({length: 7}).map((_, i) => <rect key={i} x={90} y={((i * 211 + t * 1300) % 1500) + 60} width={900} height={4 + (i % 3) * 3} fill="#8fa6e0" opacity={0.35 * Math.max(0, 1 - (t - silent) / 0.9)} />)}
    </g>
  );
};
// 0:03 DISTANCE - counter locks at 25.9 billion km with a shake
export const Distance: React.FC<P> = ({t}) => {
  const b = beat('distance'); const start = b.a + 0.5, lock = b.a + 3.9; const v = 25.9 * ease(pr(t, start, lock));
  const sh = t > lock ? Math.exp(-(t - lock) * 8) * Math.sin(t * 80) * 14 : 0;
  const pxp = lerp(300, 880, ease(pr(t, b.a, lock)));
  return (
    <g transform={`translate(${sh} ${-sh * 0.6})`}>
      <Earth x={220} y={1010} r={78} />
      <line x1={220} y1={1010} x2={pxp} y2={lerp(1010, 330, ease(pr(t, b.a, lock)))} stroke={C.goldHot} strokeWidth={5} strokeDasharray="4 16" strokeLinecap="round" opacity={0.9} />
      <Probe x={pxp} y={lerp(1010, 330, ease(pr(t, b.a, lock)))} s={0.5} rot={-14} t={t} />
      <Txt x={540} y={600} size={150} spacing={0}>{v.toFixed(1)}</Txt>
      <Txt x={540} y={690} size={64} spacing={10} fill={C.gold}>BILLION KM</Txt>
      <Txt x={540} y={300} size={46} spacing={9} op={easeOut(pr(t, b.a + 0.1, b.a + 0.6))}>VOYAGER 1 · 1977</Txt>
    </g>
  );
};
// 0:08 LIGHT-DAY - a signal needs a whole day each way
export const LightDay: React.FC<P> = ({t}) => {
  const b = beat('lightday'); const t1 = b.a + 1.0, t2 = b.a + 3.4, t3 = b.a + 3.7, t4 = b.a + 6.1;
  const hand = t < t3 ? ease(pr(t, t1, t2)) : ease(pr(t, t3, t4)); const going = t < t3;
  const prog = going ? ease(pr(t, t1, t2)) : 1 - ease(pr(t, t3, t4));
  return (
    <g>
      <Txt x={540} y={300} size={72} spacing={6} op={easeOut(pr(t, b.a, b.a + 0.4))}>1 LIGHT-DAY</Txt>
      <Clock24 x={540} y={700} r={250} hand={hand} />
      <Txt x={540} y={1000} size={54} fill={C.gold} spacing={8}>{going ? 'DAY 1 → SENT' : 'DAY 2 ← REPLY'}</Txt>
      <line x1={150} y1={1100} x2={930} y2={1100} stroke="#2b4a9c" strokeWidth={6} strokeLinecap="round" />
      <Earth x={150} y={1100} r={44} /><Probe x={930} y={1100} s={0.2} t={t} />
      <Glow x={lerp(150, 930, prog)} y={1100} r={90} k="glowW" o={0.95} /><circle cx={lerp(150, 930, prog)} cy={1100} r={14} fill="#fffaf0" />
    </g>
  );
};
// 0:15 INTERSTELLAR - two planets, then the edge of the Sun's bubble
export const Interstellar: React.FC<P> = ({t}) => {
  const b = beat('interstellar'); const px = lerp(-160, 1240, ease(pr(t, b.a + 0.2, b.a + 6.2)));
  const bubble = ease(pr(t, wordAt('interstellar', '2012') - 0.2, wordAt('interstellar', '2012') + 0.5));
  return (
    <g>
      <Jupiter x={300} y={560} r={150} /><Saturn x={700} y={800} r={95} />
      <circle cx={-80} cy={640} r={760 + 420 * bubble} fill="none" stroke={C.goldHot} strokeWidth={10} opacity={bubble * 0.55} strokeDasharray="30 20" />
      <Probe x={px} y={lerp(520, 640, ease(pr(t, b.a, b.b)))} s={0.42} rot={-10} t={t} />
      <Txt x={540} y={1090} size={140} spacing={4} op={bubble}>2012</Txt>
      <Txt x={540} y={1170} size={44} fill={C.gold} spacing={9} op={bubble}>INTERSTELLAR SPACE</Txt>
    </g>
  );
};
// 0:22 RECORD - the golden record and its sounds
export const Record: React.FC<P> = ({t}) => {
  const b = beat('record'); const slide = easeOut(pr(t, b.a, b.a + 0.9)); const k = (w: string) => pr(t, wordAt('record', w), wordAt('record', w) + 0.5);
  return (
    <g>
      <Probe x={lerp(540, 540, slide)} y={lerp(700, 1175, slide)} s={lerp(0.9, 0.3, slide)} t={t} record={false} />
      <RecordDisc x={540} y={640} r={lerp(120, 240, slide)} spin={t * 40} />
      <Badge x={190} y={340} k={k('Greetings')} kind="voice" /><Badge x={890} y={380} k={k('Rain.')} kind="rain" /><Badge x={170} y={900} k={k('train.')} kind="train" /><Badge x={910} y={900} k={k('kiss.')} kind="kiss" />
    </g>
  );
};
// 0:30 DYING - four watts lost every year
export const Dying: React.FC<P> = ({t}) => {
  const b = beat('dying'); const steps = [wordAt('dying', 'four'), wordAt('dying', 'four') + 0.9, wordAt('dying', 'four') + 1.8];
  const n = steps.filter((s) => t >= s).length; const power = 1 - 0.28 * n - 0.1 * ease(pr(t, b.a, b.b));
  return (
    <g>
      <Probe x={540} y={700} s={0.95} power={Math.max(0.2, power)} t={t} />
      <Battery x={540} y={1060} level={0.8 - 0.2 * n + 0.2} />
      {steps.map((s, i) => { const u = pr(t, s, s + 0.9); return u > 0 && u < 1 ? <Txt key={i} x={540} y={430 - u * 40} size={130} fill={C.goldHot} op={Math.sin(u * Math.PI) ** 0.5}>−4 W</Txt> : null; })}
      <Txt x={540} y={1190} size={46} fill={C.gold} spacing={8} op={easeOut(pr(t, b.a + 3, b.a + 3.6))}>EVERY YEAR</Txt>
    </g>
  );
};
// 0:37 INSTRUMENTS - ten windows go dark, seven in total
export const Instruments: React.FC<P> = ({t}) => {
  const b = beat('instruments'); const offAt = (i: number) => b.a + 1.3 + i * 0.42; const off = [0, 1, 2, 3, 4, 5, 6].filter((i) => t >= offAt(i)).length;
  return (
    <g>
      <Txt x={540} y={330} size={56} fill={C.gold} spacing={10}>INSTRUMENTS</Txt>
      {Array.from({length: 10}).map((_, i) => <InstrumentWindow key={i} i={i} t={t} x={540 + ((i % 5) - 2) * 160} y={620 + Math.floor(i / 5) * 190} on={i < 7 ? 1 - ease(pr(t, offAt(i), offAt(i) + 0.15)) : 1} />)}
      <Txt x={540} y={1060} size={120} spacing={2}>{off} / 10</Txt><Txt x={540} y={1140} size={44} fill={C.gold} spacing={10}>SHUT OFF</Txt>
    </g>
  );
};
// 0:44 SILENCE - mission control waits
export const Silence: React.FC<P> = ({t}) => {
  const b = beat('silence'); const day = [wordAt('silence', 'Hours'), wordAt('silence', 'turned') + 0.3];
  const ping = ((t - b.a) * 0.55) % 1;
  return (
    <g>
      <ControlRoom t={t} flat={1} spike={0} cheer={0} />
      <circle cx={540} cy={490} r={30 + ping * 520} fill="none" stroke={C.goldHot} strokeWidth={5} opacity={(1 - ping) * 0.35} />
      {day.map((d, i) => { const u = pr(t, d, d + 0.5); return u > 0 ? <Txt key={i} x={540} y={760 + i * 0} size={96} op={i === 0 ? easeOut(u) * (t > day[1] ? 0 : 1) : easeOut(u)}>{i === 0 ? 'HOURS…' : 'DAYS…'}</Txt> : null; })}
    </g>
  );
};
// 0:52 ANSWER - the line jumps, then a backup thruster fires
export const Answer: React.FC<P> = ({t}) => {
  const b = beat('answer'); const ans = wordAt('answer', 'answered'); const sw = wordAt('answer', 'backup') - 0.25; const room = t < sw;
  const spike = ease(pr(t, ans - 0.1, ans + 0.25));
  return room ? (
    <g><ControlRoom t={t} flat={1 - spike} spike={spike} cheer={t > ans + 0.2 ? 1 : 0} />{spike > 0 && <circle cx={540} cy={490} r={40 + (t - ans) * 900} fill="none" stroke={C.goldHot} strokeWidth={8} opacity={Math.max(0, 0.9 - (t - ans) * 1.3)} />}</g>
  ) : (
    <g><Probe x={540} y={700} s={0.95} flame={ease(pr(t, sw, sw + 0.3))} t={t} /><Txt x={540} y={1080} size={64} fill={C.gold} spacing={8} op={ease(pr(t, sw + 0.2, sw + 0.6))}>BACKUP THRUSTER · ON</Txt></g>
  );
};
// 0:57 FUTURE - the 2030s, then 40,000 years to another star
export const Future: React.FC<P> = ({t}) => {
  const b = beat('future'); const yr = Math.round(lerp(2026, 2032, ease(pr(t, b.a + 0.2, b.a + 2.6)))); const f = ease(pr(t, wordAt('future', 'Then') - 0.2, b.b));
  const yrs = Math.round(40000 * ease(pr(t, wordAt('future', 'forty'), wordAt('future', 'passes') + 0.4)));
  return (
    <g>
      <Star8 x={lerp(900, 640, f)} y={lerp(420, 520, f)} r={lerp(22, 74, f)} t={t} />
      <Probe x={lerp(260, 560, f)} y={lerp(900, 800, f)} s={lerp(0.5, 0.36, f)} rot={-12} t={t} />
      {t < wordAt('future', 'Then') ? <Txt x={540} y={520} size={150} spacing={2}>{yr > 2029 ? '2030s' : String(yr)}</Txt> : <Txt x={540} y={1060} size={120} spacing={2}>{yrs.toLocaleString('en-US')}</Txt>}
      {t >= wordAt('future', 'Then') && <Txt x={540} y={1140} size={50} fill={C.gold} spacing={12}>YEARS</Txt>}
    </g>
  );
};
// 1:04 CLIFFHANGER - the last window flickers, the question forms
export const Cliff: React.FC<P> = ({t}) => {
  const b = beat('cliff'); const q = ease(pr(t, wordAt('cliff', 'tell'), wordAt('cliff', 'tell') + 0.4)); const flick = 0.5 + 0.5 * Math.sin(t * 17) * Math.sin(t * 5);
  const pt = ease(pr(t, wordAt('cliff', 'Part'), wordAt('cliff', 'Part') + 0.35));
  return (
    <g>
      {Array.from({length: 10}).map((_, i) => <InstrumentWindow key={i} i={i} t={t} x={540 + ((i % 5) - 2) * 120} y={330 + Math.floor(i / 5) * 140} on={i === 9 ? (t > b.a + 2.2 ? flick : 1) : 0} />)}
      <Probe x={540} y={lerp(860, 780, ease(pr(t, b.a, b.b)))} s={lerp(0.75, 1.0, ease(pr(t, b.a, b.b)))} rot={lerp(-16, 0, ease(pr(t, b.a, b.a + 3)))} power={0.45} t={t} />
      <Txt x={540} y={1090} size={190} op={q} fill={C.goldHot}>?</Txt>
      {pt > 0 && <g opacity={pt} transform={`translate(0 ${(1 - pt) * 26})`}><Txt x={540} y={1200} size={56} spacing={12} fill={C.gold}>THE LAST SIGNAL</Txt></g>}
    </g>
  );
};
export const SCENES: Record<string, React.FC<P>> = {hook: Hook, distance: Distance, lightday: LightDay, interstellar: Interstellar, record: Record, dying: Dying, instruments: Instruments, silence: Silence, answer: Answer, future: Future, cliff: Cliff};
