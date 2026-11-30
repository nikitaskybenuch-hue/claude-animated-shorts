// Purposeful street life: pairs of people walk toward each other, stop, talk, then go on; commuters walk to a lit door and go inside.
// Gait is locked to the distance walked (see Person2), so nobody walks in place or skates.
import React from 'react';
import {Person, OUTFITS} from '../Person2';
import {Glow} from '../World';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rnd = (i: number, k: number) => { const q = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return q - Math.floor(q); };
export type Style = {outfit: any; hair: any};
const DEF: Style[] = [{outfit: 'modern', hair: 'short'}, {outfit: 'modern', hair: 'long'}, {outfit: 'modern', hair: 'bun'}, {outfit: 'coat', hair: 'cap'}];

/** n pairs. Each pair has its own meeting point, lane and time offset; the cycle repeats forever. */
export const Strollers: React.FC<{t: number; y: number; n?: number; s?: number; seed?: number; styles?: Style[]; light?: 1 | -1 | 0; v?: number; x0?: number; x1?: number}> = ({t, y, n = 2, s = 1, seed = 1, styles = DEF, light = 1, v = 96, x0 = -170, x1 = 1250}) => {
  const out: React.ReactNode[] = [];
  for (let p = 0; p < n; p++) {
    const xm = 330 + rnd(p + seed, 1) * 420, talk = 3.2 + rnd(p + seed, 2) * 1.2, lane = (p % 2) * 34 + rnd(p, 3) * 10;
    const dwA = (xm - 48 - x0) / v, dwB = (x1 - (xm + 48)) / v, tailA = (x1 - (xm - 48)) / v, tailB = ((xm + 48) - x0) / v;
    const P = Math.max(dwA + talk + tailA, dwB + talk + tailB) + 3.5; const off = rnd(p + seed, 4) * P * 0.9; const u = (t + off) % P;
    // person A walks right, person B walks left; both stop 96 apart, face each other and talk, then carry on
    const place = (dir: 1 | -1, k: number) => {
      const a = dir === 1 ? dwA : dwB; const start = dir === 1 ? x0 : x1; const stop = dir === 1 ? xm - 48 : xm + 48; const end = dir === 1 ? x1 : x0;
      let x: number, pose: 'walk' | 'talk' | 'stand'; let look = 0;
      if (u < a) { x = start + dir * v * u; pose = 'walk'; }
      else if (u < a + talk) { x = stop; pose = 'talk'; look = 0.5; }
      else { x = stop + dir * v * (u - a - talk); pose = 'walk'; }
      if ((dir === 1 && x > x1 + 40) || (dir === -1 && x < x0 - 40)) return null;
      const st = styles[(p * 2 + k) % styles.length]; const o = OUTFITS[(p * 2 + k + seed) % 8]; const speaking = pose === 'talk' && Math.sin(t * 5 + k * 2.1) > -0.2;
      return <Person key={`${p}-${k}`} x={x} y={y + lane + (k ? 26 : 0)} s={s} dir={dir} pose={pose} t={t} phase={p + k * 0.7} alive light={light} look={look} mouth={pose === 'talk' ? (speaking ? 'open' : 'smile') : undefined} body={o.body} skin={o.skin} hair={o.hair} outfit={st.outfit} hairStyle={st.hair} />;
    };
    out.push(place(1, 0), place(-1, 1));
  }
  return <g>{out}</g>;
};

/** A lit street door. People arrive from the left, the door glows, they step in and vanish; others come out and walk away. */
export const ShopDoor: React.FC<{t: number; x: number; y: number; s?: number; seed?: number; light?: 1 | -1 | 0; v?: number}> = ({t, x, y, s = 1, seed = 3, light = 1, v = 92}) => {
  const P = 17, walkIn = 4.6, out: React.ReactNode[] = [];
  const open = (() => { let o = 0; for (let k = 0; k < 4; k++) { const u = (t + rnd(seed, k) * 0) % P; } return o; })();
  let glow = 0.25; const people: React.ReactNode[] = [];
  for (let k = 0; k < 3; k++) {
    const u = (t + k * (P / 3)) % P; const o = OUTFITS[(k * 3 + seed) % 8]; const inbound = k !== 1;
    if (inbound) {
      const x0 = x - 560 - k * 40; const dist = x - 20 - x0; const dur = dist / v;
      if (u < dur) { people.push(<Person key={k} x={x0 + v * u} y={y + 6} s={s} dir={1} pose="walk" t={t} phase={k} alive light={light} body={o.body} skin={o.skin} hair={o.hair} outfit={k ? 'coat' : 'modern'} hairStyle={k ? 'hat' : 'bun'} />); if (u > dur - 1.2) glow = 0.25 + 0.6 * clamp((u - (dur - 1.2)) / 0.6); }
      else if (u < dur + 0.7) { const f = (u - dur) / 0.7; people.push(<g key={k} opacity={1 - f} transform={`translate(${x - 20 + 28 * f} ${y + 6}) scale(${1 - 0.12 * f}) translate(${-(x - 20)} ${-(y + 6)})`}><Person x={x - 20} y={y + 6} s={s} dir={1} pose="stand" t={t} alive light={light} body={o.body} skin={o.skin} hair={o.hair} outfit={k ? 'coat' : 'modern'} hairStyle={k ? 'hat' : 'bun'} /></g>); glow = 0.85; }
    } else {
      const dur = 700 / v; if (u < dur) { const f = clamp(u / 0.5); people.push(<g key={k} opacity={f}><Person x={x + 10 - v * u} y={y + 10} s={s} dir={-1} pose="walk" t={t} phase={k} alive light={light} body={o.body} skin={o.skin} hair={o.hair} outfit="modern" hairStyle="long" /></g>); if (u < 1) glow = Math.max(glow, 0.85 * (1 - u)); }
    }
  }
  return (
    <g>
      <rect x={x - 70 * s} y={y - 250 * s} width={170 * s} height={256 * s} rx={10} fill="#0b1844" stroke="#1d3a8a" strokeWidth={4} />
      <rect x={x - 38 * s} y={y - 190 * s} width={96 * s} height={190 * s} rx={8} fill="#ffd98a" opacity={0.55 + glow * 0.45} />
      <Glow x={x + 10 * s} y={y - 100 * s} r={260 * s} o={glow} />
      <rect x={x - 70 * s} y={y - 262 * s} width={170 * s} height={20 * s} fill="#2a1f12" /><rect x={x - 58 * s} y={y - 226 * s} width={146 * s} height={14 * s} rx={4} fill="#ffc95a" opacity={0.9} />
      {people}
    </g>
  );
};
