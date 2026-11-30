import React from 'react';
import {clamp} from './theme';

export type Pose = 'stand' | 'walk' | 'sit' | 'talk' | 'point' | 'sow' | 'work' | 'cheer' | 'back' | 'phone' | 'dance';
export type PersonProps = {
  x: number; y: number; s?: number; dir?: 1 | -1; pose?: Pose; t: number; phase?: number;
  body?: string; skin?: string; hair?: string; hairStyle?: 'none' | 'short' | 'bun' | 'long' | 'cap' | 'hood' | 'tophat' | 'hat' | 'helmet' | 'crest' | 'laurel';
  outfit?: 'tunic' | 'fur' | 'robe' | 'coat' | 'dress' | 'modern' | 'toga' | 'armor'; light?: 1 | -1 | 0; rim?: number; speed?: number; back?: boolean;
  // v2 additions (all optional, default = v1 look): expressive life + smooth posing
  alive?: boolean; mouth?: 'smile' | 'open' | 'o' | 'flat'; look?: number; headTilt?: number; sitK?: number; armsOv?: [[number, number], [number, number]]; leanOv?: number; ghost?: boolean;
};
const P = (a: number, l: number, x: number, y: number): [number, number] => [x + Math.sin(a) * l, y + Math.cos(a) * l];
const poly = (pts: [number, number][]) => pts.map((p) => p.join(',')).join(' ');

// Minimalist 2D cartoon person: feet at (0,0), ~200 units tall. Flat shapes, golden rim light.
export const Person: React.FC<PersonProps> = ({
  x, y, s = 1, dir = 1, pose = 'stand', t, phase = 0, body = '#3d5399', skin = '#e9b98c', hair = '#14142b',
  hairStyle = 'short', outfit = 'tunic', light = 0, rim = 0.85, speed = 7, back = false, alive = false, mouth, look = 0, headTilt = 0, sitK = 0, armsOv, leanOv,
}) => {
  let hipY = -96, lean = 0, bob = 0;
  let legs: [number, number][] = [[0, 0], [0, 0]];
  let arms: [number, number][] = [[0.12, 0.1], [-0.12, 0.1]]; // [shoulder angle from down, elbow extra bend]
  const ph = t * speed + phase;
  if (pose === 'walk') {
    bob = -Math.abs(Math.sin(ph)) * 5; lean = 0.05;
    const l = (p: number): [number, number] => [0.55 * Math.sin(p), 0.12 + 0.85 * Math.max(0, Math.cos(p))];
    legs = [l(ph), l(ph + Math.PI)];
    arms = [[-0.5 * Math.sin(ph), 0.35], [0.5 * Math.sin(ph), 0.35]];
  } else if (pose === 'sit') {
    hipY = -34; legs = [[1.25, 2.55], [0.85, 2.3]]; arms = [[0.5, 0.9], [0.2, 0.9]];
    bob = Math.sin(t * 1.6 + phase) * 1.5;
  } else if (pose === 'talk') {
    arms = [[2.3 + 0.35 * Math.sin(t * 4.2 + phase), 0.5], [0.9 + 0.25 * Math.sin(t * 3.1), 0.8]]; bob = Math.sin(t * 2.1) * 2; lean = -0.04;
  } else if (pose === 'point') {
    arms = [[2.45 + 0.05 * Math.sin(t * 2), 0.05], [0.15, 0.2]]; bob = Math.sin(t * 1.7) * 1.5;
  } else if (pose === 'sow') {
    lean = 0.18; bob = -Math.abs(Math.sin(ph * 0.5)) * 3;
    const l = (p: number): [number, number] => [0.4 * Math.sin(p), 0.1 + 0.6 * Math.max(0, Math.cos(p))];
    legs = [l(ph * 0.5), l(ph * 0.5 + Math.PI)];
    arms = [[1.1 + 0.9 * Math.sin(t * 3.4 + phase), 0.3], [0.3, 0.5]];
  } else if (pose === 'work') {
    lean = 0.12; arms = [[0.9 + 0.5 * Math.sin(t * 3.2), 0.9], [0.9 + 0.5 * Math.sin(t * 3.2), 0.9]];
  } else if (pose === 'cheer') {
    arms = [[2.7 + 0.2 * Math.sin(t * 6), 0.1], [-2.7 - 0.2 * Math.sin(t * 6 + 1), 0.1]]; bob = -Math.abs(Math.sin(t * 6)) * 6;
  } else if (pose === 'phone') {
    arms = [[2.1, 1.7], [0.1, 0.2]];
  } else if (pose === 'dance') {
    bob = -Math.abs(Math.sin(t * 5 + phase)) * 8; lean = 0.1 * Math.sin(t * 5 + phase);
    arms = [[2.3 + 0.6 * Math.sin(t * 5 + phase), 0.4], [-2.3 + 0.6 * Math.sin(t * 5 + phase + 1), 0.4]];
    legs = [[0.3 * Math.sin(t * 5 + phase), 0.3], [-0.3 * Math.sin(t * 5 + phase), 0.3]];
  } else {
    bob = Math.sin(t * 1.8 + phase) * 1.4; arms = [[0.12 + 0.04 * Math.sin(t * 1.8 + phase), 0.1], [-0.12, 0.1]];
  }
  if (sitK > 0) {
    const sl: [number, number][] = [[1.25, 2.55], [0.85, 2.3]];
    hipY = hipY + (-34 - hipY) * sitK; bob *= 1 - sitK;
    legs = legs.map((l, i) => [l[0] + (sl[i][0] - l[0]) * sitK, l[1] + (sl[i][1] - l[1]) * sitK]) as [number, number][];
  }
  if (armsOv) arms = armsOv;
  if (leanOv !== undefined) lean = leanOv;
  const hy = hipY + bob;
  const sh: [number, number] = [Math.sin(lean) * 52, hy - 54 * Math.cos(lean)]; // shoulder
  const hd: [number, number] = [sh[0] + Math.sin(lean) * 26, sh[1] - 30];     // head centre
  const limb = (from: [number, number], a1: number, bend: number, l1: number, l2: number, w: number, col: string, kneeBack = true) => {
    const k = P(a1, l1, from[0], from[1]);
    const a2 = a1 - (kneeBack ? bend : -bend);
    const e = P(a2, l2, k[0], k[1]);
    return <polyline points={poly([from, k, e])} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  };
  const dark = shade(body, 0.72);
  const legCol = outfit === 'dress' || outfit === 'robe' || outfit === 'toga' ? shade(body, 0.6) : shade(body, 0.55);
  const showFace = !back;
  const gold = '#ffc95a';
  const lr = light * dir; // light side relative to character flip (+ = front)
  // arms are drawn around shoulder; "back" arm first
  const armB = limb(sh, arms[1][0], arms[1][1], 34, 34, 13, shade(skin, 0.8), false);
  const armF = limb(sh, arms[0][0], arms[0][1], 34, 34, 13, skin, false);
  const sleeveF = limb(sh, arms[0][0], arms[0][1] * 0.0, 22, 0.01, 17, body, false);
  const sleeveB = limb(sh, arms[1][0], 0, 22, 0.01, 17, dark, false);
  const torsoW = outfit === 'fur' ? 42 : 34;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      {/* contact shadow */}
      <ellipse cx={0} cy={2} rx={34} ry={6} fill="#02040c" opacity={0.55} />
      {armB}{sleeveB}
      {limb([6, hy], legs[1][0], legs[1][1], 48, 48, 15, shade(legCol, 0.8))}
      {/* torso / outfit */}
      {outfit === 'robe' || outfit === 'dress' || outfit === 'toga' ? (
        <path d={`M ${-22 + sh[0] * 0.5} ${sh[1]} L ${22 + sh[0] * 0.5} ${sh[1]} L ${38} ${-14 + bob * 0.3} L ${-38} ${-14 + bob * 0.3} Z`} fill={body} stroke={body} strokeWidth={6} strokeLinejoin="round" />
      ) : (
        <line x1={0} y1={hy} x2={sh[0]} y2={sh[1]} stroke={body} strokeWidth={torsoW} strokeLinecap="round" />
      )}
      {outfit === 'fur' && <path d={`M ${sh[0] - 24} ${sh[1] + 4} L ${sh[0] + 24} ${sh[1] + 4} L ${sh[0] + 16} ${sh[1] + 20} L ${sh[0] + 6} ${sh[1] + 12} L ${sh[0] - 4} ${sh[1] + 24} L ${sh[0] - 14} ${sh[1] + 12} Z`} fill={shade(body, 1.35)} />}
      {outfit === 'coat' && <line x1={0} y1={hy + 6} x2={sh[0] * 0.2} y2={hy + 34} stroke={body} strokeWidth={torsoW + 6} strokeLinecap="round" />}
      {outfit === 'toga' && <g><path d={`M ${sh[0] - 24} ${sh[1] + 2} L ${sh[0] + 22} ${sh[1] + 34} L ${sh[0] + 22} ${sh[1] + 52} L ${sh[0] - 24} ${sh[1] + 16} Z`} fill={shade(body, 1.12)} /><path d={`M ${sh[0] - 24} ${sh[1] + 2} L ${sh[0] + 22} ${sh[1] + 34}`} stroke="#c9a24a" strokeWidth={3.5} strokeLinecap="round" /></g>}
      {outfit === 'armor' && <g><line x1={sh[0] * 0.15} y1={hy - 4} x2={sh[0] * 0.95} y2={sh[1] + 8} stroke="#b9953f" strokeWidth={torsoW - 8} strokeLinecap="round" /><line x1={-14} y1={hy + 6} x2={14} y2={hy + 6} stroke="#8a6a2a" strokeWidth={9} strokeLinecap="round" /></g>}
      {outfit === 'modern' && <line x1={sh[0] * 0.8} y1={sh[1] + 8} x2={sh[0] * 0.8} y2={hy - 6} stroke={shade(body, 1.3)} strokeWidth={5} strokeLinecap="round" opacity={0.7} />}
      {limb([-6, hy], legs[0][0], legs[0][1], 48, 48, 15, legCol)}
      {/* rim light along lit side */}
      {light !== 0 && (
        <g opacity={rim}>
          <line x1={lr * 17 * (dir)} y1={hy - 4} x2={sh[0] + lr * 17 * dir} y2={sh[1]} stroke={gold} strokeWidth={3.5} strokeLinecap="round" transform={`scale(${dir} 1)`} />
        </g>
      )}
      <g transform={headTilt ? `rotate(${headTilt * 57.3} ${hd[0]} ${hd[1] + 22})` : undefined}>
      {/* head */}
      <rect x={hd[0] - 6} y={hd[1] + 14} width={12} height={14} rx={5} fill={shade(skin, 0.85)} />
      {hairStyle === 'long' && <ellipse cx={hd[0] - 3} cy={hd[1] + 8} rx={27} ry={34} fill={hair} />}
      {hairStyle === 'bun' && <circle cx={hd[0] - 18} cy={hd[1] - 22} r={11} fill={hair} />}
      <circle cx={hd[0]} cy={hd[1]} r={25} fill={skin} />
      {hairStyle === 'hood' && <path d={`M ${hd[0] - 29} ${hd[1] + 6} A 29 29 0 1 1 ${hd[0] + 29} ${hd[1] + 6} Q ${hd[0] + 8} ${hd[1] - 18} ${hd[0] - 29} ${hd[1] + 6} Z`} fill={shade(body, 0.8)} />}
      {hairStyle !== 'none' && hairStyle !== 'hood' && hairStyle !== 'tophat' && hairStyle !== 'hat' && hairStyle !== 'helmet' && hairStyle !== 'crest' && hairStyle !== 'cap' && (
        <path d={`M ${hd[0] - 25} ${hd[1] - 2} A 25 25 0 0 1 ${hd[0] + 25} ${hd[1] - 2} Q ${hd[0] + 6} ${hd[1] - 16} ${hd[0] - 25} ${hd[1] - 2} Z`} fill={hair} />
      )}
      {hairStyle === 'cap' && <g><path d={`M ${hd[0] - 26} ${hd[1] - 4} A 26 24 0 0 1 ${hd[0] + 26} ${hd[1] - 4} Z`} fill="#202a52" /><rect x={hd[0] + 4} y={hd[1] - 7} width={28} height={6} rx={3} fill="#202a52" /></g>}
      {hairStyle === 'hat' && <g><ellipse cx={hd[0]} cy={hd[1] - 14} rx={36} ry={7} fill="#2b2230" /><path d={`M ${hd[0] - 20} ${hd[1] - 14} L ${hd[0] - 14} ${hd[1] - 42} L ${hd[0] + 14} ${hd[1] - 42} L ${hd[0] + 20} ${hd[1] - 14} Z`} fill="#2b2230" /></g>}
      {hairStyle === 'tophat' && <g><rect x={hd[0] - 34} y={hd[1] - 20} width={68} height={7} rx={3} fill="#12121f" /><rect x={hd[0] - 21} y={hd[1] - 62} width={42} height={44} rx={4} fill="#12121f" /><rect x={hd[0] - 21} y={hd[1] - 32} width={42} height={7} fill={gold} opacity={0.8} /></g>}
      {hairStyle === 'helmet' && <path d={`M ${hd[0] - 29} ${hd[1] + 4} A 29 29 0 0 1 ${hd[0] + 29} ${hd[1] + 4} Z`} fill="#c9a24a" />}
      {hairStyle === 'crest' && <g><path d={`M ${hd[0] - 18} ${hd[1] - 22} Q ${hd[0]} ${hd[1] - 58} ${hd[0] + 20} ${hd[1] - 20} Z`} fill="#8a5a2a" /><path d={`M ${hd[0] - 28} ${hd[1] + 5} A 28 28 0 0 1 ${hd[0] + 28} ${hd[1] + 5} Z`} fill="#c9a24a" /><rect x={hd[0] - 29} y={hd[1] + 1} width={58} height={6} rx={3} fill="#a88332" /></g>}
      {hairStyle === 'laurel' && <g>{[-70, -48, -26, -4, 18, 40, 62].map((a, i) => <ellipse key={i} cx={hd[0] + Math.sin((a * Math.PI) / 180) * 26} cy={hd[1] - Math.cos((a * Math.PI) / 180) * 24} rx={9} ry={4.2} fill="#d9b85a" transform={`rotate(${a + 90} ${hd[0] + Math.sin((a * Math.PI) / 180) * 26} ${hd[1] - Math.cos((a * Math.PI) / 180) * 24})`} />)}</g>}
      {showFace && !alive && <g fill="#14142b"><circle cx={hd[0] + 9} cy={hd[1] + 2} r={2.8} /><circle cx={hd[0] + 20} cy={hd[1] + 2} r={2.8} /></g>}
      {showFace && alive && (() => {
        const bt = (t + phase * 1.3) % (3.1 + (Math.abs(phase) % 1)); const bk = bt < 0.14 ? 1 - Math.abs(bt - 0.07) / 0.07 : 0;
        const ry = 2.9 * (1 - 0.88 * bk); const lx = look * 2.6;
        return (<g fill="#14142b">
          <ellipse cx={hd[0] + 9 + lx} cy={hd[1] + 2} rx={2.9} ry={ry} /><ellipse cx={hd[0] + 20 + lx} cy={hd[1] + 2} rx={2.9} ry={ry} />
          {mouth === 'smile' && <path d={`M ${hd[0] + 10} ${hd[1] + 13} Q ${hd[0] + 15} ${hd[1] + 19} ${hd[0] + 21} ${hd[1] + 12}`} fill="none" stroke="#14142b" strokeWidth={2.4} strokeLinecap="round" />}
          {mouth === 'open' && <ellipse cx={hd[0] + 15} cy={hd[1] + 14} rx={4} ry={4.6} />}
          {mouth === 'o' && <circle cx={hd[0] + 15} cy={hd[1] + 14} r={3.2} />}
          {mouth === 'flat' && <line x1={hd[0] + 11} y1={hd[1] + 14} x2={hd[0] + 19} y2={hd[1] + 14} stroke="#14142b" strokeWidth={2.4} strokeLinecap="round" />}
        </g>);
      })()}
      {light !== 0 && <path d={`M ${hd[0] + lr * dir * 0} ${hd[1] - 25} A 25 25 0 0 ${lr * dir > 0 ? 1 : 0} ${hd[0]} ${hd[1] + 25}`} fill="none" stroke={gold} strokeWidth={3.2} strokeLinecap="round" opacity={rim} transform={`scale(${dir} 1)`} />}
      </g>
      {sleeveF}{armF}
      {pose === 'phone' && <rect x={hd[0] + 14} y={hd[1] + 6} width={9} height={15} rx={2} fill="#bfe4ff" />}
    </g>
  );
};
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp(((n >> 16) & 255) * k, 0, 255), g = clamp(((n >> 8) & 255) * k, 0, 255), b = clamp((n & 255) * k, 0, 255);
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
export const OUTFITS = [
  {body: '#3f5aa8', skin: '#e8b88c', hair: '#14142b'}, {body: '#a0583f', skin: '#c68a5e', hair: '#2a1a14'},
  {body: '#c9a13f', skin: '#8d5a3c', hair: '#0e0e16'}, {body: '#2f8a96', skin: '#f0cfa5', hair: '#5a3b22'},
  {body: '#9b4a6a', skin: '#d7a177', hair: '#1a1020'}, {body: '#d7d1c0', skin: '#a9714c', hair: '#101018'},
  {body: '#5c6fb8', skin: '#f2d0ab', hair: '#7a4a22'}, {body: '#7a8f3a', skin: '#b87b52', hair: '#1c1812'},
];
