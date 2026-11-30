// Stub so a fresh project compiles. Replace with your own shots (see ../../examples/shots.cooper.tsx).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {L, Stage} from './fx';
import {PartTag, TimeTag} from './hud';
export type ShotArgs = {t: number; d: number; vt: (i: number) => number};
export type ShotDef = {w: number; intro?: 'flash' | 'whip' | 'fade' | 'dip' | 'cut'; render: (a: ShotArgs) => React.ReactNode};
export const SCENES: ShotDef[][] = [[{w: 1, render: ({t, d}) => (
  <Stage t={t} dur={d} c0={{z: 1}} c1={{z: 1.1}} bg="#0a1230"><L par={0.1}><AbsoluteFill style={{background: 'linear-gradient(180deg,#0a1230,#2a3a6a)'}} /></L><PartTag text="Часть 1" /><TimeTag text="00:00 · заглушка" /></Stage>)}]];
export const CUTS: (number | 'end')[][] = [[]];
