import React from 'react';
import {interpolate} from 'remotion';
import {useShot} from './fx';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** top-left clock pill, like "• 23:41 ночь" */
export const TimeTag: React.FC<{text: string}> = ({text}) => {
  const c = useShot(); const blink = Math.floor(c.t / 15) % 2 === 0;
  return <div style={{position: 'absolute', left: 54, top: 110, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 18px', background: 'rgba(0,0,0,.55)', border: '2px solid rgba(255,255,255,.35)', borderRadius: 10, font: '800 30px Inter', color: '#fff', letterSpacing: 2, textTransform: 'uppercase'}}>
    <span style={{width: 16, height: 16, borderRadius: '50%', background: '#e01426', opacity: blink ? 1 : 0.25}} />{text}</div>;
};
export const PartTag: React.FC<{text: string}> = ({text}) => <div style={{position: 'absolute', left: 54, top: 50, padding: '6px 16px', background: '#e01426', color: '#fff', font: '900 26px Inter', letterSpacing: 3, borderRadius: 6, textTransform: 'uppercase'}}>{text}</div>;
/** big rubber stamp that slams in at frame `at` */
export const Stamp: React.FC<{text: string; at: number; x: number; y: number; rot?: number; color?: string; size?: number}> = ({text, at, x, y, rot = -12, color = '#d01626', size = 96}) => {
  const c = useShot(); const k = interpolate(c.t, [at, at + 5], [0, 1], clamp); if (c.t < at) return null;
  const s = 1 + (1 - k) * 1.2;
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: k, color, border: `10px solid ${color}`, padding: '8px 28px', font: `900 ${size}px Inter`, letterSpacing: 4, textTransform: 'uppercase', mixBlendMode: 'multiply', whiteSpace: 'nowrap', borderRadius: 10}}>{text}</div>;
};
export const Bubble: React.FC<{text: string; x: number; y: number; at: number; w?: number; tail?: 'l' | 'r'; color?: string}> = ({text, x, y, at, w = 520, tail = 'l', color = '#fff'}) => {
  const c = useShot(); const k = interpolate(c.t, [at, at + 6], [0, 1], clamp);
  return <div style={{position: 'absolute', left: x, top: y, width: w, opacity: k, transform: `scale(${0.7 + 0.3 * k})`, padding: '22px 30px', background: color, color: '#111', font: '900 64px Inter', textAlign: 'center', borderRadius: 34, border: '6px solid #111', textTransform: 'uppercase', boxShadow: '0 20px 40px rgba(0,0,0,.5)'}}>
    {text}<div style={{position: 'absolute', bottom: -34, [tail === 'l' ? 'left' : 'right']: 60, width: 0, height: 0, borderLeft: '26px solid transparent', borderRight: '26px solid transparent', borderTop: `40px solid #111`}} /></div>;
};
