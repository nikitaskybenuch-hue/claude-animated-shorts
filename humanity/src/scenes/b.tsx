import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CamCtx, camAt, Layer, FPS, GY, W, sp, prog, clamp, lerp, rngOf} from '../theme';
import {Sky, Ridge, Ground, Glow, Lamp, Building, genCity, Constellation, shade} from '../World';
import {Person, OUTFITS} from '../Person';

const Cam: React.FC<{keys: any[]; t: number; children: React.ReactNode}> = ({keys, t, children}) => (
  <CamCtx.Provider value={camAt(keys, t)}>{children}</CamCtx.Provider>
);

// ---------- scene 4: ancient city ----------
const STAR_PTS: [number, number][] = [[250, 520], [380, 420], [520, 460], [650, 340], [790, 400], [880, 270], [540, 610]];
const STAR_EDGES: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6]];
export const Scene4: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const keys = [{t: 0, x: -210, y: 30, z: 1.12}, {t: 1.9, x: -20, y: 10, z: 1.06}, {t: 4.0, x: 40, y: -420, z: 1.0}];
  const wallTop = 1135;
  const far = genCity(5, -300, 1500, {minH: 120, maxH: 260, minW: 50, maxW: 90, color: '#0b1c4c', roofs: ['dome', 'crenel', 'flat', 'tower'], dens: 0.5});
  const mid = genCity(8, -300, 1500, {minH: 150, maxH: 270, minW: 70, maxW: 120, color: '#0e2258', roofs: ['flat', 'crenel', 'slant', 'dome'], dens: 0.5});
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}>
        <Sky t={t} moon={{x: 880, y: 250, r: 54}} stars={300} seed={23} y0={-600} />
        <Constellation pts={STAR_PTS} edges={STAR_EDGES} p={sp(t, 1.8, 3.5)} t={t} />
      </Layer>
      <Layer par={0.3}><g>{far.map((b, i) => <Building key={i} b={b} t={t} y={1290} />)}</g></Layer>
      <Layer par={0.55}>
        {/* ziggurat + temple */}
        <g>
          <Building b={{x: 640, w: 330, h: 150, roof: 'step', seed: 4, color: '#112660', dens: 0.0}} t={t} y={1300} />
          {Array.from({length: 6}).map((_, i) => <rect key={i} x={90 + i * 46} y={1130} width={20} height={170} fill="#142a6c" />)}
          <path d="M 70 1130 L 190 1060 L 340 1130 Z" fill="#102462" /><rect x={70} y={1126} width={290} height={14} fill="#16306f" />
          <Glow x={715} y={1130} r={170} o={0.8} />
          {[0, 1, 2].map((i) => <rect key={i} x={680 + i * 36} y={1250 - i * 70} width={70} height={10} fill="#ffc95a" opacity={0.8} />)}
        </g>
        <g>{mid.map((b, i) => <Building key={i} b={b} t={t} y={1320} />)}</g>
      </Layer>
      <Layer par={1}>
        <Ground />
        {/* city wall */}
        <rect x={-400} y={wallTop} width={W + 800} height={GY - wallTop + 6} fill="#122a68" />
        {Array.from({length: 22}).map((_, i) => <rect key={i} x={-380 + i * 76} y={wallTop - 30} width={44} height={34} fill="#122a68" />)}
        {Array.from({length: 22}).map((_, i) => <rect key={i} x={-380 + i * 76 + 10} y={wallTop + 60} width={6} height={50} fill="#0a1a4a" opacity={0.7} />)}
        {/* gate */}
        <g><rect x={440} y={wallTop - 90} width={200} height={GY - wallTop + 90} fill="#16306f" /><rect x={430} y={wallTop - 118} width={220} height={34} fill="#16306f" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={438 + i * 62} y={wallTop - 150} width={34} height={36} fill="#16306f" />)}
          <path d={`M 480 ${GY} L 480 ${wallTop + 90} A 60 60 0 0 1 600 ${wallTop + 90} L 600 ${GY} Z`} fill="#ffc95a" opacity={0.92} /><Glow x={540} y={wallTop + 120} r={260} o={0.75} /></g>
        {[330, 740, 1000, 170].map((x, i) => <Lamp key={i} x={x} y={GY} h={190} t={t} kind="torch" flick />)}
        <Person x={300} y={wallTop + 4} s={1.0} dir={1} pose="point" t={t} body="#c7b27a" outfit="robe" hairStyle="long" skin="#c68a5e" light={1} hair="#2a2018" />
        <Person x={230} y={wallTop + 4} s={0.9} dir={1} pose="stand" t={t} phase={2} body="#8a4a5e" outfit="robe" hairStyle="bun" skin="#e8b88c" light={1} />
        {[0, 1, 2, 3, 4].map((i) => {
          const x = ((-200 + i * 330 + t * (i % 2 ? -34 : 40) + 3000) % 1500) - 200;
          return <Person key={i} x={x} y={GY + 40 + (i % 3) * 36} s={1.05 + (i % 3) * 0.1} dir={i % 2 ? -1 : 1} pose="walk" t={t} phase={i * 1.3} speed={5} body={OUTFITS[i + 2].body} skin={OUTFITS[i + 2].skin} outfit={i % 2 ? 'robe' : 'tunic'} hairStyle={i % 2 ? 'long' : 'short'} light={1} />;
        })}
      </Layer>
    </Cam>
  );
};

// ---------- scene 5: ocean ----------
const wave = (t: number, base: number, amp: number, k: number, sp0: number, ph: number, x0 = -200, x1 = W + 200) => {
  let d = `M ${x0} 2200 `;
  for (let x = x0; x <= x1; x += 24) d += `L ${x} ${(base + amp * Math.sin(x * k + t * sp0 + ph) + amp * 0.4 * Math.sin(x * k * 2.3 - t * sp0 * 1.3)).toFixed(1)} `;
  return d + `L ${x1} 2200 Z`;
};
export const Scene5: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const keys = [{t: 0, x: -50, y: 20, z: 1.12}, {t: 2.4, x: 60, y: -10, z: 1.22}];
  const pitch = Math.sin(t * 2.2) * 2.2; const bob = Math.sin(t * 1.9 + 1) * 10;
  const rr = rngOf(9);
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}><Sky t={t} moon={{x: 700, y: 560, r: 88}} stars={300} seed={31} y0={-600} horizonGold={0.3} /></Layer>
      <Layer par={0.3}>
        {/* far shore lights */}
        <rect x={-300} y={1180} width={W + 600} height={30} fill="#0b1a48" />
        {Array.from({length: 26}).map((_, i) => { const x = -100 + rr() * 1300; return <rect key={i} x={x} y={1170 + rr() * 8} width={4} height={5} fill="#ffc95a" opacity={0.8} />; })}
        <rect x={-300} y={1200} width={W + 600} height={1000} fill="#0a1a48" />
        <path d={wave(t, 1215, 5, 0.012, 1.4, 0)} fill="#0b1e56" />
      </Layer>
      <Layer par={0.6}>
        {/* moon path on water */}
        {Array.from({length: 18}).map((_, i) => { const y = 1230 + i * 26; const w = 20 + i * 14 + Math.sin(t * 3 + i) * 8; return <rect key={i} x={700 - w / 2 + Math.sin(t * 2 + i * 1.3) * 12} y={y} width={w} height={4} rx={2} fill="#ffe6a3" opacity={0.7 - i * 0.025} />; })}
        <path d={wave(t, 1280, 9, 0.01, 1.8, 2)} fill="#0c2260" opacity={0.85} />
      </Layer>
      <Layer par={1}>
        <g transform={`translate(430 ${1390 + bob}) rotate(${pitch}) scale(1.3)`}>
          <path d="M -170 0 Q -150 64 -90 76 L 120 76 Q 190 52 214 -14 Z" fill="#0b1238" />
          <path d="M -170 0 L 214 -14" stroke="#ffc95a" strokeWidth={4} opacity={0.9} />
          <rect x={-4} y={-340} width={8} height={346} fill="#0b1238" />
          <path d={`M 12 -320 Q ${150 + Math.sin(t * 2) * 8} -210 12 -66 Z`} fill="#f0d89a" opacity={0.92} />
          <path d={`M -12 -306 Q ${-110 - Math.sin(t * 2) * 8} -210 -12 -84 Z`} fill="#d9c07e" opacity={0.92} />
          <path d="M 4 -340 L 60 -325 L 4 -312 Z" fill="#ffc95a" />
          <Glow x={196} y={-24} r={110} o={0.9} /><circle cx={196} cy={-24} r={7} fill="#fff1c4" />
          <Glow x={-150} y={-12} r={70} o={0.7} />
          <Person x={150} y={-8} s={0.75} dir={1} pose="point" t={t} body="#c9a24a" outfit="coat" hairStyle="hat" light={1} />
          <Person x={20} y={-4} s={0.7} dir={1} pose="walk" t={t} speed={4} phase={1} body="#7a8fd0" outfit="tunic" hairStyle="cap" light={1} />
        </g>
        <path d={wave(t, 1500, 14, 0.008, 2.3, 0.5)} fill="#08153f" />
        <path d={wave(t, 1640, 20, 0.006, 2.8, 4)} fill="#050d2a" />
      </Layer>
    </Cam>
  );
};

// ---------- scene 6: medieval + printing ----------
export const Scene6: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const keys = [{t: 0, x: -260, y: 20, z: 1.04}, {t: 2.5, x: -40, y: 0, z: 1.1}, {t: 4.4, x: 30, y: -150, z: 1.32}];
  const far = genCity(61, -300, 1500, {minH: 130, maxH: 280, minW: 50, maxW: 90, color: '#0b1c4c', roofs: ['gable', 'spire', 'gable', 'tower'], dens: 0.55});
  const near = genCity(77, -420, 1500, {minH: 250, maxH: 400, minW: 150, maxW: 210, color: '#102462', roofs: ['gable'], dens: 0.7, gap: 8});
  const press = 3.2 + 0; const lever = Math.sin(t * 5) * 0.8;
  return (
    <Cam keys={keys} t={t}>
      <Layer par={0.1}><Sky t={t} moon={{x: 200, y: 330, r: 56}} stars={260} seed={41} y0={-600} /></Layer>
      <Layer par={0.3}>
        <g>{far.map((b, i) => <Building key={i} b={b} t={t} y={1280} />)}</g>
        <Building b={{x: 60, w: 110, h: 380, roof: 'spire', seed: 12, color: '#0d2058', dens: 0.18, cols: 2, rows: 4}} t={t} y={1290} />
      </Layer>
      <Layer par={0.6}>
        <g>{genCity(88, -300, 1500, {minH: 200, maxH: 300, minW: 90, maxW: 130, color: '#0e2258', roofs: ['gable', 'gable', 'tower'], dens: 0.6}).map((b, i) => <Building key={i} b={b} t={t} y={1325} />)}</g>
      </Layer>
      {/* flying pages = spreading ideas */}
      <Layer par={0.75}>
        {Array.from({length: 22}).map((_, i) => {
          const u = (t - 0.8 - i * 0.11) / 2.8; if (u < 0 || u > 1) return null;
          const tx = -250 + (i * 137) % 1500, ty = 160 + ((i * 89) % 520);
          const x = lerp(640, tx, u) + Math.sin(u * 8 + i) * 40; const y = lerp(1130, ty, 1 - Math.pow(1 - u, 2)) - Math.sin(u * Math.PI) * 120;
          return <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(u * 7 + i) * 35})`} opacity={Math.sin(u * Math.PI) ** 0.5}>
            <Glow x={0} y={0} r={70} o={0.55} /><rect x={-17} y={-23} width={34} height={46} rx={3} fill="#fff0c4" />
            {[-12, -5, 2, 9].map((yy) => <rect key={yy} x={-11} y={yy} width={22} height={2.4} fill="#c79a3a" />)}</g>;
        })}
      </Layer>
      <Layer par={1}>
        <Ground />
        <g>{near.map((b, i) => <Building key={i} b={b} t={t} y={GY + 8} />)}</g>
        {/* workshop with press */}
        <g>
          <rect x={520} y={1010} width={260} height={325} fill="#173070" />
          <path d="M 500 1014 L 650 900 L 800 1014 Z" fill="#0c1a4a" />
          <clipPath id="ws"><rect x={548} y={1078} width={204} height={170} rx={6} /></clipPath>
          <Glow x={650} y={1165} r={300} o={0.9} />
          <rect x={548} y={1078} width={204} height={170} rx={6} fill="#ffcf75" />
          <g clipPath="url(#ws)">
            <rect x={548} y={1078} width={204} height={170} fill="#ffb347" opacity={0.55} />
            <rect x={620} y={1150} width={90} height={100} fill="#6a4a2a" />
            <rect x={632} y={1110} width={66} height={14} fill="#4a321c" /><rect x={662} y={1118} width={6} height={40} fill="#4a321c" />
            <line x1={665} y1={1120} x2={665 + Math.sin(lever) * 44} y2={1120 - Math.cos(lever) * 8} stroke="#2a1a10" strokeWidth={7} strokeLinecap="round" />
            <rect x={625} y={1140} width={80} height={10} fill="#fff0c4" />
            <Person x={590} y={1246} s={0.62} dir={1} pose="work" t={t} speed={5} body="#7a4a3a" outfit="coat" hairStyle="cap" light={0} />
          </g>
          <rect x={548} y={1078} width={204} height={170} rx={6} fill="none" stroke="#0a1740" strokeWidth={8} />
          <line x1={650} y1={1078} x2={650} y2={1248} stroke="#0a1740" strokeWidth={6} />
          <rect x={590} y={1275} width={120} height={60} fill="#0c1a4a" />
        </g>
        {[120, 420, 820, 1060].map((x, i) => <Lamp key={i} x={x} y={GY + 30} h={170} t={t} kind="gas" flick />)}
        {[0, 1, 2, 3].map((i) => {
          const x = ((-150 + i * 380 + t * (i % 2 ? -36 : 32) + 3000) % 1500) - 180;
          return <Person key={i} x={x} y={GY + 70 + (i % 2) * 40} s={1.12} dir={i % 2 ? -1 : 1} pose="walk" t={t} phase={i * 1.7} speed={5} body={OUTFITS[i + 3].body} skin={OUTFITS[i + 3].skin} outfit={i === 2 ? 'robe' : 'coat'} hairStyle={i % 2 ? 'tophat' : 'hat'} light={1} />;
        })}
      </Layer>
    </Cam>
  );
};
