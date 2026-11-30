import React from 'react';
import {AbsoluteFill, interpolate, random} from 'remotion';
import {Actor, Beam, Blinds, Bokeh, Dust, Fog, Glow, Grain, H, L, Label, Skyline, Stage, Strobe, useShot, Vignette, W} from './fx';
import {Person} from './people';

export type ShotArgs = {t: number; d: number; vt: (i: number) => number};
export type ShotDef = {w: number; intro?: 'flash' | 'whip' | 'fade' | 'dip' | 'cut'; render: (a: ShotArgs) => React.ReactNode};
const grad = (a: string, b: string, c?: string) => ({background: `linear-gradient(180deg, ${a}, ${c ?? b} ${c ? '55%' : '100%'}${c ? ', ' + b : ''})`});
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const Frame: React.FC<{children: React.ReactNode; fog?: string; dust?: string; vig?: number; grain?: number}> = ({children, fog, dust, vig = 0.8, grain = 0.28}) => (
  <>{children}{fog && <Fog color={fog} />}{dust && <Dust color={dust} />}<Vignette k={vig} /><Grain op={grain} /></>
);
const Bars: React.FC<{c1: string; c2: string; op?: number}> = ({c1, c2, op = 0.18}) => (
  <AbsoluteFill style={{filter: 'blur(14px)'}}>{[...Array(9)].map((_, i) => <div key={i} style={{position: 'absolute', left: 40 + i * 125, top: 240 + (i % 3) * 90, width: 70, height: 380, background: i % 2 ? c1 : c2, opacity: op}} />)}</AbsoluteFill>
);
const Splat: React.FC<{seed: string; x0: number; x1: number; y0: number; y1: number; n?: number; op?: number}> = ({seed, x0, x1, y0, y1, n = 30, op = 0.88}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}><g fill="#b0101c" opacity={op}>
    {[...Array(n)].map((_, i) => <circle key={i} cx={x0 + random(seed + 'x' + i) * (x1 - x0)} cy={y0 + random(seed + 'y' + i) * (y1 - y0)} r={4 + random(seed + 'r' + i) * 18} />)}
    {[...Array(8)].map((_, i) => <rect key={'d' + i} x={x0 + i * ((x1 - x0) / 8)} y={y0 + 40} width={6} height={100 + random(seed + 'h' + i) * 360} rx={3} />)}
  </g></svg>
);
const Eyes: React.FC<{x: number; y: number; w: number; op?: number}> = ({x, y, w, op = 0.9}) => (
  <>{[0.392, 0.608].map((f, i) => <div key={i} style={{position: 'absolute', left: x - w / 2 + f * w - 9, top: y + 0.4125 * w * 4 / 3 - 5, width: 18, height: 10, borderRadius: '50%', background: '#fff', opacity: op, boxShadow: '0 0 12px #fff'}} />)}</>
);
const Container: React.FC<{x: number; y: number; w: number; h: number; c: string}> = ({x, y, w, h, c}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: `repeating-linear-gradient(90deg, ${c} 0 18px, rgba(0,0,0,.35) 18px 24px)`, border: '6px solid rgba(0,0,0,.6)'}} />
);

export const SCENES: ShotDef[][] = [
  // 1 — HOOK
  [
    {w: 1.6, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1, y: 40}} c1={{z: 1.28, y: -20}} bg="#070b16" shake={1.2}>
        <L par={0.15}><AbsoluteFill style={grad('#0b1428', '#04060c')} /><Bars c1="#ff2a3a" c2="#2a6bff" op={0.22} /></L>
        <L par={0.6}><Actor who="dexter" x={540} y={-320} w={1500} look={{smile: interpolate(t, [0, d], [0.9, 0.55]), lookX: 0, lookY: 0.1, brow: -0.2}} /></L>
        <Frame fog="200,30,40" dust="#fff" vig={0.9}><div /></Frame>
      </Stage>)},
    {w: 1.8, intro: 'flash', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1.25}} c1={{z: 1.02}} bg="#05060a" shake={2}>
        <L par={0.2}><AbsoluteFill style={grad('#10192e', '#04060c')} /></L>
        <L par={0.35} op={0.4}><Actor who="dexter" x={540} y={260} w={1250} look={{smile: 0.4, lookX: 0.4}} rimL="#ff2a3a" rimR="#ff2a3a" /></L>
        <L par={0.8}><Splat seed="h" x0={160} x1={940} y0={300} y1={1300} n={40} /></L>
        <Strobe op={0.4} period={18} />
        <Frame fog="160,20,30" vig={0.95}><div /></Frame>
      </Stage>)},
  ],
  // 2 — double life
  [
    {w: 3.2, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{x: -60, z: 1}} c1={{x: 60, z: 1.1}} bg="#7b8da6">
        <L par={0.15}><AbsoluteFill style={grad('#dfe8f2', '#8fa1ba')} /><Blinds color="255,255,255" op={0.45} y={0} h={1000} /><Skyline y={900} color="#9fb0c8" lit="#fff" seed="o" maxH={420} /></L>
        <L par={0.3}><div style={{position: 'absolute', left: 0, top: 1200, width: W, height: 720, background: '#4a5a72'}} />
          {[0, 1].map((i) => <div key={i} style={{position: 'absolute', left: 80 + i * 700, top: 1000, width: 260, height: 190, background: '#223049', borderRadius: 10}} />)}</L>
        <L par={0.35} blur={9} op={0.8}><Actor who="harry" x={140} y={680} w={470} dark rimL="#fff" /><Actor who="laguerta" x={950} y={700} w={470} dark rimL="#fff" /></L>
        <L par={0.6}><Actor who="dexter" x={540} y={520} w={820} look={{smile: 1, lookX: -0.3}} rimL="#bcd6ff" rimR="#fff3d6" /></L>
        <Frame dust="#fff" vig={0.55} grain={0.18}><div /></Frame>
      </Stage>)},
    {w: 3.4, intro: 'whip', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.18}} bg="#05070d">
        <L par={0.2}><AbsoluteFill style={grad('#0a1020', '#03040a')} />
          {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: -60 + i * 300, top: 0, width: 320, height: 1500, background: 'linear-gradient(90deg, rgba(255,255,255,.04), rgba(255,255,255,.2), rgba(255,255,255,.04))', transform: `skewX(${i % 2 ? 3 : -3}deg)`, opacity: 0.55}} />)}</L>
        <L par={0.3}><Glow x={540} y={170} r={420} color="rgba(255,238,190,.75)" pulse={0.06} /></L>
        <L par={0.6}><Actor who="dexter" x={540} y={500} w={860} shadow={0.85} look={{smile: -0.3, lookX: 0.4, brow: -0.3}} rimL="#ff2a3a" rimR="#2a6bff" />
          <div style={{position: 'absolute', left: 250, top: 1080, width: 580, height: 840, borderRadius: 60, background: 'linear-gradient(90deg, rgba(255,255,255,.1), rgba(255,255,255,.28), rgba(255,255,255,.1))', border: '3px solid rgba(255,255,255,.25)'}} /></L>
        <Frame fog="170,190,230" dust="#cfe3ff" vig={0.9}><div /></Frame>
      </Stage>)},
  ],
  // 3 — Harry & code
  [
    {w: 3.0, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{x: -50, z: 1}} c1={{x: 50, z: 1.12}} bg="#12182c">
        <L par={0.1}><AbsoluteFill style={grad('#1a2a4a', '#c0503a', '#e08a5a')} /><Glow x={760} y={1020} r={520} color="rgba(255,170,90,.7)" /></L>
        <L par={0.25}><div style={{position: 'absolute', left: 0, top: 1060, width: W, height: 900, background: 'linear-gradient(180deg,#1c1830,#07070f)'}} />
          {[...Array(14)].map((_, i) => <div key={i} style={{position: 'absolute', left: 560 + Math.sin(t / 9 + i) * 40 - i * 15, top: 1080 + i * 36, width: 160 + i * 28, height: 4, background: '#ffb070', opacity: 0.35 - i * 0.02}} />)}</L>
        <L par={0.5}><Actor who="dexter" x={800} y={1020} w={300} dark rimL="#ffb070" /></L>
        <L par={0.7}><Actor who="harry" x={340} y={520} w={820} look={{smile: 0.2, lookX: 0.5}} rimL="#ffb070" rimR="#2a3a6a" turn={0.3} /></L>
        <Frame fog="255,160,110" dust="#ffd9b0" vig={0.75}><div /></Frame>
      </Stage>)},
    {w: 3.4, intro: 'whip', render: ({t, d}) => {
      const lines = ['КОДЕКС ГАРРИ', '— убивать только убийц', '— тех, кого не наказал закон']; const chars = Math.floor(interpolate(t, [4, d - 4], [0, 60], clamp));
      let left = chars;
      return (<Stage t={t} dur={d} c0={{z: 1, r: -4}} c1={{z: 1.2, r: -1}} bg="#120c08">
        <L par={0.15}><AbsoluteFill style={grad('#2a1a10', '#0a0605')} /></L>
        <L par={0.5}><div style={{position: 'absolute', left: 150, top: 380, width: 780, height: 1100, background: 'linear-gradient(135deg,#efe3c6,#d9c9a2)', transform: 'rotate(-2deg)', boxShadow: '0 40px 80px rgba(0,0,0,.7)'}}>
          {lines.map((ln, i) => {const show = Math.max(0, Math.min(ln.length, left)); left -= ln.length; return <div key={i} style={{position: 'absolute', left: 60, top: 100 + i * 190, width: 680, color: i === 0 ? '#a0101c' : '#1a1410', font: `${i === 0 ? 900 : 600} ${i === 0 ? 72 : 56}px Inter`, lineHeight: 1.15}}>{ln.slice(0, show)}</div>;})}
        </div></L>
        <Glow x={540} y={300} r={600} color="rgba(255,200,120,.4)" />
        <Frame dust="#ffd9b0" vig={0.85}><div /></Frame>
      </Stage>);}},
  ],
  // 4 — normal life
  [
    {w: 2.6, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{x: -80}} c1={{x: 80, z: 1.08}} bg="#2a1410">
        <L par={0.1}><AbsoluteFill style={grad('#4a2418', '#120808')} /><Bokeh colors={['#ffb070', '#ff8a50', '#ffd9a0']} n={26} seed="w" y0={200} y1={1300} /></L>
        <L par={0.55}><Actor who="rita" x={320} y={600} w={700} look={{smile: 1, lookX: 0.4}} rimL="#ffb070" rimR="#ff8a50" /></L>
        <L par={0.8}><Actor who="dexter" x={770} y={680} w={640} look={{smile: 0.85, lookX: -0.5}} rimL="#ffb070" rimR="#ffb070" turn={-0.2} /></L>
        <Frame dust="#ffd9b0" vig={0.7}><div /></Frame>
      </Stage>)},
    {w: 2.9, render: ({t, d}) => {const k = interpolate(t, [0, d], [0, 1]); return (
      <Stage t={t} dur={d} c0={{x: 60}} c1={{x: -60, z: 1.1}} bg="#1a1018">
        <L par={0.1}><AbsoluteFill style={grad('#3a1c18', '#0b0a16')} /><AbsoluteFill style={{background: '#0b1a3a', opacity: k * 0.7}} /></L>
        <L par={0.55}><Actor who="debra" x={290} y={620} w={720} look={{smile: 0.9, lookX: 0.6}} rimL="#ffb070" rimR="#ff8a50" turn={0.2} /></L>
        <L par={0.8}><Actor who="dexter" x={790} y={640} w={720} look={{smile: interpolate(k, [0, 1], [0.8, -0.4]), lookX: -0.9}} rimL="#2a6bff" rimR="#2a6bff" shadow={k * 0.7} turn={-0.25} /></L>
        <Frame fog="40,80,200" vig={0.8 + k * 0.1}><div /></Frame>
      </Stage>);}},
  ],
  // 5 — Ice Truck Killer
  [
    {w: 3.0, render: ({t, d}) => {
      const sp = (t * 22) % 160;
      return (<Stage t={t} dur={d} c0={{z: 1, x: -40}} c1={{z: 1.15, x: 40}} bg="#05070f">
        <L par={0.1}><AbsoluteFill style={grad('#070b18', '#0f1a34')} /><Skyline y={980} color="#0b1224" lit="#9fd0ff" seed="r" maxH={380} /></L>
        <L par={0.3}><svg width={W} height={H} style={{position: 'absolute'}}><polygon points="0,1000 1080,1000 1080,1920 0,1920" fill="#0a0d14" /><polygon points="470,1000 610,1000 1000,1920 80,1920" fill="#151a26" />
          {[...Array(7)].map((_, i) => {const y = 1020 + ((i * 160 + sp) % 900); const s = (y - 1000) / 920; return <rect key={i} x={540 - 10 * s - 4} y={y} width={20 * s + 8} height={60 * s + 10} fill="#cfd6e6" opacity={0.7} />;})}</svg></L>
        <L par={0.55}>
          <div style={{position: 'absolute', left: 60 + t * 3, top: 800, width: 640, height: 330, background: 'linear-gradient(180deg,#d8e3f5,#8fa4c4)', borderRadius: 14, boxShadow: '0 0 90px rgba(120,190,255,.6)'}} />
          <div style={{position: 'absolute', left: 700 + t * 3, top: 880, width: 230, height: 250, background: '#3a4a64', borderRadius: '20px 60px 14px 14px'}} />
          <div style={{position: 'absolute', left: 60 + t * 3 + 8, top: 1080, width: 22, height: 38, background: '#ff2030', boxShadow: '0 0 40px 18px rgba(255,30,50,.75)'}} />
          {[130, 300, 780].map((x, i) => <div key={i} style={{position: 'absolute', left: x + t * 3, top: 1110, width: 120, height: 120, borderRadius: '50%', background: '#07090e', border: '10px solid #1a2030'}} />)}
          <Glow x={900 + t * 3} y={1050} r={260} color="rgba(255,240,200,.65)" /></L>
        <Frame fog="130,190,255" dust="#cfe3ff" vig={0.9}><div /></Frame>
      </Stage>);}},
    {w: 3.0, intro: 'whip', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1.1}} c1={{z: 1}} bg="#050610">
        <L par={0.15}><AbsoluteFill style={grad('#0a1020', '#03040a')} /></L>
        <L par={0.4} blur={7} op={0.9}><Actor who="laguerta" x={200} y={700} w={420} dark /><Actor who="harry" x={880} y={720} w={440} dark /></L>
        <L par={0.7}>{[-14, 11, -8].map((r, i) => <div key={i} style={{position: 'absolute', left: -150, top: 780 + i * 190, width: 1400, height: 70, background: '#f2c81a', transform: `rotate(${r}deg)`, boxShadow: '0 12px 30px rgba(0,0,0,.6)', color: '#111', font: '900 40px Inter', letterSpacing: 10, overflow: 'hidden', whiteSpace: 'nowrap', lineHeight: '70px'}}>{'ПОЛИЦИЯ • '.repeat(14)}</div>)}</L>
        <Strobe op={0.6} period={20} />
        <Frame fog="90,150,255" dust="#cfe3ff" vig={0.9}><div /></Frame>
      </Stage>)},
  ],
  // 6 — board & Debra
  [
    {w: 3.2, render: ({t, d}) => {
      const pts: [number, number][] = [[200, 520], [520, 450], [840, 560], [330, 860], [700, 900], [180, 1180], [560, 1210], [880, 1160]];
      const dash = interpolate(t, [0, d * 0.8], [900, 0], clamp);
      return (<Stage t={t} dur={d} c0={{x: -30, z: 1}} c1={{x: 30, z: 1.12}} bg="#140e0a">
        <L par={0.2}><div style={{position: 'absolute', left: 60, top: 300, width: 960, height: 1100, background: 'linear-gradient(135deg,#7a5836,#5e4128)', border: '14px solid #2a1a0e', boxShadow: '0 40px 90px rgba(0,0,0,.8)'}} />
          {pts.map(([x, y], i) => <div key={i} style={{position: 'absolute', left: x - 80, top: y - 100, width: 160, height: 200, background: '#d8d2c4', transform: `rotate(${(i % 3 - 1) * 4}deg)`, boxShadow: '0 10px 20px rgba(0,0,0,.5)'}}><div style={{position: 'absolute', inset: 14, background: '#47505e'}} /><div style={{position: 'absolute', left: 52, top: 40, width: 56, height: 60, borderRadius: '50%', background: '#1b1f27'}} /></div>)}
          <svg width={W} height={H} style={{position: 'absolute'}}><polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#d01626" strokeWidth={5} strokeDasharray={900} strokeDashoffset={dash} /></svg></L>
        <L par={0.9}><Actor who="dexter" x={800} y={760} w={760} dark={false} shadow={0.9} turn={-0.8} look={{lookX: -1, smile: -0.5, brow: -0.2}} rimL="#2a6bff" rimR="#ff2a3a" /></L>
        <Beam x={400} w={300} op={0.18} />
        <Frame dust="#ffd9b0" vig={0.9}><div /></Frame>
      </Stage>);}},
    {w: 3.5, intro: 'flash', render: ({t, d, vt}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.1, y: -20}} bg="#394762">
        <L par={0.15}><AbsoluteFill style={grad('#5a6a88', '#1c2538')} /><Blinds color="255,255,255" op={0.35} h={1100} /></L>
        <L par={0.6}><Actor who="debra" x={540} y={470} w={880} look={{smile: 0.9, brow: 0.6, lookX: 0.2}} rimL="#ffe2c0" rimR="#7ab0ff" /></L>
        <Label text="отдел убийств" at={Math.max(2, vt(13))} x={90} y={1380} size={58} />
        <Frame dust="#fff" vig={0.6} grain={0.2}><div /></Frame>
      </Stage>)},
  ],
  // 7 — messages
  [
    {w: 2.7, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.5}} bg="#04060b" shake={0.8}>
        <L par={0.2}><AbsoluteFill style={grad('#05070d', '#0b1018')} />
          <svg width={W} height={H} style={{position: 'absolute'}}><polygon points="0,0 400,520 680,520 1080,0" fill="#0a0f19" /><polygon points="0,1920 400,1180 680,1180 1080,1920" fill="#080c14" /><polygon points="0,0 400,520 400,1180 0,1920" fill="#0d1320" /><polygon points="1080,0 680,520 680,1180 1080,1920" fill="#0d1320" /></svg>
          <div style={{position: 'absolute', left: 495, top: 560, width: 90, height: 560, background: 'rgba(255,245,215,.95)', boxShadow: '0 0 160px 50px rgba(255,235,190,.75)', opacity: 0.9 + Math.sin(t / 2.5) * 0.08}} /></L>
        <L par={0.7}><Actor who="dexter" x={160} y={800} w={560} dark rot={4} /></L>
        <Beam x={540} w={420} op={0.2} />
        <Frame dust="#fff" vig={0.95} grain={0.4}><div /></Frame>
      </Stage>)},
    {w: 3.0, intro: 'dip', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1, y: 40}} c1={{z: 1.15, y: -10}} bg="#05060a">
        <L par={0.15}><AbsoluteFill style={grad('#0a0d16', '#04050a')} /></L>
        <L par={0.7}><Actor who="dexter" x={540} y={150} w={1050} look={{smile: -0.7, lookY: 0.9, lookX: 0.2, brow: -0.5}} shadow={0.6} rimL="#ff2a3a" rimR="#2a6bff" /></L>
        <L par={1}><div style={{position: 'absolute', left: 190, top: 1360, width: 700, height: 460, background: '#d9ccae', transform: 'rotate(3deg)', boxShadow: '0 -20px 80px rgba(0,0,0,.8)'}}>
          <svg width={700} height={460}><path d="M120 330C260 70 560 80 520 300C490 420 200 400 250 220" fill="none" stroke="#b01020" strokeWidth={16} strokeLinecap="round" strokeDasharray={1400} strokeDashoffset={interpolate(t, [6, 30], [1400, 0], clamp)} /></svg></div></L>
        <Frame dust="#fff" vig={0.9} grain={0.35}><div /></Frame>
      </Stage>)},
  ],
  // 8 — Doakes
  [
    {w: 2.7, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1, y: 0}} c1={{z: 1.2, y: -30}} bg="#08060a" shake={0.6}>
        <L par={0.1}><AbsoluteFill style={grad('#120d12', '#050408')} /></L>
        <L par={0.6}><Actor who="doakes" x={540} y={-120} w={1380} shadow={0.75} look={{smile: -0.9, brow: -0.7, lookX: Math.sin(t / 18)}} rimL="#ffb050" rimR="#2a6bff" />
          <Blinds color="255,190,100" op={0.45} y={200 + t * 1.2} h={1200} n={12} /></L>
        <Frame dust="#ffd9b0" vig={0.95}><div /></Frame>
      </Stage>)},
    {w: 2.9, intro: 'whip', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.1}} bg="#07060d" shake={0.5}>
        <L par={0.15}><AbsoluteFill style={grad('#12101e', '#04040a')} /></L>
        <L par={0.45}><Actor who="doakes" x={820} y={430} w={560} dark /><Eyes x={820} y={430} w={560} /></L>
        <L par={0.7} blur={interpolate(t, [0, d * 0.6], [10, 0], clamp)}><Actor who="dexter" x={340} y={620} w={760} look={{smile: -0.2, lookX: 0.4}} rimL="#ff2a3a" rimR="#2a6bff" turn={0.3} /></L>
        <Strobe op={0.45} period={26} />
        <Frame fog="120,60,160" dust="#fff" vig={0.9}><div /></Frame>
      </Stage>)},
  ],
  // 9 — Rudy
  [
    {w: 2.8, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{x: -70}} c1={{x: 70, z: 1.08}} bg="#321a10">
        <L par={0.1}><AbsoluteFill style={grad('#5a3020', '#1a0d08')} /><Bokeh colors={['#ffb070', '#ffd9a0', '#ff9a60']} n={30} seed="c" y0={150} y1={1400} /></L>
        <L par={0.55}><Actor who="debra" x={300} y={640} w={650} look={{smile: 1, lookX: 0.6, brow: 0.4}} rimL="#ffd9a0" rimR="#ff9a60" turn={0.2} /></L>
        <L par={0.8}><Actor who="brian" x={790} y={680} w={650} flip look={{smile: 0.7, lookX: 0.8}} rimL="#ffd9a0" rimR="#ffd9a0" turn={0.15} /></L>
        <Frame dust="#ffd9b0" vig={0.7}><div /></Frame>
      </Stage>)},
    {w: 3.0, intro: 'whip', render: ({t, d}) => {const k = interpolate(t, [d * 0.35, d], [0, 1], clamp); return (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.18}} bg="#08161a">
        <L par={0.15}><AbsoluteFill style={grad('#0e2428', '#050c0e')} />
          {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 40 + i * 260, top: 360 + (i % 2) * 120, width: 70, height: 560, borderRadius: 40, background: '#8da0a6', opacity: 0.22}} />)}</L>
        <L par={0.6}><Actor who="brian" x={540} y={420} w={920} look={{smile: interpolate(k, [0, 1], [0.7, -0.5]), lookX: 0, brow: -k * 0.6}} rimL={k > 0.5 ? '#ff2a3a' : '#9fd8e0'} rimR="#9fd8e0" shadow={k * 0.6} /></L>
        <AbsoluteFill style={{background: '#7a0a14', opacity: k * 0.28, mixBlendMode: 'multiply'}} />
        <Frame fog="130,200,210" dust="#cfe3ff" vig={0.85}><div /></Frame>
      </Stage>);}},
  ],
  // 10 — truth & kidnapping
  [
    {w: 2.6, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.12}} bg="#03070c" shake={1}>
        <L par={0.1}><AbsoluteFill style={grad('#04090f', '#020407')} /></L>
        <L par={0.6}><Actor who="dexter" x={540} y={400} w={900} look={{smile: -0.6, brow: -0.6, lookX: 0.5 + Math.sin(t / 5) * 0.1, lookY: 0.2}} rimL="#38e0ff" rimR="#38e0ff" shadow={0.4} /></L>
        <L par={0.9}><div style={{position: 'absolute', left: 700, top: 1380, width: 290, height: 360, background: '#10161e', border: '4px solid #38e0ff', opacity: interpolate(t, [20, 28], [0, 1], clamp)}}><div style={{position: 'absolute', left: 14, top: 40, width: 260, height: 346}}><Person who="brian" look={{smile: 0.3}} /></div></div>
          <svg width={W} height={H} style={{position: 'absolute'}}><circle cx={845} cy={1560} r={interpolate(t, [24, 38], [260, 170], clamp)} fill="none" stroke="#e01426" strokeWidth={10} opacity={interpolate(t, [24, 30], [0, 1], clamp)} /></svg></L>
        <Frame fog="56,224,255" dust="#8ff" vig={0.9}><div /></Frame>
      </Stage>)},
    {w: 2.8, intro: 'flash', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1.1}} c1={{z: 1}} bg="#050408" shake={3}>
        <L par={0.1}><AbsoluteFill style={grad('#0d0a12', '#030204')} /></L>
        <L par={0.6}><Actor who="debra" x={540} y={470} w={900} shadow={0.5} look={{smile: -1, brow: 1, lookX: Math.sin(t / 6) * 0.6, lookY: -0.2}} rimL="#ff2a3a" rimR="#ff2a3a" /></L>
        <Strobe op={0.7} period={30} />
        <Frame fog="190,20,30" dust="#fff" vig={0.95}><div /></Frame>
      </Stage>)},
  ],
  // 11 — brothers
  [
    {w: 2.4, render: ({t, d, vt}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.14}} bg="#1a100e">
        <L par={0.1}><AbsoluteFill style={grad('#3a2418', '#0e0807')} />
          {[...Array(8)].map((_, i) => <div key={i} style={{position: 'absolute', left: i * 140, top: 0, width: 4, height: 1500, background: '#6a4430', opacity: 0.3}} />)}</L>
        <L par={0.6}><Actor who="dexter" x={285} y={600} w={640} look={{smile: -0.2, lookX: 0.8}} rimL="#ff2a3a" rimR="#2a6bff" turn={0.55} shadow={0.35} /></L>
        <L par={0.8}><Actor who="brian" x={800} y={600} w={640} flip look={{smile: 0.2, lookX: 0.8}} rimL="#2a6bff" rimR="#ff2a3a" turn={0.55} shadow={0.35} /></L>
        <Label text="Брайан Мозер" at={Math.max(2, vt(8))} x={560} y={1460} size={50} />
        <Frame dust="#ffd9b0" vig={0.85}><div /></Frame>
      </Stage>)},
    {w: 2.1, intro: 'dip', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.2}} bg="#1a140c" grade="sepia(.85) contrast(1.15) brightness(.85)">
        <L par={0.1}><AbsoluteFill style={grad('#2a2218', '#080604')} /></L>
        <L par={0.35}><Container x={-100} y={560} w={760} h={620} c="#5a4a38" /><Container x={500} y={760} w={640} h={520} c="#3a3026" /></L>
        <L par={0.6}><Glow x={420} y={900} r={380} color="rgba(255,225,170,.7)" />
          <Actor who="dexter" x={380} y={1150} w={200} dark /><Actor who="brian" x={540} y={1100} w={230} dark /></L>
        <Frame fog="200,170,120" dust="#fff" vig={0.95} grain={0.45}><div /></Frame>
      </Stage>)},
    {w: 2.0, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1, x: 30}} c1={{z: 1.15, x: -30}} bg="#1a1208">
        <L par={0.1}><AbsoluteFill style={grad('#2e2216', '#0a0705')} /><Glow x={540} y={1250} r={600} color="rgba(255,220,160,.55)" /></L>
        <L par={0.5}><Actor who="harry" x={400} y={470} w={800} look={{smile: 0.3, lookX: 0.4}} rimL="#ffd9a0" rimR="#7a4a2a" turn={0.25} /></L>
        <Frame dust="#ffd9b0" vig={0.85}><div /></Frame>
      </Stage>)},
    {w: 2.2, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1.15}} c1={{z: 1}} bg="#0a1018" grade="saturate(.55)">
        <L par={0.1}><AbsoluteFill style={grad('#9fb4c8', '#2a3644')} /></L>
        <L par={0.4}><Actor who="brian" x={540} y={560} w={700} dark rimL="#cfe3ff" rimR="#cfe3ff" /></L>
        <L par={0.7}>{[...Array(7)].map((_, i) => <div key={i} style={{position: 'absolute', left: 60 + i * 150, top: 0, width: 26, height: 1500, background: '#07090c'}} />)}<div style={{position: 'absolute', left: 0, top: 380, width: W, height: 26, background: '#07090c'}} /><div style={{position: 'absolute', left: 0, top: 1020, width: W, height: 26, background: '#07090c'}} /></L>
        <Frame fog="200,220,240" vig={0.9}><div /></Frame>
      </Stage>)},
  ],
  // 12 — "kill Debra together"
  [
    {w: 3.0, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1, y: 20}} c1={{z: 1.2, y: -20}} bg="#0a0508" shake={0.7}>
        <L par={0.1}><AbsoluteFill style={grad('#1a0508', '#050204')} /></L>
        <L par={0.6}><Actor who="brian" x={540} y={20} w={1250} look={{smile: 0.95, brow: -0.2, lookX: 0, lookY: 0.05}} rimL="#ff2a3a" rimR="#ff2a3a" shadow={0.25} /></L>
        <Frame fog="220,20,40" dust="#fff" vig={0.95}><div /></Frame>
      </Stage>)},
    {w: 3.5, intro: 'flash', render: ({t, d}) => {const out = interpolate(t, [d * 0.5, d * 0.78], [0, 1], clamp); return (
      <Stage t={t} dur={d} c0={{z: 1.05}} c1={{z: 1}} bg="#07060a" shake={1.5}>
        <L par={0.1}><AbsoluteFill style={grad('#0e0a14', '#030204')} /></L>
        <L par={0.35} op={1 - out * 0.2}><Actor who="brian" x={760 + out * 700} y={430} w={760} dark flip rimL="#ff2a3a" /></L>
        <L par={0.7}><Actor who="dexter" x={380} y={480} w={900} look={{smile: -0.7, brow: -0.4, lookX: 0.2}} turn={Math.sin(t / 3.2) * 0.5 * (1 - out)} rimL="#2a6bff" rimR="#ff2a3a" shadow={0.3} /></L>
        <Frame fog="120,40,80" dust="#fff" vig={0.9}><div /></Frame>
      </Stage>);}},
  ],
  // 13 — the trap
  [
    {w: 3.0, render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.25}} bg="#03050a" shake={0.7}>
        <L par={0.1}><AbsoluteFill style={grad('#050812', '#020307')} /></L>
        <L par={0.3}><div style={{position: 'absolute', left: 90, top: 300, width: 330, height: 720, background: 'rgba(80,130,255,.18)', border: '8px solid #0a0e18'}} /><Beam x={250} w={300} color="120,160,255" op={0.25} skew={-8} /></L>
        <L par={0.6}><Actor who="brian" x={interpolate(t, [0, d], [900, 700])} y={560} w={720} dark flip rimL="#2a6bff" /><Eyes x={interpolate(t, [0, d], [900, 700])} y={560} w={720} op={0.6} /></L>
        <Frame fog="60,100,220" dust="#8fb0ff" vig={0.95} grain={0.4}><div /></Frame>
      </Stage>)},
    {w: 3.0, intro: 'flash', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1.1}} c1={{z: 1}} bg="#050206" shake={2.2}>
        <L par={0.1}><AbsoluteFill style={grad('#12040a', '#030102')} /></L>
        <L par={0.5}><Actor who="dexter" x={300} y={500} w={860} look={{smile: -0.9, brow: -0.6, lookX: 0.5}} turn={0.6} shadow={0.5} rimL="#ff2a3a" rimR="#2a6bff" />
          <Actor who="brian" x={800} y={560} w={760} flip dark rimL="#ff2a3a" /></L>
        <Glow x={540} y={760} r={500} color="rgba(220,20,40,.45)" pulse={0.12} />
        <Frame fog="200,20,40" dust="#fff" vig={0.95}><div /></Frame>
      </Stage>)},
    {w: 3.0, intro: 'dip', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1.1}} c1={{z: 1}} bg="#04050a">
        <L par={0.1}><AbsoluteFill style={grad('#0a0e18', '#030407')} /><Glow x={900} y={300} r={420} color="rgba(255,190,110,.5)" /></L>
        <L par={0.5}><Actor who="doakes" x={540} y={380} w={900} shadow={0.55} look={{smile: -0.9, brow: -0.7, lookX: -0.3}} rimL="#ffb050" rimR="#2a6bff" /></L>
        <L par={0.9}><div style={{position: 'absolute', left: -20, top: -20, width: W + 40, height: 280, background: '#05060a'}} /><div style={{position: 'absolute', left: -20, top: 1480, width: W + 40, height: 480, background: '#05060a', borderRadius: '60px 60px 0 0'}} /><div style={{position: 'absolute', left: -20, top: 0, width: 90, height: H, background: '#05060a'}} /><div style={{position: 'absolute', left: W - 70, top: 0, width: 90, height: H, background: '#05060a'}} /></L>
        <Frame fog="60,90,170" vig={0.9}><div /></Frame>
      </Stage>)},
  ],
  // 14 — question + outro
  [
    {w: 2.7, intro: 'flash', render: ({t, d}) => (
      <Stage t={t} dur={d} c0={{z: 1.05}} c1={{z: 1}} bg="#05060a">
        <L par={0.1}><AbsoluteFill style={{background: 'linear-gradient(90deg, #5a0a14 0%, #0a0a12 50%, #0a2a6a 100%)'}} /></L>
        <L par={0.6}><Actor who="dexter" x={540} y={400} w={880} look={{smile: 0.2, lookX: 0, brow: 0.2}} rimL="#ff2a3a" rimR="#2a6bff" /></L>
        <Frame fog="150,30,90" dust="#fff" vig={0.85}><div /></Frame>
      </Stage>)},
    {w: 6.8, render: ({t, d, vt}) => {
      const a = interpolate(t, [vt(7), vt(7) + 8], [0, 1], clamp), b = interpolate(t, [vt(15), vt(15) + 8], [0, 1], clamp);
      const pop = (k: number) => 1 + (1 - Math.min(1, k * 1)) * 0.0 + Math.sin(Math.min(1, k) * Math.PI) * 0.12;
      return (<Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.06}} bg="#05060a">
        <L par={0.1}><AbsoluteFill style={{background: 'linear-gradient(90deg, #5a0a14 0%, #0a0a12 50%, #0a2a6a 100%)'}} /><Glow x={270} y={900} r={520} color="rgba(255,40,60,.55)" op={a} pulse={0.1} /><Glow x={810} y={900} r={520} color="rgba(40,110,255,.55)" op={b} pulse={0.1} /></L>
        <L par={0.5} op={0.4 + a * 0.6}><Actor who="brian" x={270} y={330} w={640} dark flip rimL="#ff2a3a" rimR="#ff2a3a" /></L>
        <L par={0.5} op={0.4 + b * 0.6}><Actor who="debra" x={810} y={330} w={640} look={{smile: 0.2, brow: 0.4}} rimL="#2a6bff" rimR="#2a6bff" /></L>
        <div style={{position: 'absolute', left: 20, top: 1190, width: 520, textAlign: 'center', opacity: a, transform: `scale(${pop(a)})`, color: '#ff3a4a', font: '900 190px Inter', lineHeight: 1}}>А<div style={{color: '#fff', font: '900 72px Inter', marginTop: 10, textShadow: '0 4px 20px #000'}}>СПАСТИ<br />БРАТА</div></div>
        <div style={{position: 'absolute', left: 540, top: 1190, width: 520, textAlign: 'center', opacity: b, transform: `scale(${pop(b)})`, color: '#4a8aff', font: '900 190px Inter', lineHeight: 1}}>Б<div style={{color: '#fff', font: '900 72px Inter', marginTop: 10, textShadow: '0 4px 20px #000'}}>ЗАЩИТИТЬ<br />ДЕБРУ</div></div>
        <Frame dust="#fff" vig={0.8}><div /></Frame>
      </Stage>);}},
    {w: 3.4, render: ({t, d}) => {
      const k = interpolate(t, [0, 8], [0.35, 1], clamp), out = interpolate(t, [d - 14, d - 1], [0, 1], clamp);
      const g = Math.floor(t / 3) % 11 === 0 ? 8 : 0;
      return (<Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.1}} bg="#000">
        <L par={0.1}><AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #260509, #000 70%)'}} /></L>
        <div style={{position: 'absolute', left: 0, top: 800, width: W, textAlign: 'center', opacity: k, transform: `scale(${0.92 + k * 0.08})`}}>
          <div style={{position: 'absolute', width: W, left: g, color: '#e01426', font: '900 104px Inter', letterSpacing: 6, mixBlendMode: 'screen'}}>ПРОДОЛЖЕНИЕ<br />СЛЕДУЕТ…</div>
          <div style={{position: 'relative', width: W, left: -g, color: '#fff', font: '900 104px Inter', letterSpacing: 6, textShadow: '0 0 40px rgba(224,20,38,.7)'}}>ПРОДОЛЖЕНИЕ<br />СЛЕДУЕТ…</div>
        </div>
        <Frame fog="200,20,40" dust="#fff" vig={0.9} grain={0.35}><div /></Frame>
        <AbsoluteFill style={{background: '#000', opacity: out}} />
      </Stage>);}},
  ],
];

// word index at which each shot (after the first) starts; 'end' = outro, last 3.0 s
export const CUTS: (number | 'end')[][] = [[4], [13], [6], [8], [12], [8], [6], [6], [8], [9], [13, 17, 21], [8], [9, 17], [7, 'end']];
