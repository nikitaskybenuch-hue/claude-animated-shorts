import React, {createContext, useContext} from 'react';
export const W = 1080, H = 1920, FPS = 30, GY = 1330; // GY = ground line
export const C = {
  skyTop: '#02050f', skyMid: '#081437', skyLow: '#1a3a86',
  far: '#0a1741', mid: '#0e2056', near: '#13276a', ground: '#060c22',
  gold: '#ffc95a', goldHot: '#ffe6a3', amber: '#ffab3d', white: '#ffffff', yellow: '#ffd21f',
};
export const rngOf = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const sp = (t: number, a: number, b: number) => smooth(prog(t, a, b));
export const backOut = (t: number) => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// ---- camera ----
export type CamKey = {t: number; x?: number; y?: number; z?: number};
export const CamCtx = createContext({x: 0, y: 0, z: 1});
export const camAt = (keys: CamKey[], t: number) => {
  let x = keys[0].x ?? 0, y = keys[0].y ?? 0, z = keys[0].z ?? 1;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t >= a.t && t <= b.t) {
      const k = smooth((t - a.t) / (b.t - a.t));
      x = lerp(a.x ?? 0, b.x ?? 0, k); y = lerp(a.y ?? 0, b.y ?? 0, k); z = lerp(a.z ?? 1, b.z ?? 1, k);
    } else if (t > b.t) { x = b.x ?? 0; y = b.y ?? 0; z = b.z ?? 1; }
  }
  // slow organic drift so no shot is ever frozen
  return {x: x + Math.sin(t * 0.55) * 5, y: y + Math.cos(t * 0.43) * 4, z: z * (1 + t * 0.0025)};
};
export const Layer: React.FC<{par: number; children?: React.ReactNode}> = ({par, children}) => {
  const c = useContext(CamCtx);
  const s = 1 + (c.z - 1) * par;
  return React.createElement('g', {transform: `translate(540 960) scale(${s}) translate(${-540 - c.x * par} ${-960 - c.y * par})`}, children);
};
