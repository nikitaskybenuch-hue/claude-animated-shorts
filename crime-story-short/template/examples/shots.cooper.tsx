import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {Actor, Beam, Dust, Fog, Glow, Grain, L, Label, Stage, Strobe, Vignette, H, W} from './fx';
import {Bubble, PartTag, Stamp, TimeTag} from './hud';
import {Briefcase, Cabin, Canvas, Cash, Clock, Folder, Forest, Glass, Moon, Mountains, Note, Parachute, Parachutes4, Plane, SeatMap, Skyline2, Stars, Ticket} from './props';

export type ShotArgs = {t: number; d: number; vt: (i: number) => number};
export type ShotDef = {w: number; intro?: 'flash' | 'whip' | 'fade' | 'dip' | 'cut'; render: (a: ShotArgs) => React.ReactNode};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const grad = (a: string, b: string, c?: string) => ({background: c ? `linear-gradient(180deg, ${a}, ${c} 55%, ${b})` : `linear-gradient(180deg, ${a}, ${b})`});
const Fx: React.FC<{fog?: string; dust?: string; vig?: number; grain?: number}> = ({fog, dust, vig = 0.75, grain = 0.2}) => <>{fog && <Fog color={fog} op={0.22} />}{dust && <Dust color={dust} n={26} />}<Vignette k={vig} /><Grain op={grain} /></>;
const Wood: React.FC = () => <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg,#3a2414 0 90px,#321e10 90px 94px,#402816 94px 190px)'}} />;
const Purse: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-90 -40 C-90 -150 90 -150 90 -40" fill="none" stroke="#5a2a1c" strokeWidth={16} /><rect x={-150} y={-50} width={300} height={220} rx={36} fill="#8a3a28" stroke="#14101a" strokeWidth={7} /><rect x={-24} y={-4} width={48} height={44} rx={8} fill="#d8b24a" stroke="#14101a" strokeWidth={5} /></g>;

export const SCENES: ShotDef[][] = [
  // 1 — hook
  [
    {w: 2, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1.05, x: -30}} c1={{z: 1.2, x: 30}} bg="#060a1a">
        <L par={0.1}><AbsoluteFill style={grad('#050816', '#16224a')} /><Canvas><Stars n={80} h={1300} /><Moon x={800} y={420} r={130} /></Canvas></L>
        <L par={0.5}><Canvas><Plane x={interpolate(t, [0, d], [-260, 1300])} y={interpolate(t, [0, d], [980, 880])} s={1.1} rot={-3} /></Canvas></L>
        <PartTag text="Часть 1" /><TimeTag text="24.11.1971" /><Fx fog="120,150,220" vig={0.85} />
      </Stage>)},
    {w: 1.9, intro: 'flash', render: ({t, d, vt}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.08}} bg="#241608" shake={0.6}>
        <L par={0.1}><Wood /></L>
        <L par={0.5}><Folder x={150} y={330} title="ДЕЛО №305" lines={['Угон самолёта', 'Подозреваемый: ???']} /><Cash x={240} y={1500} s={1.3} rot={-6} n={6} /></L>
        <Stamp text="не раскрыто" at={Math.max(3, vt(9))} x={560} y={1010} rot={-14} size={92} />
        <Fx dust="#ffd9a0" vig={0.8} />
      </Stage>)},
  ],
  // 2 — date, place
  [
    {w: 2.6, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1.1}} c1={{z: 1}} bg="#c9b894">
        <L par={0.1}><AbsoluteFill style={grad('#d8c9a4', '#a89268')} /></L>
        <L par={0.5}><div style={{position: 'absolute', left: 170, top: 330, width: 740, height: 900, background: '#f6f1e4', borderRadius: 24, border: '8px solid #2a2218', boxShadow: '0 40px 80px rgba(0,0,0,.5)', textAlign: 'center', color: '#1a140c'}}>
          <div style={{height: 150, background: '#c01c28', borderRadius: '14px 14px 0 0', font: '900 80px Inter', color: '#fff', lineHeight: '150px', letterSpacing: 6}}>НОЯБРЬ</div>
          <div style={{font: '900 340px Inter', marginTop: 20, lineHeight: 1}}>24</div><div style={{font: '800 120px Inter'}}>1971</div></div></L>
        <TimeTag text="Накануне праздника" /><Fx dust="#fff" vig={0.5} grain={0.15} />
      </Stage>)},
    {w: 3.7, intro: 'whip', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1, x: -40}} c1={{z: 1.12, x: 40}} bg="#2a3a6a">
        <L par={0.1}><AbsoluteFill style={grad('#2a3a6a', '#f08a5a', '#c76a6a')} /><Glow x={760} y={1020} r={500} color="rgba(255,190,120,.7)" /></L>
        <L par={0.3}><Canvas><Skyline2 y={1180} color="#1a1a3a" seed="pd" /></Canvas></L>
        <L par={0.6}><div style={{position: 'absolute', left: 120, top: 520, width: 840, height: 200, background: '#10131c', border: '8px solid #e8e2d0', borderRadius: 14, color: '#ffd23a', font: '900 96px Inter', textAlign: 'center', lineHeight: '200px', letterSpacing: 6, boxShadow: '0 30px 60px rgba(0,0,0,.6)'}}>ПОРТЛЕНД</div>
          <Canvas><Plane x={interpolate(t, [0, d], [1250, 300])} y={1420} s={0.8} rot={2} /></Canvas></L>
        <TimeTag text="14:20 · день" /><Fx fog="255,170,120" vig={0.7} />
      </Stage>)},
  ],
  // 3 — buys ticket
  [
    {w: 1.9, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.1}} bg="#4a3a28">
        <L par={0.1}><AbsoluteFill style={grad('#6a5a42', '#2a2018')} /></L>
        <L par={0.6}><Actor who="cooper" x={540} y={420} w={820} look={{smile: -0.1, brow: -0.3, lookX: 0.3}} rimL="#ffd9a0" rimR="#7ab0ff" shadow={0.3} /></L>
        <TimeTag text="кассы · Портленд" /><Fx dust="#ffd9a0" vig={0.8} />
      </Stage>)},
    {w: 1.6, intro: 'whip', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1.1}} c1={{z: 1}} bg="#1c140c">
        <L par={0.1}><Wood /></L>
        <L par={0.6}><Canvas><Cash x={interpolate(t, [0, 10], [900, 360], clamp)} y={1100} s={1.5} rot={-5} n={7} /></Canvas></L>
        <Fx vig={0.85} />
      </Stage>)},
    {w: 2.0, intro: 'flash', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.15}} bg="#1c140c">
        <L par={0.1}><Wood /></L>
        <L par={0.6}><Ticket x={140} y={640} s={1.15} name="Дэн Купер" route="Портленд → Сиэтл · в одну сторону" /></L>
        <Stamp text="Дэн Купер" at={14} x={560} y={1200} rot={-6} size={80} color="#2a6aff" /><Fx vig={0.85} />
      </Stage>)},
  ],
  // 4 — seat, drink
  [
    {w: 1.8, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.1}} bg="#0a1230">
        <L par={0.1}><AbsoluteFill style={grad('#0a1230', '#2a3a6a')} /><Canvas><Stars n={50} h={900} /></Canvas></L>
        <L par={0.5}><Canvas><Plane x={interpolate(t, [0, d], [1100, 300])} y={900} s={1.3} rot={-4} /></Canvas></L>
        <L par={0.5}><div style={{position: 'absolute', left: 120, top: 1040, width: 840, color: '#fff', font: '900 80px Inter', textAlign: 'center', textShadow: '0 6px 24px #000'}}>РЕЙС 305</div></L>
        <TimeTag text="14:50 · взлёт" /><Fx fog="120,150,220" vig={0.8} />
      </Stage>)},
    {w: 2.2, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1, y: -500}} c1={{z: 1.25, y: 260}} bg="#171c2c">
        <L par={0.1}><AbsoluteFill style={grad('#171c2c', '#0c0f1a')} /></L>
        <L par={1}><Canvas><SeatMap x={250} y={260} /></Canvas></L>
        <Label text="место 18-E" at={10} x={60} y={230} size={56} /><Fx vig={0.85} />
      </Stage>)},
    {w: 1.7, intro: 'whip', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.15}} bg="#1a0f08">
        <L par={0.1}><AbsoluteFill style={grad('#2a1a10', '#0a0604')} /><Glow x={540} y={900} r={600} color="rgba(255,170,80,.45)" /></L>
        <L par={0.7}><Canvas><Glass x={380} y={720} s={2} /></Canvas></L>
        <Label text="бурбон · 7-Up" at={6} x={90} y={1060} size={56} /><Fx dust="#ffd9a0" vig={0.9} />
      </Stage>)},
  ],
  // 5 — the note
  [
    {w: 3.4, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1, x: -30}} c1={{z: 1.1, x: 30}} bg="#2a3a54">
        <L par={0.1}><AbsoluteFill style={grad('#3a4c68', '#1a2236')} />{[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 80 + i * 330, top: 200, width: 210, height: 320, borderRadius: 40, background: '#0a1020', border: '8px solid #c7ced9', opacity: 0.8}} />)}</L>
        <L par={0.6}><Actor who="stew" x={460} y={560} w={780} look={{smile: 0.5, lookX: 0.6}} rimL="#cfe3ff" rimR="#ffd9a0" turn={0.15} /></L>
        <L par={0.9}><div style={{position: 'absolute', left: interpolate(t, [10, 55], [1000, 640], clamp), top: 1180, width: 300, height: 220, background: '#f2ead3', transform: 'rotate(-12deg)', boxShadow: '0 20px 40px rgba(0,0,0,.6)', borderRadius: 6}} /></L>
        <TimeTag text="14:55 · в воздухе" /><Fx dust="#fff" vig={0.8} />
      </Stage>)},
    {w: 4.0, intro: 'whip', render: ({t, d, vt}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.12}} bg="#2a3a54">
        <L par={0.1}><AbsoluteFill style={grad('#3a4c68', '#1a2236')} /></L>
        <L par={0.6}><Actor who="stew" x={540} y={560} w={720} look={{smile: 0.2, lookX: -0.3, lookY: 0.4}} rimL="#cfe3ff" rimR="#ffd9a0" /></L>
        <Bubble text="☎ ?" x={640} y={330} at={6} w={260} tail="l" />
        <L par={0.9}><Canvas><Purse x={interpolate(t, [vt(13) - 2, vt(13) + 8], [1500, 790], clamp)} y={1560} s={1} /></Canvas></L>
        <Fx dust="#fff" vig={0.8} />
      </Stage>)},
  ],
  // 6 — whisper
  [
    {w: 1.8, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1.05}} c1={{z: 1.25}} bg="#05060c" shake={0.8}>
        <L par={0.1}><AbsoluteFill style={grad('#0a0810', '#05050a')} /></L>
        <L par={0.7}><Actor who="cooper" x={540} y={90} w={1250} shadow={0.55} look={{smile: -0.7, brow: -0.6, lookX: 0.2, lookY: 0.1}} rimL="#ff2a3a" rimR="#2a6bff" /></L>
        <Fx fog="200,20,40" vig={0.95} grain={0.3} />
      </Stage>)},
    {w: 1.5, intro: 'flash', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1.1}} c1={{z: 1}} bg="#1a0508" shake={2.2}>
        <L par={0.1}><AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #5a0a14, #0a0204 75%)'}} /></L>
        <Bubble text="У меня бомба" x={150} y={620} at={2} w={780} tail="l" color="#fff" />
        <Strobe op={0.5} period={14} /><Fx vig={0.9} grain={0.3} />
      </Stage>)},
  ],
  // 7 — the case
  [
    {w: 1.4, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.2}} bg="#0a0a12">
        <L par={0.1}><AbsoluteFill style={grad('#10101c', '#05050a')} /></L>
        <L par={0.7}><Canvas><Briefcase x={540} y={900} s={1.5} open={interpolate(t, [4, 24], [0, 1], clamp)} /></Canvas></L>
        <Glow x={540} y={900} r={500} color="rgba(220,30,50,.4)" pulse={0.15} /><Fx vig={0.9} />
      </Stage>)},
    {w: 1.7, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1.1}} c1={{z: 1.3}} bg="#0a0a12">
        <L par={0.1}><AbsoluteFill style={grad('#10101c', '#05050a')} /></L>
        <L par={0.8}><Canvas><Briefcase x={540} y={880} s={1.7} open={1} /></Canvas></L>
        <Label text="батарея" at={4} x={60} y={380} size={50} /><Label text="красные цилиндры" at={14} x={60} y={1080} size={50} />
        <Strobe op={0.4} period={22} /><Fx vig={0.9} />
      </Stage>)},
  ],
  // 8 — demands
  [
    {w: 2.5, render: ({t, d, vt}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.1}} bg="#10241a">
        <L par={0.1}><AbsoluteFill style={grad('#10261c', '#06100a')} /></L>
        <L par={0.6}><Canvas><Cash x={220} y={1040} s={1.7} rot={-4} n={8} /></Canvas>
          <div style={{position: 'absolute', left: 60, top: 420, width: 960, textAlign: 'center', color: '#8fe39a', font: '900 160px Inter', whiteSpace: 'nowrap', textShadow: '0 10px 40px #000', transform: `scale(${interpolate(t, [0, 10], [0.7, 1], clamp)})`}}>$200 000</div>
          <Canvas><Clock x={880} y={1600} s={1.1} h={5} m={0} /></Canvas></L>
        <Label text="к 17:00" at={Math.max(6, vt(5))} x={90} y={1100} size={60} /><Fx dust="#bfffc8" vig={0.8} />
      </Stage>)},
    {w: 1.5, intro: 'whip', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.12}} bg="#0e1a3a">
        <L par={0.1}><AbsoluteFill style={grad('#101e44', '#3a6aa8')} /></L>
        <L par={0.6}><Canvas><Parachutes4 x={90} y={760} /></Canvas>
          <div style={{position: 'absolute', left: 0, top: 1000, width: W, textAlign: 'center', color: '#fff', font: '900 140px Inter', textShadow: '0 8px 30px #000'}}>4 парашюта</div></L>
        <Fx dust="#fff" vig={0.7} />
      </Stage>)},
  ],
  // 9 — circling
  [
    {w: 1.9, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{x: -90, z: 1}} c1={{x: 90, z: 1.08}} bg="#0c1830">
        <L par={0.1}><AbsoluteFill style={grad('#0c1830', '#1a3050')} /></L>
        <L par={0.7}><Canvas><Cabin x={150} y={420} rows={5} seed="cab" spot={[4, 4]} /></Canvas></L>
        <Label text="36 пассажиров" at={4} x={60} y={230} size={54} /><TimeTag text="16:00 · посадка отложена" /><Fx dust="#fff" vig={0.8} />
      </Stage>)},
    {w: 2.4, intro: 'whip', render: ({t, d}) => {
      const a = (t / d) * Math.PI * 4; const px = 540 + Math.cos(a) * 280, py = 880 + Math.sin(a) * 200;
      return (<Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.1}} bg="#050a18">
        <L par={0.1}><AbsoluteFill style={grad('#050a18', '#0a1228')} /><Canvas><Stars n={30} h={700} /></Canvas></L>
        <L par={0.4}><Canvas><Skyline2 y={1500} color="#0a1020" seed="sea" /><ellipse cx={540} cy={880} rx={280} ry={200} fill="none" stroke="#f2c81a" strokeWidth={6} strokeDasharray="22 16" opacity={0.7} /><g transform={`translate(${px} ${py}) rotate(${(a * 180) / Math.PI + 90}) scale(0.28)`}><Plane x={0} y={0} /></g></Canvas></L>
        <L par={0.7}><Canvas><Clock x={540} y={1250} s={1.2} h={2 + t / d * 2} m={((t / d) * 120) % 60} /></Canvas></L>
        <Label text="2 часа над Сиэтлом" at={8} x={60} y={230} size={54} /><Fx fog="80,120,200" vig={0.85} />
      </Stage>);}},
  ],
  // 10 — cliffhanger
  [
    {w: 1.6, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1.05, y: -100}} c1={{z: 1.2, y: 80}} bg="#03040c">
        <L par={0.1}><AbsoluteFill style={grad('#03040c', '#0a1430')} /><Canvas><Stars n={90} h={1400} /><Moon x={300} y={360} r={100} /></Canvas></L>
        <L par={0.5}><Canvas><Parachute x={700} y={interpolate(t, [0, d], [500, 1000])} s={1.1} c="#cfd6e6" /></Canvas></L>
        <L par={0.8}><Canvas><Mountains y={1450} color="#060a14" seed="mt" /><Forest y={1700} color="#04070e" seed="fo" /></Canvas></L>
        <TimeTag text="ночь · над лесом" /><Fx fog="120,150,220" vig={0.9} />
      </Stage>)},
    {w: 1.6, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.1}} bg="#03040c">
        <L par={0.1}><AbsoluteFill style={grad('#03040c', '#05060e')} /></L>
        <L par={0.5}><Canvas><Mountains y={1500} color="#060a14" seed="mt" /><Forest y={1760} color="#04070e" seed="fo" /></Canvas>
          <div style={{position: 'absolute', left: 0, top: 640, width: W, textAlign: 'center', color: '#fff', font: '900 300px Inter', opacity: interpolate(t, [4, 16], [0, 1], clamp)}}>?</div></L>
        <Fx fog="120,150,220" vig={0.9} />
      </Stage>)},
    {w: 2.6, render: ({t, d}) => {
      const k = interpolate(t, [0, 10], [0.35, 1], clamp), out = interpolate(t, [d - 12, d - 1], [0, 1], clamp);
      return (<Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.08}} bg="#000">
        <L par={0.1}><AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #1a0a10, #000 70%)'}} /></L>
        <div style={{position: 'absolute', left: 0, top: 760, width: W, textAlign: 'center', opacity: k, color: '#fff', font: '900 120px Inter', letterSpacing: 6, textShadow: '0 0 40px rgba(224,20,38,.7)'}}>ЧАСТЬ 2<div style={{font: '800 60px Inter', color: '#ff3a4a', marginTop: 24, letterSpacing: 8}}>СКОРО</div></div>
        <Fx fog="200,20,40" vig={0.9} grain={0.3} /><AbsoluteFill style={{background: '#000', opacity: out}} />
      </Stage>);}},
  ],
];
// word index where each shot (after the first) starts; 'end' = last N seconds (audio_plan "outro")
export const CUTS: (number | 'end')[][] = [[4], [7], [7, 11], [8, 13], [7], [6], [5], [8], [6], [6, 'end']];
