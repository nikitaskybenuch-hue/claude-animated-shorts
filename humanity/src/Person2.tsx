import React from 'react';
import {clamp} from './theme';

export type Pose = 'stand' | 'walk' | 'sit' | 'talk' | 'point' | 'sow' | 'work' | 'cheer' | 'back' | 'phone' | 'dance';
export type PersonProps = {
  x: number; y: number; s?: number; dir?: 1 | -1; pose?: Pose; t: number; phase?: number;
  body?: string; skin?: string; hair?: string; hairStyle?: 'none' | 'short' | 'bun' | 'long' | 'cap' | 'hood' | 'tophat' | 'hat' | 'helmet' | 'crest' | 'laurel';
  outfit?: 'tunic' | 'fur' | 'robe' | 'coat' | 'dress' | 'modern' | 'toga' | 'armor'; light?: 1 | -1 | 0; rim?: number; speed?: number; back?: boolean;
  // v2 additions (all optional, default = v1 look): expressive life + smooth posing
  alive?: boolean; mouth?: 'smile' | 'open' | 'o' | 'flat'; look?: number; headTilt?: number; sitK?: number; armsOv?: [[number, number], [number, number]]; leanOv?: number; ghost?: boolean; ground?: number;
};
const P = (a: number, l: number, x: number, y: number): [number, number] => [x + Math.sin(a) * l, y + Math.cos(a) * l];
const poly = (pts: [number, number][]) => pts.map((p) => p.join(',')).join(' ');

// Minimalist 2D cartoon person: feet at (0,0), ~200 units tall. Flat shapes, golden rim light.
export const Person: React.FC<PersonProps> = ({
  x, y, s = 1, dir = 1, pose = 'stand', t, phase = 0, body = '#3d5399', skin = '#e9b98c', hair = '#14142b',
  hairStyle = 'short', outfit = 'tunic', light = 0, rim = 0.85, speed = 7, back = false, alive = false, mouth, look = 0, headTilt = 0, sitK = 0, armsOv, leanOv, ground = 0,
}) => {
  let hipY = -96, lean = 0, bob = 0;
  let legs: [number, number][] = [[0, 0], [0, 0]];
  let arms: [number, number][] = [[0.12, 0.1], [-0.12, 0.1]]; // [shoulder angle from down, elbow extra bend]
  const ph = pose === 'walk' ? (Math.PI * (x * dir + ground * t)) / (94 * s) + phase : t * speed + phase;   // gait locked to distance walked: feet never skate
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
  const longSleeve = outfit === 'coat' || outfit === 'modern' || outfit === 'armor' || outfit === 'fur' || outfit === 'robe';
  const sleeveCol = outfit === 'armor' ? '#b9953f' : body;
  const skinDk = shade(skin, 0.82);
  const robed = outfit === 'robe' || outfit === 'dress' || outfit === 'toga';
  const legCol = robed ? shade(body, 0.62) : outfit === 'armor' ? '#7a5a2c' : shade(body, 0.55);
  const shoe = '#1a1a2e';
  const gold = '#ffc95a';
  const lr = light * dir;
  const ln = (a: [number, number], b: [number, number], w: number, c: string) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  // arm: shoulder -> elbow -> wrist -> hand (tapered, sleeve then skin)
  const arm = (a1: number, bend: number, back: boolean) => {
    const sh2: [number, number] = [sh[0], sh[1] + 7]; const el = P(a1, 31, sh2[0], sh2[1]); const a2 = a1 - bend * -1; const wr = P(a2, 31, el[0], el[1]);
    const sk = back ? skinDk : skin, sl = back ? shade(sleeveCol, 0.72) : sleeveCol;
    return <g>
      {ln(sh2, el, 17, sl)}
      {ln(el, wr, longSleeve ? 14 : 12, longSleeve ? sl : sk)}
      <circle cx={wr[0]} cy={wr[1]} r={longSleeve ? 8.5 : 8} fill={sk} />
      {longSleeve && <circle cx={P(a2, 24, el[0], el[1])[0]} cy={P(a2, 24, el[0], el[1])[1]} r={7.4} fill={sl} />}
      <circle cx={el[0]} cy={el[1]} r={8} fill={sl} />
    </g>;
  };
  // leg: hip -> knee -> ankle + shoe (foot follows the shin, stays flat when standing)
  const leg = (xo: number, a1: number, bend: number, col: string, shoeCol: string) => {
    const hp: [number, number] = [xo, hy]; const k = P(a1, 45, hp[0], hp[1]); const a2 = a1 - bend; const an = P(a2, 45, k[0], k[1]);
    const rot = clamp(-a2 * 0.55, -0.7, 0.7) * 57.3;
    return <g>
      {ln(hp, k, 18, col)}<line x1={k[0]} y1={k[1]} x2={an[0]} y2={an[1]} stroke={col} strokeWidth={15} strokeLinecap="butt" /><circle cx={k[0]} cy={k[1]} r={8.2} fill={col} />
      <g transform={`translate(${an[0]} ${an[1]}) rotate(${rot})`}>
        <path d="M -9 -9 L 7 -9 Q 16 -9 22 -3 Q 25 0 22 4 L -9 4 Q -12 4 -12 0 L -12 -6 Q -12 -9 -9 -9 Z" fill={shoeCol} />
        <rect x={-12} y={2} width={36} height={3} rx={1.5} fill="#0b0b16" />
      </g>
    </g>;
  };
  const torsoW = outfit === 'fur' ? 44 : 36;
  const tx = sh[0], ty = sh[1];
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      <ellipse cx={0} cy={2} rx={36} ry={6.5} fill="#02040c" opacity={0.55} />
      {arm(arms[1][0], arms[1][1], true)}
      {leg(5, legs[1][0], legs[1][1], shade(legCol, 0.78), '#12121f')}
      {/* torso / outfit */}
      {robed ? (
        <g>
          <path d={`M ${-21 + tx * 0.5} ${ty} L ${21 + tx * 0.5} ${ty} L 40 ${-12 + bob * 0.3} Q 0 ${-6 + bob * 0.3} -40 ${-12 + bob * 0.3} Z`} fill={body} stroke={body} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M ${tx * 0.5} ${ty + 10} L ${6 + tx * 0.2} ${-10 + bob * 0.3}`} stroke={shade(body, 0.8)} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
          <path d={`M ${-30} ${-14 + bob * 0.3} L ${30} ${-14 + bob * 0.3}`} stroke="#d2ad55" strokeWidth={3} strokeLinecap="round" opacity={outfit === 'toga' ? 1 : 0.45} />
        </g>
      ) : (
        <g>
          <path d={`M ${-16} ${hy + 2} L ${16} ${hy + 2} L ${tx + torsoW / 2 - 2} ${ty + 3} L ${tx - torsoW / 2 + 2} ${ty + 3} Z`} fill={body} stroke={body} strokeWidth={10} strokeLinejoin="round" />
          <path d={`M ${-16} ${hy + 2} L ${16} ${hy + 2}`} stroke={shade(body, 0.6)} strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
      {outfit === 'fur' && <path d={`M ${tx - 26} ${ty + 2} L ${tx + 26} ${ty + 2} L ${tx + 20} ${ty + 22} L ${tx + 9} ${ty + 12} L ${tx} ${ty + 26} L ${tx - 10} ${ty + 13} L ${tx - 18} ${ty + 24} Z`} fill={shade(body, 1.4)} />}
      {outfit === 'coat' && <g><line x1={tx * 0.4} y1={ty + 8} x2={tx * 0.2} y2={hy + 40} stroke={body} strokeWidth={torsoW + 8} strokeLinecap="round" /><path d={`M ${tx * 0.45} ${ty + 6} L ${tx * 0.25} ${hy + 40}`} stroke={shade(body, 0.7)} strokeWidth={3} /></g>}
      {outfit === 'toga' && <g><path d={`M ${tx - 24} ${ty + 2} L ${tx + 22} ${ty + 34} L ${tx + 22} ${ty + 54} L ${tx - 24} ${ty + 18} Z`} fill="#efe7cf" stroke="#efe7cf" strokeWidth={3} strokeLinejoin="round" /><path d={`M ${tx - 24} ${ty + 2} L ${tx + 22} ${ty + 34}`} stroke="#c9a24a" strokeWidth={4} strokeLinecap="round" /></g>}
      {outfit === 'armor' && <g><path d={`M ${tx - 20} ${ty + 4} L ${tx + 20} ${ty + 4} L ${tx + 14} ${hy - 4} L ${tx * 0.2 - 14} ${hy - 4} Z`} fill="#c2a049" stroke="#c2a049" strokeWidth={6} strokeLinejoin="round" />{[0.3, 0.55, 0.8].map((k, i) => <line key={i} x1={tx * (1 - k) * 0.2 - 15} y1={ty + (hy - ty) * k} x2={tx * (1 - k) * 0.2 + 15} y2={ty + (hy - ty) * k} stroke="#8a6a2a" strokeWidth={2.5} />)}<rect x={-18} y={hy - 4} width={36} height={9} rx={3} fill="#8a6a2a" /></g>}
      {outfit === 'modern' && <g><line x1={tx * 0.82} y1={ty + 8} x2={tx * 0.82} y2={hy - 4} stroke={shade(body, 1.3)} strokeWidth={4} strokeLinecap="round" opacity={0.65} /><path d={`M ${tx - 9} ${ty + 2} L ${tx} ${ty + 14} L ${tx + 9} ${ty + 2}`} fill="none" stroke={shade(body, 1.3)} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={0.7} /></g>}
      {leg(-6, legs[0][0], legs[0][1], legCol, shoe)}
      {light !== 0 && (
        <g opacity={rim} transform={`scale(${dir} 1)`}>
          <line x1={lr * 17 * dir} y1={hy - 4} x2={tx + lr * 17 * dir} y2={ty} stroke={gold} strokeWidth={3.2} strokeLinecap="round" />
        </g>
      )}
      <g transform={headTilt ? `rotate(${headTilt * 57.3} ${hd[0]} ${hd[1] + 22})` : undefined}>
        {/* neck + head */}
        <rect x={hd[0] - 7} y={hd[1] + 12} width={14} height={20} rx={6} fill={skinDk} />
        {hairStyle === 'long' && <path d={`M ${hd[0] - 22} ${hd[1] - 6} Q ${hd[0] - 34} ${hd[1] + 30} ${hd[0] - 14} ${hd[1] + 44} L ${hd[0] + 4} ${hd[1] + 30} L ${hd[0] + 6} ${hd[1] - 6} Z`} fill={hair} />}
        {hairStyle === 'bun' && <circle cx={hd[0] - 19} cy={hd[1] - 20} r={11} fill={hair} />}
        {(hairStyle === 'short' || hairStyle === 'bun' || hairStyle === 'long') && <ellipse cx={hd[0] - 7} cy={hd[1] - 2} rx={21} ry={23} fill={hair} />}
        <circle cx={hd[0]} cy={hd[1]} r={25} fill={skin} />
        <ellipse cx={hd[0] - 5} cy={hd[1] + 4} rx={4} ry={6} fill={skinDk} />{/* ear */}
        <path d={`M ${hd[0] + 24} ${hd[1] + 2} Q ${hd[0] + 31} ${hd[1] + 8} ${hd[0] + 24} ${hd[1] + 12} Z`} fill={skin} />{/* nose */}
        {hairStyle === 'hood' && <path d={`M ${hd[0] - 29} ${hd[1] + 6} A 29 29 0 1 1 ${hd[0] + 29} ${hd[1] + 6} Q ${hd[0] + 8} ${hd[1] - 18} ${hd[0] - 29} ${hd[1] + 6} Z`} fill={shade(body, 0.8)} />}
        {(hairStyle === 'short' || hairStyle === 'bun' || hairStyle === 'long') && <path d={`M ${hd[0] - 25} ${hd[1] + 2} A 25 25 0 0 1 ${hd[0] + 25} ${hd[1] - 4} Q ${hd[0] + 8} ${hd[1] - 17} ${hd[0] - 4} ${hd[1] - 6} Q ${hd[0] - 18} ${hd[1] - 4} ${hd[0] - 25} ${hd[1] + 2} Z`} fill={hair} />}
        {hairStyle === 'cap' && <g><path d={`M ${hd[0] - 26} ${hd[1] - 4} A 26 24 0 0 1 ${hd[0] + 26} ${hd[1] - 4} Z`} fill="#202a52" /><rect x={hd[0] + 4} y={hd[1] - 7} width={28} height={6} rx={3} fill="#202a52" /></g>}
        {hairStyle === 'hat' && <g><ellipse cx={hd[0]} cy={hd[1] - 14} rx={36} ry={7} fill="#2b2230" /><path d={`M ${hd[0] - 20} ${hd[1] - 14} L ${hd[0] - 14} ${hd[1] - 42} L ${hd[0] + 14} ${hd[1] - 42} L ${hd[0] + 20} ${hd[1] - 14} Z`} fill="#2b2230" /></g>}
        {hairStyle === 'tophat' && <g><rect x={hd[0] - 34} y={hd[1] - 20} width={68} height={7} rx={3} fill="#12121f" /><rect x={hd[0] - 21} y={hd[1] - 62} width={42} height={44} rx={4} fill="#12121f" /><rect x={hd[0] - 21} y={hd[1] - 32} width={42} height={7} fill={gold} opacity={0.8} /></g>}
        {hairStyle === 'helmet' && <path d={`M ${hd[0] - 29} ${hd[1] + 4} A 29 29 0 0 1 ${hd[0] + 29} ${hd[1] + 4} Z`} fill="#c9a24a" />}
        {hairStyle === 'crest' && <g><path d={`M ${hd[0] - 18} ${hd[1] - 22} Q ${hd[0]} ${hd[1] - 58} ${hd[0] + 20} ${hd[1] - 20} Z`} fill="#8a5a2a" /><path d={`M ${hd[0] - 28} ${hd[1] + 5} A 28 28 0 0 1 ${hd[0] + 28} ${hd[1] + 5} Z`} fill="#c9a24a" /><rect x={hd[0] - 29} y={hd[1] + 1} width={58} height={6} rx={3} fill="#a88332" /></g>}
        {hairStyle === 'laurel' && <g>{[-70, -48, -26, -4, 18, 40, 62].map((a, i) => <ellipse key={i} cx={hd[0] + Math.sin((a * Math.PI) / 180) * 26} cy={hd[1] - Math.cos((a * Math.PI) / 180) * 24} rx={9} ry={4.2} fill="#d9b85a" transform={`rotate(${a + 90} ${hd[0] + Math.sin((a * Math.PI) / 180) * 26} ${hd[1] - Math.cos((a * Math.PI) / 180) * 24})`} />)}</g>}
        {showFaceOf(back) && (() => {
          const bt = (t + phase * 1.3) % (3.1 + (Math.abs(phase) % 1)); const bk = alive && bt < 0.14 ? 1 - Math.abs(bt - 0.07) / 0.07 : 0;
          const ry = 3.4 * (1 - 0.88 * bk); const lx = look * 2.4; const m = mouth ?? 'smile';
          return (<g>
            <circle cx={hd[0] + 15} cy={hd[1] + 10} r={5} fill="#ff9a8a" opacity={0.18} />
            <ellipse cx={hd[0] + 13 + lx} cy={hd[1] + 1} rx={3.3} ry={ry} fill="#14142b" />
            <circle cx={hd[0] + 14 + lx} cy={hd[1] - 0.2} r={1.1 * (1 - bk)} fill="#fff" />
            <path d={`M ${hd[0] + 8} ${hd[1] - 7} Q ${hd[0] + 13} ${hd[1] - 10} ${hd[0] + 19} ${hd[1] - 7}`} fill="none" stroke={hair} strokeWidth={2.2} strokeLinecap="round" opacity={0.9} />
            {m === 'smile' && <path d={`M ${hd[0] + 9} ${hd[1] + 13} Q ${hd[0] + 14} ${hd[1] + 18} ${hd[0] + 20} ${hd[1] + 12}`} fill="none" stroke="#14142b" strokeWidth={2.2} strokeLinecap="round" />}
            {m === 'open' && <ellipse cx={hd[0] + 14} cy={hd[1] + 14} rx={4} ry={4.6} fill="#3a1418" />}
            {m === 'o' && <circle cx={hd[0] + 14} cy={hd[1] + 14} r={3.2} fill="#3a1418" />}
            {m === 'flat' && <line x1={hd[0] + 10} y1={hd[1] + 14} x2={hd[0] + 18} y2={hd[1] + 14} stroke="#14142b" strokeWidth={2.2} strokeLinecap="round" />}
          </g>);
        })()}
        {light !== 0 && <path d={`M ${hd[0]} ${hd[1] - 25} A 25 25 0 0 ${lr * dir > 0 ? 1 : 0} ${hd[0]} ${hd[1] + 25}`} fill="none" stroke={gold} strokeWidth={3} strokeLinecap="round" opacity={rim} transform={`scale(${dir} 1)`} />}
      </g>
      {arm(arms[0][0], arms[0][1], false)}
      {pose === 'phone' && <rect x={hd[0] + 14} y={hd[1] + 4} width={9} height={15} rx={2} fill="#bfe4ff" />}
    </g>
  );
};
const showFaceOf = (back: boolean) => !back;
function shade(c: string, k: number) {
  let r: number, g: number, b: number;
  if (c.startsWith('rgb')) { [r, g, b] = c.replace(/[^\d.,]/g, '').split(',').map(Number); }
  else { const n = parseInt(c.slice(1), 16); r = (n >> 16) & 255; g = (n >> 8) & 255; b = n & 255; }
  return `rgb(${clamp(r * k, 0, 255) | 0},${clamp(g * k, 0, 255) | 0},${clamp(b * k, 0, 255) | 0})`;
}
export const OUTFITS = [
  {body: '#3f5aa8', skin: '#e8b88c', hair: '#14142b'}, {body: '#a0583f', skin: '#c68a5e', hair: '#2a1a14'},
  {body: '#c9a13f', skin: '#8d5a3c', hair: '#0e0e16'}, {body: '#2f8a96', skin: '#f0cfa5', hair: '#5a3b22'},
  {body: '#9b4a6a', skin: '#d7a177', hair: '#1a1020'}, {body: '#d7d1c0', skin: '#a9714c', hair: '#101018'},
  {body: '#5c6fb8', skin: '#f2d0ab', hair: '#7a4a22'}, {body: '#7a8f3a', skin: '#b87b52', hair: '#1c1812'},
];
