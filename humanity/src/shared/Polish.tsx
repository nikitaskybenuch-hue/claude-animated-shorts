import React from 'react';
import {AbsoluteFill} from 'remotion';

const FONT = 'Inter, "Inter Display", sans-serif';
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const eo = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

/** Floating gold dust + breathing glow: lives over every scene so the frame is never static. */
export const Dust: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 900, background: `radial-gradient(ellipse at 50% 12%, rgba(255,200,100,${0.07 + 0.03 * Math.sin(t * 1.3)}), rgba(255,200,100,0) 65%)`}} />
    {Array.from({length: 38}).map((_, i) => {
      const sp = 14 + rnd(i, 1) * 38, sz = 3 + rnd(i, 2) * 8, x0 = rnd(i, 3) * 1080, ph = rnd(i, 4) * 6.28;
      const y = 2000 - ((t * sp + rnd(i, 5) * 2100) % 2100);
      const x = x0 + Math.sin(t * (0.4 + rnd(i, 6)) + ph) * 26;
      const fade = Math.min(1, y / 260, (1980 - y) / 160);
      const o = clamp(fade) * (0.16 + 0.34 * (0.5 + 0.5 * Math.sin(t * (1 + rnd(i, 7) * 2) + ph)));
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: sz, background: 'radial-gradient(circle, #fff2c8 0%, rgba(255,200,90,.7) 45%, rgba(255,190,70,0) 72%)', opacity: o, transform: `scale(${1.6})`}} />;
    })}
  </AbsoluteFill>
);

/** Kinetic cold-open title: the first 3 s have to stop the thumb. */
export const HookCard: React.FC<{t: number; lines: [string, string]; y?: number}> = ({t, lines, y = 300}) => {
  const t0 = 0.12, out = clamp((t - 2.55) / 0.45);
  if (t > 3.05) return null;
  const fs = Math.min(92, Math.floor(940 / (Math.max(lines[0].length, lines[1].length) * 0.64)));
  const a1 = eo((t - t0) / 0.5), a2 = eo((t - t0 - 0.35) / 0.5), bar = eo((t - t0 - 0.2) / 0.9);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: y - 90, height: 420, background: 'linear-gradient(to bottom, rgba(2,5,15,0), rgba(2,5,15,.62) 30%, rgba(2,5,15,.62) 70%, rgba(2,5,15,0))'}} />
      <div style={{position: 'absolute', left: 40, right: 40, top: y, textAlign: 'center', fontFamily: FONT, fontWeight: 900, textTransform: 'uppercase'}}>
        <div style={{fontSize: fs, lineHeight: 1.04, letterSpacing: -1, color: '#fff', opacity: a1, transform: `translateY(${(1 - a1) * 46}px) scale(${1.12 - 0.12 * a1})`, WebkitTextStroke: '10px #050a1e', paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(2,5,15,.5)'}}>{lines[0]}</div>
        <div style={{fontSize: fs, lineHeight: 1.04, letterSpacing: -1, color: '#ffc95a', opacity: a2, transform: `translateY(${(1 - a2) * 46}px) scale(${1.12 - 0.12 * a2})`, marginTop: 6, WebkitTextStroke: '10px #050a1e', paintOrder: 'stroke fill', textShadow: '0 0 44px rgba(255,190,60,.7), 0 8px 0 rgba(2,5,15,.5)'}}>{lines[1]}</div>
        <div style={{margin: '26px auto 0', height: 6, width: 620 * bar, borderRadius: 4, background: 'linear-gradient(90deg, rgba(255,201,90,0), #ffd98a, rgba(255,201,90,0))', boxShadow: '0 0 24px rgba(255,190,60,.8)'}} />
      </div>
    </AbsoluteFill>
  );
};

/** End-of-episode "watch next" card with a pulsing follow chip. */
export const NextCard: React.FC<{t: number; at: number; label?: string; title: [string, string]; y?: number}> = ({t, at, label = 'NEXT EPISODE', title, y = 900}) => {
  const k = eo((t - at) / 0.8); if (k <= 0) return null;
  const pulse = 1 + 0.045 * Math.sin((t - at) * 5.2);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: k}}>
      <div style={{position: 'absolute', left: 90, right: 90, top: y + (1 - k) * 40, padding: '34px 30px 38px', borderRadius: 34, textAlign: 'center', border: '3px solid rgba(255,201,90,.75)', background: 'linear-gradient(to bottom, rgba(7,16,53,.82), rgba(5,11,38,.88))', boxShadow: '0 0 60px rgba(255,190,60,.28)', fontFamily: FONT}}>
        <div style={{fontSize: 27, fontWeight: 800, letterSpacing: 9, color: '#ffc95a'}}>{label}</div>
        <div style={{fontSize: 56, fontWeight: 900, lineHeight: 1.08, color: '#fff', marginTop: 16, textTransform: 'uppercase'}}>{title[0]}<br />{title[1]}</div>
        <div style={{display: 'inline-block', marginTop: 26, padding: '14px 40px', borderRadius: 60, background: '#ffc95a', color: '#050a1e', fontSize: 30, fontWeight: 900, letterSpacing: 5, transform: `scale(${pulse})`, boxShadow: '0 0 36px rgba(255,190,60,.7)'}}>FOLLOW ▸</div>
      </div>
    </AbsoluteFill>
  );
};
