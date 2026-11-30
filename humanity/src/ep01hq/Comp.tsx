import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Defs} from '../World';
import {Defs2, M, FPS, SH, eio, e3} from './kit';
import {Subs} from './Subs';
import {clamp} from '../theme';
import {Open, Farm} from './s1';
import {City, Press} from './s2';
import {Lights, Climax, Final} from './s3';
import {Dust, HookCard, NextCard} from '../shared/Polish';

export const D = 20; // transition length in frames
export type Tr = {type: 'iris'; x: number; y: number} | {type: 'wipe'; dir: 1 | -1} | {type: 'fade'} | null;
export const SCENES: {id: string; a: number; b: number; C: React.FC<{from: number}>; tr: Tr}[] = [
  {id: 'open', a: 0, b: M.farm, C: Open, tr: null},
  {id: 'farm', a: M.farm, b: M.city, C: Farm, tr: {type: 'iris', x: 540, y: 1122}},   // ember iris out of the fire
  {id: 'city', a: M.city, b: M.press, C: City, tr: {type: 'wipe', dir: 1}},          // light sweep
  {id: 'press', a: M.press, b: M.lights, C: Press, tr: {type: 'iris', x: 520, y: 880}}, // iris through the workshop window
  {id: 'lights', a: M.lights, b: M.climax, C: Lights, tr: {type: 'wipe', dir: -1}},
  {id: 'climax', a: M.climax, b: M.final, C: Climax, tr: {type: 'iris', x: 540, y: 760}},
  {id: 'final', a: M.final, b: 60, C: Final, tr: {type: 'fade'}},
];

export const Push: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
  const f = useCurrentFrame(); const k = Math.min(1, f / Math.max(1, dur));
  return <AbsoluteFill style={{transform: `scale(${1 + 0.045 * k}) translateY(${-10 * k}px)`, transformOrigin: '50% 46%'}}>{children}</AbsoluteFill>;
};
export const Transition: React.FC<{tr: Tr; children: React.ReactNode}> = ({tr, children}) => {
  const f = useCurrentFrame(); const k = tr ? eio(f / D) : 1;
  if (!tr || k >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  let clip: string | undefined; let edge: React.ReactNode = null; let style: React.CSSProperties = {};
  if (tr.type === 'iris') {
    const r = k * 1750; clip = `circle(${r}px at ${tr.x}px ${tr.y}px)`;
    edge = <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><circle cx={tr.x} cy={tr.y} r={r} fill="none" stroke="#ffd98a" strokeWidth={26} opacity={0.22 * (1 - k)} /><circle cx={tr.x} cy={tr.y} r={r} fill="none" stroke="#fff1c4" strokeWidth={6} opacity={0.9 * (1 - k * 0.7)} /></svg>;
  } else if (tr.type === 'wipe') {
    const xe = tr.dir === 1 ? -340 + k * 1760 : 1420 - k * 1760;
    clip = tr.dir === 1 ? `polygon(0 0, ${xe + 260}px 0, ${xe - 260}px 1920px, 0 1920px)` : `polygon(1080px 0, ${xe - 260}px 0, ${xe + 260}px 1920px, 1080px 1920px)`;
    edge = <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><line x1={xe + 260 * (tr.dir === 1 ? 1 : -1)} y1={0} x2={xe - 260 * (tr.dir === 1 ? 1 : -1)} y2={1920} stroke="#ffd98a" strokeWidth={46} opacity={0.2} /><line x1={xe + 260 * (tr.dir === 1 ? 1 : -1)} y1={0} x2={xe - 260 * (tr.dir === 1 ? 1 : -1)} y2={1920} stroke="#fff1c4" strokeWidth={7} opacity={0.9} /></svg>;
  } else { style = {opacity: k, transform: `scale(${1.06 - 0.06 * k})`, transformOrigin: '50% 55%'}; }
  return (
    <AbsoluteFill style={{...style, clipPath: clip}}>{children}</AbsoluteFill>
  );
};
export const TrEdge: React.FC<{tr: Tr}> = ({tr}) => {
  const f = useCurrentFrame(); const k = tr ? eio(f / D) : 1;
  if (!tr || k >= 1) return null;
  if (tr.type === 'iris') { const r = k * 1750; return <AbsoluteFill><svg width={1080} height={1920}><circle cx={tr.x} cy={tr.y} r={r} fill="none" stroke="#ffd98a" strokeWidth={30} opacity={0.2 * (1 - k)} /><circle cx={tr.x} cy={tr.y} r={r} fill="none" stroke="#fff1c4" strokeWidth={6} opacity={0.9 * (1 - k * 0.7)} /></svg></AbsoluteFill>; }
  if (tr.type === 'wipe') { const s = tr.dir; const xe = s === 1 ? -340 + k * 1760 : 1420 - k * 1760; return <AbsoluteFill><svg width={1080} height={1920}><line x1={xe + 260 * s} y1={0} x2={xe - 260 * s} y2={1920} stroke="#ffd98a" strokeWidth={46} opacity={0.2} /><line x1={xe + 260 * s} y1={0} x2={xe - 260 * s} y2={1920} stroke="#fff1c4" strokeWidth={7} opacity={0.9} /></svg></AbsoluteFill>; }
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, rgba(255,205,110,.55), rgba(255,170,60,0) 70%)', opacity: 0.5 * (1 - k)}} />;
};

export const Episode1HQ: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const titleIn = e3((t - 54.6) / 1.1); const subIn = e3((t - 55.5) / 1.0);
  const fadeOut = clamp((t - 59.1) / 0.9);
  return (
    <AbsoluteFill style={{background: '#02050f'}}>
      <Audio src={staticFile('ep01hq/audio.wav')} />
      {SCENES.map((s, i) => {
        const from = Math.round(s.a * FPS) - (i ? D : 0); const dur = Math.round(s.b * FPS) - from;
        const C = s.C;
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
      <HookCard t={t} lines={['EIGHT BILLION PEOPLE.', 'ONE STORY.']} y={300} />
      <NextCard t={t} at={55.9} title={['HOW ROME BUILT', 'AN EMPIRE']} y={1000} />
      {titleIn > 0 && (
        <AbsoluteFill style={{alignItems: 'center', top: 360, height: 400}}>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 132, letterSpacing: 18 - titleIn * 4, color: '#ffe6a3', opacity: titleIn, marginLeft: 18, textShadow: '0 0 60px rgba(255,190,60,.95), 0 0 150px rgba(255,160,40,.55)'}}>HUMANITY</div>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 31, letterSpacing: 9, color: '#ffffff', marginTop: 20, opacity: subIn, textShadow: '0 4px 14px rgba(2,5,15,.9)'}}>EPISODE 1 · THE STORY OF HUMANITY</div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#02050f', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};
