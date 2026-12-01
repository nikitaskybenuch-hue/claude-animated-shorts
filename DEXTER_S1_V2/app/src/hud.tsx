import React from 'react';
import {interpolate} from 'remotion';
import {useShot} from './fx';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** top-left clock pill, like "• 23:41 ночь" */
export const TimeTagOld: React.FC<{text: string}> = ({text}) => {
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

/** v2 clock pill: red dot, HH:MM, small period word */
export const TimeTag: React.FC<{time: string; period: string}> = ({time, period}) => {
  const c = useShot(); const on = Math.floor(c.t / 15) % 2 === 0;
  return <div style={{position: 'absolute', left: 56, top: 112, display: 'flex', alignItems: 'baseline', gap: 10, padding: '9px 20px', background: 'rgba(14,12,16,.82)', border: '3px solid #d9c38a', borderRadius: 12, color: '#f6e9c0', font: '800 34px Inter', letterSpacing: 1}}>
    <span style={{alignSelf: 'center', width: 15, height: 15, borderRadius: '50%', background: '#e8202e', opacity: on ? 1 : 0.3}} />{time}<span style={{fontSize: 22, textTransform: 'lowercase'}}>{period}</span></div>;
};
/** own channel mark (top-right): a ringed drop */
export const Mark: React.FC = () => <svg width={64} height={64} viewBox="0 0 64 64" style={{position: 'absolute', right: 56, top: 108, opacity: 0.8}}><circle cx={32} cy={32} r={27} fill="none" stroke="#fff" strokeWidth={3} /><path d="M32 14C32 14 20 30 20 38a12 12 0 0 0 24 0C44 30 32 14 32 14Z" fill="#e8202e" /></svg>;
/** rotated red tag like "КОДЕКС" */
export const Tag: React.FC<{text: string; x: number; y: number; at: number; rot?: number; color?: string; size?: number}> = ({text, x, y, at, rot = -5, color = '#e11d2a', size = 64}) => {
  const c = useShot(); const k = interpolate(c.t, [at, at + 6], [0, 1], clamp); if (c.t < at) return null;
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${0.85 + 0.15 * k})`, opacity: k, background: color, color: '#fff', font: `900 ${size}px Inter`, padding: '8px 30px', letterSpacing: 2, textTransform: 'uppercase', whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(0,0,0,.45)'}}>{text}</div>;
};
export const Plate: React.FC<{text: string; x: number; y: number; at: number; size?: number}> = ({text, x, y, at, size = 34}) => {
  const c = useShot(); const k = interpolate(c.t, [at, at + 6], [0, 1], clamp); if (c.t < at) return null;
  return <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: k, background: '#d9a21b', color: '#2a1d05', font: `900 ${size}px Inter`, padding: '8px 22px', letterSpacing: 3, textTransform: 'uppercase', whiteSpace: 'nowrap', borderRadius: 4, boxShadow: '0 8px 18px rgba(0,0,0,.4)'}}>{text}</div>;
};
