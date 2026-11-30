import React from 'react';
import {Glow} from '../World';
import {BEATS, C, wordAt, wordEnd, END_CARD} from './timeline';
import {Probe, Star8, Earth, RecordDisc, Txt, clamp, lerp, ease, easeOut} from '../ep03voyager/art';

type P = {t: number};
const beat = (id: string) => BEATS.find((b) => b.id === id)!;
const pr = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const GOLD = C.gold, HOT = C.goldHot;

// small flat alien finder (2D shapes, gold-lit)
const Alien: React.FC<{x: number; y: number; s?: number; t: number; look?: number}> = ({x, y, s = 1, t, look = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glow x={0} y={0} r={260} o={0.35} />
    <line x1={-34} y1={-120} x2={-52} y2={-175 + 6 * Math.sin(t * 3)} stroke="#8fa6e0" strokeWidth={6} strokeLinecap="round" /><circle cx={-52} cy={-178 + 6 * Math.sin(t * 3)} r={9} fill={HOT} />
    <line x1={34} y1={-120} x2={52} y2={-175 + 6 * Math.sin(t * 3 + 1)} stroke="#8fa6e0" strokeWidth={6} strokeLinecap="round" /><circle cx={52} cy={-178 + 6 * Math.sin(t * 3 + 1)} r={9} fill={HOT} />
    <path d="M -90 120 Q -100 -10 0 -30 Q 100 -10 90 120 Z" fill="#15327a" stroke={GOLD} strokeWidth={5} />
    <ellipse cx={0} cy={-60} rx={92} ry={78} fill="#1c3f94" stroke={GOLD} strokeWidth={5} />
    {[-34, 34].map((ex) => <g key={ex}><ellipse cx={ex} cy={-62} rx={21} ry={27} fill="#fffaf0" /><circle cx={ex + look * 8} cy={-60} r={11} fill="#07123a" /></g>)}
  </g>
);
const Cover: React.FC<{x: number; y: number; s?: number; show: number[]}> = ({x, y, s = 1, show}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glow x={0} y={0} r={460} o={0.35} />
    <rect x={-250} y={-250} width={500} height={500} rx={30} fill="#0e2058" stroke={GOLD} strokeWidth={8} />
    <rect x={-228} y={-228} width={456} height={456} rx={20} fill="none" stroke="#d99a2e" strokeWidth={3} />
    <g opacity={show[0]}><circle cx={-130} cy={-130} r={52} fill="none" stroke={HOT} strokeWidth={7} /><circle cx={-130} cy={-130} r={12} fill={HOT} /><circle cx={-130 + 52} cy={-130} r={8} fill={HOT} /></g>
    <g opacity={show[1]}>{[[0, 150], [-60, 90], [90, 60], [130, 160], [40, 190], [-110, 20], [70, -20], [150, 20], [-30, 180], [-150, 140], [20, 100], [110, 110], [-80, 200], [180, 200]].map(([px, py], i) => <g key={i}><line x1={30} y1={40} x2={px + 40} y2={py - 30} stroke={GOLD} strokeWidth={3} opacity={0.7} /><circle cx={px + 40} cy={py - 30} r={5} fill={HOT} /></g>)}<circle cx={30} cy={40} r={14} fill={HOT} /></g>
    <g opacity={show[2]}><circle cx={130} cy={-130} r={56} fill="none" stroke={HOT} strokeWidth={6} /><circle cx={130} cy={-130} r={22} fill="none" stroke={GOLD} strokeWidth={4} /><line x1={130} y1={-130} x2={196} y2={-168} stroke={HOT} strokeWidth={6} strokeLinecap="round" /></g>
  </g>
);

// 0:00 HOOK
export const Hook: React.FC<P> = ({t}) => {
  const wf = wordAt('hook', 'find'); const k = ease(pr(t, wf - 0.4, wf + 0.6));
  return (
    <g>
      <RecordDisc x={lerp(380, 640, pr(t, 0, 6.5))} y={760 + 24 * Math.sin(t * 0.8)} r={210} spin={t * 22} />
      {Array.from({length: 10}).map((_, i) => <rect key={i} x={((i * 311 - t * (140 + (i % 3) * 50)) % 1400 + 1400) % 1400 - 160} y={260 + ((i * 173) % 1000)} width={70 + (i % 3) * 40} height={3} rx={1.5} fill={HOT} opacity={0.18 + 0.1 * (i % 3)} />)}
      {k > 0 && <g opacity={k}><Glow x={lerp(1180, 930, k)} y={lerp(230, 330, k)} r={lerp(40, 130, k)} k="glowW" o={0.9} /><circle cx={lerp(1180, 930, k)} cy={lerp(230, 330, k)} r={9} fill="#fffaf0" /></g>}
      <Txt x={540} y={1130} size={40} fill={GOLD} spacing={6} op={easeOut(pr(t, 1.2, 1.8))}>BILLIONS OF KM FROM HOME</Txt>
    </g>
  );
};
// PLAY - a finder, a mystery disc
export const Play: React.FC<P> = ({t}) => {
  const b = beat('play'); const q = ease(pr(t, wordAt('play', 'play') - 0.1, wordAt('play', 'play') + 0.4)); const nw = ease(pr(t, wordAt('play', 'words.'), wordAt('play', 'words.') + 0.4));
  return (
    <g>
      <Alien x={300} y={820} s={1.5} t={t} look={1} />
      <RecordDisc x={760} y={640} r={170} spin={t * 16} />
      {[0, 1, 2].map((i) => <Txt key={i} x={620 + i * 150} y={380 - 20 * Math.sin(t * 2 + i)} size={110 + i * 20} op={q * (0.5 + 0.5 * Math.sin(t * 2 + i) ** 2)}>?</Txt>)}
      <Txt x={540} y={1130} size={46} fill={GOLD} spacing={6} op={nw}>NO WORDS · NO LANGUAGE</Txt>
    </g>
  );
};
// COVER - instructions in pictures
export const CoverScene: React.FC<P> = ({t}) => {
  const s = (w: string, d = 0) => ease(pr(t, wordAt('cover', w) + d, wordAt('cover', w) + d + 0.6));
  const sc = lerp(0.8, 1, easeOut(pr(t, beat('cover').a, beat('cover').a + 0.8)));
  return (
    <g>
      <Cover x={540} y={620} s={sc * 1.05} show={[s('engraved'), s('pictures,'), s('science')]} />
      <Txt x={540} y={1100} size={44} fill={GOLD} spacing={6} op={s('instructions')}>INSTRUCTIONS IN PICTURES</Txt>
    </g>
  );
};
// HYDROGEN - an atom as a clock
export const Hydrogen: React.FC<P> = ({t}) => {
  const b = beat('hydrogen'); const th = t * 3; const tick = Math.floor((t - b.a) * 2); const pulse = ((t - b.a) * 2) % 1; const wc = ease(pr(t, wordAt('hydrogen', 'clock'), wordAt('hydrogen', 'clock') + 0.5));
  return (
    <g>
      <Glow x={540} y={640} r={460} o={0.4} />
      <circle cx={540} cy={640} r={230} fill="none" stroke="#2b4a9c" strokeWidth={5} strokeDasharray="10 14" />
      <circle cx={540} cy={640} r={46} fill={HOT} /><text x={540} y={656} textAnchor="middle" fontWeight={900} fontSize={48} fill="#07123a" fontFamily="Inter, sans-serif">H</text>
      <g><circle cx={540 + 230 * Math.cos(th)} cy={640 + 230 * Math.sin(th)} r={22} fill={GOLD} stroke={HOT} strokeWidth={4} /><Glow x={540 + 230 * Math.cos(th)} y={640 + 230 * Math.sin(th)} r={90} o={0.7} k="glowW" /></g>
      <circle cx={540} cy={640} r={60 + pulse * 330} fill="none" stroke={HOT} strokeWidth={6} opacity={(1 - pulse) * 0.6} />
      <g opacity={wc}><line x1={140} y1={1060} x2={940} y2={1060} stroke="#2b4a9c" strokeWidth={6} strokeLinecap="round" />{Array.from({length: 9}).map((_, i) => <line key={i} x1={140 + i * 100} y1={1040} x2={140 + i * 100} y2={1080} stroke={i <= tick ? HOT : '#2b4a9c'} strokeWidth={8} strokeLinecap="round" />)}</g>
      <Txt x={540} y={1150} size={56} fill={GOLD} spacing={10} op={wc}>THE UNIVERSE'S CLOCK</Txt>
    </g>
  );
};
// PULSAR - map back to the Sun
export const Pulsar: React.FC<P> = ({t}) => {
  const p0 = wordAt('pulsar', '14'); const sunT = wordAt('pulsar', 'Sun'); const lines = Array.from({length: 14}).map((_, i) => ({a: (i / 14) * Math.PI * 2 + 0.3, len: 180 + ((i * 97) % 300)}));
  const n = Math.min(14, Math.floor(((t - p0) / (sunT - p0 - 0.3)) * 14) + 1); const sun = ease(pr(t, sunT - 0.1, sunT + 0.4));
  return (
    <g>
      <Star8 x={540} y={650} r={lerp(26, 44, sun)} t={t} />
      {lines.map((l, i) => { const on = t >= p0 && i < n; const u = on ? easeOut(pr(t, p0 + (i / 14) * (sunT - p0 - 0.3), p0 + (i / 14) * (sunT - p0 - 0.3) + 0.4)) : 0; const ex = 540 + Math.cos(l.a) * l.len * 1.3, ey = 650 + Math.sin(l.a) * l.len * 1.0; const bl = (Math.sin(t * 7 + i) + 1) / 2;
        return u > 0 ? <g key={i}><line x1={540} y1={650} x2={lerp(540, ex, u)} y2={lerp(650, ey, u)} stroke={GOLD} strokeWidth={3} opacity={0.6} strokeDasharray="6 8" /><Glow x={ex} y={ey} r={50 + 30 * bl} o={0.7 * u} k="glowW" /><circle cx={ex} cy={ey} r={9} fill="#fffaf0" opacity={u} /></g> : null; })}
      <Txt x={540} y={1130} size={110} spacing={2} op={ease(pr(t, p0, p0 + 0.4))}>14</Txt><Txt x={540} y={1200} size={46} fill={GOLD} spacing={12} op={ease(pr(t, p0, p0 + 0.4))}>PULSARS</Txt>
    </g>
  );
};
// NEEDLE - the drop, then the first sound
export const Needle: React.FC<P> = ({t}) => {
  const wd = wordAt('needle', 'drops'); const wv = wordAt('needle', 'voice'); const arm = ease(pr(t, wd - 0.55, wd - 0.05)); const dropped = t > wd - 0.05; const sh = dropped ? Math.exp(-(t - wd) * 10) * Math.sin(t * 90) * 6 : 0;
  const vo = ease(pr(t, wordAt('needle', 'human'), wv + 0.2));
  return (
    <g transform={`translate(${sh} 0)`}>
      <RecordDisc x={540} y={700} r={270} spin={dropped ? t * 80 : 0} />
      <g transform={`rotate(${lerp(-34, 0, arm)} 980 190)`}><line x1={980} y1={190} x2={600} y2={700} stroke="#8fa6e0" strokeWidth={14} strokeLinecap="round" /><rect x={560} y={682} width={64} height={30} rx={8} fill={HOT} transform="rotate(-48 592 697)" /><circle cx={980} cy={190} r={26} fill="#0e2058" stroke={GOLD} strokeWidth={6} /></g>
      {dropped && [0, 1, 2, 3].map((i) => { const u = ((t - wd) * 0.7 + i / 4) % 1; return <circle key={i} cx={540} cy={700} r={280 + u * 460} fill="none" stroke={HOT} strokeWidth={5} opacity={(1 - u) * 0.4} />; })}
      <g opacity={vo}>{Array.from({length: 21}).map((_, i) => <rect key={i} x={140 + i * 40 - 6} y={1130 - 18 - 52 * Math.abs(Math.sin(t * 9 + i * 0.7)) * vo} width={12} height={36 + 104 * Math.abs(Math.sin(t * 9 + i * 0.7)) * vo} rx={6} fill={i % 3 === 0 ? HOT : GOLD} />)}</g>
      <Txt x={540} y={1260} size={52} fill={GOLD} spacing={10} op={vo}>A HUMAN VOICE</Txt>
    </g>
  );
};
// GREETING - a hello to the stars
export const Greeting: React.FC<P> = ({t}) => {
  const b = beat('greeting'); const u = easeOut(pr(t, b.a, b.a + 0.9));
  return (
    <g>
      <Earth x={300} y={820} r={170} />
      {[0, 1, 2, 3].map((i) => { const k = ((t - b.a) * 0.55 + i / 4) % 1; return <path key={i} d={`M ${480 + k * 380} ${700 - 140 * (0.4 + k)} Q ${540 + k * 380} 820 ${480 + k * 380} ${940 + 140 * (0.4 + k)}`} fill="none" stroke={HOT} strokeWidth={7} strokeLinecap="round" opacity={(1 - k) * 0.85 * u} />; })}
      <Star8 x={930} y={380} r={30} t={t} />
      <Txt x={540} y={1130} size={60} spacing={8} op={ease(pr(t, wordAt('greeting', 'greeting'), wordAt('greeting', 'greeting') + 0.4))}>A HELLO TO THE STARS</Txt>
    </g>
  );
};
// LANGUAGES - 55 hellos, ancient to today
export const Languages: React.FC<P> = ({t}) => {
  const b = beat('languages'); const w0 = wordAt('languages', 'hello'), w1 = wordAt('languages', 'today'); const n = Math.round(55 * ease(pr(t, wordAt('languages', '55') - 0.1, wordAt('languages', 'languages') + 0.3)));
  const bubbles = Array.from({length: 18}).map((_, i) => ({x: 160 + ((i * 197) % 760), y: 320 + ((i * 131) % 540), r: 38 + (i % 4) * 8, at: w0 + (i / 18) * (w1 - w0)}));
  const bar = ease(pr(t, wordAt('languages', 'ancient'), wordAt('languages', 'ancient') + 0.4));
  return (
    <g>
      {bubbles.map((q, i) => { const u = easeOut(pr(t, q.at - 0.3, q.at + 0.3)); return u > 0 ? <g key={i} transform={`translate(${q.x} ${q.y - 14 * Math.sin(t * 1.5 + i)}) scale(${u})`} opacity={0.9}><ellipse rx={q.r * 1.3} ry={q.r} fill="#07123a" stroke={GOLD} strokeWidth={4} />{[-1, 0, 1].map((d) => <rect key={d} x={d * 14 - 4} y={-8 - 6 * Math.abs(Math.sin(t * 6 + i + d))} width={8} height={16 + 12 * Math.abs(Math.sin(t * 6 + i + d))} rx={4} fill={HOT} />)}</g> : null; })}
      <Txt x={540} y={1010} size={150} spacing={2}>{n}</Txt><Txt x={540} y={1090} size={50} fill={GOLD} spacing={12}>LANGUAGES</Txt>
      <g opacity={bar}><line x1={160} y1={1180} x2={920} y2={1180} stroke="#2b4a9c" strokeWidth={6} strokeLinecap="round" /><circle cx={160} cy={1180} r={14} fill={GOLD} /><circle cx={920} cy={1180} r={14} fill={HOT} /><Txt x={160} y={1235} size={34} spacing={6} fill={GOLD}>ANCIENT</Txt><Txt x={920} y={1235} size={34} spacing={6} fill={HOT}>TODAY</Txt></g>
    </g>
  );
};
// EARTH - sounds of our planet
export const EarthScene: React.FC<P> = ({t}) => {
  const cell = (cx: number, cy: number, w: string, icon: React.ReactNode) => { const k = ease(pr(t, wordAt('earth', w) - 0.05, wordAt('earth', w) + 0.45)); return k > 0 ? <g transform={`translate(${cx} ${cy}) scale(${0.6 + 0.4 * k})`} opacity={k}><circle r={150} fill="#07123a" stroke={GOLD} strokeWidth={6} /><Glow x={0} y={0} r={240} o={0.35} />{icon}</g> : null; };
  return (
    <g>
      <Earth x={540} y={300} r={80} />
      {cell(310, 680, 'Waves.', <path d={`M -90 20 q 30 -50 60 0 t 60 0 t 60 0 M -90 70 q 30 -50 60 0 t 60 0 t 60 0 M -90 -30 q 30 -50 60 0 t 60 0 t 60 0`} fill="none" stroke={HOT} strokeWidth={10} strokeLinecap="round" />)}
      {cell(770, 680, 'Thunder.', <path d="M 20 -100 L -50 10 L -5 10 L -30 100 L 60 -20 L 12 -20 Z" fill={HOT} />)}
      {cell(310, 1000, 'Whales', <g><path d="M -100 10 Q -60 -70 30 -50 Q 80 -40 100 -80 Q 110 -20 80 20 Q 40 70 -40 60 Q -90 50 -100 10 Z" fill={GOLD} /><circle cx={-50} cy={-5} r={8} fill="#07123a" /></g>)}
      {cell(770, 1000, 'baby.', <g><circle cx={0} cy={-20} r={62} fill={HOT} /><circle cx={-20} cy={-28} r={7} fill="#07123a" /><circle cx={20} cy={-28} r={7} fill="#07123a" /><path d="M -20 0 Q 0 22 20 0" fill="none" stroke="#07123a" strokeWidth={6} strokeLinecap="round" /><path d="M -50 60 Q 0 90 50 60" fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" /></g>)}
    </g>
  );
};
// MUSIC - three names
export const MusicScene: React.FC<P> = ({t}) => {
  const row = (y: number, w: string, label: string, sz: number) => { const k = easeOut(pr(t, wordAt('music', w) - 0.1, wordAt('music', w) + 0.35)); return <g key={label} opacity={k} transform={`translate(${(1 - k) * -120} 0)`}><Txt x={540} y={y} size={sz} spacing={4}>{label}</Txt></g>; };
  const nk = (i: number) => (t * 0.7 + i * 0.37) % 1;
  return (
    <g>
      {Array.from({length: 7}).map((_, i) => <g key={i} transform={`translate(${130 + i * 140} ${1150 - nk(i) * 900})`} opacity={Math.sin(nk(i) * Math.PI) * 0.7}><ellipse rx={22} ry={16} fill={GOLD} transform="rotate(-20)" /><line x1={19} y1={-6} x2={19} y2={-70} stroke={GOLD} strokeWidth={6} /></g>)}
      {row(520, 'Bach.', 'BACH', 150)}{row(720, 'Beethoven.', 'BEETHOVEN', 118)}{row(920, 'roll.', 'ROCK & ROLL', 118)}
    </g>
  );
};
// CLIFFHANGER - a recorded thought
const fmt = (n: number) => n.toLocaleString('en-US');
export const Cliff: React.FC<P> = ({t}) => {
  const b = beat('cliff'); const wt = wordAt('cliff', 'thought'), ws = wordAt('cliff', 'stars'), wq = wordAt('cliff', 'Whose'); const hk = ease(pr(t, wt - 0.2, wt + 0.5)); const tx = ease(pr(t, ws - 0.2, ws + 1.0)); const q = ease(pr(t, wq, wq + 0.35));
  const pts = Array.from({length: 90}).map((_, i) => { const x = 270 + i * 5; const a = 24 * Math.sin(i * 0.5 + t * 10) * Math.sin(i * 0.11 + t * 2) + 12 * Math.sin(i * 1.3 + t * 7); return `${x},${620 + a * hk}`; }).join(' ');
  return (
    <g>
      {Array.from({length: 16}).map((_, i) => <rect key={i} x={((i * 331 - t * (120 + (i % 4) * 60)) % 1500 + 1500) % 1500 - 200} y={90 + ((i * 197) % 1100)} width={60 + (i % 4) * 40} height={3} rx={1.5} fill={HOT} opacity={0.15 + 0.1 * (i % 3)} />)}
      <Glow x={540} y={640} r={420} o={0.4 * hk} />
      <g opacity={ease(pr(t, b.a + 0.5, b.a + 1.2)) * (1 - ease(pr(t, END_CARD - 0.05, END_CARD + 0.3)))}><path d="M 330 780 C 250 720 250 440 400 380 C 520 330 700 350 780 470 C 830 560 800 640 760 690 L 790 760 L 700 780 L 700 860 L 470 860 L 470 780 C 420 800 360 800 330 780 Z" fill="#102a70" stroke={GOLD} strokeWidth={7} strokeLinejoin="round" /><circle cx={720} cy={540} r={14} fill="#fffaf0" /></g>
      <polyline points={pts} fill="none" stroke={HOT} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={hk * (1 - ease(pr(t, END_CARD - 0.05, END_CARD + 0.3)))} />
      {tx > 0 && <g opacity={1 - ease(pr(t, END_CARD - 0.05, END_CARD + 0.3))}>{[0, 1, 2].map((i) => { const u = (tx * 1.2 + i * 0.25) % 1; return <circle key={i} cx={540} cy={lerp(520, 140, u)} r={14} fill={HOT} opacity={(1 - u) * 0.9} />; })}<Star8 x={540} y={lerp(260, 120, tx)} r={26} t={t} /></g>}
      <Txt x={540} y={1150} size={150} op={q * (1 - ease(pr(t, END_CARD - 0.05, END_CARD + 0.3)))}>?</Txt>
    </g>
  );
};
// END CARD
export const EndCard: React.FC<P> = ({t}) => {
  const k = ease(pr(t, END_CARD, END_CARD + 0.55)); if (k <= 0) return null; const k2 = easeOut(pr(t, END_CARD + 0.35, END_CARD + 0.9)); const pulse = 0.5 + 0.5 * Math.sin(t * 4);
  const card = (x: number, tag: string, l1: string, l2: string) => (
    <g transform={`translate(${x} ${1360 + (1 - k2) * 40})`} opacity={k2}><rect width={420} height={170} rx={26} fill="#07123a" stroke={GOLD} strokeWidth={5} /><Glow x={210} y={85} r={240} o={0.22} />
      <Txt x={32} y={58} size={30} anchor="start" spacing={8} fill={GOLD}>{tag}</Txt><Txt x={32} y={106} size={29} anchor="start" spacing={1} fill={C.white}>{l1}</Txt><Txt x={32} y={146} size={29} anchor="start" spacing={1} fill={C.white}>{l2}</Txt>
      <path d="M 372 60 l 28 25 l -28 25 z" fill={HOT} opacity={0.6 + 0.4 * pulse} /></g>
  );
  return (
    <g>
      <rect x={-100} y={-100} width={1280} height={2120} fill={C.navy0} opacity={0.82 * k} />
      <g opacity={k}><Txt x={540} y={330} size={50} fill={GOLD} spacing={14}>COMING NEXT</Txt><Txt x={540} y={500} size={168} spacing={6}>PART 3</Txt><Txt x={540} y={600} size={52} fill={GOLD} spacing={3}>THE SOUND OF A THOUGHT</Txt>
        <Txt x={540} y={1250} size={46} spacing={8} op={0.55 + 0.45 * pulse}>FOLLOW SO YOU DON'T MISS IT</Txt>
        <Txt x={540} y={1330} size={34} fill={GOLD} spacing={12}>MORE FROM HUMANITY</Txt></g>
      {card(70, 'EP 3', 'THE MACHINE THAT', 'WENT SILENT')}{card(590, 'EP 2', 'HOW ROME BUILT', 'AN EMPIRE')}
    </g>
  );
};
export const SCENES: Record<string, React.FC<P>> = {hook: Hook, play: Play, cover: CoverScene, hydrogen: Hydrogen, pulsar: Pulsar, needle: Needle, greeting: Greeting, languages: Languages, earth: EarthScene, music: MusicScene, cliff: Cliff};
