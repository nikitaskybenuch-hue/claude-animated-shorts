import React, {createContext, useContext} from 'react';
import {AbsoluteFill, interpolate, random, Easing} from 'remotion';
import {Person} from './people';

export const W = 1080, H = 1920;
type C = {t: number; p: number; dur: number; x: number; y: number; z: number; r: number};
const Ctx = createContext<C>({t: 0, p: 0, dur: 1, x: 0, y: 0, z: 1, r: 0});
export const useShot = () => useContext(Ctx);
export type Cam = {x?: number; y?: number; z?: number; r?: number};
const ease = Easing.inOut(Easing.cubic);
/** Stage = one shot: local frame t of dur frames, camera moves from c0 to c1. */
export const Stage: React.FC<{t: number; dur: number; c0?: Cam; c1?: Cam; children: React.ReactNode; bg?: string; shake?: number; intro?: 'flash' | 'whip' | 'fade' | 'dip' | 'cut'; grade?: string}> = ({t, dur, c0 = {}, c1 = {}, children, bg = '#05060a', shake = 0, intro = 'cut', grade}) => {
  const p = ease(Math.min(1, Math.max(0, t / Math.max(1, dur))));
  const g = (a: number | undefined, b: number | undefined, d: number) => interpolate(p, [0, 1], [a ?? d, b ?? d]);
  const sx = shake ? Math.sin(t * 2.3) * shake + Math.sin(t * 5.1) * shake * 0.5 : 0, sy = shake ? Math.cos(t * 2.9) * shake : 0;
  const v: C = {t, p, dur, x: g(c0.x, c1.x, 0) + sx, y: g(c0.y, c1.y, 0) + sy, z: g(c0.z, c1.z, 1), r: g(c0.r, c1.r, 0)};
  const k = interpolate(t, [0, 6], [1, 0], {extrapolateRight: 'clamp'});
  let wrapStyle: React.CSSProperties = {};
  if (intro === 'whip') wrapStyle = {filter: `blur(${k * 22}px)`, transform: `translateY(${k * 140}px)`};
  if (intro === 'flash') wrapStyle = {filter: `brightness(${1 + k * 2.2}) contrast(${1 + k * 0.4})`};
  return (
    <Ctx.Provider value={v}>
      <AbsoluteFill style={{background: bg, overflow: 'hidden', ...wrapStyle}}>
        <AbsoluteFill style={{transform: `rotate(${v.r}deg)`, filter: grade}}>{children}</AbsoluteFill>
        {intro === 'fade' && <AbsoluteFill style={{background: '#000', opacity: interpolate(t, [0, 10], [1, 0], {extrapolateRight: 'clamp'})}} />}
        {intro === 'dip' && <AbsoluteFill style={{background: '#000', opacity: interpolate(t, [0, 5], [0.85, 0], {extrapolateRight: 'clamp'})}} />}
      </AbsoluteFill>
    </Ctx.Provider>
  );
};
/** Parallax layer: par = how much it follows the camera, zk = how much it zooms. */
export const L: React.FC<{par?: number; zk?: number; blur?: number; op?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({par = 0.5, zk, blur = 0, op = 1, children, style}) => {
  const c = useShot(); const z = 1 + (c.z - 1) * (zk ?? par);
  return <AbsoluteFill style={{transform: `translate(${-c.x * par}px, ${-c.y * par}px) scale(${z})`, transformOrigin: '50% 50%', filter: blur ? `blur(${blur}px)` : undefined, opacity: op, ...style}}>{children}</AbsoluteFill>;
};
export const Actor: React.FC<{who: string; x: number; y: number; w: number; flip?: boolean; look?: Record<string, number>; rimL?: string; rimR?: string; dark?: boolean; shadow?: number; rot?: number; breathe?: boolean; op?: number; turn?: number; full?: boolean; pants?: string}> = ({who, x, y, w, flip, look, rimL, rimR, dark, shadow, rot = 0, breathe = true, op = 1, turn = 0, full = false, pants}) => {
  const c = useShot(); const br = breathe ? Math.sin(c.t / 22) * 2 : 0;
  const blinkT = (c.t + (who.length * 17)) % 96; const blink = blinkT > 91 ? 1 : 0;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y + br, width: w, height: w * (full ? 2.6 : 4 / 3), transform: `${flip ? 'scaleX(-1)' : ''} rotate(${rot}deg)`, transformOrigin: '50% 40%', opacity: op}}>
      <Person who={who} look={{blink, turn, ...look}} rimL={rimL} rimR={rimR} dark={dark} shadow={shadow} full={full} pants={pants} />
    </div>
  );
};
export const Dust: React.FC<{n?: number; color?: string; speed?: number; seed?: string; size?: number; op?: number}> = ({n = 40, color = '#fff', speed = 1, seed = 'd', size = 8, op = 0.3}) => {
  const c = useShot();
  return <AbsoluteFill>{[...Array(n)].map((_, i) => {
    const sp = 0.4 + random(seed + 'v' + i) * 1.2;
    const x = (random(seed + 'x' + i) * W + c.t * sp * 0.6 * speed + Math.sin(c.t / 30 + i) * 20) % W;
    const y = (random(seed + 'y' + i) * H - c.t * sp * speed + H * 10) % H;
    const s = 3 + random(seed + 's' + i) * size;
    return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: color, opacity: op * (0.3 + random(seed + 'o' + i)), filter: `blur(${s > 7 ? 2 : 0.6}px)`}} />;
  })}</AbsoluteFill>;
};
export const Fog: React.FC<{color?: string; op?: number; y?: number; speed?: number}> = ({color = '120,140,190', op = 0.28, y = 55, speed = 1}) => {
  const c = useShot();
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: -400 + ((c.t * (0.7 + i * 0.4) * speed + i * 500) % 1500), top: `${y - 18 + i * 14}%`, width: 1100, height: 520, borderRadius: '50%', background: `radial-gradient(closest-side, rgba(${color},${op}), rgba(${color},0))`, filter: 'blur(40px)'}} />)}
  </AbsoluteFill>;
};
export const Vignette: React.FC<{k?: number}> = ({k = 0.8}) => <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, transparent 38%, rgba(0,0,0,${k}) 100%)`}} />;
export const Grain: React.FC<{op?: number}> = ({op = 0.3}) => {
  const c = useShot();
  return <svg width={W} height={H} style={{position: 'absolute', mixBlendMode: 'overlay', opacity: op}}><filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={c.t % 7} /></filter><rect width={W} height={H} filter="url(#gr)" /></svg>;
};
export const Strobe: React.FC<{op?: number; period?: number}> = ({op = 0.55, period = 24}) => {
  const c = useShot(); const ph = (c.t % period) / period; const red = ph < 0.5;
  const a = Math.pow(Math.abs(Math.sin(ph * Math.PI * 2)), 2) * op;
  return <AbsoluteFill style={{background: red ? `radial-gradient(ellipse at 15% 20%, rgba(255,30,50,${a}), transparent 60%)` : `radial-gradient(ellipse at 85% 20%, rgba(40,100,255,${a}), transparent 60%)`, mixBlendMode: 'screen'}} />;
};
export const Beam: React.FC<{x: number; w?: number; color?: string; op?: number; skew?: number}> = ({x, w = 220, color = '255,230,200', op = 0.22, skew = 0}) => {
  const c = useShot(); const fl = 0.85 + Math.sin(c.t / 3.1) * 0.08 + Math.sin(c.t / 7.3) * 0.07;
  return <div style={{position: 'absolute', left: x - w / 2, top: -100, width: w, height: H + 200, background: `linear-gradient(180deg, rgba(${color},${op * fl}), rgba(${color},0))`, transform: `skewX(${skew}deg)`, filter: 'blur(14px)'}} />;
};
export const Glow: React.FC<{x: number; y: number; r: number; color: string; op?: number; pulse?: number}> = ({x, y, r, color, op = 0.6, pulse = 0}) => {
  const c = useShot(); const k = 1 + Math.sin(c.t / 6) * pulse;
  return <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(closest-side, ${color}, transparent)`, opacity: op * k, mixBlendMode: 'screen'}} />;
};
export const Bokeh: React.FC<{colors: string[]; n?: number; seed?: string; y0?: number; y1?: number; r?: number; op?: number}> = ({colors, n = 22, seed = 'b', y0 = 0, y1 = H, r = 70, op = 0.35}) => {
  const c = useShot();
  return <AbsoluteFill>{[...Array(n)].map((_, i) => {
    const rr = 20 + random(seed + 'r' + i) * r;
    return <div key={i} style={{position: 'absolute', left: random(seed + 'x' + i) * W + Math.sin(c.t / 50 + i) * 12, top: y0 + random(seed + 'y' + i) * (y1 - y0), width: rr * 2, height: rr * 2, borderRadius: '50%', background: colors[i % colors.length], opacity: op * (0.4 + random(seed + 'o' + i) * 0.6), filter: 'blur(5px)'}} />;
  })}</AbsoluteFill>;
};
export const Blinds: React.FC<{color?: string; op?: number; n?: number; y?: number; h?: number; x?: number; w?: number}> = ({color = '255,225,190', op = 0.5, n = 10, y = 0, h = 900, x = 0, w = W}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: `repeating-linear-gradient(180deg, rgba(${color},${op}) 0 ${h / n * 0.45}px, transparent ${h / n * 0.45}px ${h / n}px)`, filter: 'blur(3px)'}} />
);
export const Skyline: React.FC<{y: number; color: string; seed?: string; lit?: string; n?: number; maxH?: number}> = ({y, color, seed = 's', lit = '#ffd27a', n = 14, maxH = 520}) => (
  <svg width={W + 200} height={H} style={{position: 'absolute', left: -100, top: 0}}>
    {[...Array(n)].map((_, i) => {
      const bw = (W + 200) / n, bh = 160 + random(seed + i) * maxH, x = i * bw;
      return <g key={i}><rect x={x} y={y - bh} width={bw - 4} height={bh + 600} fill={color} />
        {[...Array(Math.floor(bh / 46))].map((_, r) => [0, 1, 2].map((cc) => random(seed + i + r + cc) > 0.62 ? <rect key={r + '-' + cc} x={x + 12 + cc * (bw / 3.4)} y={y - bh + 14 + r * 46} width={bw / 6} height={20} fill={lit} opacity={0.55} /> : null))}
      </g>;
    })}
  </svg>
);
export const Label: React.FC<{text: string; at: number; x?: number; y?: number; color?: string; size?: number}> = ({text, at, x = 70, y = 300, color = '#fff', size = 52}) => {
  const c = useShot(); const k = interpolate(c.t, [at, at + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', left: x, top: y, opacity: k, transform: `translateX(${(1 - k) * -40}px)`, color, font: `800 ${size}px Inter`, letterSpacing: 4, textTransform: 'uppercase', padding: '10px 22px', background: 'rgba(0,0,0,.55)', borderLeft: '8px solid #e01426'}}>{text}</div>;
};

/** entrance: slide/scale in with ease-out (straight, no wobble) */
export const In: React.FC<{from?: 'left' | 'right' | 'up' | 'down' | 'scale'; at?: number; dur?: number; dist?: number; children: React.ReactNode}> = ({from = 'down', at = 0, dur = 12, dist = 220, children}) => {
  const c = useShot(); const k = Easing.out(Easing.cubic)(Math.min(1, Math.max(0, (c.t - at) / dur)));
  const dx = from === 'left' ? -dist : from === 'right' ? dist : 0, dy = from === 'up' ? -dist : from === 'down' ? dist : 0;
  return <AbsoluteFill style={{transform: `translate(${dx * (1 - k)}px, ${dy * (1 - k)}px) scale(${from === 'scale' ? 0.8 + 0.2 * k : 1})`, opacity: Math.min(1, k * 2)}}>{children}</AbsoluteFill>;
};
/** soft volumetric light shafts */
export const Rays: React.FC<{x: number; y?: number; n?: number; spread?: number; len?: number; color?: string; op?: number; angle?: number}> = ({x, y = 0, n = 4, spread = 110, len = 1500, color = '255,244,214', op = 0.16, angle = 18}) => {
  const c = useShot(); const fl = 0.9 + Math.sin(c.t / 17) * 0.06;
  return <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><defs><linearGradient id="rayg" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={`rgb(${color})`} stopOpacity={op * fl} /><stop offset={1} stopColor={`rgb(${color})`} stopOpacity={0} /></linearGradient></defs>
    {[...Array(n)].map((_, i) => <polygon key={i} points={`${x + i * spread - 30},${y} ${x + i * spread + 40},${y} ${x + i * spread + 40 + angle * len / 20 + 120},${y + len} ${x + i * spread - 30 + angle * len / 20},${y + len}`} fill="url(#rayg)" />)}</svg>;
};
