// New 2D scenes for the 2-minute cuts of Episode 1 and Episode 2. Same flat-vector look (navy night, gold light), same Person rig.
import React from 'react';
import {Layer, GY, clamp, lerp} from '../theme';
import {Ridge, Ground, Fire, Glow} from '../World';
import {Person, OUTFITS} from '../Person2';
import {useT, NightSky, Motes, e3, pr} from '../ep01hq/kit';
import {Colosseum, Arcade, Temple, Column} from '../ep02rome/kit2';
import {Txt} from '../ep03voyager/art';

export type LP = {from: number; a: number; b: number; m: Record<string, number>};
const GOLD = '#ffc95a', HOT = '#ffe6a3';
const Lab: React.FC<{y: number; k: number; size?: number; fill?: string; children: React.ReactNode}> = ({y, k, size = 62, fill = HOT, children}) => k <= 0 ? null : <g opacity={k} transform={`translate(0 ${(1 - k) * 22})`}><Txt x={540} y={y} size={Math.min(size, Math.floor(900 / (String(children).length * 0.78)))} spacing={4} fill={fill}>{children}</Txt></g>;

// ---- EP1 A: cave painting ----
export const Cave: React.FC<LP> = ({from, a, b, m}) => {
  const t = useT(from); const k = e3(pr(t, m.painted, m.painted + 2.6)); const hands = e3(pr(t, m.painted + 1.2, m.painted + 3));
  const pig = 'M 330 820 Q 330 740 420 730 Q 520 700 620 735 Q 700 760 740 820 L 790 850 L 745 870 Q 742 920 720 945 L 700 945 L 690 900 L 560 905 L 548 948 L 524 948 L 520 900 L 440 905 L 425 950 L 402 950 L 396 895 Q 340 880 330 820 Z';
  return (
    <g>
      <rect x={-100} y={180} width={1280} height={1300} fill="#050a1f" />
      <path d="M -100 260 Q 140 200 330 330 Q 540 150 760 320 Q 960 190 1180 280 L 1180 1330 L -100 1330 Z" fill="#0d1840" />
      <rect x={90} y={440} width={900} height={640} rx={60} fill="#101f52" />
      <path d={pig} fill="#c4623b" opacity={0.92 * k} style={{clipPath: `inset(0 ${(1 - k) * 100}% 0 0)`}} />
      {[0, 1, 2].map((i) => <g key={i} opacity={hands} transform={`translate(${210 + i * 55} ${640 + (i % 2) * 40}) scale(0.9)`}><circle r={30} fill="#c4623b" opacity={0.8} />{[-24, -12, 0, 12, 24].map((x, j) => <rect key={j} x={x - 4} y={-62 + Math.abs(x) * 0.5} width={9} height={42} rx={4} fill="#c4623b" opacity={0.8} />)}</g>)}
      <Glow x={250} y={1250} r={620} o={0.5 + 0.1 * Math.sin(t * 7)} />
      <Fire x={250} y={1280} s={1.1} t={t} />
      <Person x={470} y={1285} s={1.25} dir={1} pose="stand" t={t} alive light={1} body="#7a4a2a" skin="#c68a5e" hair="#14142b" outfit="fur" hairStyle="long" mouth="open" look={0.6} />
      <Lab y={520} k={e3(pr(t, m.least, m.least + 0.6))} size={70}>45,000+ YEARS OLD</Lab>
      <Lab y={600} k={e3(pr(t, m.oldest, m.oldest + 0.6))} size={42} fill={GOLD}>SULAWESI, INDONESIA</Lab>
      <Motes t={t} n={18} seed={9} y0={500} y1={1300} rise={8} op={0.7} />
    </g>
  );
};

// ---- EP1 B: Great Pyramid ----
export const Pyramid: React.FC<LP> = ({from, a, b, m}) => {
  const t = useT(from); const rise = e3(pr(t, m.pyramid - 0.4, m.pyramid + 1.8)); const lab2 = e3(pr(t, m.taller - 1.4, m.taller - 0.6));
  const cx = 540, base = GY - 20, h = 760 * rise, w = 1000;
  return (
    <g>
      <Layer par={0.1}><NightSky t={t} moon={{x: 820, y: 360, r: 58}} hg={0.25} seed={31} /></Layer>
      <Ridge seed={14} base={1255} amp={60} color="#0c1f58" rough={0.5} />
      <rect x={-100} y={base - 30} width={1280} height={800} fill="#07112e" />
      <path d={`M ${cx - w / 2} ${base} L ${cx} ${base - h} L ${cx + w / 2} ${base} Z`} fill="#11235e" />
      <path d={`M ${cx} ${base - h} L ${cx + w / 2} ${base} L ${cx + 80} ${base} Z`} fill="#0a1844" />
      <path d={`M ${cx - w / 2} ${base} L ${cx} ${base - h}`} stroke={GOLD} strokeWidth={5} strokeLinecap="round" fill="none" opacity={rise} />
      <Glow x={cx - 160} y={base - h * 0.4} r={420} o={0.35 * rise} />
      {rise > 0.9 && [0, 1, 2, 3].map((i) => <Person key={i} x={150 + i * 70} y={base + 40 + (i % 2) * 18} s={0.8} dir={1} pose={i % 2 ? 'stand' : 'walk'} t={t} phase={i * 1.1} speed={4} alive light={1} body={OUTFITS[i].body} skin={OUTFITS[i].skin} hair={OUTFITS[i].hair} outfit="tunic" hairStyle="short" />)}
      <Lab y={520} k={e3(pr(t, a + 0.3, a + 1))} size={64}>~4,500 YEARS AGO</Lab>
      <Lab y={600} k={lab2} size={46} fill={GOLD}>TALLEST FOR ~3,800 YEARS</Lab>
      <Motes t={t} n={14} seed={5} y0={500} y1={1300} rise={6} op={0.6} />
    </g>
  );
};

// ---- EP1 C: steam + one billion ----
export const Steam: React.FC<LP> = ({from, a, b, m}) => {
  const t = useT(from); const cnt = e3(pr(t, m.billion - 2.3, m.billion + 0.5)); const train = ((t - a) * 120) % 1500 - 200;
  const n = Math.round(cnt * 1e9).toLocaleString('en-US');
  return (
    <g>
      <Layer par={0.1}><NightSky t={t} hg={0.2} seed={41} stars={160} /></Layer>
      <Ridge seed={21} base={1210} amp={70} color="#0a1946" />
      {[170, 360, 880].map((x, i) => <g key={i}><rect x={x - 36} y={760 - i * 40} width={72} height={500 + i * 40} fill="#0d1d52" /><rect x={x - 46} y={750 - i * 40} width={92} height={22} fill="#142a6a" />
        {[0, 1, 2, 3].map((j) => { const u = ((t * 0.5 + j * 0.25 + i * 0.13) % 1); return <circle key={j} cx={x + u * 90 + Math.sin(t + j) * 14} cy={740 - i * 40 - u * 380} r={30 + u * 70} fill="#7d90c8" opacity={(1 - u) * 0.28} />; })}
        {[0, 1, 2].map((j) => <rect key={j} x={x - 18} y={900 - i * 40 + j * 90} width={36} height={44} fill={GOLD} opacity={0.75 + 0.2 * Math.sin(t * 3 + j + i)} />)}</g>)}
      <rect x={-100} y={1270} width={1280} height={60} fill="#050c26" />
      <rect x={-100} y={1262} width={1280} height={8} fill="#1b3180" />
      <g transform={`translate(${train} 1262)`}><rect x={0} y={-90} width={190} height={84} rx={8} fill="#142a6a" stroke={GOLD} strokeWidth={4} /><rect x={150} y={-130} width={44} height={124} rx={6} fill="#142a6a" stroke={GOLD} strokeWidth={4} /><rect x={20} y={-125} width={34} height={44} fill="#1b3180" /><circle cx={40} cy={-2} r={26} fill="#0a1844" stroke={GOLD} strokeWidth={4} /><circle cx={130} cy={-2} r={26} fill="#0a1844" stroke={GOLD} strokeWidth={4} /><Glow x={196} y={-70} r={160} o={0.7} /></g>
      <Lab y={520} k={e3(pr(t, m.steam - 0.2, m.steam + 0.5))} size={60}>STEAM · FACTORIES · RAILWAYS</Lab>
      <Lab y={700} k={e3(pr(t, m.billion - 2.6, m.billion - 2))} size={78}>{n}</Lab>
      <Lab y={780} k={e3(pr(t, m.billion - 2.6, m.billion - 2))} size={44} fill={GOLD}>PEOPLE · ~1804</Lab>
    </g>
  );
};

// ---- EP1 D: flight, Moon, phone ----
export const Flight: React.FC<LP> = ({from, a, b, m}) => {
  const t = useT(from); const f = pr(t, m.flew - 0.6, m.flew + 3.4); const moon = e3(pr(t, m.Moon - 2.4, m.Moon - 0.8)); const ph = e3(pr(t, m.phone - 0.5, m.phone + 0.8)); const plane = 1 - moon;
  const px = lerp(-200, 1100, f), py = 860 - Math.sin(f * Math.PI) * 40;
  return (
    <g>
      <Layer par={0.1}><NightSky t={t} hg={0.15} seed={51} stars={200} /></Layer>
      <Ridge seed={33} base={1240} amp={50} color="#0a1946" />
      <g opacity={plane}><g transform={`translate(${px} ${py}) rotate(${-4 + f * 6})`}><rect x={-90} y={-30} width={180} height={12} rx={5} fill="#c9a24a" /><rect x={-90} y={14} width={180} height={12} rx={5} fill="#c9a24a" /><path d="M -60 -20 L -60 18 M 60 -20 L 60 18 M 0 -20 L 0 18" stroke="#8a6a2a" strokeWidth={5} /><rect x={-30} y={-6} width={60} height={14} rx={7} fill="#1b3180" /><line x1={-120} y1={0} x2={-100} y2={0} stroke={GOLD} strokeWidth={4} opacity={0.6} /></g></g>
      <Lab y={520} k={plane * e3(pr(t, m.flew - 0.8, m.flew - 0.2))} size={70}>1903 · 12 SECONDS</Lab>
      <g opacity={moon}><Glow x={540} y={760} r={600} o={0.5} /><circle cx={540} cy={760} r={250} fill="#d9d2bd" /><circle cx={470} cy={700} r={46} fill="#b9b19b" /><circle cx={620} cy={840} r={62} fill="#b9b19b" /><circle cx={590} cy={660} r={28} fill="#b9b19b" /></g>
      <Lab y={520} k={moon * (1 - ph)} size={70}>1969 · APOLLO 11</Lab>
      {ph > 0 && <g opacity={ph}><rect x={380} y={560} width={320} height={560} rx={46} fill="#0a1a4c" stroke={GOLD} strokeWidth={8} /><rect x={400} y={600} width={280} height={470} rx={24} fill="#142a6a" /><Glow x={540} y={830} r={380} o={0.55} />{[0, 1, 2, 3].map((i) => <rect key={i} x={430} y={640 + i * 100} width={220 - i * 30} height={32} rx={16} fill={GOLD} opacity={0.5 + 0.1 * i} />)}</g>}
      <Lab y={520} k={ph} size={60}>YOUR PHONE · FAR MORE POWER</Lab>
    </g>
  );
};

// ---- EP2 A: the Twelve Tables ----
export const Tables: React.FC<LP> = ({from, a, b, m}) => {
  const t = useT(from); const k = e3(pr(t, m.Tables - 0.2, m.Tables + 1.6)); const shine = e3(pr(t, m.read - 1.5, m.read + 0.6));
  return (
    <g>
      <Layer par={0.1}><NightSky t={t} hg={0.2} seed={61} stars={160} /></Layer>
      <Temple x={190} y={GY - 20} w={300} h={220} n={5} glow={0.5} t={t} /><Temple x={890} y={GY - 20} w={300} h={220} n={5} glow={0.5} t={t} />
      <Ground />
      <g transform={`translate(540 ${GY - 360})`} opacity={k}>
        <Glow x={0} y={80} r={460} o={0.55 * shine + 0.2} />
        <rect x={-300} y={-110} width={600} height={470} rx={22} fill="#7a4e1f" stroke={GOLD} strokeWidth={6} />
        {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <g key={r + '-' + c}><rect x={-270 + c * 138} y={-86 + r * 150} width={120} height={132} rx={8} fill="#b98a3e" opacity={0.95} />{[0, 1, 2, 3].map((l) => <rect key={l} x={-254 + c * 138} y={-66 + r * 150 + l * 26} width={88 - (l % 2) * 20} height={7} rx={3} fill="#5a3a14" />)}</g>))}
      </g>
      {[0, 1, 2, 3, 4].map((i) => <Person key={i} x={150 + i * 190} y={GY + 40 + (i % 2) * 20} s={1.0} dir={i < 3 ? 1 : -1} pose="stand" t={t} phase={i * 1.3} alive light={1} look={i < 3 ? 0.5 : -0.5} body={i % 2 ? '#e8e0c9' : '#d9d1b8'} skin={OUTFITS[i].skin} hair={OUTFITS[i].hair} outfit="toga" hairStyle={i % 2 ? 'short' : 'laurel'} />)}
      <Lab y={520} k={e3(pr(t, m.BC - 0.3, m.BC + 0.3))} size={66}>~450 BC · THE TWELVE TABLES</Lab>
    </g>
  );
};

// ---- EP2 B: aqueduct + roads ----
export const Aqueduct: React.FC<LP> = ({from, a, b, m}) => {
  const t = useT(from); const flow = e3(pr(t, m.aqueduct - 0.3, m.aqueduct + 2)); const road = e3(pr(t, m.roads - 0.2, m.roads + 2.2));
  return (
    <g>
      <Layer par={0.1}><NightSky t={t} hg={0.2} seed={71} stars={160} /></Layer>
      <Ridge seed={44} base={1180} amp={90} color="#0a1946" />
      <Arcade x0={-60} x1={1140} y={GY - 40} h={420} tiers={2} t={t} lit={0.6} />
      <rect x={-60} y={GY - 475} width={1200} height={22} fill="#0a1844" /><rect x={-60} y={GY - 482} width={1200 * flow} height={9} fill={HOT} opacity={0.9} /><Glow x={-60 + 1200 * flow} y={GY - 482} r={120} o={0.8} />
      <Ground />
      <path d={`M 430 ${GY + 20} L 650 ${GY + 20} L ${540 + 540 * road} 1900 L ${540 - 540 * road} 1900 Z`} fill="#0b1740" opacity={0.95} />
      {[0, 1, 2, 3, 4, 5].map((i) => { const u = ((t * 0.4 + i / 6) % 1); return <rect key={i} x={535 - u * 24} y={GY + 30 + u * u * 520} width={10 + u * 48} height={8 + u * 40} fill={GOLD} opacity={road * 0.85} />; })}
      <Lab y={520} k={e3(pr(t, m.BC - 0.3, m.BC + 0.3))} size={66}>312 BC · FIRST AQUEDUCT</Lab>
      <Lab y={600} k={road} size={44} fill={GOLD}>100,000+ KM OF ROADS</Lab>
    </g>
  );
};

// ---- EP2 C: Pax Romana + Colosseum ----
export const Pax: React.FC<LP> = ({from, a, b, m}) => {
  const t = useT(from); const col = e3(pr(t, m.Colosseum - 1.6, m.Colosseum + 0.6));
  return (
    <g>
      <Layer par={0.1}><NightSky t={t} moon={{x: 220, y: 380, r: 52}} hg={0.2} seed={81} stars={180} /></Layer>
      <Ground />
      <g opacity={0.35 + 0.65 * col} transform={`translate(0 ${(1 - col) * 80})`}><Colosseum x={540} y={GY - 10} w={900} h={380} t={t} lit={col} /></g>
      <Lab y={520} k={e3(pr(t, m.Pax - 0.3, m.Pax + 0.5))} size={66}>PAX ROMANA · ~200 YEARS</Lab>
      <Lab y={600} k={e3(pr(t, m.Colosseum - 0.8, m.Colosseum - 0.1))} size={50} fill={GOLD}>80 AD · THE COLOSSEUM OPENS</Lab>
      {[0, 1, 2, 3].map((i) => <Person key={i} x={170 + i * 250} y={GY + 70} s={1.0} dir={i % 2 ? -1 : 1} pose={i % 2 ? 'stand' : 'walk'} t={t} phase={i} speed={4} alive light={1} body={OUTFITS[i + 2].body} skin={OUTFITS[i + 2].skin} hair={OUTFITS[i + 2].hair} outfit="toga" hairStyle="short" />)}
    </g>
  );
};

// ---- EP1 E: smallpox eradicated ----
export const Vax: React.FC<LP> = ({from, a, b, m}) => {
  const t = useT(from); const fade = e3(pr(t, m.gone - 1.4, m.gone + 0.8)); const cx = 540, cy = 760, r = 300;
  const dots = Array.from({length: 46}).map((_, i) => { const ang = i * 2.399, rad = Math.sqrt((i + 1) / 46) * (r - 24); return {x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad * 0.98, k: ((i * 37) % 46) / 46}; });
  return (
    <g>
      <Layer par={0.1}><NightSky t={t} hg={0.15} seed={91} stars={200} /></Layer>
      <Glow x={cx} y={cy} r={520} o={0.35} />
      <circle cx={cx} cy={cy} r={r} fill="#10236a" stroke={GOLD} strokeWidth={5} />
      <path d={`M ${cx - 150} ${cy - 60} q 60 -90 150 -40 q 70 30 40 110 q -70 70 -140 30 q -90 -20 -50 -100 Z`} fill="#17308a" opacity={0.7} />
      {dots.map((d, i) => { const o = clamp(1 - (fade * 1.4 - d.k * 0.4)); return <circle key={i} cx={d.x} cy={d.y} r={9 + 3 * Math.sin(t * 3 + i)} fill="#ff7a5a" opacity={o * 0.9} />; })}
      <Glow x={cx} y={cy} r={360} o={0.25 * fade} k="glowW" />
      <Lab y={520} k={e3(pr(t, m.eighty - 0.3, m.eighty + 0.4))} size={66}>1980 · SMALLPOX ERADICATED</Lab>
      <Lab y={1200} k={e3(pr(t, m.first - 0.2, m.first + 0.5))} size={46} fill={GOLD}>FIRST HUMAN DISEASE WIPED OUT</Lab>
    </g>
  );
};
