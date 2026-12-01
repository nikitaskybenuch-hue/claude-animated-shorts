// Stub so a fresh project compiles. Replace with your own shots (see ../../examples/shots.dexter_v2.tsx).
import React from 'react';
import {Stage, L} from './fx';
import {Mark, TimeTag} from './hud';
import {Bg} from './art';
export type ShotArgs = {t: number; d: number; vt: (i: number) => number};
export type ShotDef = {w: number; intro?: 'flash' | 'whip' | 'fade' | 'dip' | 'cut'; render: (a: ShotArgs) => React.ReactNode};
export const SCENES: ShotDef[][] = [[{w: 1, render: ({t, d}) => (
  <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.06}} bg="#0a1230"><L par={0.1}><Bg a="#0a1230" b="#2a3a6a" /></L><TimeTag time="00:00" period="ночь" /><Mark /></Stage>)}]];
export const CUTS: (number | string | 'end')[][] = [[]];
