import React from 'react';
import {Layer, GY, W, lerp, clamp, rngOf, sp} from '../theme';
import {Ridge, Ground, Glow, Lamp, Building, genCity, Fire} from '../World';
import {Person, OUTFITS} from '../Person2';
import {M, EV, useT, Cam, NightSky, Fog, Motes, Rays, Grass, e3, ei3, eio, pr} from './kit';

type SP = {from: number};
const CF = genCity(61, -300, 1500, {minH: 120, maxH: 300, minW: 60, maxW: 100, color: '#0b1c4c', roofs: ['dome', 'crenel', 'flat', 'tower'], dens: 0.55});
const CM = genCity(88, -300, 1500, {minH: 150, maxH: 290, minW: 80, maxW: 130, color: '#0e2258', roofs: ['flat', 'crenel', 'slant', 'dome'], dens: 0.62});
const Palm: React.FC<{x: number; y: number; s: number; t: number; flip?: boolean}> = ({x, y, s, t, flip}) => {
  const sw = Math.sin(t * 1.1 + x) * 0.05;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M -10 0 Q 18 -260 6 -520 L 22 -520 Q 36 -260 12 0 Z" fill="#030a20" />
      {[-70, -35, 0, 35, 70, 110, -110].map((a, i) => <path key={i} d="M 0 0 Q 90 -40 190 40 Q 90 0 0 14 Z" fill="#030a20" transform={`translate(14 -520) rotate(${a - 90 + (i % 2 ? 1 : -1) * sw * 57}) `} />)}
    </g>
  );
};

// ================= FIRST CITIES + WRITING =================
export const City: React.FC<SP> = ({from}) => {
  const t = useT(from); const lt = t - M.city; const r0 = EV.cityRise; const wr = EV.writing;
  const keys = [{t: -1, x: 80, y: 10, z: 1.0}, {t: 4.3, x: 80, y: 10, z: 1.05}, {t: 5.4, x: -130, y: 60, z: 1.16}, {t: 7.0, x: -165, y: 75, z: 1.3}];
  const wp = sp(t, wr, wr + 2.2); const nMarks = Math.floor(wp * 24);
  const rise = (b: any, i: number, lay: number) => { const sx = (b.x + 300) / 1800; return e3(pr(t, r0 + sx * 1.6 + lay * 0.35 + (i % 3) * 0.08, r0 + sx * 1.6 + lay * 0.35 + (i % 3) * 0.08 + 1.2)); };
  const lay = (items: any[], y: number, L: number) => items.map((b, i) => { const k = rise(b, i, L); if (k <= 0.01) return null;
    return <g key={i} transform={`translate(0 ${y}) scale(1 ${k}) translate(0 ${-y})`}><Building b={b} t={t} lit={pr(k, 0.7, 1)} y={y} /></g>; });
  const zk = e3(pr(t, r0 + 0.9, r0 + 2.6));
  const tab = {x: 400, y: 1452, w: 210, h: 122};
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}><NightSky t={t} moon={{x: 880, y: 330, r: 52}} hg={0.2 + 0.2 * zk} seed={23} angle={lt * 0.8} /></Layer>
      <Layer par={0.3}>{lay(CF, 1295, 0)}</Layer>
      <Layer par={0.55}>
        {/* ziggurat */}
        <g transform={`translate(0 1335) scale(1 ${zk}) translate(0 -1335)`}>
          <rect x={560} y={1255} width={400} height={80} fill="#122766" /><rect x={625} y={1180} width={270} height={78} fill="#16306f" /><rect x={690} y={1110} width={140} height={72} fill="#1a3878" />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={745 + i * 0 + (i - 2) * 14} y={1255} width={9} height={80} fill="#0a1a4a" opacity={0.6} />)}
          <rect x={730} y={1060} width={60} height={52} fill="#1c3c82" />
        </g>
        {zk > 0.6 && <g><Glow x={760} y={1070} r={210} o={0.85 * zk} /><Fire x={760} y={1112} s={0.34 * zk} t={t} glow={0.4} /></g>}
        {lay(CM, 1335, 1)}
        <Fog t={t} y={1340} op={0.3} seed={5} />
      </Layer>
      <Layer par={0.85}>
        <rect x={-400} y={1336} width={W + 900} height={86} fill="url(#riverG)" />
        {Array.from({length: 38}).map((_, i) => <rect key={i} x={20 + i * 30 + Math.sin(t * 1.3 + i) * 6} y={1344 + ((i * 53) % 66)} width={3 + (i % 5) * 3} height={3} rx={1.5} fill="#ffd98a" opacity={(0.22 + 0.35 * Math.sin(t * 2 + i * 1.7) ** 2) * zk} />)}
      </Layer>
      <Layer par={1}>
        <Ground y={1420} />
        {[110, 300, 480, 1010, 1180].map((x, i) => <Lamp key={i} x={x} y={1440} h={150} t={t} kind="torch" flick on={sp(t, r0 + 1.2 + i * 0.2, r0 + 1.8 + i * 0.2)} />)}
        {[0, 1, 2, 3].map((i) => { const x = ((760 + i * 230 + lt * (i % 2 ? -38 : 34) + 3000) % 1500) - 200;
          return <Person key={i} x={x} y={1458 + (i % 2) * 22} s={1.05} dir={i % 2 ? -1 : 1} pose="walk" t={t} phase={i * 1.4} speed={5} alive light={1} body={OUTFITS[(i + 2) % 8].body} skin={OUTFITS[(i + 2) % 8].skin} outfit={i % 2 ? 'robe' : 'tunic'} hairStyle={i % 2 ? 'long' : 'short'} />; })}
        {/* the scribe and the clay tablet */}
        <rect x={tab.x - tab.w / 2} y={tab.y - tab.h / 2} width={tab.w} height={tab.h} rx={16} fill="#2a3f80" stroke="#ffd98a" strokeWidth={2} strokeOpacity={0.5 * wp} transform={`rotate(-4 ${tab.x} ${tab.y})`} />
        <g transform={`rotate(-4 ${tab.x} ${tab.y})`}>
          <Glow x={tab.x} y={tab.y} r={170 * (0.3 + 0.7 * wp)} o={0.55 * wp} k="glowW" />
          {Array.from({length: 24}).map((_, i) => { if (i >= nMarks) return null; const c = i % 8, r = Math.floor(i / 8); const x = tab.x - 80 + c * 22, y = tab.y - 30 + r * 30; const pop = clamp((wp * 24 - i) * 2.2);
            return <g key={i} opacity={pop}><circle cx={x} cy={y} r={11} fill="#ffd27a" opacity={0.25} /><path d={`M ${x - 8} ${y} l 14 -6 l 0 12 z M ${x - 2} ${y - 9} l 0 18`} stroke="#fff1c4" strokeWidth={3.4} fill="#fff1c4" strokeLinejoin="round" /></g>; })}
        </g>
        <Person x={250} y={1462} s={1.5} dir={1} pose="stand" sitK={1} t={t} alive light={1} body="#c7b27a" outfit="robe" hairStyle="long" skin="#c68a5e" hair="#2a2018"
          armsOv={[[1.55 + 0.12 * Math.sin(t * 9), 0.7], [0.9, 0.9]]} headTilt={0.22} look={0.9} mouth="flat" />
        <Motes t={t} n={14} seed={13} y0={1000} y1={1500} rise={12} op={0.7} />
      </Layer>
      <Layer par={1.3}><Palm x={-360} y={1980} s={1.5} t={t} /><Palm x={1020} y={1990} s={1.7} t={t} flip /></Layer>
    </Cam>
  );
};

// ================= THE PRINTING PRESS =================
const PF = genCity(61, -300, 1500, {minH: 130, maxH: 300, minW: 50, maxW: 90, color: '#0b1c4c', roofs: ['gable', 'spire', 'gable', 'tower'], dens: 0.6});
const PM = genCity(88, -300, 1500, {minH: 200, maxH: 300, minW: 90, maxW: 130, color: '#0e2258', roofs: ['gable', 'gable', 'tower'], dens: 0.65});
const PN = genCity(77, -520, 1560, {minH: 250, maxH: 400, minW: 150, maxW: 210, color: '#102462', roofs: ['gable'], dens: 0.72, gap: 8}).filter((b) => b.x + b.w < 360 || b.x > 670);
export const Press: React.FC<SP> = ({from}) => {
  const t = useT(from); const lt = t - M.press;
  const keys = [{t: -1, x: -120, y: 50, z: 1.26}, {t: 2.3, x: -80, y: 25, z: 1.14}, {t: 5.2, x: 240, y: -30, z: 1.0}];
  const hits: number[] = EV.pressHits;
  const amt = hits.reduce((a, h) => a + pr(t, h - 0.28, h) * (1 - pr(t, h, h + 0.42)), 0);
  const nHit = hits.filter((h) => t >= h).length;
  const shake = hits.reduce((a, h) => a + (t >= h ? 9 * Math.exp(-(t - h) * 9) * Math.sin((t - h) * 70) : 0), 0);
  const ang = -0.5 + 1.0 * amt; const plat = 24 * amt;
  const WX = 430, WY = 1075, WW = 170, WH = 180;
  const litFar = (b: any) => 0.14 + 0.86 * sp(t, EV.ideas + 0.4 + Math.abs(b.x + b.w / 2 - 515) / 700 * 1.25, EV.ideas + 1.3 + Math.abs(b.x + b.w / 2 - 515) / 700 * 1.25);
  const pages = Array.from({length: 28}).map((_, i) => {
    const t0 = EV.ideas + i * 0.07; const u = (t - t0) / 2.4; if (u < 0 || u > 1) return null;
    const sx = 515, sy = 1140; const tx = -140 + ((i * 61) % 1320), ty = 130 + ((i * 97) % 560); const cx = (sx + tx) / 2 + Math.sin(i) * 90, cy = Math.min(sy, ty) - 280;
    const x = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * cx + u * u * tx, y = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * cy + u * u * ty;
    return <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(u * 9 + i) * 36}) scale(${0.4 + 0.75 * e3(u * 2.5)})`} opacity={Math.sin(u * Math.PI) ** 0.5}>
      <Glow x={0} y={0} r={74} o={0.55} /><rect x={-18} y={-24} width={36} height={48} rx={3} fill="#fff0c4" />{[-14, -6, 2, 10].map((yy) => <rect key={yy} x={-12} y={yy} width={24} height={2.4} fill="#c79a3a" />)}</g>;
  });
  return (
    <Cam keys={keys} t={t}>
      <g transform={`translate(${shake * 0.5} ${shake * 0.7})`}>
        <Layer par={0.1}><NightSky t={t} moon={{x: 180, y: 300, r: 54}} hg={0.2} seed={41} angle={lt * 0.6} /></Layer>
        <Layer par={0.3}>{PF.map((b, i) => <Building key={i} b={b} t={t} lit={litFar(b)} y={1292} />)}<Building b={{x: 60, w: 110, h: 380, roof: 'spire', seed: 12, color: '#0d2058', dens: 0.3, cols: 2, rows: 4}} t={t} lit={litFar({x: 60, w: 110})} y={1292} /></Layer>
        <Layer par={0.55}>{PM.map((b, i) => <Building key={i} b={b} t={t} lit={litFar(b)} y={1328} />)}<Fog t={t} y={1335} op={0.3} seed={7} /></Layer>
        <Layer par={1}>
          <Ground />
          {PN.map((b, i) => <Building key={i} b={b} t={t} y={GY + 12} />)}
          {/* workshop */}
          <rect x={380} y={985} width={270} height={365} fill="#173070" /><path d="M 358 990 L 515 850 L 672 990 Z" fill="#0c1a4a" /><rect x={376} y={1262} width={278} height={12} fill="#0c1a4a" />
          <Glow x={515} y={1165} r={330} o={0.95} /><Rays x={515} y={1250} w={70} len={230} op={0.45} />
          <clipPath id="pw"><path d={`M ${WX} ${WY + WH} L ${WX} ${WY + 60} A 85 60 0 0 1 ${WX + WW} ${WY + 60} L ${WX + WW} ${WY + WH} Z`} /></clipPath>
          <path d={`M ${WX} ${WY + WH} L ${WX} ${WY + 60} A 85 60 0 0 1 ${WX + WW} ${WY + 60} L ${WX + WW} ${WY + WH} Z`} fill="#ffcf75" />
          <g clipPath="url(#pw)">
            <rect x={WX} y={WY} width={WW} height={WH} fill="#ffa940" opacity={0.5} />
            {Array.from({length: 7}).map((_, i) => <rect key={i} x={WX + 10 + i * 24} y={WY + 28} width={16} height={7} fill="#7a4a1c" opacity={0.7} />)}
            <rect x={480} y={1118} width={10} height={140} fill="#4a321c" /><rect x={556} y={1118} width={10} height={140} fill="#4a321c" /><rect x={474} y={1108} width={98} height={14} fill="#4a321c" />
            <rect x={519} y={1122} width={9} height={50 + plat} fill="#3a2414" />
            <g transform={`rotate(${ang * 57.3} 523 1150)`}><rect x={463} y={1146} width={120} height={9} rx={4} fill="#2a1a10" /><circle cx={463} cy={1150} r={8} fill="#2a1a10" /><circle cx={583} cy={1150} r={8} fill="#2a1a10" /></g>
            <rect x={492} y={1172 + plat} width={62} height={12} fill="#2a1a10" />
            <rect x={486} y={1215} width={76} height={12} fill="#5a3a1c" />{nHit > 0 && <rect x={496} y={1207 - (t - hits[0] > 0 ? Math.min(1, (t - hits[0]) * 4) * 4 : 0)} width={50} height={8} fill="#fff0c4" />}
            <rect x={WX} y={1240} width={WW} height={30} fill="#6a4a2a" />
            <Person x={452} y={1252} s={0.66} dir={1} pose="stand" t={t} alive body="#7a4a3a" outfit="coat" hairStyle="cap" mouth={nHit >= 3 ? 'smile' : 'flat'} look={0.8}
              armsOv={[[1.15 + 0.95 * amt, 0.35], [1.0 + 0.8 * amt, 0.3]]} leanOv={0.12 + 0.12 * amt} />
          </g>
          <path d={`M ${WX} ${WY + WH} L ${WX} ${WY + 60} A 85 60 0 0 1 ${WX + WW} ${WY + 60} L ${WX + WW} ${WY + WH} Z`} fill="none" stroke="#0a1740" strokeWidth={9} />
          {[130, 330, 700, 880, 1060].map((x, i) => <Lamp key={i} x={x} y={GY + 36} h={175} t={t} kind="gas" flick />)}
          {[0, 1, 2].map((i) => { const x = ((50 + i * 460 + lt * (i % 2 ? -36 : 31) + 3000) % 1500) - 200;
            return <Person key={i} x={x} y={GY + 100 + (i % 2) * 34} s={1.12} dir={i % 2 ? -1 : 1} pose="walk" t={t} phase={i * 1.7} speed={5} alive light={1} body={OUTFITS[i + 3].body} skin={OUTFITS[i + 3].skin} outfit={i === 1 ? 'robe' : 'coat'} hairStyle={i % 2 ? 'tophat' : 'hat'} />; })}
          <Motes t={t} n={14} seed={19} y0={900} y1={1450} rise={10} op={0.7} />
        </Layer>
        <Layer par={1}>{pages}</Layer>
      </g>
    </Cam>
  );
};
