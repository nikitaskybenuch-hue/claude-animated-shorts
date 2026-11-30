import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Defs} from '../World';
import {Defs2, M, EV, TOTAL, FPS, SH, eio, e3} from './kit2';
import {Subs} from './Subs';
import {clamp} from '../theme';
import {Hook, Tradition, Republic, Legions} from './a';
import {Hannibal, Battle, Refuse, Carthage, Gaul} from './b';
import {Rubicon, Civil, Ides, Augustus} from './c';
import {Height, Legacy, Ending} from './d';
import {Dust, HookCard, NextCard} from '../shared/Polish';

export const D = 20;
export type Tr = {type: 'iris'; x: number; y: number} | {type: 'wipe'; dir: 1 | -1} | {type: 'fade'} | {type: 'dark'} | null;
export const SCENES: {id: string; a: number; b: number; C: React.FC<{from: number}>; tr: Tr}[] = [
  {id: 'hook', a: 0, b: M.trad, C: Hook, tr: null},
  {id: 'trad', a: M.trad, b: M.repub, C: Tradition, tr: {type: 'iris', x: 540, y: 730}},
  {id: 'repub', a: M.repub, b: M.legions, C: Republic, tr: {type: 'wipe', dir: 1}},
  {id: 'legions', a: M.legions, b: M.carthage, C: Legions, tr: {type: 'iris', x: 540, y: 880}},
  {id: 'hannibal', a: M.carthage, b: EV.crushed - 0.2, C: Hannibal, tr: {type: 'wipe', dir: -1}},
  {id: 'battle', a: EV.crushed - 0.2, b: EV.refused - 0.15, C: Battle, tr: {type: 'fade'}},
  {id: 'refuse', a: EV.refused - 0.15, b: EV.y146 - 0.2, C: Refuse, tr: {type: 'dark'}},
  {id: 'carthage', a: EV.y146 - 0.2, b: M.caesar + 0.3, C: Carthage, tr: {type: 'wipe', dir: 1}},
  {id: 'gaul', a: M.caesar + 0.3, b: EV.y49 - 0.3, C: Gaul, tr: {type: 'iris', x: 540, y: 980}},
  {id: 'rubicon', a: EV.y49 - 0.3, b: EV.civil - 0.1, C: Rubicon, tr: {type: 'fade'}},
  {id: 'civil', a: EV.civil - 0.1, b: EV.until - 0.2, C: Civil, tr: {type: 'wipe', dir: -1}},
  {id: 'ides', a: EV.until - 0.2, b: M.augustus, C: Ides, tr: {type: 'dark'}},
  {id: 'augustus', a: M.augustus, b: M.height, C: Augustus, tr: {type: 'dark'}},
  {id: 'height', a: M.height, b: M.legacy, C: Height, tr: {type: 'iris', x: 540, y: 900}},
  {id: 'legacy', a: M.legacy, b: M.ending, C: Legacy, tr: {type: 'fade'}},
  {id: 'ending', a: M.ending, b: TOTAL, C: Ending, tr: {type: 'wipe', dir: 1}},
];

export const Push: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
  const f = useCurrentFrame(); const k = Math.min(1, f / Math.max(1, dur));
  return <AbsoluteFill style={{transform: `scale(${1 + 0.045 * k}) translateY(${-10 * k}px)`, transformOrigin: '50% 46%'}}>{children}</AbsoluteFill>;
};
export const Transition: React.FC<{tr: Tr; children: React.ReactNode}> = ({tr, children}) => {
  const f = useCurrentFrame(); const k = tr ? eio(f / D) : 1;
  if (!tr || k >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  let clip: string | undefined; let style: React.CSSProperties = {};
  if (tr.type === 'iris') clip = `circle(${k * 1750}px at ${tr.x}px ${tr.y}px)`;
  else if (tr.type === 'wipe') { const xe = tr.dir === 1 ? -340 + k * 1760 : 1420 - k * 1760; clip = tr.dir === 1 ? `polygon(0 0, ${xe + 260}px 0, ${xe - 260}px 1920px, 0 1920px)` : `polygon(1080px 0, ${xe - 260}px 0, ${xe + 260}px 1920px, 1080px 1920px)`; }
  else style = {opacity: k, transform: `scale(${1.05 - 0.05 * k})`, transformOrigin: '50% 55%'};
  return <AbsoluteFill style={{...style, clipPath: clip}}>{children}</AbsoluteFill>;
};
export const TrEdge: React.FC<{tr: Tr}> = ({tr}) => {
  const f = useCurrentFrame(); const k = tr ? eio(f / D) : 1;
  if (!tr || k >= 1) return null;
  if (tr.type === 'iris') { const r = k * 1750; return <AbsoluteFill><svg width={1080} height={1920}><circle cx={tr.x} cy={tr.y} r={r} fill="none" stroke="#ffd98a" strokeWidth={30} opacity={0.2 * (1 - k)} /><circle cx={tr.x} cy={tr.y} r={r} fill="none" stroke="#fff1c4" strokeWidth={6} opacity={0.9 * (1 - k * 0.7)} /></svg></AbsoluteFill>; }
  if (tr.type === 'wipe') { const s = tr.dir; const xe = s === 1 ? -340 + k * 1760 : 1420 - k * 1760; return <AbsoluteFill><svg width={1080} height={1920}><line x1={xe + 260 * s} y1={0} x2={xe - 260 * s} y2={1920} stroke="#ffd98a" strokeWidth={46} opacity={0.2} /><line x1={xe + 260 * s} y1={0} x2={xe - 260 * s} y2={1920} stroke="#fff1c4" strokeWidth={7} opacity={0.9} /></svg></AbsoluteFill>; }
  if (tr.type === 'dark') return <AbsoluteFill style={{background: '#02040e', opacity: Math.sin(k * Math.PI) * 0.92}} />;
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, rgba(255,205,110,.55), rgba(255,170,60,0) 70%)', opacity: 0.5 * (1 - k)}} />;
};

export const Episode2Rome: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const t0 = EV.voiceEnd + 0.55; const titleIn = e3((t - t0) / 1.1); const subIn = e3((t - t0 - 0.9) / 1.0);
  const fadeOut = clamp((t - (TOTAL - 0.9)) / 0.9);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(to bottom, #0a1646 0%, #071035 55%, #050b26 100%)'}}>
      <Audio src={staticFile('ep02rome/audio.wav')} />
      {SCENES.map((s, i) => {
        const from = Math.round(s.a * FPS) - (i ? D : 0); const dur = Math.round(s.b * FPS) - from; const C = s.C;
        return (
          <Sequence key={s.id} from={from} durationInFrames={dur} layout="none">
            <Transition tr={s.tr}><Push dur={dur}>
              <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}><Defs /><Defs2 /><g transform={`translate(0 ${SH})`}><C from={from} /></g></svg>
            </Push></Transition>
            <TrEdge tr={s.tr} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 48%, rgba(2,4,16,.6) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(2,4,16,0) 66%, rgba(2,4,16,.5) 100%)'}} />
      <Dust t={t} />
      <Subs />
      <HookCard t={t} lines={['ONE SMALL CITY.', 'THREE CONTINENTS.']} y={300} />
      <NextCard t={t} at={EV.voiceEnd + 0.9} title={['THE MACHINE THAT', 'WENT SILENT']} y={1000} />
      {titleIn > 0 && (
        <AbsoluteFill style={{alignItems: 'center', top: 360, height: 400}}>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 132, letterSpacing: 18 - titleIn * 4, color: '#ffe6a3', opacity: titleIn, marginLeft: 18, textShadow: '0 0 60px rgba(255,190,60,.95), 0 0 150px rgba(255,160,40,.55)'}}>HUMANITY</div>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 30, letterSpacing: 7, color: '#ffffff', marginTop: 20, opacity: subIn, textShadow: '0 4px 14px rgba(2,5,15,.9)'}}>EPISODE 2 · HOW ROME BUILT AN EMPIRE</div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#02050f', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};
