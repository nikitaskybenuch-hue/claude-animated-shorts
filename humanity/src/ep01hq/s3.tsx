import React from 'react';
import {Layer, GY, W, lerp, clamp, rngOf, sp} from '../theme';
import {Ridge, Ground, Glow, Lamp, Building, genCity, Stars, Constellation} from '../World';
import {Person, OUTFITS} from '../Person2';
import {M, EV, useT, Cam, NightSky, Fog, Motes, Rays, MFAR, MMID, MNEAR, e3, ei3, eio, pr} from './kit';

type SP = {from: number};
const Smoke: React.FC<{x: number; y: number; t: number; seed?: number; n?: number; size?: number; col?: string; dx?: number}> = ({x, y, t, seed = 1, n = 12, size = 1, col = '#1d3068', dx = 90}) => (
  <g>{Array.from({length: n}).map((_, i) => { const u = (t * 0.35 + i / n + seed * 0.13) % 1;
    return <circle key={i} cx={x + u * dx + Math.sin(u * 6 + i) * 14} cy={y - u * 280} r={(16 + u * 62) * size} fill={col} opacity={(1 - u) * 0.8} />; })}</g>
);

// ================= 1882: THE SWITCH =================
const LF = genCity(121, -300, 1500, {minH: 140, maxH: 300, minW: 60, maxW: 100, color: '#0b1c4c', roofs: ['flat', 'slant', 'gable'], dens: 0.62, chim: 0.35});
const LM = genCity(131, -300, 1500, {minH: 180, maxH: 330, minW: 90, maxW: 140, color: '#0e2258', roofs: ['flat', 'slant', 'gable'], dens: 0.66, chim: 0.3}).filter((b) => b.x + b.w < 540 || b.x > 880);
const LAMPS = [90, 250, 410, 960, 1120, 1280];
export const Lights: React.FC<SP> = ({from}) => {
  const t = useT(from); const lt = t - M.lights; const sw = EV.switch; const swl = sw - M.lights;
  const keys = [{t: -1, x: -120, y: 30, z: 1.12}, {t: 2.6, x: 10, y: 30, z: 1.3}, {t: swl - 0.1, x: 60, y: 40, z: 1.36}, {t: swl + 3.0, x: 40, y: -20, z: 1.0}];
  const L = (b: any) => 0.28 + 0.72 * sp(t, sw + 0.1 + Math.abs(b.x + b.w / 2 - 700) / 1000 * 1.5, sw + 1.0 + Math.abs(b.x + b.w / 2 - 700) / 1000 * 1.5);
  const pull = e3(pr(t, sw - 0.16, sw + 0.22)); const flash = t > sw ? 0.85 * Math.exp(-(t - sw) * 6.5) : 0;
  const after = t - sw; const front = Math.max(0, after) * 1100;
  const lampx = -60 + (clamp((t - (M.lights - 1)) / 4.6)) * 530; const lamplighterWalking = lampx < 468 && t < sw;
  const gasT = (x: number) => M.lights - 1 + (x + 60) / (530 / 4.6);
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}><NightSky t={t} hg={0.12 + 0.7 * sp(t, sw, sw + 2.6)} seed={51} stars={220} angle={lt * 0.5} /></Layer>
      <Layer par={0.3}>
        {LF.map((b, i) => <Building key={i} b={b} t={t} lit={L(b)} y={1302} />)}
        {LF.filter((b) => b.chim).map((b, i) => <Smoke key={i} x={b.x + b.w * 0.62 + 13} y={1302 - b.h - 160} t={t} seed={i} size={0.8} col="#16275a" />)}
      </Layer>
      <Layer par={0.55}>
        {LM.map((b, i) => <Building key={i} b={b} t={t} lit={L(b)} y={1338} />)}
        {LM.filter((b) => b.chim).map((b, i) => <Smoke key={i} x={b.x + b.w * 0.62 + 13} y={1338 - b.h - 168} t={t} seed={i + 4} size={1.05} col="#18295f" dx={120} />)}
        <Fog t={t} y={1340} op={0.3} seed={3} />
      </Layer>
      <Layer par={0.85}>
        {/* the power station */}
        <rect x={560} y={935} width={280} height={410} fill="#14296b" /><rect x={560} y={935} width={280} height={16} fill="#0c1c52" /><path d="M 548 940 L 700 862 L 852 940 Z" fill="#0c1a4a" />
        <rect x={790} y={650} width={46} height={290} fill="#10245e" /><rect x={784} y={640} width={58} height={16} fill="#0a1a4a" />
        <Smoke x={813} y={640} t={t} seed={9} size={1.3} col="#1a2c66" dx={150} />
        <clipPath id="sw"><path d="M 610 1285 L 610 1190 A 90 70 0 0 1 790 1190 L 790 1285 Z" /></clipPath>
        <path d="M 610 1285 L 610 1190 A 90 70 0 0 1 790 1190 L 790 1285 Z" fill={t > sw ? '#fff0c4' : '#c98a2a'} />
        <Glow x={700} y={1215} r={160 + 260 * pull} o={0.35 + 0.6 * pull} k="glowW" />
        <g clipPath="url(#sw)"><rect x={610} y={1120} width={180} height={170} fill={t > sw ? '#ffe3a0' : '#a8701e'} opacity={0.9} />
          <rect x={625} y={1165} width={150} height={80} rx={6} fill="#2a1a10" opacity={0.85} />{[648, 700, 752].map((x, i) => <circle key={i} cx={x} cy={1190} r={13} fill={t > sw ? '#fff6d8' : '#6a4a22'} />)}
          <g transform={`rotate(${lerp(-34, 30, pull)} 668 1245)`}><rect x={662} y={1160} width={11} height={88} rx={5} fill="#1a1008" /><circle cx={668} cy={1158} r={11} fill="#c9a24a" /></g>
          <rect x={652} y={1240} width={44} height={14} fill="#2a1a10" />
          <Person x={738} y={1288} s={0.7} dir={-1} pose="stand" t={t} alive body="#6a4a3a" outfit="coat" hairStyle="cap" look={-0.7} mouth={t > sw ? 'smile' : 'flat'} armsOv={[[2.0 - 0.9 * pull, 0.4], [0.3, 0.3]]} leanOv={0.1} />
        </g>
        <path d="M 610 1285 L 610 1190 A 90 70 0 0 1 790 1190 L 790 1285 Z" fill="none" stroke="#0a1740" strokeWidth={9} />
      </Layer>
      <Layer par={1}>
        <Ground />
        {/* cable of light racing outward from the station */}
        {after > 0 && <g><line x1={700 - Math.min(front, 900)} y1={1352} x2={700 + Math.min(front, 900)} y2={1352} stroke="#fff1c4" strokeWidth={6} opacity={Math.max(0, 1 - after / 3)} />
          <Glow x={700 - Math.min(front, 900)} y={1352} r={80} k="glowW" o={Math.max(0, 1 - after / 2.2)} /><Glow x={700 + Math.min(front, 900)} y={1352} r={80} k="glowW" o={Math.max(0, 1 - after / 2.2)} />
          <circle cx={700} cy={1220} r={40 + after * 950} fill="none" stroke="#fff1c4" strokeWidth={8} opacity={Math.max(0, 0.8 - after * 1.1)} /></g>}
        {LAMPS.map((x, i) => {
          const ts = sw + 0.25 + Math.abs(x - 700) / 1100; const e = sp(t, ts, ts + 0.22); const flare = 1 + 0.7 * Math.exp(-Math.max(0, t - ts) * 5) * (t > ts ? 1 : 0);
          const gasOn = x < 470 ? sp(t, gasT(x), gasT(x) + 0.25) : 0.7;
          return <g key={i}><Lamp x={x} y={1388} h={215} t={t} kind="gas" flick on={gasOn * (1 - e)} />{e > 0 && <Lamp x={x} y={1388} h={215} t={t} kind="electric" on={e * flare} />}</g>;
        })}
        {/* lamplighter */}
        {t < sw - 0.1 && <line x1={lampx + 14} y1={1440 - 118} x2={lampx + 88} y2={1440 - 262} stroke="#2a1a10" strokeWidth={5} />}
        {t >= sw - 0.1 && <line x1={470 + 14} y1={1440 - 118} x2={470 + 14 - 18 * Math.max(0, 1 - (t - sw) * 1.4)} y2={1440 - 118 + (t - sw > 0.6 ? 150 : 150 * Math.min(1, (t - sw) * 1.7))} stroke="#2a1a10" strokeWidth={5} />}
        <Person x={lamplighterWalking ? lampx : 470} y={1440} s={1.2} dir={1} pose={lamplighterWalking ? 'walk' : 'stand'} t={t} speed={4.4} alive light={0} body="#5a4a3a" outfit="coat" hairStyle="cap" skin="#c68a5e"
          headTilt={t > sw + 0.1 ? -0.5 : 0} mouth={t > sw + 0.1 ? (t > sw + 1.0 ? 'smile' : 'o') : 'flat'} look={0.5}
          armsOv={t > sw + 0.3 ? [[0.6, 0.3], [-0.3, 0.2]] : undefined} />
        {[560, 650, 840, 930, 1010].map((x, i) => (
          <Person key={i} x={x} y={1452 + (i % 2) * 26} s={1.05} dir={x > 760 ? -1 : 1} pose={t > sw + 0.9 + i * 0.12 && i % 2 ? 'cheer' : 'stand'} t={t} phase={i * 1.3} alive light={0}
            body={OUTFITS[(i + 1) % 8].body} skin={OUTFITS[(i + 1) % 8].skin} outfit={i % 2 ? 'dress' : 'coat'} hairStyle={['bun', 'tophat', 'long', 'short', 'hat'][i] as any}
            headTilt={t > sw + 0.2 + i * 0.1 ? -0.4 : 0} mouth={t > sw + 0.3 ? (t > sw + 1.3 ? 'smile' : 'o') : 'flat'} look={t > sw ? -0.6 : 0.4} />
        ))}
        <Motes t={t} n={16} seed={21} y0={900} y1={1450} rise={9} op={0.5 + 0.5 * sp(t, sw, sw + 2)} />
      </Layer>
      <rect x={-300} y={-1000} width={1700} height={4000} fill="#fff3d0" opacity={flash} />
    </Cam>
  );
};

// ================= 8 BILLION + FROM SPACE =================
const E = {cx: 540, cy: 2520, r: 1560};
const CL = (() => { const r = rngOf(404); const a: any[] = []; let guard = 0;
  while (a.length < 44 && guard++ < 2000) { const x = -260 + r() * 1600, y = 1010 + r() * 1100; if (Math.hypot(x - E.cx, y - E.cy) > E.r - 40) continue;
    const m = 16 + Math.floor(r() * 44), sg = 12 + r() * 38; const dots = Array.from({length: m}).map(() => { const u = r(), v = r(); const g = Math.sqrt(-2 * Math.log(u + 1e-6)) * Math.cos(6.283 * v); const g2 = Math.sqrt(-2 * Math.log(u + 1e-6)) * Math.sin(6.283 * v);
      return {dx: g * sg, dy: g2 * sg * 0.7, r: 0.8 + r() * 1.9, p: r() * 9}; });
    a.push({x, y, dots}); }
  return a; })();
const LINKS = (() => { const c = [...CL].sort((p, q) => p.x - q.x).filter((_, i) => i % 3 === 0).slice(0, 15); const ed: [number, number][] = [];
  for (let i = 0; i < c.length - 1; i++) { ed.push([i, i + 1]); if (i + 2 < c.length && i % 2 === 0) ed.push([i, i + 2]); } return {c, ed}; })();
const STARC: [number, number][] = [[200, 250], [330, 170], [470, 220], [610, 130], [760, 200], [880, 120], [560, 320]];
const STARE: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6]];
const CROWD = [
  {x: 130, o: 0, d: 1, a: 0.0}, {x: 360, o: 1, d: -1, a: 0.0}, {x: 600, o: 2, d: 1, a: 0.0}, {x: 840, o: 3, d: -1, a: 0.0},
  {x: -80, o: 4, d: 1, a: 1.35}, {x: 1160, o: 5, d: -1, a: 1.55}, {x: 240, o: 6, d: 1, a: 1.8}, {x: 980, o: 7, d: -1, a: 2.1}, {x: 480, o: 0, d: -1, a: 2.4},
];
export const Climax: React.FC<SP> = ({from}) => {
  const t = useT(from); const lt = t - M.climax;
  const tl = EV.fromSpace - M.climax - 0.15; const lift = eio(pr(lt, tl, tl + 1.9)); const LIFT = 1850;
  const keys = [{t: -1, x: 0, y: 150, z: 1.0}, {t: 3.8, x: 0, y: 50, z: 1.1}];
  const cst = EV.constellations - M.climax; const link = sp(lt, cst - 0.4, cst + 1.8);
  const A = (f: number, c: React.ReactNode) => <g transform={`translate(0 ${lift * LIFT * f})`}>{c}</g>;
  const B = (f: number, c: React.ReactNode) => <g transform={`translate(0 ${(lift - 1) * LIFT * f + (lift >= 1 ? -(lt - tl - 1.9) * 3 : 0)})`}>{c}</g>;
  return (
    <Cam keys={keys} t={t}>
      {lift < 1 && (<g>
        <Layer par={0.1}>{A(0.25, <NightSky t={t} hg={0.55} seed={61} stars={200} moon={{x: 160, y: 330, r: 48}} />)}</Layer>
        <Layer par={0.3}>{A(0.5, <g>{MFAR.map((b, i) => <Building key={i} b={b} t={t} y={1340} />)}</g>)}</Layer>
        <Layer par={0.55}>{A(0.75, <g>{MMID.map((b, i) => <Building key={i} b={b} t={t} y={1370} />)}<Fog t={t} y={1370} op={0.3} seed={8} /></g>)}</Layer>
        <Layer par={0.85}>{A(0.95, <g>{MNEAR.map((b, i) => <Building key={i} b={b as any} t={t} y={1420} />)}</g>)}</Layer>
        <Layer par={1}>{A(1.15, <g>
          <rect x={-400} y={1400} width={W + 800} height={900} fill="#050b24" /><rect x={-400} y={1470} width={W + 800} height={300} fill="#070e2c" />
          {[60, 340, 620, 900].map((x, i) => <Lamp key={i} x={x} y={1500} h={330} t={t} kind="electric" />)}
          {[0, 1, 2, 3, 4, 5].map((i) => { const x = ((120 + i * 190 + lt * (i % 2 ? -92 : 80) + 4000) % 1600) - 260; const y = 1500 + (i % 3) * 52;
            return <g key={i} transform={`translate(${x} ${y})`}><rect x={-46} y={-20} width={92} height={22} rx={10} fill="#0a1640" /><rect x={-26} y={-32} width={52} height={16} rx={7} fill="#0a1640" /><ellipse cx={(i % 2 ? -1 : 1) * 46} cy={-8} rx={86} ry={14} fill="url(#glow)" opacity={0.85} /></g>; })}
          {CROWD.map((c, i) => { const k = lt < c.a ? 0 : 1; if (!k) return null; const x = ((c.x + (lt - c.a) * (c.d > 0 ? 46 : -46) + 3000) % 1500) - 200;
            return <Person key={i} x={x} y={1452 + (i % 3) * 20} s={1.12 + (i % 3) * 0.06} dir={c.d as 1 | -1} pose={i === 3 ? 'phone' : 'walk'} t={t} phase={i * 1.9} speed={5.2} alive light={0} body={OUTFITS[c.o].body} skin={OUTFITS[(c.o + 3) % 8].skin} hair={OUTFITS[c.o].hair}
              outfit={i % 3 === 0 ? 'dress' : 'modern'} hairStyle={['short', 'long', 'bun', 'cap'][i % 4] as any} />; })}
        </g>)}</Layer>
      </g>)}
      {lift > 0 && (<g>
        <Layer par={0.1}>{B(0.3, <g><rect x={-400} y={-1400} width={W + 800} height={3200} fill="#02050f" /><Stars t={t} n={520} seed={73} y0={-800} y1={1300} band />
          <Constellation pts={STARC} edges={STARE} p={sp(lt, cst - 0.2, cst + 1.4)} t={t} />
          <g transform={`translate(${((lt * 46) % 1500) - 200} ${420 + Math.sin(lt * 0.4) * 14})`}><rect x={-4} y={-2} width={8} height={4} fill="#ffe6a3" /><rect x={-16} y={-2} width={10} height={4} fill="#6fa0ff" /><rect x={6} y={-2} width={10} height={4} fill="#6fa0ff" /><circle r={3} cy={0} fill="#fff" opacity={0.5 + 0.5 * Math.sin(lt * 6)} /></g></g>)}</Layer>
        <Layer par={1}>{B(1.0, <g>
          <circle cx={E.cx} cy={E.cy} r={E.r + 26} fill="none" stroke="#6fa0ff" strokeWidth={46} opacity={0.12} />
          <circle cx={E.cx} cy={E.cy} r={E.r} fill="url(#earthG)" /><circle cx={E.cx} cy={E.cy} r={E.r} fill="none" stroke="url(#rimG)" strokeWidth={13} opacity={0.9} />
          <clipPath id="earthClip"><circle cx={E.cx} cy={E.cy} r={E.r - 6} /></clipPath>
          <g clipPath="url(#earthClip)" transform={`translate(${Math.sin(lt * 0.18) * 26} 0)`}>
            {CL.map((c, i) => <g key={i}><Glow x={c.x} y={c.y} r={80 + c.dots.length * 1.4} o={0.4} />{c.dots.map((d: any, j: number) => <circle key={j} cx={c.x + d.dx} cy={c.y + d.dy} r={d.r * 1.4} fill="#ffd98a" opacity={0.65 + 0.35 * Math.sin(t * 1.8 + d.p) ** 2} />)}</g>)}
            {LINKS.ed.map(([a, b], i) => { const k = clamp(link * LINKS.ed.length - i); const p = LINKS.c[a], q = LINKS.c[b];
              return <line key={i} x1={p.x} y1={p.y} x2={p.x + (q.x - p.x) * k} y2={p.y + (q.y - p.y) * k} stroke="#fff1c4" strokeWidth={3.4} opacity={0.9} />; })}
            {LINKS.c.map((c, i) => <Glow key={i} x={c.x} y={c.y} r={42 * clamp(link * 3 - i * 0.15)} k="glowW" o={0.9} />)}
          </g>
        </g>)}</Layer>
      </g>)}
      {lift > 0.03 && lift < 0.97 && (
        <g opacity={Math.sin(lift * Math.PI) * 0.55}>{Array.from({length: 34}).map((_, i) => { const r = rngOf(i * 13 + 7); const x = r() * 1080, len = 120 + r() * 320, y = ((r() * 2600 + lift * (900 + r() * 900)) % 2600) - 300;
          return <line key={i} x1={x} y1={y} x2={x} y2={y + len} stroke="#ffe6a3" strokeWidth={1.5 + r() * 2.5} strokeLinecap="round" opacity={0.3 + r() * 0.6} />; })}</g>)}
    </Cam>
  );
};

// ================= FULL CIRCLE =================
const FF = genCity(501, -300, 1500, {minH: 60, maxH: 230, minW: 50, maxW: 90, color: '#0a1a48', roofs: ['flat', 'ant', 'slant'], dens: 0.8, gap: 3});
const FM = genCity(502, -300, 1500, {minH: 90, maxH: 320, minW: 70, maxW: 120, color: '#0d2054', roofs: ['flat', 'step', 'slant'], dens: 0.82, gap: 4});
export const Final: React.FC<SP> = ({from}) => {
  const t = useT(from); const lt = t - M.final;
  const keys = [{t: -1, x: -10, y: 70, z: 1.34}, {t: 6, x: 0, y: -50, z: 1.0}];
  const q = EV.questions - M.final; const surge = sp(lt, EV.lights - M.final, EV.lights - M.final + 1.4);
  const gIn = e3(pr(lt, 0.1, 1.6)); const gOut = 1 - e3(pr(lt, EV.changed - M.final - 0.2, EV.changedEnd - M.final + 0.6));
  const point = lt > q - 0.1; const cst = sp(lt, q, q + 2.2);
  const mt = EV.changed - M.final;
  const cx0 = 520;
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}>
        <NightSky t={t} hg={0.35 + 0.3 * surge} seed={81} stars={520} />
        <Constellation pts={[[250, 330], [400, 250], [560, 300], [730, 220], [860, 300], [640, 440], [450, 460]]} edges={[[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6]]} p={cst} t={t} />
        {lt > mt && lt < mt + 1.1 && (() => { const u = (lt - mt) / 1.1; const x0 = 150 + u * 520, y0 = 80 + u * 250; return <g opacity={Math.sin(u * Math.PI)}><line x1={x0 - 130} y1={y0 - 55} x2={x0} y2={y0} stroke="#fff1c4" strokeWidth={4} strokeLinecap="round" opacity={0.7} /><Glow x={x0} y={y0} r={36} k="glowW" /><circle cx={x0} cy={y0} r={4} fill="#fff" /></g>; })()}
      </Layer>
      <Layer par={0.3}>{FF.map((b, i) => <Building key={i} b={b} t={t} lit={0.75 + 0.25 * surge} y={1252} />)}</Layer>
      <Layer par={0.55}>{FM.map((b, i) => <Building key={i} b={b} t={t} lit={0.8 + 0.2 * surge} y={1338} />)}<Fog t={t} y={1340} op={0.35} seed={9} /></Layer>
      <Layer par={1}>
        <rect x={-400} y={1330} width={W + 800} height={1200} fill="#050c28" />
        <ellipse cx={540} cy={1345} rx={900 + 120 * surge} ry={100} fill="url(#glow)" opacity={0.55 + 0.3 * surge} />
        <rect x={-400} y={1418} width={W + 800} height={1200} fill="#0d1d54" /><rect x={-400} y={1418} width={W + 800} height={8} fill="#2a4aa0" opacity={0.7} />
        <rect x={-400} y={1384} width={W + 800} height={36} fill="#0a1744" />
        {Array.from({length: 24}).map((_, i) => <rect key={i} x={-380 + i * 70} y={1292} width={5} height={94} fill="#091540" />)}
        <rect x={-400} y={1292} width={W + 800} height={6} fill="#091540" /><rect x={-400} y={1332} width={W + 800} height={5} fill="#091540" />
        <Lamp x={110} y={1418} h={230} t={t} kind="electric" />
        {/* the ancient child appears beside the modern family: same sky, same questions */}
        <g opacity={0.85 * gIn * gOut}>
          <Glow x={cx0 + 250} y={1290} r={270} o={0.7} />
          <Person x={cx0 + 250} y={1432} s={0.98} dir={1} pose="stand" back t={t} alive light={1} body="#8a5a3c" outfit="fur" hairStyle="short" skin="#c68a5e" headTilt={-0.38}
            armsOv={point ? [[2.45 + 0.05 * Math.sin(t * 2), 0.05], [0.15, 0.2]] : undefined} />
        </g>
        <Person x={cx0 - 40} y={1436} s={1.34} dir={1} pose="stand" back t={t} alive light={1} body="#c9a24a" outfit="coat" hairStyle="short" skin="#e0a97c" headTilt={-0.3} leanOv={-0.02}
          armsOv={[[0.55, 0.35], [0.12, 0.2]]} />
        <Person x={cx0 + 100} y={1434} s={0.98} dir={1} pose="stand" back t={t} alive light={1} body="#3f5aa8" outfit="modern" hairStyle="bun" skin="#d7a177" headTilt={-0.38}
          armsOv={point ? [[2.45 + 0.05 * Math.sin(t * 2), 0.05], [0.15, 0.2]] : undefined} />
        {/* ghost dissolves into rising light */}
        <Motes t={t} n={26} seed={31} y0={600} y1={1420} rise={34} op={sp(lt, mt - 0.2, mt + 0.8) * (1 - sp(lt, mt + 2.6, mt + 4.2))} x0={cx0 + 150} x1={cx0 + 350} />
        <Motes t={t} n={18} seed={37} y0={900} y1={1500} rise={12} op={0.6} />
      </Layer>
      <Layer par={1.3}><Motes t={t} n={8} seed={41} big y0={800} y1={1900} rise={8} /></Layer>
    </Cam>
  );
};
