import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {Subtitles} from './Subtitles';
import {FPS, clamp, smooth, C} from './theme';
import {Defs} from './World';
import {Scene1, Scene2, Scene3} from './scenes/a';
import {Scene4, Scene5, Scene6} from './scenes/b';
import {Scene7, Scene8a, Scene8b, Scene9} from './scenes/c';

// scene start (seconds) -> synced to the narration
const S = [
  {c: Scene1, a: 0, b: 9.4}, {c: Scene2, a: 9.4, b: 16.5}, {c: Scene3, a: 16.5, b: 23.6}, {c: Scene4, a: 23.6, b: 27.6},
  {c: Scene5, a: 27.6, b: 30.0}, {c: Scene6, a: 30.0, b: 34.4}, {c: Scene7, a: 34.4, b: 40.4}, {c: Scene8a, a: 40.4, b: 44.0},
  {c: Scene8b, a: 44.0, b: 47.5}, {c: Scene9, a: 47.5, b: 60},
];
const XF = 14; // crossfade frames

const SceneFade: React.FC<{i: number; children: React.ReactNode}> = ({i, children}) => {
  const f = useCurrentFrame();
  const k = i === 0 ? 1 : smooth(f / XF);
  // incoming scene drifts in (push-through) while fading; a gold light flash rides each cut
  const sc = i === 0 ? 1 : 1 + (1 - k) * 0.07;
  const flash = i === 0 ? 0 : Math.max(0, 1 - f / (XF * 1.4)) * 0.28;
  return (
    <AbsoluteFill style={{opacity: k, transform: `scale(${sc})`, transformOrigin: '50% 60%'}}>
      {children}
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, rgba(255,205,110,.9), rgba(255,170,60,0) 70%)', opacity: flash, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

export const Humanity: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const titleIn = clamp(t / 0.9) * (1 - clamp((t - 2.5) / 0.6));
  const endIn = clamp((t - 54.8) / 1.2); const fadeOut = clamp((t - 59.1) / 0.9);
  return (
    <AbsoluteFill style={{background: C.skyTop}}>
      <Audio src={staticFile('audio.wav')} />
      {S.map((s, i) => {
        const from = Math.round(s.a * FPS) - (i === 0 ? 0 : XF); const to = Math.round(s.b * FPS);
        const Cmp = s.c;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from} layout="none">
            <SceneFade i={i}><svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}><Defs /><Cmp /></svg></SceneFade>
          </Sequence>
        );
      })}
      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(2,4,16,.62) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(2,4,16,0) 70%, rgba(2,4,16,.55) 100%)'}} />
      {/* opening title */}
      {titleIn > 0 && (
        <AbsoluteFill style={{alignItems: 'center', top: 330, height: 400, opacity: titleIn}}>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 128, letterSpacing: 12 + (1 - titleIn) * 18, color: '#ffe6a3', textShadow: '0 0 60px rgba(255,190,60,.9), 0 0 140px rgba(255,160,40,.5)', marginTop: 20, marginLeft: 12}}>HUMANITY</div>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 34, letterSpacing: 12, color: '#cfd9ff', marginTop: 8}}>EPISODE 1 · THE STORY OF HUMANITY</div>
        </AbsoluteFill>
      )}
      <Subtitles />
      {/* end card */}
      {endIn > 0 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: endIn}}>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 140, letterSpacing: 20 - endIn * 6, color: '#ffe6a3', textShadow: '0 0 70px rgba(255,190,60,.95), 0 0 160px rgba(255,160,40,.6)', marginLeft: 22}}>HUMANITY</div>
          <div style={{fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 36, letterSpacing: 12, color: '#ffffff', marginTop: 26, opacity: clamp((t - 56) / 1)}}>EPISODE 1 · THE STORY OF HUMANITY</div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#02040e', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};
