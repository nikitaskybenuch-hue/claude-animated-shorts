import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {Actor, Cam, In, L, Rays, Stage, Vignette, useShot} from './fx';
import {Mark, Plate, Tag, TimeTag} from './hud';
import {Person} from './people';
import {Canvas, Moon, Stars} from './props';
import {BarsWindow, Bg, CarNight, Card, Container, Cup, Dossier, Door, Hand, IdBadge, LabDesk, LabRoom, Lens, Limb, NightRoad, OldHouse, Pawn, Phone, Plastic, Standing, UiPanel, WarmRoom} from './art';

export type ShotArgs = {t: number; d: number; vt: (i: number) => number};
export type ShotDef = {w: number; intro?: 'flash' | 'whip' | 'fade' | 'dip' | 'cut'; render: (a: ShotArgs) => React.ReactNode};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
type HudT = [string, string] | null;
/** one shot: straight, slow camera + clock pill + mark. No rotation, no grain. */
const Sc: React.FC<{t: number; d: number; c0?: Cam; c1?: Cam; hud?: HudT; children: React.ReactNode; bg?: string; dim?: number}> = ({t, d, c0 = {z: 1, x: -45}, c1 = {z: 1.1, x: 45}, hud = null, children, bg = '#05060a', dim = 0}) => (
  <Stage t={t} dur={d} c0={c0} c1={c1} bg={bg}>{children}
    {dim > 0 && <AbsoluteFill style={{background: `rgba(4,6,12,${dim})`}} />}
    <Vignette k={0.32} />{hud && <><TimeTag time={hud[0]} period={hud[1]} /><Mark /></>}
  </Stage>
);
const Photo: React.FC<{who: string}> = ({who}) => <div style={{position: 'absolute', left: -28, top: 4, width: 268, height: 357}}><Person who={who} rimL="#8aa0b8" rimR="#8aa0b8" /></div>;
const TruckRear: React.FC = () => (
  <Canvas>
    <rect x={150} y={280} width={780} height={900} rx={26} fill="#dfe8f2" /><rect x={150} y={280} width={780} height={900} rx={26} fill="url(#frost)" />
    <defs><linearGradient id="frost" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#9fd6ff" stopOpacity={0.55} /><stop offset={0.6} stopColor="#cfeaff" stopOpacity={0.12} /><stop offset={1} stopColor="#9fd6ff" stopOpacity={0.4} /></linearGradient></defs>
    <rect x={530} y={300} width={20} height={860} fill="#9aa8bc" /><rect x={470} y={700} width={26} height={110} rx={8} fill="#6a7890" /><rect x={584} y={700} width={26} height={110} rx={8} fill="#6a7890" />
    {[[200, 360], [200, 940], [820, 360], [820, 940]].map(([x, y], i) => <rect key={i} x={x - 20} y={y} width={60} height={26} rx={6} fill="#7a889c" />)}
    <rect x={150} y={1090} width={90} height={70} rx={10} fill="#e8202e" /><rect x={840} y={1090} width={90} height={70} rx={10} fill="#e8202e" /><circle cx={195} cy={1125} r={110} fill="#ff2a3a" opacity={0.25} /><circle cx={885} cy={1125} r={110} fill="#ff2a3a" opacity={0.25} />
    <rect x={380} y={420} width={320} height={110} rx={14} fill="#0a1a26" /><text x={540} y={500} textAnchor="middle" fontFamily="JetBrains Mono, Inter" fontWeight={800} fontSize={74} fill="#5ad8f0">−18°C</text>
    <rect x={150} y={1180} width={780} height={40} fill="#2a3040" />
  </Canvas>
);
const Slats: React.FC<{op?: number}> = ({op = 0.55}) => {const c = useShot(); return <Canvas style={{top: c.t * 0.5}}>{[...Array(9)].map((_, i) => <rect key={i} x={0} y={160 + i * 140} width={1080} height={74} fill="#05070c" opacity={op} />)}</Canvas>;};
const Tape: React.FC = () => <Canvas>{[-12, 9].map((r, i) => <g key={i} transform={`rotate(${r} 540 ${760 + i * 240})`}><rect x={-100} y={730 + i * 240} width={1300} height={80} fill="#f2c81a" />{[...Array(12)].map((_, k) => <text key={k} x={k * 110} y={786 + i * 240} fontFamily="Inter" fontWeight={900} fontSize={44} fill="#161008">ПОЛИЦИЯ</text>)}</g>)}</Canvas>;
const Bulb: React.FC<{x: number; y: number}> = ({x, y}) => <Canvas><circle cx={x} cy={y} r={200} fill="#ffe9a8" opacity={0.18} /><circle cx={x} cy={y} r={30} fill="#fff3c8" /></Canvas>;
const Split: React.FC<{k?: number}> = ({k = 1}) => <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(150,16,34,${k}) 0%, #0b0c14 50%, rgba(18,60,160,${k}) 100%)`}} />;

export const SCENES: ShotDef[][] = [
  // 1 — hook
  [
    {w: 1.6, render: ({t, d}) => (
      <Sc t={t} d={d} c0={{z: 1}} c1={{z: 1.07}} hud={['23:10', 'ночь']} dim={0.35}>
        <L par={0.2}><LabRoom /></L>
        <Rays x={500} y={230} n={4} spread={110} len={1500} op={0.2} angle={-14} color="190,215,255" />
        <L par={0.7}><In from="left" dur={14} dist={160}><Actor who="dexter" x={400} y={230} w={700} full pants="#232938" look={{smile: 0.7, lookX: 0.2, brow: 0}} rimL="#5a7a9a" rimR="#5a7a9a" /></In></L>
      </Sc>)},
    {w: 1.8, render: ({t, d, vt}) => (
      <Sc t={t} d={d} c0={{z: 1}} c1={{z: 1.06}} hud={['23:41', 'ночь']}>
        <L par={0.1}><Bg a="#1a1410" b="#0e0a08" c="#2a1e14" /></L>
        <L par={0.6}><In from="down" dur={12} dist={500}><Dossier x={190} y={250} w={700} no="ДЕЛО №0001" sub="МАЙАМИ-МЕТРО · ОТДЕЛ УБИЙСТВ" photo={<Photo who="dexter" />} rows={[['ДОЛЖНОСТЬ', 'КРИМИНАЛИСТ'], ['УЛИКИ', 'НЕТ']]} /></In></L>
        <Tag text="убийца" x={580} y={1000} at={Math.max(4, vt(5))} rot={-6} size={96} />
      </Sc>)},
  ],
  // 2 — double life
  [
    {w: 1.7, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['08:15', 'утро']}>
        <L par={0.2}><LabRoom /></L><L par={0.6}><Actor who="dexter" x={520} y={330} w={700} full pants="#2a3040" look={{smile: 0.5, lookX: -0.2}} rimL="#cfe3ff" rimR="#cfe3ff" /></L><L par={0.9}><LabDesk /></L>
        <Plate text="Декстер Морган · эксперт" x={540} y={1130} at={6} size={40} />
      </Sc>)},
    {w: 1.5, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['09:02', 'утро']} c0={{z: 1}} c1={{z: 1.08}}>
        <L par={0.1}><Bg a="#0c1620" b="#05080e" /></L>
        <L par={0.4}><Lens x={540} y={680} r={400}><div style={{position: 'absolute', inset: 0, background: '#f2f4f6'}}><Canvas style={{left: -340, top: -280}}>{[...Array(26)].map((_, i) => <ellipse key={i} cx={560 + Math.cos(i * 1.7) * (30 + i * 9)} cy={560 + Math.sin(i * 1.7) * (20 + i * 7)} rx={5 + (i % 5) * 3} ry={9 + (i % 4) * 6} fill="#a0101c" transform={`rotate(${i * 23} 560 560)`} />)}<circle cx={560} cy={560} r={44} fill="#8a0c18" /></Canvas></div></Lens></L>
        <Plate text="следы крови" x={540} y={1130} at={6} size={40} />
      </Sc>)},
    {w: 1.7, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['08:20', 'утро']}>
        <L par={0.2}><LabRoom /></L><L par={0.6}><Actor who="dexter" x={540} y={330} w={700} full pants="#2a3040" look={{smile: 1, brow: 0.5, lookX: 0.3}} rimL="#cfe3ff" rimR="#fff3d6" /></L><L par={0.9}><LabDesk /></L>
        <L par={0.95}><Canvas><Cup x={800} y={1160} s={1.4} /></Canvas></L>
      </Sc>)},
    {w: 1.7, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['23:41', 'ночь']} c0={{z: 1}} c1={{z: 1.1}}>
        <L par={0.1}><Plastic /></L><L par={0.6}><Canvas><Standing x={540} y={640} h={560} body="#1a2028" legs="#10141a" hair="#1c1210" skin="#b07a62" /></Canvas></L>
      </Sc>)},
  ],
  // 3 — Harry and the Code
  [
    {w: 2.2, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['ТОГДА', '']} dim={0.12}>
        <L par={0.15}><WarmRoom /></L>
        <L par={0.6}><In from="left" dur={14} dist={200}><Actor who="harry" x={400} y={250} w={620} full pants="#3a2c22" look={{smile: 0.3, lookX: 0.4}} rimL="#ffcf86" rimR="#7a4a2a" turn={0.15} /></In></L>
        <L par={0.8}><In from="right" at={6} dur={14} dist={200}><Canvas><Standing x={800} y={1000} h={520} body="#b03a3a" legs="#2a3a5a" hair="#3a2418" skin="#d9a58a" back={false} /></Canvas></In></L>
        <Plate text="Гарри Морган · детектив" x={540} y={1130} at={8} size={40} />
      </Sc>)},
    {w: 2.0, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['ТОГДА', '']} c0={{z: 1, y: 30}} c1={{z: 1.08, y: -10}}>
        <L par={0.15}><WarmRoom lamp={false} /></L><L par={0.15}><AbsoluteFill style={{background: 'rgba(4,6,12,.55)'}} /></L>
        <L par={0.7}><Card x={150} y={300} w={780} title="Кодекс" lines={['Убивать только', 'тех, кого не', 'наказал закон']} type={6} /></L>
      </Sc>)},
    {w: 2.0, render: ({t, d, vt}) => (
      <Sc t={t} d={d} hud={['ТОГДА', '']} c0={{z: 1.1, y: 0}} c1={{z: 1.2, y: -20}}>
        <L par={0.15}><WarmRoom lamp={false} /></L><L par={0.15}><AbsoluteFill style={{background: 'rgba(4,6,12,.55)'}} /></L>
        <L par={0.7}><Card x={150} y={300} w={780} title="Кодекс" lines={['Убивать только', 'тех, кого не', 'наказал закон']} /></L>
        <Tag text="только убийц" x={540} y={1060} at={Math.max(3, vt(11))} rot={-4} size={72} />
      </Sc>)},
  ],
  // 4 — normal life
  [
    {w: 2.6, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['19:30', 'вечер']} dim={0.3}>
        <L par={0.15}><WarmRoom /></L>
        <L par={0.7}><In from="down" dur={14} dist={700}><Phone x={280} y={190} at={12} contacts={[{name: 'Рита', sub: 'девушка', color: '#e8a84a'}, {name: 'Дебра', sub: 'сестра', color: '#4a8ae8'}]} /></In></L>
      </Sc>)},
    {w: 2.8, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['19:45', 'вечер']}>
        <L par={0.15}><WarmRoom /></L>
        <L par={0.3}><Canvas><Standing x={540} y={260} h={1250} body="#0a0c12" legs="#0a0c12" hair="#0a0c12" skin="#0a0c12" /></Canvas></L>
        <L par={0.7}><In from="left" dur={12} dist={300}><Actor who="rita" x={290} y={520} w={600} look={{smile: 1, lookX: 0.4}} rimL="#ffcf86" rimR="#ffcf86" /></In></L>
        <L par={0.7}><In from="right" dur={12} dist={300}><Actor who="debra" x={790} y={520} w={600} look={{smile: 0.9, lookX: -0.4}} rimL="#ffcf86" rimR="#ffcf86" /></In></L>
      </Sc>)},
  ],
  // 5 — Ice Truck Killer
  [
    {w: 3.0, render: ({t, d, vt}) => (
      <Sc t={t} d={d} hud={['02:05', 'ночь']} c0={{z: 1, x: -20}} c1={{z: 1.1, x: 20}}>
        <L par={0.3}><NightRoad truckX={interpolate(t, [0, d], [-40, 40])} /></L>
      </Sc>)},
    {w: 2.9, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['02:05', 'ночь']} c0={{z: 1}} c1={{z: 1.07}}>
        <L par={0.1}><Bg a="#0a1424" b="#060a14" /></L><L par={0.5}><TruckRear /></L>
        <Tag text="маньяк" x={540} y={1000} at={6} rot={-5} size={92} />
      </Sc>)},
  ],
  // 6 — profile, Debra's promotion
  [
    {w: 3.0, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['21:15', 'вечер']} c0={{z: 1}} c1={{z: 1.07}}>
        <L par={0.1}><Bg a="#241a12" b="#0e0a08" /></L>
        <L par={0.6}><Dossier x={190} y={250} w={700} no="ПРОФИЛЬ" sub="УБИЙЦА ИЗ ГРУЗОВИКА" photo={<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8fa0b2', font: '900 200px Inter'}}>?</div>} rows={[['ПОЧЕРК', 'ЧИСТЫЙ'], ['ТЕЛА', 'ОХЛАЖДЕНЫ']]} /></L>
        <L par={0.95}><Canvas><Hand x={760} y={interpolate(t, [10, 32], [2000, 760], clamp)} s={0.9} rot={-18} point /></Canvas></L>
      </Sc>)},
    {w: 3.4, render: ({t, d, vt}) => (
      <Sc t={t} d={d} hud={['09:30', 'утро']} c0={{z: 1}} c1={{z: 1.07}}>
        <L par={0.1}><Bg a="#506680" b="#1c2638" /></L>
        <L par={0.6}><In from="up" dur={14} dist={900}><IdBadge x={260} y={330} title="Отдел убийств" sub="Дебра Морган" who={<Photo who="debra" />} /></In></L>
        <Tag text="повышение" x={760} y={1000} at={Math.max(5, vt(15))} rot={-5} size={72} color="#1f9d55" />
      </Sc>)},
  ],
  // 7 — messages
  [
    {w: 1.9, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['00:40', 'ночь']} c0={{z: 1}} c1={{z: 1.18}}>
        <L par={0.1}><Bg a="#0a0c14" b="#05060a" /></L><L par={0.5}><Canvas><Door x={370} y={420} open={0.55} /><Standing x={interpolate(t, [0, d], [150, 300])} y={760} h={640} body="#1c2232" legs="#12161f" hair="#12161f" skin="#12161f" /></Canvas></L>
        <Rays x={430} y={480} n={3} spread={80} len={1300} op={0.22} angle={-10} />
      </Sc>)},
    {w: 1.9, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['00:44', 'ночь']} dim={0.4}>
        <L par={0.15}><WarmRoom lamp={false} /></L>
        <L par={0.7}><In from="right" dur={14} dist={800}><div style={{position: 'absolute', left: 240, top: 360, width: 600, height: 700, background: '#f4ecd6', boxShadow: '0 30px 60px rgba(0,0,0,.6)', borderRadius: 8, padding: 50}}>{[80, 60, 70].map((w, i) => <div key={i} style={{height: 18, width: `${w}%`, background: '#c8c0aa', borderRadius: 9, marginBottom: 34}} />)}<svg width={480} height={300}><path d="M60 230C120 20 380 40 330 190C300 270 130 250 160 130" fill="none" stroke="#b01020" strokeWidth={16} strokeLinecap="round" /></svg></div></In></L>
        <L par={0.95}><Canvas><Hand x={interpolate(t, [0, 14], [2000, 940], clamp)} y={760} s={0.9} rot={-90} /></Canvas></L>
        <Plate text="послание" x={540} y={1130} at={6} size={44} />
      </Sc>)},
    {w: 1.7, render: ({t, d, vt}) => (
      <Sc t={t} d={d} hud={['00:45', 'ночь']} c0={{z: 1.05}} c1={{z: 1.15}}>
        <L par={0.1}><Bg a="#101420" b="#05060a" /></L><L par={0.5}><Canvas><circle cx={540} cy={700} r={420} fill="#fff1c8" opacity={0.12} /><rect x={160} y={820} width={760} height={30} rx={8} fill="#2a3040" /><Pawn x={540} y={800} s={2.2} /></Canvas></L>
        <Tag text="игра" x={540} y={1050} at={Math.max(3, vt(14))} rot={-5} size={92} />
      </Sc>)},
  ],
  // 8 — Doakes
  [
    {w: 2.6, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['10:30', 'утро']} c0={{z: 1.04}} c1={{z: 1.12}}>
        <L par={0.1}><Bg a="#2a3040" b="#10131c" /></L><L par={0.6}><Actor who="doakes" x={540} y={430} w={900} shadow={0.5} look={{smile: -0.9, brow: -0.7, lookX: Math.sin(t / 22) * 0.8}} rimL="#ffb050" rimR="#ffb050" /></L>
        <Slats op={0.55} /><Plate text="сержант Доакс" x={540} y={1130} at={6} size={44} />
      </Sc>)},
    {w: 2.7, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['11:05', 'утро']} c0={{z: 1}} c1={{z: 1.1}}>
        <L par={0.1}><Bg a="#05060a" b="#05060a" /></L>
        <L par={0.5}><Lens x={540} y={720} r={440} ring="#14161e"><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#a8c4dc,#6a7a90)'}}><Canvas style={{left: -100, top: -280}}><rect x={0} y={1020} width={1080} height={400} fill="#5a6070" /><Standing x={interpolate(t, [0, d], [380, 640])} y={560} h={640} body="#c8c0b0" legs="#3a4254" hair="#2a1812" skin="#c98f76" back={false} /><g transform="rotate(-10 540 900)"><rect x={-100} y={880} width={1300} height={64} fill="#f2c81a" /></g></Canvas></div></Lens></L>
        <Plate text="слишком большой интерес" x={540} y={1130} at={8} size={40} />
      </Sc>)},
  ],
  // 9 — Rudy
  [
    {w: 2.2, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['19:10', 'вечер']}>
        <L par={0.1}><Bg a="#6a3a22" b="#241008" c="#4a2814" /></L>
        <L par={0.2}><Canvas>{[...Array(26)].map((_, i) => <circle key={i} cx={(i * 211) % 1080} cy={220 + ((i * 137) % 700)} r={30 + (i % 5) * 18} fill={['#ffb870', '#ffd9a0', '#ff9a60'][i % 3]} opacity={0.25} />)}</Canvas></L>
        <L par={0.7}><Actor who="debra" x={300} y={520} w={640} look={{smile: 1, lookX: 0.6, brow: 0.4}} rimL="#ffd9a0" rimR="#ffd9a0" turn={0.2} /></L>
        <L par={0.8}><Actor who="brian" x={790} y={540} w={640} flip look={{smile: 0.8, lookX: 0.7}} rimL="#ffd9a0" rimR="#ffd9a0" turn={0.15} /></L>
        <L par={1}><Canvas><rect x={0} y={1180} width={1080} height={740} fill="#3a1e10" /><Cup x={330} y={1110} s={0.9} /><Cup x={760} y={1110} s={0.9} /></Canvas></L>
      </Sc>)},
    {w: 1.7, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['19:25', 'вечер']}>
        <L par={0.1}><Bg a="#6a3a22" b="#241008" c="#4a2814" /></L><L par={0.6}><Actor who="brian" x={540} y={470} w={900} look={{smile: 0.9, lookX: 0}} rimL="#ffd9a0" rimR="#ffd9a0" /></L>
        <Plate text="Руди Купер" x={540} y={1130} at={5} size={46} />
      </Sc>)},
    {w: 2.0, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['10:40', 'утро']} c0={{x: -40, z: 1}} c1={{x: 40, z: 1.06}}>
        <L par={0.1}><Bg a="#1a3236" b="#0a1618" c="#122428" /></L>
        <L par={0.5}><Canvas><rect x={0} y={1180} width={1080} height={740} fill="#0e1e20" />{[0, 1, 2].map((i) => <rect key={i} x={60} y={380 + i * 260} width={960} height={14} fill="#4a6a6e" />)}<Limb x={150} y={160} kind="leg" s={0.9} /><Limb x={330} y={160} kind="arm" s={1.1} /><Limb x={480} y={440} kind="hand" s={1.4} /><Limb x={640} y={420} kind="arm" s={1} /><Limb x={800} y={160} kind="leg" s={0.9} /><Limb x={930} y={700} kind="hand" s={1.4} /></Canvas></L>
        <L par={0.8}><Actor who="brian" x={560} y={760} w={560} look={{smile: 0.4, lookX: 0.2}} rimL="#7fd6dc" rimR="#7fd6dc" /></L>
        <Plate text="мастер по протезам" x={540} y={1130} at={6} size={40} />
      </Sc>)},
  ],
  // 10 — truth
  [
    {w: 2.6, render: ({t, d, vt}) => (
      <Sc t={t} d={d} hud={['02:12', 'ночь']} dim={0.1}>
        <L par={0.1}><Bg a="#04080e" b="#04080e" /></L>
        <L par={0.6}><UiPanel x={110} y={330} w={860} title="СРАВНЕНИЕ · ПОЧЕРК" progress={interpolate(t, [4, 36], [0, 1], clamp)} ok={t > 36}><div style={{width: 280, height: 360, background: '#24384a', borderRadius: 10, overflow: 'hidden', position: 'relative', flex: 'none'}}><Photo who="brian" /></div><div style={{flex: 1, fontSize: 34}}><div style={{color: '#38c8e8', fontSize: 24, marginBottom: 14}}>ЦЕЛЬ</div><div>Руди Купер</div><div style={{color: '#38c8e8', fontSize: 24, margin: '26px 0 14px'}}>СОВПАДЕНИЕ</div><div style={{fontSize: 70, color: t > 36 ? '#34d27a' : '#bfeaf6'}}>{Math.round(interpolate(t, [4, 36], [0, 100], clamp))}%</div></div></UiPanel></L>
        <Tag text="это он" x={540} y={1030} at={Math.max(38, 8)} rot={-5} size={92} />
      </Sc>)},
    {w: 2.6, render: ({t, d, vt}) => (
      <Sc t={t} d={d} hud={['03:05', 'ночь']} dim={0.15}>
        <L par={0.1}><Bg a="#0a0c14" b="#05060a" c="#0e1220" /></L>
        <L par={0.5}><Canvas><rect x={0} y={1180} width={1080} height={740} fill="#10141e" /><rect x={160} y={880} width={440} height={300} rx={60} fill="#7a2a22" /><path d="M260 880C260 740 500 740 500 880" fill="none" stroke="#5a1c16" strokeWidth={20} /><rect x={420} y={1000} width={50} height={46} rx={8} fill="#d8b24a" /></Canvas><div style={{position: 'absolute', left: 640, top: 470, width: 300, height: 600, borderRadius: 50, background: '#0c0e14', border: '8px solid #2a2e3a', boxShadow: '0 0 80px rgba(80,160,255,.45)', padding: '60px 24px', color: '#fff', font: '800 34px Inter'}}><div style={{color: '#8a93a6', fontSize: 22}}>ВХОДЯЩИЙ</div><div style={{marginTop: 30}}>Дебра</div><div style={{color: '#e8202e', marginTop: 10, fontSize: 26}}>12 пропущенных</div></div></L>
        <Tag text="похищена" x={540} y={1060} at={Math.max(4, vt(9))} rot={-5} size={80} />
      </Sc>)},
  ],
  // 11 — brothers
  [
    {w: 1.9, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['ТЕПЕРЬ', '']} c0={{z: 1}} c1={{z: 1.08}}>
        <L par={0.15}><OldHouse /></L>
        <L par={0.7}><Actor who="dexter" x={290} y={560} w={600} look={{smile: -0.2, lookX: 0.8}} rimL="#ffcf86" rimR="#ffcf86" turn={0.5} /></L>
        <L par={0.8}><Actor who="brian" x={790} y={560} w={600} flip look={{smile: 0.2, lookX: 0.8}} rimL="#ffcf86" rimR="#ffcf86" turn={0.5} /></L>
        <Plate text="дом детства" x={540} y={1130} at={6} size={44} />
      </Sc>)},
    {w: 2.4, render: ({t, d, vt}) => (
      <Sc t={t} d={d} hud={['ТЕПЕРЬ', '']} c0={{z: 1}} c1={{z: 1.06}}>
        <L par={0.1}><Split k={0.5} /></L>
        <L par={0.7}><Actor who="dexter" x={300} y={470} w={620} look={{smile: -0.3, lookX: 0.5}} rimL="#ff6a7a" rimR="#7ab0ff" turn={0.35} /></L>
        <L par={0.7}><Actor who="brian" x={780} y={470} w={620} flip look={{smile: 0, lookX: 0.5}} rimL="#ff6a7a" rimR="#7ab0ff" turn={0.35} /></L>
        <Plate text="Брайан Мозер" x={540} y={1040} at={4} size={50} /><Tag text="родной брат" x={540} y={1140} at={Math.max(12, vt(11))} rot={-4} size={64} />
      </Sc>)},
    {w: 2.0, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['ТОГДА', '']} c0={{z: 1, y: 0}} c1={{z: 1.1, y: -20}}>
        <L par={0.1}><Container /></L>
        <L par={0.6}><Canvas><Standing x={440} y={640} h={420} body="#0a0806" legs="#0a0806" hair="#0a0806" skin="#0a0806" /><Standing x={610} y={600} h={500} body="#0a0806" legs="#0a0806" hair="#0a0806" skin="#0a0806" /></Canvas></L>
        <Plate text="контейнер" x={540} y={1130} at={6} size={44} />
      </Sc>)},
    {w: 1.9, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['ТОГДА', '']} dim={0.1}>
        <L par={0.15}><WarmRoom /></L><L par={0.6}><Actor who="harry" x={540} y={470} w={820} look={{smile: 0.4, lookX: 0.3}} rimL="#ffcf86" rimR="#7a4a2a" /></L>
        <Plate text="Гарри спас Декстера" x={540} y={1130} at={6} size={42} />
      </Sc>)},
    {w: 2.2, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['ТОГДА', '']} c0={{z: 1.1}} c1={{z: 1}}>
        <L par={0.1}><BarsWindow /></L>
        <L par={0.5}><Canvas><Standing x={540} y={760} h={520} body="#1a2230" legs="#10161e" hair="#1a1210" skin="#2a2e36" dark={0.2} /></Canvas></L>
        <Plate text="клиника" x={540} y={1130} at={6} size={46} />
      </Sc>)},
  ],
  // 12 — "together"
  [
    {w: 2.4, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['ТЕПЕРЬ', '']} c0={{z: 1.04}} c1={{z: 1.12}}>
        <L par={0.1}><Bg a="#3a0a14" b="#0e0206" /></L>
        <L par={0.5} op={0.5}><Actor who="brian" x={760} y={560} w={760} flip look={{smile: 0.9, lookX: -0.3}} rimL="#ff3a4a" rimR="#ff3a4a" shadow={0.4} /></L>
        <div style={{position: 'absolute', left: 40, top: 560, width: 700, font: '900 190px Inter', color: '#fff', textShadow: '0 12px 40px rgba(0,0,0,.6)'}}>{'вместе?'.slice(0, Math.floor(interpolate(t, [10, 30], [0, 8], clamp)))}</div>
      </Sc>)},
    {w: 2.3, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['ТЕПЕРЬ', '']} c0={{z: 1}} c1={{z: 1.06}}>
        <L par={0.1}><Bg a="#1a1c2a" b="#0a0b12" /></L>
        <L par={0.6}><Actor who="dexter" x={540} y={470} w={880} look={{smile: -0.6, brow: -0.3, lookX: Math.sin(t / 5) * 0.2}} turn={Math.sin(t / 3) * 0.45 * (t < d * 0.6 ? 1 : 0)} rimL="#7a9ac8" rimR="#7a9ac8" /></L>
        <Tag text="нет" x={540} y={1050} at={Math.round(d * 0.35)} rot={-5} size={120} />
      </Sc>)},
    {w: 1.8, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['ТЕПЕРЬ', '']} c0={{z: 1}} c1={{z: 1.12}}>
        <L par={0.1}><Bg a="#05060a" b="#05060a" /></L>
        <L par={0.5}><Canvas><Door x={560} y={380} open={0.75} /><Standing x={interpolate(t, [0, d], [380, 760])} y={720} h={560} body="#0a0a10" legs="#0a0a10" hair="#0a0a10" skin="#0a0a10" /></Canvas></L>
      </Sc>)},
  ],
  // 13 — trap, farewell
  [
    {w: 2.0, render: ({t, d, vt}) => (
      <Sc t={t} d={d} hud={['04:20', 'ночь']} c0={{z: 1}} c1={{z: 1.12}}>
        <L par={0.1}><Bg a="#05070e" b="#03040a" c="#080b16" /></L>
        <L par={0.5}><Canvas><rect x={0} y={1200} width={1080} height={720} fill="#0a0e18" /><rect x={110} y={900} width={800} height={290} rx={30} fill="#1a2438" /><path d="M200 900C240 700 420 700 460 900Z" fill="#5a4a3a" /><path d="M170 920C300 800 640 800 840 920L840 1170L170 1170Z" fill="#2a3a58" /><Door x={720} y={300} open={0.6} /><Standing x={interpolate(t, [0, d], [890, 740])} y={600} h={620} body="#05060a" legs="#05060a" hair="#05060a" skin="#05060a" /></Canvas></L>
        <Tag text="ловушка" x={540} y={1060} at={Math.max(6, vt(8))} rot={-5} size={84} />
      </Sc>)},
    {w: 2.0, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['04:22', 'ночь']} c0={{z: 1.04}} c1={{z: 1.12}}>
        <L par={0.1}><Bg a="#08090f" b="#030307" /></L><L par={0.6}><Actor who="dexter" x={540} y={470} w={880} shadow={0.55} look={{smile: -0.8, brow: 0.3, lookY: 0.3}} rimL="#7a9ac8" rimR="#7a9ac8" /></L>
      </Sc>)},
    {w: 1.6, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['04:23', 'ночь']}>
        <L par={0.1}><Plastic bulb={interpolate(t, [0, d], [1, 0.1], clamp)} /></L>
        <L par={0.6}><Canvas><Standing x={540} y={640} h={560} body="#1a2028" legs="#10141a" hair="#1c1210" skin="#b07a62" /></Canvas></L>
      </Sc>)},
    {w: 1.8, render: ({t, d, vt}) => (
      <Sc t={t} d={d} hud={['09:00', 'утро']} c0={{z: 1}} c1={{z: 1.07}}>
        <L par={0.1}><Bg a="#241a12" b="#0e0a08" /></L>
        <L par={0.6}><Dossier x={190} y={250} w={700} no="ДЕЛО №0001" sub="МАЙАМИ-МЕТРО · ОТДЕЛ УБИЙСТВ" photo={<Photo who="brian" />} rows={[['СТАТУС', 'ЗАКРЫТО']]} /></L>
        <L par={0.95}><Canvas><g transform={`translate(0 ${interpolate(t, [0, 9], [-800, 0], clamp)})`}><rect x={410} y={640} width={260} height={150} rx={20} fill="#1b1f2a" /><rect x={470} y={510} width={140} height={150} rx={20} fill="#3a4152" /><Hand x={540} y={380} s={0.8} rot={180} /></g></Canvas></L>
        <Tag text="дело закрыто" x={540} y={1000} at={10} rot={-6} size={84} color="#1f9d55" />
      </Sc>)},
    {w: 1.8, render: ({t, d}) => (
      <Sc t={t} d={d} hud={['23:50', 'ночь']} c0={{z: 1}} c1={{z: 1.08}}>
        <L par={0.1}><CarNight /></L><L par={0.4}><Actor who="doakes" x={540} y={400} w={700} shadow={0.55} look={{smile: -0.9, brow: -0.6, lookX: -0.4}} rimL="#ffb050" rimR="#6aa8ff" /></L>
        <Plate text="Доакс следит" x={540} y={1130} at={6} size={46} />
      </Sc>)},
  ],
  // 14 — question + end card
  [
    {w: 2.7, render: ({t, d}) => (
      <Sc t={t} d={d} c0={{z: 1.02}} c1={{z: 1.08}}>
        <L par={0.1}><Split k={0.9} /></L><L par={0.6}><Actor who="dexter" x={540} y={470} w={880} look={{smile: 0.2, lookX: 0, brow: 0.2}} rimL="#ff6a7a" rimR="#7ab0ff" /></L>
      </Sc>)},
    {w: 6.8, render: ({t, d, vt}) => {
      const a = interpolate(t, [vt(7), vt(7) + 6], [0, 1], clamp), b = interpolate(t, [vt(15), vt(15) + 6], [0, 1], clamp);
      return (<Sc t={t} d={d} c0={{z: 1}} c1={{z: 1.04}}>
        <L par={0.1}><Split k={0.9} /></L>
        <L par={0.5} op={0.3 + a * 0.7}><Actor who="brian" x={270} y={250} w={460} flip dark={a < 0.5} look={{smile: 0, lookX: 0.4}} rimL="#ff6a7a" rimR="#ff6a7a" /></L>
        <L par={0.5} op={0.3 + b * 0.7}><Actor who="debra" x={810} y={250} w={460} look={{smile: 0.2, brow: 0.4}} rimL="#7ab0ff" rimR="#7ab0ff" /></L>
        <div style={{position: 'absolute', left: 30, top: 880, width: 510, textAlign: 'center', opacity: a, transform: `scale(${0.9 + 0.1 * a})`, color: '#ff5a6a', font: '900 170px/1 Inter'}}>А<div style={{color: '#fff', font: '900 50px Inter', marginTop: 6, whiteSpace: 'nowrap'}}>СПАСТИ БРАТА</div></div>
        <div style={{position: 'absolute', left: 540, top: 880, width: 510, textAlign: 'center', opacity: b, transform: `scale(${0.9 + 0.1 * b})`, color: '#5a9aff', font: '900 170px/1 Inter'}}>Б<div style={{color: '#fff', font: '900 50px Inter', marginTop: 6, whiteSpace: 'nowrap'}}>ЗАЩИТИТЬ ДЕБРУ</div></div>
      </Sc>);}},
    {w: 3.0, render: ({t, d}) => {
      const k = interpolate(t, [0, 8], [0, 1], clamp), out = interpolate(t, [d - 10, d - 1], [0, 1], clamp);
      return (<Sc t={t} d={d} c0={{z: 1}} c1={{z: 1.04}} bg="#000">
        <L par={0.1}><AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 38%, #3a0a12, #000 70%)'}} /></L><L par={0.1}><Canvas><Stars n={60} h={1900} /></Canvas></L>
        <div style={{position: 'absolute', left: 0, top: 640, width: 1080, textAlign: 'center', opacity: k, color: '#fff', font: '900 100px Inter', letterSpacing: 3, lineHeight: 1.05}}>ПРОДОЛЖЕНИЕ<div style={{font: '800 78px Inter', letterSpacing: 18, color: '#e8e0e0', marginTop: 10}}>СЛЕДУЕТ…</div></div>
        <AbsoluteFill style={{background: '#000', opacity: out}} />
      </Sc>);}},
  ],
];
// each later shot starts on this spoken word (first match after the previous cut). 'end' = outro (last N s)
export const CUTS: (number | string | 'end')[][] = [
  ['И'], ['по', 'Днём', 'Ночью'], ['Так', 'кого'], ['Они'], ['Тела'], ['Её'], ['Он', 'Это'], ['Слишком'], ['Заботливого', 'Мастера'], ['похищает'],
  ['Брайан', 'Оба', 'Но', 'а'], ['Декстер', 'сбегает'], ['Декстер', 'убивает', 'Дело', 'Но'], ['А#2', 'end'],
];
